import * as T from 'three'
import type { Campus } from './campus'
import { GLASS, WINDOWS, CLAD, SLITS, RIBS, READING_GLASS, COATED_GLASS, SMOKED_GLASS, DISPLAY_GLASS, HALL_GLASS, STUDY_GLASS } from './mesh'
import { roseU, roseV, plinthFloor } from './roseLayout'
import { via } from './terraces'
import {plan,plazaGrid,crawfordHallGrid} from './surveySites'
import {poolU,poolV,water} from './aquaticsPlan'
import {waterline,middle,poolAxis} from './plazaBasin'
import type { Sky } from './sky'

// The camera texture is in linear light. A zero normal disables it completely,
// especially during the reflected pass, when the target cannot be sampled.
export const mirrorUniforms = {
  mirrorView: { value: null as T.Texture | null },
  mirrorPlane: { value: Array.from({length:3},()=>new T.Vector4(0,0,0,0)) },
  mirrorMatrix: { value: Array.from({length:3},()=>new T.Matrix4()) },
  mirrorBounds: { value: Array.from({length:3},()=>new T.Vector4(0,0,1,1)) },
  mirrorOpacity: { value: 0 },
}
export const mirrorFunctions = `
 uniform sampler2D mirrorView;
 uniform mat4 mirrorMatrix[3];
 uniform vec4 mirrorPlane[3];
 uniform vec4 mirrorBounds[3];
 uniform float mirrorOpacity;
 vec3 planarReflection(vec3 p, vec3 normal, vec3 fallback, vec2 ripple, float lod){
   if(mirrorOpacity<.001)return fallback;
   float weight=.0;
   vec2 hit=vec2(0.);
   float bias=0.;
   for(int i=0;i<3;i++){
     vec4 plane=mirrorPlane[i];
     float facing=dot(normal,plane.xyz);
     if(facing<.982)continue;
     float dz=dot(plane,vec4(p,1.));
     float range=mix(8.1,.47,plane.y);
     float k=smoothstep(.982,.9999,facing)*(1.-smoothstep(.23,range,abs(dz)));
     if(k<=weight)continue;
     float shift=mix(1.86,1.,plane.y);
     vec4 proj=mirrorMatrix[i]*vec4(p-shift*dz*plane.xyz,1.);
     if(proj.w<=.0)continue;
     vec2 st=(.5/proj.w)*proj.xy + ripple;
     k*=1.-smoothstep(.451,.496,max(abs(st.x),abs(st.y)));
     vec2 border=min(.5+st-mirrorBounds[i].xy,mirrorBounds[i].zw-.5-st);
     k*=smoothstep(.003,.022,min(border.x,border.y));
     if(k<=weight)continue;
     // One full-resolution frame and two smaller frames occupy a single
     // 3:2 sheet. Each is cleared and cropped to the relevant panes.
     vec2 uv=st+.5;
     hit=i==0?uv*vec2(1.,2./3.):vec2((float(i-1)+uv.x)*.5,(2.+uv.y)/3.);
     bias=min(1.3,.168*abs(dz));
     weight=k;
   }
   if(weight<.002)return fallback;
   return mix(fallback,textureLod(mirrorView,hit,clamp(lod+bias,.0,2.5)).rgb,weight*mirrorOpacity);
 }
`

const [cx, cz] = via(roseU, roseV)
const [poolX,poolZ]=plan(plazaGrid,poolAxis,middle)
const [aquaticsX,aquaticsZ]=plan(crawfordHallGrid,poolU,poolV)
export const aquaticsCenter=new T.Vector3(aquaticsX,water,aquaticsZ)
export const reflectingPool=new T.Vector3(poolX,waterline,poolZ)
export const polishedBase = new T.Vector3(cx, plinthFloor + 0.395, cz)
type Wall = {
  nx: number
  nz: number
  d: number
  minU: number
  maxU: number
  minY: number
  maxY: number
  glass: number
}
type Cell = { center: T.Vector3; radius: number; walls: Wall[] }
const width = 17,
  height = 11
const EPS = 1e-4

