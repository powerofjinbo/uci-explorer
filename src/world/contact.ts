import {cafeTables,chairAngle} from './studentCafe'
import {studentMainGrid,plan} from './surveySites'
import {serviceContact} from './studentDelivery'
import {socialMulch} from './socialGarden'
import {Habit} from './species'
import {bankPlants} from './flowerBanks'
import { roseU, roseV, clipped, tablet } from './roseLayout'
import { pots, hedged, cafe, waiting, bay } from './centreSite'
import { courtPots, plantedEnds, deliveries } from './courtSites'
import { figRow, canopies, planters, roses } from './gardenSites'
import * as T from 'three'
import type { Campus } from './campus'
import type { Luminaire } from './siteField'
import { canvas, stroke, trace } from './paint'
import type { Seat } from './streets'
import { flagSites, offsite, officePiers, onAxis, physical, via } from './terraces'
import { local } from './mesh'

export const contactUniforms = {
  contactMap: { value: new T.Texture() },
  contactCentre: { value: new T.Vector2(1e6, 1e6) },
}

export const contactFunctions = `
uniform sampler2D contactMap;
uniform vec2 contactCentre;
vec3 contactField(vec2 p) {
  vec2 uv=(p-contactCentre)/136.;
  float keep=1.-smoothstep(.335,.495,max(abs(uv.x),abs(uv.y)));
  return mix(vec3(1.,0.,0.),texture2D(contactMap,vec2(.5)+uv).rgb,keep);
}
float contactAt(vec2 p){return contactField(p).r;}
`

