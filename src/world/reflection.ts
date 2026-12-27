import * as T from 'three'
import type { Campus } from './campus'
import { GLASS, WINDOWS, CLAD, SLITS, RIBS } from './mesh'
import { roseU, roseV, plinthFloor } from './roseLayout'
import { via } from './terraces'
import type { Sky } from './sky'

// The camera texture is in linear light. A zero normal disables it completely,
// especially during the reflected pass, when the target cannot be sampled.
export const mirrorUniforms = {
  mirrorView: { value: null as T.Texture | null },
  mirrorPlane: { value: new T.Vector4(0, 0, 0, 0) },
  mirrorMatrix: { value: new T.Matrix4() },
  mirrorOpacity: { value: 0 },
}
export const mirrorFunctions = `
 uniform sampler2D mirrorView;
 uniform mat4 mirrorMatrix;
 uniform vec4 mirrorPlane;
 uniform float mirrorOpacity;
 vec3 planarReflection(vec3 p, vec3 normal, vec3 fallback, vec2 ripple, float lod){
   float facing=dot(normal,mirrorPlane.xyz);
   float dz=dot(mirrorPlane,vec4(p,1.));
   float range=mix(8.1,.47,mirrorPlane.y);
   float weight=smoothstep(.982,.9999,facing)*(1.-smoothstep(.23,range,abs(dz)))*mirrorOpacity;
   if(weight<.002)return fallback;
   // Parallel glazing and deep doorways share the same reflected direction.
   // A parallel shift in the surface moves the virtual eye by twice as much.
   float shift=mix(1.86,1.,mirrorPlane.y);
   vec4 proj=mirrorMatrix*vec4(p-shift*dz*mirrorPlane.xyz,1.);
   if(proj.w<=.0)return fallback;
   vec2 st=(.5/proj.w)*proj.xy + ripple;
   weight*=1.-smoothstep(.451,.496,max(abs(st.x),abs(st.y)));
   vec3 sampleRGB=textureLod(mirrorView,.5+st,lod+min(1.3,.168*abs(dz))).rgb;
   return mix(fallback,sampleRGB,weight);
 }
`

const [cx, cz] = via(roseU, roseV)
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
        const glass =
          m === GLASS ? 1 : m === CLAD ? 0.61 : m === WINDOWS || m === RIBS ? 0.47 : m === SLITS ? 0.17 : 0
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
  choose(camera: T.PerspectiveCamera, reach: number) {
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
    let best = width * height * 0.0171
    let selected: Wall | undefined
    for (const { p, score } of candidates)
      if (score > best) {
        best = score
        selected = p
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
  private lastMinute = -1e7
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
    force: boolean
  ) {
    // Use the full lens for each of the overlapping UHD output tiles.
    if (cam.view?.enabled && (cam.view.offsetX > 0 || cam.view.offsetY > 0)) return
    const now = performance.now()
    const motion = cam.position.distanceToSquared(this.lastEye)
    const turn = Math.abs(cam.quaternion.dot(this.lastAngle))
    if (
      !force &&
      this.lastWeather === sky.weather &&
      Math.abs(this.lastMinute - sky.minutes) < 1.9 &&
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
    this.lastMinute = sky.minutes
    this.lastTime = now
    this.lastEdge = edge
    const state = mirrorUniforms
    state.mirrorOpacity.value = 0
    const w = this.catalog.choose(cam, edge > 900 ? 51 : 33)
    const wet = sky.weather === 'rain'
    const facing = cam.getWorldDirection(new T.Vector3())
    const nearFloor = world.deck(cam.position.x, cam.position.z)
    const floorDist = cam.position.y - nearFloor
    let d: number
    // The small dark pedestal can fill the frame at eye height. It also
    // needs a reflection in dry weather, distinct from the lower pavement.
    const target = polishedBase.clone().sub(cam.position)
    if (target.lengthSq() < 9.1 ** 2 && target.y < -0.049 && target.normalize().dot(facing) > 0.61) {
      this.normal.set(0, 1, 0)
      d = polishedBase.y
    } else if (wet && (!w || facing.y < 0.161) && facing.y < 0.396 && floorDist > 0.221 && floorDist < 9.85) {
      this.normal.set(0, 1, 0)
      d = nearFloor
    } else if (w) {
      this.normal.set(w.nx, 0, w.nz).normalize()
      d = w.d
    } else return
    if (!reflectedCamera(cam, this.normal, d, this.reflected)) return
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
    this.target.setSize(Math.round(size * cam.aspect), Math.round(size))
    const old = r.getRenderTarget()
    state.mirrorView.value = null
    try {
      r.setRenderTarget(this.target)
      r.render(scene, this.reflected)
    } finally {
      r.setRenderTarget(old)
    }
    state.mirrorView.value = this.target.texture
    state.mirrorMatrix.value.multiplyMatrices(
      this.reflected.projectionMatrix,
      this.reflected.matrixWorldInverse
    )
    state.mirrorPlane.value.set(this.normal.x, this.normal.y, this.normal.z, -d)
    state.mirrorOpacity.value = 1
  }
}
