import {nearSocial,bottom,elevated} from './socialSite'
import {metric,socialGrid} from './surveySites'
import { theatreBulbs } from './theatreCourt'
import { footlights } from './watson'
import { figRow, shrubs } from './gardenSites'
import { barVia, barRails, paved, onAxis, physical, via } from './terraces'
import * as T from 'three'
import { type Campus, clamp } from './campus'
import { canvas, trace } from './paint'
import type { SkyUniforms } from './materials'

export interface Luminaire {
  x: number
  z: number
  y: number
  reach: number
  intensity: number
}
export const siteField = { value: new T.Texture() }

// RGBA = top elevation, surface class, night illuminance, ground elevation.
// A single field serves all lights and reflections, including the wet ground.
export function bakeSite(world: Campus, lamps: Luminaire[], small: boolean) {
  const scale = small ? 0.5 : 1
  const w = world.width * scale,
    h = world.depth * scale
  const c = canvas(w, h)
  const level = (y: number) => Math.round(clamp(2 * (y + 24), 0, 255))
  c.fillStyle = 'black'
  c.fillRect(0, 0, w, h)
  c.scale(scale, scale)
  c.translate(-world.left, -world.top)
  for (const [x, z, h, kind, crown, other, theta] of [...world.data.trees, ...figRow, ...shrubs]) {
    const width = crown || h * (kind === 'gum' ? 0.62 : kind === 'pine' ? 0.56 : 1.02)
    c.fillStyle =
      'rgb(' +
      level(world.ground(x, z) + h) +
      ',' +
      (kind === 'bloom' ? 56 : kind === 'gum' ? 92 : 70) +
      ',0)'
    c.beginPath()
    c.ellipse(x, z, width * 0.43, (other ?? width) * 0.43, theta ?? 0, 0, Math.PI * 2)
    c.fill()
  }
  for (const b of world.data.buildings) {
    c.fillStyle = 'rgb(' + level(b.base + b.h) + ',' + (162 + (b.id % 84)) + ',0)'
    trace(c, b.p, true)
    for (const p of b.holes) {
      c.moveTo(p[0], p[1])
      for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
      c.closePath()
    }
    c.fill('evenodd')
  }
  const a = c.getImageData(0, 0, w, h).data
  const pixels = new Uint8Array(a.buffer)
  for (let j = 0; j < h; j++) {
    const z = (j + 0.5) / scale + world.top
    for (let i = 0; i < w; i++) {
      const idx = (j * w + i) * 4
      const x = (i + .5) / scale + world.left
      const grade = paved(x,z) ?? world.ground(x,z)
      let base=grade
      if(nearSocial(x,z)){
        const [u,v]=metric(socialGrid,x,z)
        // A low planting bed can be directly beneath a pedestrian
        // promenade. Root contact belongs on the lower surface only.
        if(elevated(u,v)!=null)base=bottom(u,v)??world.ground(x,z)
      }
      if (!pixels[idx]) pixels[idx] = level(grade)
      pixels[idx + 3] = level(base)
    }
  }
  function pool(x: number, z: number, r: number, flux: number) {
    const x0 = (x - world.left) * scale,
      z0 = (z - world.top) * scale
    const radius = r * scale
    const il = Math.max(0, Math.floor(x0 - radius)),
      ir = Math.min(w, Math.ceil(x0 + radius))
    const jl = Math.max(0, Math.floor(z0 - radius)),
      jr = Math.min(h, Math.ceil(z0 + radius))
    for (let j = jl; j < jr; j++) {
      for (let i = il; i < ir; i++) {
        const q = ((i + 0.5 - x0) ** 2 + (j + 0.5 - z0) ** 2) / (radius * radius)
        if (q >= 1) continue
        const idx = (j * w + i) * 4 + 2
        const light = (1 - q) ** 2 / (1 + 8.2 * q)
        pixels[idx] = Math.min(255, pixels[idx] + Math.round(light * flux * 255))
      }
    }
  }
  // Glazing illuminates the nearby pavement, with a cooler, wider falloff.
  for (const b of world.data.buildings) {
    if (b.style !== 'academic' && b.style !== 'store') continue
    const p = b.p
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      const dx = p[j] - p[i],
        dz = p[j + 1] - p[i + 1],
        length = Math.hypot(dx, dz)
      if (length < 3.5) continue
      const n = Math.ceil(length / 5.5)
      for (let k = 0; k < n; k++) {
        const f = (k + 0.5) / n
        pool(p[i] + f * dx + (1.4 * dz) / length, p[i + 1] + f * dz - (1.4 * dx) / length, 8.2, 0.18)
      }
    }
  }
  for (let i = 0; i < 30; i += 2) {
    const a = 2.695 + (i + 0.5) * 0.068
    pool(...onAxis(physical, -43.612 + 16.884 * Math.cos(a), 42.969 + 16.884 * Math.sin(a)), 6.16, 0.492)
  }
  for (const u of barRails) pool(...barVia(u, 14.331), 4.014, 0.594)
  for (let i = 0; i < 7; i++) {
    const u = -10.877 + i * 3.429
    pool(...barVia(u, -5.626), 5.722, 0.757)
    pool(...barVia(u, -1.041), 6.016, 0.572)
    pool(...barVia(10.11, -5.217 - i * 3.134), 4.896, 0.614)
  }
  pool(...barVia(-13.84, 10.71), 6.051, 0.948)
  pool(...barVia(-17.618, -0.411), 5.637, 0.741)
  for (const bulb of theatreBulbs) pool(bulb.x, bulb.z, 4.76, 0.053)
  for (const v of [-4.201, 12.643]) pool(...via(473.917 - 0.017 * v, v), 6.341, 0.853)
  for (const p of footlights) pool(p.x, p.z, 4.47, 0.61)
  for (const l of lamps) pool(l.x, l.z, l.reach, l.intensity)
  const map = new T.DataTexture(pixels, w, h)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  siteField.value = map
}