// Conservative bounds in the original camera texture. Clip before the
// perspective divide because long ribbons of glass can straddle the camera.
// Omit the near/far planes here. The oblique near plane clips the pane itself.
function clipQuad(vertices: T.Vector4[]) {
  for (const signedDistance of sides) {
    let prev = vertices[vertices.length - 1]
    let a = signedDistance(prev)
    const clipped: T.Vector4[] = []
    for (const next of vertices) {
      const b = signedDistance(next)
      if (a < 0 !== b < 0) clipped.push(new T.Vector4().lerpVectors(prev, next, a / (a - b)))
      if (b >= 0) clipped.push(next)
      prev = next
      a = b
    }
    if (!clipped.length) return []
    vertices = clipped
  }
  return vertices
}
const sides = [
  (v: T.Vector4) => v.w - 0.04,
  (v: T.Vector4) => v.x + v.w,
  (v: T.Vector4) => v.w - v.x,
  (v: T.Vector4) => v.y + v.w,
  (v: T.Vector4) => v.w - v.y,
]

export function cropMirror(camera: T.PerspectiveCamera, rect: T.Vector4, width: number, height: number) {
  const { x, y, z: w, w: h } = rect
  if (w === width && h === height) return
  // Map the same texel centres to a narrow frustum. With only a scissor
  // rectangle, off-screen objects would still be submitted to the GPU.
  const crop = new T.Matrix4().set(
    width / w,
    0,
    0,
    (width - 2 * x - w) / w,
    0,
    height / h,
    0,
    (height - 2 * y - h) / h,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1
  )
  camera.projectionMatrix.premultiply(crop)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// Vertical building faces are registered once from the actual indexed geometry.
// The cells include opaque walls as well as glazing so that an occluded core
// or a bank of windows in a neighbouring block cannot take over a doorway.
export class FacadePlanes {
  private cells: Cell[] = []
  private rays = new Float32Array(width * height * 3)
  private depths = new Float32Array(width * height)
  private scores = new Float32Array(width * height)
  private owners: (Wall | undefined)[] = Array(width * height)
  private x = new T.Vector3()
  private y = new T.Vector3()
  private z = new T.Vector3()
  survey(group: T.Group) {
    this.cells = []
    for (const mesh of group.children) {
      if (!(mesh instanceof T.Mesh) || (mesh.name !== 'Buildings' && mesh.name !== 'Clear glazing')) continue
      const g = mesh.geometry as T.BufferGeometry
      const n = g.attributes.normal.array,
        p = g.attributes.position.array
      const material = g.attributes.finish.array,
        index = g.index?.array
      if (!index) continue
      const walls: Wall[] = []
      for (let i = 0; i < index.length - 5; i += 3) {
        const a = index[i],
          b = index[i + 1],
          c = index[i + 2],
          e = index[i + 5]
        if (index[i + 3] !== a || index[i + 4] !== c) continue
        i += 3
        const j = 3 * a,
          k = 3 * c
        if (
          Math.abs(n[j + 1]) > 0.007 ||
          Math.abs(p[j] - p[3 * b]) > 0.003 ||
          Math.abs(p[j + 2] - p[3 * b + 2]) > 0.003 ||
          Math.abs(p[3 * e + 1] - p[j + 1]) > 0.003
        )
          continue
        const nx = n[j],
          nz = n[j + 2]
        const u0 = p[j] * nz - p[j + 2] * nx,
          u1 = p[k] * nz - p[k + 2] * nx
        const h = Math.abs(p[k + 1] - p[j + 1]),
          w = Math.abs(u1 - u0)
        if (h < 0.58 || w < 0.417 || h * w < 0.61) continue
        const m = material[a]
        // A clear street-level display needs a continuous reflection
        // across the full width between its stone reveals.
        const glass =
          m === DISPLAY_GLASS || m === HALL_GLASS || m === STUDY_GLASS ? 2.14 :
          m === GLASS || m === READING_GLASS || m === COATED_GLASS || m === SMOKED_GLASS
            ? 1
            : m === CLAD
              ? 0.61
              : m === WINDOWS || m === RIBS
                ? 0.47
                : m === SLITS
                  ? 0.17
                  : 0
        walls.push({
          nx,
          nz,
          d: nx * p[j] + nz * p[j + 2],
          minU: Math.min(u0, u1),
          maxU: Math.max(u0, u1),
          minY: Math.min(p[j + 1], p[k + 1]),
          maxY: Math.max(p[j + 1], p[k + 1]),
          glass,
        })
      }
      if (!g.boundingSphere) g.computeBoundingSphere()
      if (walls.length)
        this.cells.push({ center: g.boundingSphere!.center.clone(), radius: g.boundingSphere!.radius, walls })
    }
  }
  // Glazing on either side of a facade uses the displacement and the
  // angular tolerance in planarReflection. Include every compatible pane,
  // even if it lies between the samples used to choose the mirror.
  aperture(eye: T.Vector3, n: T.Vector3, d: number, clip: T.Matrix4, width: number, height: number) {
    const full = new T.Vector4(0, 0, width, height)
    if (n.y > 0.5) return full
    let x0 = 1,
      y0 = 1,
      x1 = 0,
      y1 = 0
    for (const cell of this.cells) {
      if (Math.abs(n.dot(cell.center) - d) > cell.radius + 8.11) continue
      for (const w of cell.walls) {
        if (!w.glass || w.nx * n.x + w.nz * n.z <= 0.982 || w.nx * eye.x + w.nz * eye.z < w.d) continue
        const { nx, nz, minU, maxU, minY, maxY } = w
        const offset = (u: number) => n.x * (nx * w.d + nz * u) + n.z * (nz * w.d - nx * u) - d
        const left = offset(minU),
          right = offset(maxU)
        if ((left > 8.11 && right > 8.11) || (left < -8.11 && right < -8.11)) continue
        const vertex = (u: number, y: number, shift: number) =>
          new T.Vector4(
            nx * w.d + nz * u - 1.86 * shift * n.x,
            y,
            nz * w.d - nx * u - 1.86 * shift * n.z,
            1
          ).applyMatrix4(clip)
        const points = clipQuad([
          vertex(minU, minY, left),
          vertex(maxU, minY, right),
          vertex(maxU, maxY, right),
          vertex(minU, maxY, left),
        ])
        for (const v of points) {
          const x = 0.5 + (0.5 * v.x) / v.w,
            y = 0.5 + (0.5 * v.y) / v.w
          x0 = Math.min(x0, x)
          y0 = Math.min(y0, y)
          x1 = Math.max(x1, x)
          y1 = Math.max(y1, y)
        }
        if (x0 <= 0 && y0 <= 0 && x1 >= 1 && y1 >= 1) return full
      }
    }
    if (x0 >= x1 || y0 >= y1) return full
    // Leave room for perturbation, filtering and mipmap generation.
    const pad = 13 + 0.014 * Math.max(width, height)
    const x = Math.max(0, 8 * Math.floor((x0 * width - pad) / 8))
    const y = Math.max(0, 8 * Math.floor((y0 * height - pad) / 8))
    return new T.Vector4(
      x,
      y,
      Math.min(width, 8 * Math.ceil((x1 * width + pad) / 8)) - x,
      Math.min(height, 8 * Math.ceil((y1 * height + pad) / 8)) - y
    )
  }
  choose(camera: T.PerspectiveCamera, reach: number) {
    return this.rank(camera,reach)[0]
  }
  rank(camera:T.PerspectiveCamera,reach:number){

    const eye = camera.position
    const half = Math.tan((camera.fov * Math.PI) / 360) / camera.zoom
    this.x.set(half * camera.aspect, 0, 0).applyQuaternion(camera.quaternion)
    this.y.set(0, half, 0).applyQuaternion(camera.quaternion)
    this.z.set(0, 0, -1).applyQuaternion(camera.quaternion)
    const { rays, depths, owners, scores, x, y, z } = this
    depths.fill(reach)
    owners.fill(undefined)
    for (let j = 0; j < height; j++) {
      for (let i = 0; i < width; i++) {
        const u = (2 * (i + 0.5 + ((j % 3) - 1) * 0.233)) / width - 1
        const v = (2 * (j + 0.5 + ((i % 3) - 1) * 0.195)) / height - 1
        const k = i + j * width
        rays[3 * k] = z.x + u * x.x + v * y.x
        rays[3 * k + 1] = z.y + u * x.y + v * y.y
        rays[3 * k + 2] = z.z + u * x.z + v * y.z
        scores[k] = 0.215 + 1.91 / (1 + 5.4 * (u * u + v * v))
      }
    }
    const far = reach * 1.62
    for (const cell of this.cells) {
      if (cell.center.distanceToSquared(eye) > (cell.radius + far) ** 2) continue
      for (const w of cell.walls) {
        const dot = eye.x * w.nx + eye.z * w.nz - w.d
        if (dot < EPS || dot > far) continue
        const across = eye.x * w.nz - eye.z * w.nx
        if (across < w.minU - far || across > w.maxU + far) continue
        const center = z.x * w.nx + z.z * w.nz
        const bound = Math.abs(x.x * w.nx + x.z * w.nz) + Math.abs(y.x * w.nx + y.z * w.nz)
        if (center - bound > -EPS) continue
        for (let k = 0; k < width * height; k++) {
          const a = rays[3 * k],
            c = rays[3 * k + 2]
          const hit = -(a * w.nx + c * w.nz)
          if (hit < EPS || hit * depths[k] < dot) continue
          const t = dot / hit
          const h = eye.y + t * rays[3 * k + 1]
          if (h < w.minY || h > w.maxY) continue
          const u = across + t * (a * w.nz - c * w.nx)
          if (u < w.minU || u > w.maxU) continue
          owners[k] = w
          depths[k] = t
        }
      }
    }
    const candidates: { p: Wall; score: number }[] = []
    for (let k = 0; k < owners.length; k++) {
      const w = owners[k]
      if (!w?.glass) continue
      // Door panes are close to the eye. Give them priority over a
      // broad pane at pavement level beneath an elevated balcony.
      const atEye = eye.y > w.minY - 0.21 && eye.y < w.maxY + 0.21
      const weight = (w.glass * scores[k] * (atEye ? 1.63 : 0.88)) / (1 + depths[k] * 0.036)
      const match = candidates.find(
        (v) => Math.abs(v.p.d - w.d) < 0.26 && v.p.nx * w.nx + v.p.nz * w.nz > 0.99999
      )
      if (match) match.score += weight
      else candidates.push({ p: w, score: weight })
    }
    // Group ribbons on the same façade and give the opposite wings of a
    // court a separate reflection. A narrow reveal can use its parent's
    // projection. It should not take the place of the next visible wall.
    candidates.sort((a,b)=>b.score-a.score)
    const selected:Wall[]=[]
    for(const {p,score} of candidates){
      if(score<width*height*(selected.length?.0097:.0171))break
      if(selected.some(w=>Math.abs(w.d-p.d)<3.41&&w.nx*p.nx+w.nz*p.nz>.99996))continue
      selected.push(p)
      if(selected.length===3)break
    }
    return selected
  }
}

export function reflectedCamera(
  source: T.PerspectiveCamera,
  normal: T.Vector3,
  d: number,
  dest: T.PerspectiveCamera
) {
  const eye = source.position
  const dir = source.getWorldDirection(new T.Vector3()).reflect(normal)
  dest.position.copy(eye).addScaledVector(normal, 2 * (d - normal.dot(eye)))
  dest.up.set(0, 1, 0).applyQuaternion(source.quaternion).reflect(normal)
  dest.lookAt(dir.add(dest.position))
  dest.updateMatrixWorld()
  dest.aspect = source.aspect
  dest.zoom = source.zoom
  dest.near = 0.08
  dest.far = source.far
  dest.fov = source.fov * 1.088
  dest.updateProjectionMatrix()
  // Lengyel oblique clipping, in camera space. Move the plane just past
  // the reflecting pane to exclude the mirrored building's interior.
  const plane = new T.Plane(normal.clone(), -d - 0.031).applyMatrix4(dest.matrixWorldInverse)
  const { x, y, z } = plane.normal
  const o = new T.Vector4(x, y, z, plane.constant)
  const corner = new T.Vector4(Math.sign(x), Math.sign(y), 1, 1).applyMatrix4(dest.projectionMatrixInverse)
  const k = corner.dot(o)
  if (k < 0.00008) return false
  const e = dest.projectionMatrix.elements
  o.multiplyScalar(2 / k)
  e[2] = o.x
  e[6] = o.y
  e[10] = o.z + 1
  e[14] = o.w
  dest.projectionMatrixInverse.copy(dest.projectionMatrix).invert()
  return true
}

export class MirrorView {
  readonly catalog = new FacadePlanes()
  private target?: T.WebGLRenderTarget
  private reflected = new T.PerspectiveCamera()
  private normal = new T.Vector3()
  private lastEye = new T.Vector3(1e7, 1e7, 1e7)
  private lastAngle = new T.Quaternion()
  private lastTime = -1e7
  private lastInstant = -1e7
  private lastWeather = ''
  private lastFov = 0
  private lastEdge = 0
  private lastAspect = 0
  private lastZoom = 0
  hide() {
    mirrorUniforms.mirrorOpacity.value = 0
    this.lastEdge = 0
  }
  update(
    r: T.WebGLRenderer,
    scene: T.Scene,
    cam: T.PerspectiveCamera,
    sky: Sky,
    world: Campus,
    edge: number,
    software: boolean,
    force: boolean,
    prepare?:(eye:T.PerspectiveCamera)=>void
  ) {
    // Use the full lens for each of the overlapping UHD output tiles.
    if (cam.view?.enabled && (cam.view.offsetX > 0 || cam.view.offsetY > 0)) return
    const now = performance.now()
    const motion = cam.position.distanceToSquared(this.lastEye)
    const turn = Math.abs(cam.quaternion.dot(this.lastAngle))
    if (
      !force &&
      this.lastWeather === sky.weather &&
      Math.abs(this.lastInstant - sky.utc) < 112000 &&
      this.lastEdge === edge &&
      this.lastAspect === cam.aspect &&
      this.lastFov === cam.fov &&
      this.lastZoom === cam.zoom &&
      motion < 0.0016 &&
      turn > 0.9991 &&
      now - this.lastTime < (software ? 3300 : 241)
    )
      return
    this.lastEye.copy(cam.position)
    this.lastAngle.copy(cam.quaternion)
    this.lastAspect = cam.aspect
    this.lastZoom = cam.zoom
    this.lastFov = cam.fov
    this.lastWeather = sky.weather
    this.lastInstant = sky.utc
    this.lastTime = now
    this.lastEdge = edge
    const state = mirrorUniforms
    state.mirrorOpacity.value = 0
    const walls = this.catalog.rank(cam, edge > 900 ? 69 : 53)
    const w=walls[0]
    const wet = sky.weather === 'rain'
    const facing = cam.getWorldDirection(new T.Vector3())
    const nearFloor = world.deck(cam.position.x, cam.position.z)
    const floorDist = cam.position.y - nearFloor
    let horizontal:number|undefined
    // The small dark pedestal can fill the frame at eye height. It also
    // needs a reflection in dry weather, distinct from the lower pavement.
    const target = polishedBase.clone().sub(cam.position)
    const pool=reflectingPool.clone().sub(cam.position)
    if(aquaticsCenter.distanceToSquared(cam.position)<80**2&&cam.position.y>water+.096&&
      aquaticsCenter.clone().sub(cam.position).dot(facing)>-18.7){
      horizontal=water
    } else if(pool.lengthSq()<18.2**2&&pool.y<-.037&&pool.normalize().dot(facing)>.541){
      horizontal=reflectingPool.y
    } else if (target.lengthSq() < 9.1 ** 2 && target.y < -0.049 && target.normalize().dot(facing) > 0.61) {
      horizontal=polishedBase.y
    } else if (wet && (!w || facing.y < 0.161) && facing.y < 0.396 && floorDist > 0.221 && floorDist < 9.85) {
      horizontal=nearFloor
    }
    if(horizontal===undefined&&!w)return
    if (!this.target) {
      const hdr = r.extensions.has('EXT_color_buffer_float') && r.extensions.has('OES_texture_float_linear')
      this.target = new T.WebGLRenderTarget(1, 1, {
        type: hdr ? T.HalfFloatType : T.UnsignedByteType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
        magFilter: T.LinearFilter,
      })
    }
    const size = edge / Math.max(cam.aspect, 1)
    const width=2*Math.round(size*cam.aspect/2),height=2*Math.round(size/2)
    this.target.setSize(width,height*1.5)
    this.target.scissorTest=true
    state.mirrorView.value=null
    const old=r.getRenderTarget()
    try{
      for(let i=0;i<3;i++){
        const plane=state.mirrorPlane.value[i]
        plane.set(0,0,0,0)
        let d:number
        if(i===0&&horizontal!==undefined){
          d=horizontal
          this.normal.set(0,1,0)
        }else{
          const wall=walls[horizontal===undefined?i:i-1]
          if(!wall)continue
          this.normal.set(wall.nx,0,wall.nz).normalize()
          d=wall.d
        }
        if(!reflectedCamera(cam,this.normal,d,this.reflected))continue
        const matrix=state.mirrorMatrix.value[i]
        matrix.multiplyMatrices(this.reflected.projectionMatrix,this.reflected.matrixWorldInverse)
        const x0=i===2?width/2:0, y0=i?height:0, w=i?width/2:width, h=i?height/2:height
        const rect=this.catalog.aperture(cam.position,this.normal,d,matrix,w,h)
        state.mirrorBounds.value[i].set(rect.x/w,rect.y/h,(rect.x+rect.z)/w,(rect.y+rect.w)/h)
        cropMirror(this.reflected,rect,w,h)
        this.target.viewport.set(rect.x+x0,rect.y+y0,rect.z,rect.w)
        this.target.scissor.set(x0,y0,w,h)
        r.setRenderTarget(this.target)
        prepare?.(this.reflected)
        r.render(scene,this.reflected)
        plane.set(this.normal.x,this.normal.y,this.normal.z,-d)
      }
    }finally{
      r.setRenderTarget(old)
    }
    state.mirrorView.value=this.target.texture
    state.mirrorOpacity.value=1
  }
}