// Soft skylight occlusion at a finer scale than the one-metre site survey.
// The texture is locked to the ground, including when the camera is zoomed.
// It complements the sun shadow and the screen-space occlusion of moving objects.
export class ContactField {
  private c: CanvasRenderingContext2D
  private tex: T.CanvasTexture
  private pad: HTMLCanvasElement
  private roots: HTMLCanvasElement
  private litter: HTMLCanvasElement
  constructor(
    private world: Campus,
    private lamps: Luminaire[],
    private seats: Seat[],
    small: boolean
  ) {
    this.c = canvas(small ? 768 : 1536)
    this.tex = new T.CanvasTexture(this.c.canvas)
    this.tex.flipY = false
    this.tex.generateMipmaps = false
    this.tex.minFilter = T.LinearFilter
    contactUniforms.contactMap.value = this.tex
    const c = canvas(96)
    const fog = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [s, k] of [
      [0, 1],
      [0.17, 0.939],
      [0.38, 0.62],
      [0.62, 0.234],
      [0.81, 0.061],
      [1, 0],
    ])
      fog.addColorStop(s, 'rgba(0,0,0,' + k + ')')
    c.fillStyle = fog
    c.fillRect(0, 0, 96, 96)
    this.pad = c.canvas
    const channel=(color:string)=>{
      const result=canvas(96)
      result.drawImage(this.pad,0,0)
      result.globalCompositeOperation='source-in'
      result.fillStyle=color
      result.fillRect(0,0,96,96)
      return result.canvas
    }
    this.roots=channel('#00ff00')
    this.litter=channel('#0000ff')
  }
  update(x: number, z: number) {
    const center = contactUniforms.contactCentre.value
    const x0 = Math.round(x / 24) * 24,
      z0 = Math.round(z / 24) * 24
    if (center.x === x0 && center.y === z0) return
    center.set(x0, z0)
    const c = this.c,
      res = c.canvas.width
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalAlpha = 1
    // R is skylight visibility. Add two independent, soft masks for
    // bare roots (G) and the much broader fall of leaf litter (B).
    c.globalCompositeOperation='source-over'
    c.fillStyle = '#ff0000'
    c.fillRect(0, 0, res, res)
    c.scale(res / 136, res / 136)
    c.translate(68 - x0, 68 - z0)
    c.lineJoin = c.lineCap = 'round'
    for (const { x, z, p, holes } of this.world.data.buildings) {
      if (Math.abs(x - x0) > 176 || Math.abs(z - z0) > 176) continue
      for (const shape of [p, ...holes]) {
        trace(c, shape, true)
        stroke(c, '#00000014', 13.2)
        stroke(c, '#00000018', 7.4)
        stroke(c, '#00000017', 3.8)
        stroke(c, '#0000001b', 1.77)
        stroke(c, '#0000002c', 0.655)
        stroke(c, '#00000047', 0.195)
      }
    }
    const blob = (x: number, z: number, rx: number, rz: number, theta: number, opacity: number, stamp=this.pad) => {
      if (Math.abs(x - x0) > 68 + rx + rz || Math.abs(z - z0) > 68 + rx + rz) return
      c.save()
      c.translate(x, z)
      if (theta) c.rotate(theta)
      c.globalAlpha = opacity
      c.drawImage(stamp, -rx, -rz, 2 * rx, 2 * rz)
      c.restore()
    }
    const trees=[...this.world.data.trees, ...figRow].filter(
      ([x,z])=>Math.abs(x-x0)<92&&Math.abs(z-z0)<92
    )
    for (const [x,z,h,kind,w,d,angle,,dbh] of trees) {
      if (Math.abs(x - x0) > 92 || Math.abs(z - z0) > 92) continue
      const r = w ?? h * 0.825
      const h0 = Math.max(.222,dbh ? dbh*.00962 : r*.055)
      blob(x, z, r * 0.723, (d ?? r) * 0.723, angle ?? 0, kind === 'palm' ? 0.113 : 0.252)
      blob(x, z, h0 * 3.1, h0 * 3.1, 0, 0.374)
      blob(x, z, h0 * 1.63, h0 * 1.63, 0, 0.785)
    }
    for(const p of bankPlants) {
       if(p.elevated)continue
       blob(p.x,p.z,p.w*.779,p.d*.779,p.yaw,.453)
       blob(p.x,p.z,p.w*.373,p.d*.373,p.yaw,.547)
    }
    for (const { x, z, yaw } of this.seats) {
      if (Math.abs(x - x0) > 71 || Math.abs(z - z0) > 71) continue
      blob(x, z, 1.95, 0.886, yaw, 0.511)
      const f = local(x, z, yaw)
      for (const i of [-1, 1]) {
        const [a, b] = f(i * 0.712, 0)
        blob(a, b, 0.68, 0.62, yaw, 0.446)
        blob(a, b, 0.24, 0.355, yaw, 0.698)
      }
    }
    blob(...via(roseU, roseV), 2.12, 2.12, 0, 0.56)
    blob(...via(roseU, roseV), 1.65, 1.65, 0, 0.94)
    blob(...via(roseU + tablet[0], roseV + tablet[1]), 0.72, 0.557, 1.31, 0.82)
    for (const edge of clipped) {
      for (let i = 1; i < edge.length; i++) {
        const [a, b] = edge[i - 1],
          [u, v] = edge[i]
        const n = Math.ceil(Math.hypot(a - u, b - v) / 0.568)
        for (let j = 0; j <= n; j++)
          blob(...via(roseU + a + ((u - a) * j) / n, roseV + b + ((v - b) * j) / n), 1.16, 1.16, 0, 0.512)
      }
    }
    for (const [u, v, x, z, w] of hedged) {
      const count = Math.ceil(Math.hypot(x - u, z - v) / 0.74)
      for (let i = 0; i < count; i++)
        blob(
          ...via(u + ((x - u) * (i + 0.5)) / count, v + ((z - v) * (i + 0.5)) / count),
          w * 1.24,
          w * 1.24,
          0,
          0.68
        )
    }
    for (const [u, v] of cafe) blob(...via(u, v), 1.54, 1.54, 0, 0.53)
    for (const v of waiting) blob(...via(bay(v), v), 3.87, 1.31, 0.642, 0.647)
    for (const [u, v] of [...courtPots, ...pots]) {
      blob(...via(u, v), 1.23, 1.23, 0, 0.56)
      blob(...via(u, v), 0.813, 0.813, 0, 0.78)
    }
    for (const [u, a, b] of plantedEnds) {
      for (let i = 0; i < 16; i++)
        blob(...via(u + 0.726, a + ((b - a) * (i + 0.5)) / 16), 1.626, 0.844, -0.929, 0.773)
    }
    serviceContact(blob)
    for(const [a,b] of cafeTables){
      const [x,z]=plan(studentMainGrid,a,b)
      if(Math.abs(x-x0)>71||Math.abs(z-z0)>71)continue
      const yaw=studentMainGrid.angle+chairAngle(a,b),p=local(x,z,yaw)
      blob(x,z,1.116,.697,yaw,.354)
      blob(x,z,.457,.457,0,.917)
      for(const s of [-1,1]){
        blob(...p(s*.694,0),.446,.436,yaw,.497)
        for(const v of [-.223,.223])for(const u of [.489,.885])
          blob(...p(s*u,v),.112,.093,yaw,.658)
      }
    }
    for (const d of deliveries) {
      blob(...via(d.u, d.v), 0.779, 0.596, d.yaw, 0.61)
      blob(...via(d.u, d.v), 0.548, 0.448, d.yaw, 0.79)
    }
    for (const [x, z] of flagSites) {
      blob(x, z, 0.832, 0.832, 0, 0.58)
      blob(x, z, 0.466, 0.466, 0, 0.92)
    }
    for (const v of officePiers) {
      blob(...offsite(-35.19, v), 1.137, 1.137, 0, 0.46)
      blob(...offsite(-35.19, v), 0.624, 0.624, 0, 0.88)
    }
    for (const u of [-1, 1]) {
      for (let j = 0; j < 8; j++)
        blob(...offsite(-20.183 + j * 6.293, 1.317 + u * 22.42), 0.945, 0.853, 0, 0.73)
    }
    for (const { x, z } of this.lamps) {
      blob(x, z, 0.75, 0.75, 0, 0.434)
      blob(x, z, 0.33, 0.33, 0, 0.706)
    }
    for (const u of [174.8, 272.3, 294.1]) {
      for (const k of [-1, 1])
        blob(...via(u, k * (u < 200 ? 8.16 : u < 280 ? 13.25 : 11.7)), 1.41, 0.913, -0.929, 0.61)
    }
    for (const u of planters) blob(...onAxis(physical, u, -4.12), 2.45, 2.45, 0, 0.647)
    for (const [u, v] of canopies) {
      const [x, z] = onAxis(physical, u, v)
      blob(x, z, 3.808, 3.808, 0, 0.396)
      blob(x, z, 1.53, 1.53, 0, 0.455)
      blob(x, z, 0.592, 0.592, 0, 0.567)
    }
    // A portico blocks skylight even when the late sun reaches underneath.
    const [cx, cz] = onAxis(physical, -43.612, 42.969)
    blob(cx, cz, 29.61, 29.61, 0, 0.796)
    for (let i = 0; i < 30; i++) {
      const a = 2.695 + i * 0.068
      const spot = (r: number) => onAxis(physical, -43.612 + r * Math.cos(a), 42.969 + r * Math.sin(a))
      blob(...spot(15.588), 7.33, 7.33, 0, 0.208)
      if (i % 5 === 0) {
        blob(...spot(20.666), 2.02, 2.02, 0, 0.426)
        blob(...spot(20.666), 1.055, 1.055, 0, 0.769)
      }
    }
    blob(...onAxis(physical, roses.u, roses.v), 4.513, 4.513, 0, 0.437)
    for (const k of [-1, 1]) {
      blob(...onAxis(physical, k < 0 ? -11.213 : -13.35, k * 7.12), 1.36, 0.92, -0.891, 0.71)
      for (let j = -3; j <= 3; j++) {
        blob(...onAxis(physical, k * 3.377, j), 1.07, 1.16, 0, 0.312)
        blob(...onAxis(physical, j, k * 3.377), 1.07, 1.16, 0, 0.312)
      }
    }
    c.globalCompositeOperation='lighter'
    if(x0>111&&x0<380&&z0> -156&&z0<128)socialMulch(c)
    for (const [x,z,h,kind,w,d,angle,form,dbh] of trees) {
      const r=w??h*.825,rx=d??r
      const thick=dbh?dbh*.01:h*.039
      const fig=form===Habit.Fig
      const width=Math.min(r*.532,Math.max(.783,thick*(fig?3.98:2.437)+.579))
      blob(x,z,width,width*.941,angle??0,.964,this.roots)
      blob(x,z,r*.716,rx*.722,angle??0,kind==='palm'?.121:fig?.881:.662,this.litter)
    }
    for(const p of bankPlants)if(!p.elevated)blob(p.x,p.z,p.w*.758,p.d*.753,p.yaw,.868,this.roots)
    c.globalCompositeOperation='source-over'
    this.tex.needsUpdate = true
  }
}