// A soft, depth-tested halo is visible only around actual luminaires.
// Geometry in metres gives consistent size across zoom and 4K sub-frusta.
export function halos(lamps: Luminaire[], sky: SkyUniforms) {
  const geometry = new T.PlaneGeometry(1, 1)
  const material = new T.ShaderMaterial({
    uniforms: { night: sky.night, cloud: sky.cloud },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      varying vec2 coord;
      varying float gain;
      void main(){
        vec4 eye=viewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        coord=uv-.5;
        eye.xy+=position.xy*instanceMatrix[0].x;
        eye.z+=.155;
        gain=1.-smoothstep(81.,435.,-eye.z);
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: `
      varying vec2 coord;
      varying float gain;
      uniform float night,cloud;
      void main(){
        float r=length(coord)*2.;
        float soft=pow(max(.0,1.-r),3.)*.12+exp(-r*10.)*.28;
        float lamp=exp(-r*36.)*.57;
        gl_FragColor=vec4(1.,.66,.31,(soft*(1.+cloud*.7)+lamp)*night*gain);
        #include <colorspace_fragment>
      }
    `,
  })
  const all = [...lamps, ...theatreBulbs, ...footlights.map((p) => ({ ...p, reach: 1.974 }))]
  const mesh = new T.InstancedMesh(geometry, material, all.length)
  all.forEach(({ x, z, y, reach }, i) => {
    const matrix = new T.Matrix4().makeScale(reach * 0.345, 1, 1)
    matrix.setPosition(x, y, z)
    mesh.setMatrixAt(i, matrix)
  })
  mesh.renderOrder = 21
  mesh.name = 'Lanterns'
  mesh.frustumCulled = false
  return mesh
}

export const fieldFunctions = `
uniform sampler2D siteMap;
vec2 campusUV(vec2 xz){return (xz+vec2(1280.,1152.))/vec2(3072.,2304.);}
vec4 siteAt(vec2 xz){
  return texture2D(siteMap,campusUV(xz));
}
vec3 lampLight(vec3 p,vec3 albedo){
  vec4 area=siteAt(p.xz);
  float h=abs(p.y-area.a*127.5+24.);
  float pool=area.b*(1.-smoothstep(2.8,11.,h));
  vec3 warm=mix(vec3(.90,.70,.54),vec3(1.,.585,.237),smoothstep(.04,.37,area.b));
  return warm*albedo*pool*night*1.82;
}
// March toward the reflected ray in progressively larger intervals. At an
// obstruction return its surface class and actual above-ground hit height.
vec4 reflectedSite(vec3 start,vec3 dir){
  float travel=2.14;
  for(int i=0;i<11;i++){
    vec3 p=start+dir*travel;
    vec4 field=siteAt(p.xz);
    float top=field.r*127.5-24.;
    float ground=field.a*127.5-24.;
    if(p.y<ground+.06)return vec4(.0,field.b,0.,travel);
    if(p.y<top&&field.g>.104&&(field.g>.47||p.y>mix(ground,top,.33))){
      // Filter isolated chart-edge hits at the surface that launched the ray.
      if(i>0||field.g<.47){
        float delta=(i==0?1.37:(travel*.281+.651))*.56;
        vec3 nearP=p-dir*delta;
        vec4 sample1=siteAt(nearP.xz);
        if(sample1.r*127.5-24.>nearP.y&&sample1.g>.105&&abs(sample1.g-field.g)<.21){
          return vec4(sample1.g,sample1.b,max(.0,nearP.y-ground),travel-delta);
        }
        return vec4(field.g,field.b,max(0.,p.y-ground),travel);
      }
    }
    travel=travel*1.383+1.07;
  }
  return vec4(-1.,0.,0.,travel);
}
vec3 bounceColor(vec4 hit, vec2 xz,vec3 skyLight){
  if(hit.x<-.5)return skyLight;
  vec3 hue=vec3(.108,.128,.086);
  if(hit.x>.50){
    float bay=step(.27,fract((xz.x+xz.y)*.267))*step(.43,fract(hit.z*.256));
    hue=mix(vec3(.52,.427,.338)*(1.25-.62*hit.x),vec3(.062,.116,.14),bay);
    hue+=vec3(1.,.65,.39)*bay*night*.71*step(.61,fract(hit.x*97.));
  }else if(hit.x>.04){
    float shade=.61+.24*sin(xz.y*3.+xz.x*.57)+.15*sin(xz.x*7.6);
    hue=vec3(.082,.151,.057)*shade;
  }
  vec3 c=hue*(.12+.73*daylight)+vec3(1.,.62,.34)*hit.y*night*.49;
  return mix(c,skyLight,.42*smoothstep(26.,154.,hit.w));
}
`
