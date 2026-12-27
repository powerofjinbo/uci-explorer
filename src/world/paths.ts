import * as T from 'three'
import {drawDriveDistances} from './studentPereiraSite'
import {drawParkDistances} from './parkSite'
import { drawCentreDistances } from './centreSite'
import { drawCourtDistances } from './courtSites'
import { type Campus } from './campus'

type Segment = { x: number; z: number; dx: number; dz: number; r: number; taper: number; inv: number; channel: number }
const span = 256
const scale = 4
const n = span * scale

// A camera-relative, four-channel signed distance field. Values are stored
// as centimetres from the surveyed edge, so the width of the anti-aliasing
// band can stay close to one screen pixel, even in an off-axis 4K render.
export class PathCover {
  private readonly segments: Segment[] = []
  private readonly pixels = new Uint8Array(n * n * 4)
  private readonly tex = new T.DataTexture(this.pixels, n, n)
  private soil?: Uint8ClampedArray
  private left = 0
  private top = 0
  private stride = 0
  register(world: Campus, map: HTMLImageElement | HTMLCanvasElement) {
    const dest = document.createElement('canvas')
    dest.width = world.width
    dest.height = world.depth
    const c = dest.getContext('2d', { willReadFrequently: true })!
    c.drawImage(map, 0, 0, dest.width, dest.height)
    // Keep lawn blades out of lobbies with real transparent windows.
    // Do this once in the coverage mask, including open courtyards,
    // instead of testing tens of thousands of blades against polygons.
    c.save()
    c.translate(-world.left, -world.top)
    c.fillStyle = '#a99983'
    for (const { p, holes } of world.data.buildings) {
      c.beginPath()
      for (const ring of [p, ...holes]) {
        c.moveTo(ring[0], ring[1])
        for (let i = 2; i < ring.length; i += 2) c.lineTo(ring[i], ring[i + 1])
        c.closePath()
      }
      c.fill('evenodd')
    }
    c.restore()
    this.soil = c.getImageData(0, 0, dest.width, dest.height).data
    this.left = world.left
    this.top = world.top
    this.stride = world.width
  }
  vegetated(x: number, z: number) {
    const soil = this.soil
    if (!soil) return 0
    const index = (Math.floor(z - this.top) * this.stride + Math.floor(x - this.left)) * 4
    const r = soil[index],
      g = soil[index + 1],
      b = soil[index + 2]
    if (g < r || g < b + 26) return 0
    return g / 175
  }
  private readonly origin = new T.Vector2(Infinity, Infinity)
  readonly uniforms = { paths: { value: this.tex }, pathsOrigin: { value: this.origin } }
  constructor(world: Campus) {
    this.tex.minFilter = this.tex.magFilter = T.LinearFilter
    for (const { p, k, w, bridge, park, widths } of world.data.paths) {
      if (bridge || (k === 'dirt' && !park) || k === 'stairs') continue
      const channel = k === 'inner' ? 0 : k === 'walk' ? 1 : k === 'ring' ? 3 : 2
      for (let j = 2; j < p.length; j += 2) {
        const x = p[j - 2],
          z = p[j - 1]
        const dx = p[j] - x,
          dz = p[j + 1] - z
        const len2 = dx * dx + dz * dz
        if (len2 < 1e-5) continue
        const steps = Math.ceil(Math.sqrt(len2) / 9)
        const ra = (widths?.[j/2-1] ?? w)*.5
        const taper = ((widths?.[j/2] ?? w)*.5-ra)/steps
        for (let i = 0; i < steps; i++) {
          this.segments.push({
            x: x + (dx * i) / steps,
            z: z + (dz * i) / steps,
            dx: dx / steps,
            dz: dz / steps,
            r: ra+taper*i, taper,
            inv: (steps * steps) / len2,
            channel,
          })
        }
      }
    }
  }
  update(x: number, z: number) {
    const left = Math.round(x / 48) * 48 - span / 2,
      top = Math.round(z / 48) * 48 - span / 2
    if (left === this.origin.x && top === this.origin.y) return
    this.origin.set(left, top)
    const array = this.pixels
    array.fill(255)
    for (const seg of this.segments) {
      const ax = seg.x - left,
        az = seg.z - top
      if (ax < -28 || az < -28 || ax > span + 28 || az > span + 28) continue
      const { dx, dz, r, taper, channel, inv } = seg
      const pad = r + Math.max(0,taper) + 1.36
      const minX = Math.max(0, Math.floor((Math.min(ax, ax + dx) - pad) * scale))
      const minZ = Math.max(0, Math.floor((Math.min(az, az + dz) - pad) * scale))
      const maxX = Math.min(n, Math.ceil((Math.max(ax, ax + dx) + pad) * scale))
      const maxZ = Math.min(n, Math.ceil((Math.max(az, az + dz) + pad) * scale))
      for (let j = minZ; j < maxZ; j++) {
        const pz = (j + 0.5) / scale - az
        for (let i = minX; i < maxX; i++) {
          const px = (i + 0.5) / scale - ax
          const t = Math.max(0, Math.min(1, (dx * px + dz * pz) * inv))
          const index = (j * n + i) * 4 + channel
          const spread = Math.sqrt((px - dx * t) ** 2 + (pz - dz * t) ** 2) - (r + taper*t)
          const encoded = Math.max(0, Math.round(spread * 100 + 128))
          if (array[index] > encoded) array[index] = encoded
        }
      }
    }
    drawParkDistances(array,left,top,scale,n)
    drawCourtDistances(array, left, top, scale, n)
    drawCentreDistances(array, left, top, scale, n)
    drawDriveDistances(array,left,top,scale,n)
    this.tex.needsUpdate = true
  }
  distance(x: number, z: number) {
    const i = Math.floor((x - this.origin.x) * scale)
    const j = Math.floor((z - this.origin.y) * scale)
    if (i < 0 || j < 0 || i >= n || j >= n) return 1
    const a = this.pixels,
      k = (j * n + i) * 4
    return (Math.min(a[k], a[k + 1], a[k + 2], a[k + 3]) - 128) * 0.01
  }
}

