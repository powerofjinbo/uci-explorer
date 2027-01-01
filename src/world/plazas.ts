import {phoenixCourt} from './phoenixCourt'
import {bioCafePatio} from './bioCafePatio'
import {jaoFigures} from './jaoFigures'
import type {Inscriptions} from './craft'
import {jaoGarden} from './jaoGarden'
import {bioStairs} from './bioStairs'
import {brandywineCourt} from './brandywineCourt'
import {jaoBridge} from './jaoBridge'
import {parkviewCourt} from './parkviewCourt'
import {steinhausCourt} from './steinhausCourt'
import {bonneyCourt} from './bonneyCourt'
import {naturalTwoCourt} from './naturalTwoCourt'
import {naturalDropCourt} from './naturalDropCourt'
import {naturalServiceCourt} from './naturalServiceCourt'
import {bisonCourt} from './bisonCourt'
import {naturalOneCourt} from './naturalOneCourt'
import {mstbCourt} from './mstbCourt'
import {kriegerCourt} from './kriegerCourt'
import {herklotzCourt} from './herklotzCourt'
import {humanitiesHallCourt} from './humanitiesHallCourt'
import {rockwellCourt} from './rockwellCourt'
import {engineeringLabCourt} from './engineeringLabCourt'
import {bioThreeCourt} from './bioThreeCourt'
import {engineeringGatewayCourt} from './engineeringGatewayCourt'
import {engineeringAnnexCourt} from './engineeringAnnexCourt'
import {beallCourt} from './beallCourt'
import {lawCourt} from './lawCourt'
import {servicesCourt} from './publicServices'
import {healthTwoCourt} from './healthTwo'
import {continuingCourt} from './continuingCourt'
import {mpaaCourt} from './mpaaCourt'
import {merageCampusCourt} from './merageCampusCourt'
import {musicMediaCourt} from './musicMediaCourt'
import {cohenTheatreCourt} from './cohenTheatreCourt'
import {athleticsCourt} from './athleticsCourt'
import {trevorCourt} from './trevorCourt'
import {artStudioCourt} from './artStudioCourt'
import {humanitiesMallCourt} from './humanitiesMallCourt'
import {athleticsGardenCourt} from './athleticsGardenCourt'
import {artsServiceCourt} from './artsServiceCourt'
import {pippinCourt} from './pippinCourt'
import {plantCourt} from './centralPlantCourt'
import {greenhouseCourt} from './greenhouseCourt'
import {crawfordPavement} from './crawfordApproaches'
import {brenEventsCourt} from './brenEventsCourt'
import {airbCourt} from './airbCourt'
import {kuciCourt} from './kuciCourt'
import {highBayCourt} from './highBayCourt'
import {rowlandEntry} from './rowlandEntry'
import {reinesPlaza} from './reinesCourt'
import {studentApproach} from './studentApproach'
import {studentCourt} from './studentCourt'
import {behaviorCourt} from './behaviorCourt'
import {oneCourt} from './ecologyOneCourt'
import {lectureCourt} from './pslhCourt'
import {croulCourt} from './croulCourt'
import {ecologyCourt} from './ecologyCourt'
import {plazaCourt} from './plazaCourt'
import {trailerCourt} from './socialTrailerCourt'
import {socialCourt} from './socialCourt'
import { pavilionCourt } from './pavilionCourt'
import { scienceCourt } from './scienceCourt'
import { isebCourt } from './isebCourt'
import { calitCourt } from './calitCourt'
import { engineeringCourt } from './ehCourt'
import { brenPlaza } from './brenPlaza'
import { engineeringPlaza } from './engineeringPlaza'
import { beds,carobBenches } from './pineCourt'
import {gatewayRamp} from './gatewayRamp'
import {libraryCartPath} from './libraryCart'
import {carts,lane} from './libraryCartPlan'
import {edge as apronEdge,lower as apronStart,lowDeck,stairSide,gatewayPaving} from './gatewayRampPlan'
import { parkEntrance } from './parkEntrance'
import { theatreCourt } from './theatreCourt'
import { forecourt } from './forecourt'
import {artsBridge} from './artsBridge'
import { mesaBridge } from './mesaBridge'
import { watsonBridge } from './watson'
import { roseCourt } from './roseCourt'
import { patio } from './patio'
import { Batch, AGGREGATE, MULCH, CONCRETE, TILES, LIGHT, type XYZ } from './mesh'
import {
  gateway,
  physical,
  heightAt,
  heightOn,
  onAxis,
  type Grade,
  type Terrace,
} from './terraces'
import { placement, type Placement } from './craft'
import { bench, bins, bikeBank } from './fixtures'
import type { Seat } from './streets'
import type { Campus } from './campus'

const ash = '#c4b7a7',
  stone = '#aaa195',
  salmon = '#c89980',
  charcoal = '#2e3b40',
  cream = '#e8e2d5'
export function deck(
  g: Batch,
  p: Placement,
  start: number,
  end: number,
  v0: number,
  v1: number,
  y: number,
  h: number,
  tint: string,
  mode = AGGREGATE,
  depth = 0
) {
  const a = p(start, y, v0),
    b = p(start, y, v1),
    c = p(end, h, v1),
    d = p(end, h, v0)
  g.quad(a, b, c, d, tint, mode)
  if (!depth) return
  const pts = [a, b, c, d]
  const down = (v: XYZ): XYZ => [v[0], v[1] - depth, v[2]]
  for (let i = 0; i < 4; i++) {
    const left = pts[i],
      right = pts[(i + 1) % 4]
    g.quad(left, down(left), down(right), right, ash, AGGREGATE)
  }
}
export function flight(
  g: Batch,
  p: Placement,
  grade: Grade,
  run: number,
  rails: number[],
  side: boolean,
  metal = charcoal
) {
  const [a, b, start, end, steps] = grade
  const step = (b - a) / steps
  const up = end > start
  for (let i = 0; i < steps; i++) {
    const x = a + i * step
    const y = heightOn(grade, x + step * 0.5)
    deck(g, p, x, x + step, -run, run, y, y, ash, AGGREGATE, 2.84)
    const front = up ? x : x + step - 0.047
    const ink = i === 0 || i === steps - 1 ? '#f4ebda' : '#ebdecb'
    deck(g, p, front, front + 0.047, -run, run, y + 0.004, y + 0.004, ink, 0)
    const lip = up ? x + 0.081 : x + step - 0.096
    deck(g, p, lip, lip + 0.018, -run, run, y + 0.004, y + 0.004, '#72675b', 0)
  }
  for (const off of rails) {
    const pos = (x: number, h: number) => p(x, start + ((end - start) * (x - a)) / (b - a) + h, off)
    const r = side ? 0.028 : 0.037
    for (let j = 0; j <= 3; j++) {
      const u = a + (b - a) * (0.052 + j * 0.298)
      g.rod(pos(u, -0.17), pos(u, 0.918), r * 0.9, metal, 6)
    }
    g.rod(pos(a, 0.911), pos(b, 0.911), r, metal, 8)
    for (const [x, h, s] of [
      [a, start, -1],
      [b, end, 1],
    ]) {
      const turn = p(x + s * 0.304, h + 0.91, off)
      g.rod(p(x, h + 0.91, off), turn, r, metal, 8)
      g.rod(turn, p(x + s * 0.304, h + 0.674, off), r, metal, 8)
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign * (run + 0.165)
    deck(g, p, a, b, z - 0.185, z + 0.185, start + 0.395, end + 0.395, cream, 0, 2.96)
    if (side) {
      deck(g, p, a, b, z - 0.155, z + 0.155, start + 0.93, end + 0.93, cream, 0, 0.155)
      for (let i = 0; i <= 4; i++) {
        const f = i * 0.25,
          u = a + (b - a) * f,
          y = start + (end - start) * f
        deck(g, p, u - 0.076, u + 0.076, z - 0.113, z + 0.113, y + 0.925, y + 0.925, cream, 0, 0.642)
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const f = (i + 0.5) / 3,
          x = a + f * (b - a)
        const y = start + f * (end - start)
        deck(g, p, x - 0.08, x + 0.08, z - 0.081, z + 0.081, y + 0.404, y + 0.404, cream, LIGHT)
      }
    }
  }
}

function surface(g: Batch, t: Terrace) {
  const theta = Math.atan2(t.s, t.c)
  const f = placement(t.x, 0, t.z, theta)
  const isGateway = t === gateway
  for (const grade of t.segments) {
    const [a, b, h0, h1, count, extent] = grade
    const shoulder=isGateway&&((a>=175.8&&a<185.7)||(a>=227.5&&a<234.5))
    const half=shoulder?8.01:extent
    if(isGateway&&a===apronStart){
      // The study hall side is a sloping court with a ramp and a bank.
      deck(g,f,a,apronEdge,stairSide,-stairSide,h0,lowDeck(apronEdge),'#cabaa7',AGGREGATE,3.5)
      deck(g,f,apronEdge,b,-half,half,lowDeck(apronEdge),h1,'#cabaa7',AGGREGATE,3.5)
      continue
    }
    if(isGateway&&a===185.7){
      deck(g,f,a,b,-half,lane.near,h0,h1,'#cabaa7',AGGREGATE,3.5)
      continue
    }
    if (count) {
      const w = isGateway ? (a > 265 ? 15.24 : 7.66) : 5.73
      const rails = isGateway ? (a > 265 ? [-10.7, 10.7] : [-4.55, 4.55]) : [-2.6, 2.6]
      flight(g, f, grade, w, rails, false, isGateway ? charcoal : '#653c36')
      if (!shoulder&&half > w + 0.28) {
        for (const sign of [-1, 1]) {
          const z0 = sign * (w + 0.3),
            z1 = sign * half
          deck(g, f, a, b, Math.min(z0, z1), Math.max(z0, z1), h0, h1, stone, AGGREGATE, 3)
        }
      }
    } else {
      deck(
        g,
        f,
        a,
        b,
        -half,
        half,
        h0,
        h1,
        isGateway ? (a < 175 || a >= 280 ? salmon : '#cabaa7') : '#d4c6ad',
        AGGREGATE,
        3.5
      )
    }
  }
  return { theta, f }
}

function gatewayPlaza(g: Batch, seats: Seat[]) {
  const t = gateway,
    { theta, f } = surface(g, t)
  gatewayRamp(g)
  libraryCartPath(g)
  const floor = (u: number) => heightAt(t, u)
  const slab = (u: number, v: number, w: number, d: number, color: string, m = AGGREGATE, dy = 0.011) => {
    const a = u - w * 0.5,
      b = u + w * 0.5
    deck(g, f, a, b, v - d * 0.5, v + d * 0.5, floor(a) + dy, floor(b) + dy, color, m)
  }
  const frame = g.frame(t.x, 0, t.z, theta)
  for (const [u, v, w] of [
    [164.3, 0, 7.68],
    [158.1, 0, 7.68],
    [170.48, 0, 7.68],
    [164.3, 7.64, 4.66],
    [158.1, 7.64, 4.66],
    [170.48, 7.64, 4.66],
    [164.3, -7.64, 4.66],
    [158.1, -7.64, 4.66],
    [170.48, -7.64, 4.66],
  ]) {
    const tile = u === 164.3 && v === 0
    slab(u, v, 4.66, w, tile ? '#ab6549' : '#877f72', tile ? TILES : AGGREGATE)
  }
  for (const sign of [-1, 1]) {
    // The terrace continues on either side of the first eight steps.
    const side=(u0:number,u1:number,a:number,b:number,y:number,h:number,c:string,m=AGGREGATE,d=0)=>
       deck(g,f,u0,u1,sign===1?a:-b,sign===1?b:-a,y,h,c,m,d)
    side(175.8,180.389,7.973,sign<0?16.81:lane.near,1.76,1.76,salmon,AGGREGATE,2.054)
    for(const [k,b]of beds.entries()){
      if(k===1)continue
      const wall=k?'#b6af9c':'#b5a995'
      for(let i=1;i<b.u.length;i++){
        const u=b.u[i-1],w=b.u[i],low=b.h[i-1],high=b.h[i]
        side(u,w,b.v0,b.v1,low-.029,high-.029,wall,AGGREGATE,3.21)
        side(u,w,b.v0+.105,b.v1-.122,low,high,'#806148',MULCH)
        for(const v of [b.v0,b.v1]){
          side(u,w,v-.12,v+.12,low+.102,high+.102,'#d1c8bd',CONCRETE,.357)
          side(u,w,v-.124,v+.124,low+.118,high+.118,'#e0d5c5',CONCRETE,.039)
        }
      }
      for(const i of [0,b.u.length-1]){
        const u=b.u[i],h=b.h[i]
        side(u-.124,u+.124,b.v0-.095,b.v1+.095,h+.119,h+.119,'#d1c4ae',CONCRETE,.289)
      }
    }
    // Short concrete seats alternate with the arms of the curved stair.
    for(const v of sign>0?[10.398,12.704,15.006]:[13.429]){
      const [x,z]=onAxis(t,179.886,sign*v)
      bench(g,seats,x,1.76,z,theta-Math.PI/2,true)
    }
    if(sign>0)bins(g,f(174.705,1.76,9.511),theta+Math.PI*.5)
  }
  bikeBank(g,f(169.55,1.76,15.79),theta,9)
  bikeBank(g,f(176.13,1.76,15.73),theta,5)
  for (let i = 0; i < 7; i++) {
    const act = 188.98 + i * 5.52
    for (const v of [-9.05, 0, 9.05]) slab(act, v, 4.78, v === 0 ? 7.12 : 5.5, i % 2 ? '#a69886' : '#9c9285')
  }
  for (const u of [198, 204, 210, 216]) {
    for (const v of [-10.8, -4.7, 4.7, 10.8]) {
      if (v === 10.8 && (u === 204 || u === 210)) continue
      frame(u, floor(u) + 0.005, v, 1.64, 0.05, 1.64, '#988569', AGGREGATE)
      frame(u, floor(u) + 0.023, v, 1.445, 0.036, 1.445, '#715740', MULCH)
    }
  }
  for(const [u,v]of carobBenches){
    const [x,z]=onAxis(t,u,v)
    bench(g,seats,x,floor(u),z,theta+(v<0?Math.PI:0))
  }
  bikeBank(g,f(205.373,4.341,-13.749),theta,16)
  bikeBank(g,f(218.618,4.315,14.006),theta,12)
  bikeBank(g,f(186.871,4.358,13.437),theta-Math.PI*.5,5)
  bins(g,f(197.139,4.342,14.89),theta+.14)
  bins(g,f(187.633,4.337,-11.665),theta-.06)
  for (const u of [249, 267]) {
    for (const v of [-18, -6.5, 8, 20.5]) {
      const pad=gatewayPaving.level(u,v)??carts.level(u,v)??floor(u)
      frame(u, pad + 0.018, v, 4.06, 0.086, 4.06, '#a69c82', AGGREGATE)
      frame(u, pad + 0.049, v, 3.866, 0.068, 3.866, '#667943', AGGREGATE)
    }
  }
  for (let i = 0; i < 8; i++) {
    const v = -20.28 + i * 5.8
    slab(258.3, v, 7.46, 4.95, '#a18f7d')
  }
  for (const u of [240.09, 245.2, 253.4, 263.1, 271.22]) {
    const start=u<=apronEdge?stairSide:-24.36
    const end=u<=apronEdge?-stairSide:24.36
    slab(u, (start+end)*.5, 0.45, end-start, '#bf896d')
  }
  for (const sign of [-1, 1]) {
    // Rose-tinted strip against the planters, with an uncoloured curb.
    slab(272.148, 19.986 * sign, 2.035, 9.028, '#b28273', CONCRETE, 0.017)
    slab(273.48, 19.986 * sign, 0.629, 9.028, '#9c9a93', CONCRETE, 0.038)
    frame(273.566, 3.072, 19.986 * sign, 0.553, 0.121, 9.015, '#a6a49c', CONCRETE)
    bins(g, f(272.3, 3.02, 13.25 * sign), theta)
  }
  for (const u of [285.83, 291.92]) {
    for (let j = -2; j <= 2; j++) slab(u, j * 5.55, 4.9, 4.67, '#9b8c7c')
  }
  for (const sign of [-1, 1]) {
    bikeBank(g, f(288.75, 0.669, sign * 15.72), theta, 11)
    if (sign > 0) bins(g, f(294.1, 0.592, 11.7), theta)
  }
}

function physicsPlaza(g: Batch, seats: Seat[]) {
  const t = physical,
    { f, theta } = surface(g, t),
    b = g.frame(t.x, 0, t.z, theta)
  const h = heightAt(t, 0)
  reinesPlaza(g,f)
  b(0, h - 0.094, 0, 14, 0.365, 14, '#ac684f', TILES)
  for (const side of [-1, 1]) {
    b(12.06, 10.335, side * 5.54, 0.496, 0.18, 10.89, ash, AGGREGATE)
    for (let i = 0; i < 4; i++) b(12.04, 10.116, side * (1.15 + 2.85 * i), 0.33, 0.641, 0.41, ash)
    const [x, z] = onAxis(t, 11.08, side * 8)
    bench(g, seats, x, 9.86, z, theta + Math.PI / 2, true)
    bins(g, f(side < 0 ? -11.213 : -13.35, 10.085, side * 7.12), theta)
    bikeBank(g, f(10.49, 9.857, side * 5.18), theta + Math.PI / 2, 10)
  }
  bikeBank(g, f(-3.8, 10.012, 10.72), theta, 13)
  rowlandEntry(g)
  for (const u of [-35.1, -45.6, -56.2, -66.65]) {
    b(u, 14.664, 9.03, 4.447, 0.11, 4.417, '#bead9b', AGGREGATE)
    b(u, 14.706, 9.03, 4.141, 0.084, 4.092, '#765e45', MULCH)
    const [x, z] = onAxis(t, u - 2.5, 6.76)
    bench(g, seats, x, 14.66, z, theta + Math.PI)
  }
  patio(g)
}
// Keep the opaque geometry identical for the renderer and the offline
// bake. Only the renderer keeps the separate clear balustrade film.
export function plazas(world: Campus, g: Batch, seats: Seat[], film = new Batch(), tablets?:Inscriptions) {
  engineeringPlaza(g,flight)
  brenPlaza(g,flight)
  engineeringCourt(g,flight)
  calitCourt(g,flight)
  isebCourt(g,seats)
  scienceCourt(g)
  pavilionCourt(g)
  socialCourt(g)
  trailerCourt(g)
  plazaCourt(g)
  ecologyCourt(g)
  studentCourt(g,world)
  studentApproach(g,world)
  oneCourt(g)
  croulCourt(g,seats)
  lectureCourt(g)
  highBayCourt(g)
  kuciCourt(g)
  airbCourt(g)
  brenEventsCourt(g)
  crawfordPavement(g)
  plantCourt(g)
  greenhouseCourt(g)
  artsServiceCourt(g)
  athleticsGardenCourt(g)
  humanitiesMallCourt(g)
  artStudioCourt(g,seats)
  bioCafePatio(g)
  phoenixCourt(g)
  bioStairs(g,film)
  brandywineCourt(g,film)
  trevorCourt(g,film)
  athleticsCourt(g)
  cohenTheatreCourt(g)
  musicMediaCourt(g)
  servicesCourt(g)
  healthTwoCourt(g)
  continuingCourt(g)
  mpaaCourt(g)
  lawCourt(g)
  merageCampusCourt(g,film)
  beallCourt(g,seats)
  engineeringAnnexCourt(g)
  engineeringGatewayCourt(g,film)
  bioThreeCourt(g)
  engineeringLabCourt(g)
  rockwellCourt(g)
  humanitiesHallCourt(g)
  herklotzCourt(g)
  kriegerCourt(g)
  mstbCourt(g)
  bisonCourt(g)
  pippinCourt(g,tablets)
  naturalServiceCourt(g)
  naturalDropCourt(g,tablets)
  naturalOneCourt(g)
  naturalTwoCourt(g)
  bonneyCourt(g)
  steinhausCourt(g)
  parkviewCourt(g)
  behaviorCourt(g,seats)
  gatewayPlaza(g, seats)
  parkEntrance(g,world,seats)
  physicsPlaza(g, seats)
  roseCourt(g, world)
  watsonBridge(world, g)
  artsBridge(g)
  jaoBridge(g,world)
  jaoGarden(g,tablets,world)
  jaoFigures(g)
  mesaBridge(world,g)
  forecourt(world, g, seats)
  theatreCourt(world, g)
  // The approach to each elevated terrace rejoins the original contour.
  for (const t of [gateway, physical]) {
    const theta = Math.atan2(t.s, t.c)
    const p = placement(t.x, 0, t.z, theta)
    for (const [u, sign, width] of [
      [t.segments[0][0], -1, t.segments[0][5]],
      [t.segments.at(-1)![1], 1, t.segments.at(-1)![5]],
    ]) {
      if(t===gateway&&sign<0)continue
      for (let j = -width; j < width; j += 1) {
        const k = Math.min(width, j + 1),
          h = heightAt(t, u)
        const x = u + sign * 3.1
        const a = p(u, h - 0.001, j),
          b = p(u, h - 0.001, k),
          c = p(x, world.ground(...onAxis(t, x, k)) - 0.06, k),
          d = p(x, world.ground(...onAxis(t, x, j)) - 0.06, j)
        if (sign > 0) g.quad(a, b, c, d, ash, AGGREGATE)
        else g.quad(b, a, d, c, ash, AGGREGATE)
      }
    }
  }
}