export const pathCode = `
  uniform sampler2D paths;
  uniform vec2 pathsOrigin;
  float edge(float d,float w){
    float band=clamp(.62*fwidth(d),.001,.16);
    return 1.-smoothstep(w-band,w+band,d);
  }
  float greenSurface(vec3 c){
    return smoothstep(.001,.042,min(c.g-.884*c.r,c.g-c.b*1.26));
  }
  vec3 pathsAt(vec2 p,vec3 substrate,out float green,out float road,out float sidewalk,out float margin){
    vec2 st=(p-pathsOrigin)/256.;
    vec4 sd=texture2D(paths,st)*2.55-1.28;
    // Walkway, road, main ring mall and inner cycleway overlap in that order.
    // The paths through the lawn are aged, fine-grained asphalt with
    // short buff gravel links. The wider cycleway has newer, darker paving.
    float park=1.-smoothstep(137.4,143.4,length(p));
    float walk=edge(sd.g,.0);
    float inner=edge(sd.r,.0);
    float asphalt=edge(sd.b,.0);
    float ring=edge(sd.a,.0);
    float roadEdge=edge(sd.b,mix(.36,.064,park));
    float cycleEdge=edge(sd.r,.103);
    float mallEdge=edge(sd.a,.37);
    float marginRoad=roadEdge*(1.-asphalt);
    float verge=edge(sd.g,.045);
    float tucked=clamp((verge-walk)+(roadEdge-asphalt)+(cycleEdge-inner),0.,1.);
    float back=greenSurface(substrate);
    float under=clamp(.61+max(substrate.g,substrate.r)*1.12,.6,1.);
    float grass=back*(1.-roadEdge)*(1.-verge)*(1.-mallEdge)*(1.-cycleEdge);
    vec3 concrete=vec3(.646,.591,.504);
    vec3 base=mix(substrate,vec3(.49,.456,.391)*under,roadEdge);
    base=mix(base,mix(vec3(.106,.113,.116),vec3(.634,.458,.294),park)*under,asphalt);
    base=mix(base,vec3(.31,.274,.219)*under,verge);
    base=mix(base,mix(concrete,vec3(.242,.221,.211),park)*under,walk);
    // Warm brick soldier course around Ring Mall.
    vec2 axis=mat2(.8,-.6,.6,.8)*p;
    base=mix(base,vec3(.392,.187,.113)*under,mallEdge);
    base=mix(base,vec3(.642,.551,.435)*under,ring);
    float salmon=1.-smoothstep(.88,.992,abs(sin((length(p)*.27+atan(p.x,p.y)*39.)*.52)));
    base=mix(base,vec3(.441,.242,.166)*under,(1.-salmon)*ring*.83);
    base=mix(base,vec3(.39,.361,.295)*under,cycleEdge);
    base=mix(base,vec3(.105,.112,.122)*under,inner);
    float edgeLight=(1.-smoothstep(.009,.034,abs(sd.r-.125)))+(1.-smoothstep(.008,.023,abs(sd.g+.032)));
    float wear=1.-smoothstep(.006,.03,abs(sd.b+.04));
    vec3 color=base*(1.+edgeLight*.13-wear*.17);
    // Contact shade at a cut lawn and the seams along curbs.
    float greenEdge=min(min(sd.g-.04,sd.r-.103),min(sd.a-.37,sd.b-mix(.36,.064,park)));
    color*=1.-.33*grass*(1.-smoothstep(.0,.112,greenEdge));
    color*=1.-.19*marginRoad*(1.-smoothstep(.0,.07,sd.b));
    color*=1.-.13*tucked*(1.-smoothstep(.0,.045,abs(sd.r)));
    float barrier=max(max(verge,mallEdge),cycleEdge);
    float parking=(1.-smoothstep(.141,.236,substrate.r))*(1.-back);
    road=clamp((parking*(1.-roadEdge)+asphalt*(1.-park))*(1.-barrier)+inner+walk*park*(1.-cycleEdge),0.,1.);
    green=grass;
    sidewalk=clamp(1.-grass-road,0.,1.);
    margin=max(tucked,park*asphalt);
    return color;
  }
`
