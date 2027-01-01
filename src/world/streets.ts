import {mesaLamp,mesaRoadPaint} from './mpsStreet'
import {mpsBridgeId} from './mpsBridgeSite'
import {gatewayLanterns} from './engineeringGatewayFurnishings'
import {engineeringGatewayGrid,sspsGrid,universityClubGrid} from './surveySites'
import {pereiraPaint} from './studentStreet'
import {aquaticsId} from './aquaticsPlan'
import {plazaWater} from './plazaSite'
import {socialLamps} from './socialGarden'
import {plan,rockwellGrid,naturalOneGrid,mstbGrid,quresheyGrid,parkviewGrid,socialGrid,behaviorGrid,studentGrid,metric} from './surveySites'
import {laneMarkings} from './innerRing'
import {artsBridgeID} from './artsBridgeSite'
import {dceBridgeID} from './studentHealthBridgePlan'
import { mesaID } from './mesaSite'
import { nearWatson, onWatson, axes } from './watsonSite'
import { gardenLights } from './pineCourt'
import { arrival } from './arrival'
import { lanterns as centreLanterns } from './centreSite'
import { Neighbours } from './lampPosts'
import { infinityFountain } from './infinity'
import { Inscriptions } from './craft'
import { plazas } from './plazas'
import { parkFurniture } from './parkFurniture'
import { parkLamps } from './parkSurvey'
import { bench } from './fixtures'
import { standards } from './flags'
import { via, offsite, officeEntrance, paved } from './terraces'
import { type Luminaire } from './siteField'
import * as T from 'three'
import {
  Campus,
  type Point,
  TAU,
  nearestOnLine,
  sampleLine,
  pick,
  random,
  bearing,
} from './campus'
import { serviceFleet } from './studentDelivery'
import { Batch, GLASS, local, type XYZ } from './mesh'
import { canvas, rectangle } from './paint'
import type { Guide, Place } from '../content/guide'

const metal = '#465159',
  gold = '#ffbf35',
  blue = '#155393',
  stone = '#d8c6aa',
  white = '#faf2da'
export type Seat = Point & { yaw: number; y: number }

// A high-resolution edge and lane stripe for the streets on the tour.
// These triangles sit on the same two terrain triangles used by the vehicle.
function roadPaint(world: Campus, group: T.Group) {
  const main = new Set([
    'California Avenue',
    'East Peltason Drive',
    'West Peltason Drive',
    'Campus Drive',
    'Anteater Drive',
  ])
  const g = new Batch()
  const cross = new Map<string, Set<string>>()
  const streets = world.data.paths.filter((p) => p.k === 'street' && p.n)
  for (const road of streets)
    for (let i = 0; i < road.p.length; i += 2) {
      const key = road.p[i] + ' ' + road.p[i + 1]
      if (!cross.has(key)) cross.set(key, new Set())
      cross.get(key)!.add(road.n!)
    }
  for (const p of streets) {
    if (!p.n || !main.has(p.n) || p.w < 7.5) continue
    const total = nearestOnLine(0, 0, p.p).len
    const junction = (i: number) => (cross.get(p.p[i] + ' ' + p.p[i + 1])?.size ?? 0) > 1
    const start = junction(0) ? 5 : 0,
      end = junction(p.p.length - 2) ? total - 5 : total
    if (end <= start) continue
    const n = Math.ceil((end - start) / 1.84)
    const row = (i: number) => {
      const d = start + ((end - start) * i) / n
      const q = sampleLine(p.p, d)
      const a = sampleLine(p.p, Math.max(0, d - 0.53)),
        b = sampleLine(p.p, Math.min(total, d + 0.53))
      const f = local(q.x, q.z, Math.atan2(b.z - a.z, b.x - a.x))
      return (v: number): XYZ => {
        const [x, z] = f(0, v)
        return [x, world.ground(x, z) + 0.027, z]
      }
    }
    let a = row(0)
    for (let i = 0; i < n; i++) {
      const b = row(i + 1)
      for (const sign of [-1, 1]) {
        const c = (p.w / 2 - 0.45) * sign
        g.quad(a(c - 0.075), a(c + 0.075), b(c + 0.075), b(c - 0.075), '#f6f1da')
      }
      if (i % 5 < 2) g.quad(a(-0.098), a(0.098), b(0.098), b(-0.098), '#fff0b0')
      a = b
    }
  }
  pereiraPaint(world,g)
  if(world.bridges.some(b=>b.id===mpsBridgeId))mesaRoadPaint(world,g)
  chunks(
    g,
    new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 }),
    group,
    false
  )
}

function bridges(world: Campus, g: Batch) {
  const roads = world.data.paths.filter((p) => p.k === 'street')
  for (const b of world.bridges) {
    if (onWatson(b.id)||b.id===dceBridgeID||b.id===mesaID||b.id===artsBridgeID||b.id===mpsBridgeId) continue
    const count = Math.ceil(b.len / 2.15)
    const side = (i: number) => {
      const d = (b.len * i) / count
      const { x, z, theta } = sampleLine(b.p, d),
        f = local(x, z, theta)
      const h = Math.max(b.height(d), world.ground(x, z) + 0.06)
      return (off: number, rise: number): XYZ => {
        const [a, c] = f(0, off)
        return [a, h + rise, c]
      }
    }
    const r = b.w * 0.5
    for (let j = 0; j < count; j++) {
      const a = side(j),
        c = side(j + 1)
      g.quad(a(-r, 0), a(r, 0), c(r, 0), c(-r, 0), '#d6c6ad')
      g.quad(a(-r, -0.67), c(-r, -0.67), c(r, -0.67), a(r, -0.67), '#928c86')
      for (const s of [-1, 1]) {
        g.quad(a(r * s, 0), a(r * s, -0.67), c(r * s, -0.67), c(r * s, 0), '#c3b198')
        const off = (r - 0.08) * s
        const rail = '#636666'
        g.rod(a(off, 0), a(off, 1.24), 0.064, rail, 5)
        for (const y of [0.18, 0.55, 0.89, 1.22])
          g.rod(a(off, y), c(off, y), y === 1.22 ? 0.061 : 0.026, rail, 5)
        if (j % 9 === 5) {
          const [x, y, z] = c(r * s * 0.66, 0),
            floor = world.ground(x, z) - 0.65
          if (roads.some((p) => nearestOnLine(x, z, p.p).distance < p.w * 0.5 + 1.8)) continue
          if (y - floor > 1.1) g.cylinder(x, floor, z, 0.415, y - floor - 0.4, '#cabead', 9, 0.61)
        }
      }
    }
  }
}

function pathNear(world: Campus, x: number, z: number) {
  let d = 50,
    yaw = 0
  for (const p of world.data.paths) {
    if (p.k === 'street' || p.k === 'road' || Math.abs(p.p[0] - x) > 130 || Math.abs(p.p[1] - z) > 130)
      continue
    const q = nearestOnLine(x, z, p.p)
    if (q.distance < d) {
      d = q.distance
      yaw = bearing({ x, z }, q)
    }
  }
  return yaw
}
function benches(world: Campus, g: Batch) {
  const places: Seat[] = []
  parkFurniture(world,g,places)
  for (const [x, z] of world.data.benches) {
    if(Math.hypot(x,z)<180)continue
    if (!world.free(x, z, 0.7)) continue
    if (paved(x, z) != null) continue
    const yaw = pathNear(world, x, z)
    bench(g, places, x, world.deck(x, z), z, yaw)
  }
  return places
}

function pool(world: Campus, g: Batch) {
  for (const a of world.data.areas) {
    if (!a.r) continue
    const { x, z, w, d, theta } = rectangle(a.r)
    const y = world.ground(x, z)
    if (a.k === 'tennis' || a.k === 'volleyball' || a.k === 'pickleball') {
      const f = local(x, z, theta)
      const pos = (t: number, h: number): XYZ => {
        const [x, z] = f(0, t)
        return [x, world.ground(x, z) + h, z]
      }
      const h = a.k === 'volleyball' ? 2.3 : 0.94
      for (const s of [-1, 1])
        g.rod(pos(s * (d / 2 + 0.4), 0), pos(s * (d / 2 + 0.4), h + 0.1), 0.053, metal, 6)
      for (let j = 0; j < 7; j++)
        g.rod(
          pos(-d / 2 - 0.4, h - j * 0.12),
          pos(d / 2 + 0.4, h - j * 0.12),
          j === 0 ? 0.028 : 0.0065,
          j === 0 ? white : metal,
          4
        )
    } else if (a.k === 'fountain') {
      if(a.id===plazaWater)continue
      if (a.id === 469369161) {
        infinityFountain(g)
        continue
      }
      const frame = g.frame(x, y, z, theta)
      const f = local(x, z, theta)
      for (let s = -1; s <= 1; s += 2) {
        frame(0, 0.14, (s * d) / 2, w + 0.52, 0.68, 0.52, stone)
        frame((s * w) / 2, 0.14, 0, 0.52, 0.68, d, stone)
      }
      frame(0, 0.187, 0, w, 0.24, d, '#58a4ab')
      {
        for (let j = 0; j < 9; j++) {
          const [a, b] = f(0.52 * Math.sin((j * TAU) / 9), 0.52 * Math.cos((j * TAU) / 9))
          g.rod([x, y + 0.36, z], [a, y + 1.56, b], 0.048, '#bcdfed', 6, 0.027)
        }
      }
    } else if (a.k === 'pool' && a.id!==aquaticsId && w > 22 && d > 12 && a.p.length <= 16) {
      const f = local(x, z, theta)
      for (let i = -d / 2 + 2.6; i < d / 2 - 0.8; i += 2.55) {
        const a = f(-w / 2, i),
          b = f(w / 2, i)
        g.rod(
          [a[0], world.ground(...a) + 0.06, a[1]],
          [b[0], world.ground(...b) + 0.06, b[1]],
          0.042,
          '#fff1ca'
        )
      }
    }
  }
}

// A single small texture sheet for both sides of campus wayfinding signs.
function signs(world: Campus, guide: Guide, parent: T.Group) {
  const ctx = canvas(2048, 2048)
  const g = new Batch()
  const entries = guide.stops.filter(
    (p) =>
      p.building ||
      [
        'park',
        'ring',
        'arc',
        'middle-earth',
        'mesa',
        'brandywine',
        'hill',
        'esports',
        'ballpark',
        'stadium',
        'jao',
        'arts-plaza',
        'anteatery',
      ].includes(p.id)
  )
  let index = 0
  function panel(x: number, z: number, theta: number, p: Place | undefined, y: number, h: number, w: number) {
    const f = local(x, z, theta)
    const u = (index % 4) * 512,
      v = Math.floor(index / 4) * 128
    ctx.fillStyle = '#0d4277'
    ctx.fillRect(u, v, 512, 128)
    ctx.fillStyle = '#ffcc41'
    ctx.fillRect(u, v, 10, 128)
    ctx.font = '800 28px "Manrope Variable",sans-serif'
    ctx.fillText('UC IRVINE', u + 31, v + 41)
    if (p?.no) {
      ctx.textAlign = 'right'
      ctx.fillText(p.no, u + 483, v + 41)
      ctx.textAlign = 'left'
    }
    ctx.fillStyle = 'white'
    ctx.font = '800 49px "Manrope Variable",sans-serif'
    ctx.fillText(p ? p.short : 'Ring Road', u + 28, v + 103, 455)
    for (const s of [-1, 1]) {
      const a = f(-w * 0.5 * s, 0.04 * s),
        b = f(w * 0.5 * s, 0.04 * s)
      g.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], '#ffffff')
      const x0 = (u + 1) / 2048,
        x1 = (u + 511) / 2048,
        y0 = 1 - (v + 127) / 2048,
        y1 = 1 - (v + 1) / 2048
      g.mapUV(x0, y0, x1, y0, x1, y1, x0, y1)
    }
    index++
  }
  const frame = new Batch()
  for (const p of entries) {
    if (['400', '401', '111', '1', '308', '311', '323', '519', '520', '600', '605', '103'].includes(p.no ?? '') || ['park', 'ring', 'utc', 'jao', 'brandywine'].includes(p.id)) continue
    const yaw = bearing(p.entry, p)
    const theta = -yaw
    const offset = local(p.entry.x, p.entry.z, theta)
    const a = [offset(-4, -7.5), offset(4, -7.5), offset(-4, -4), offset(4, -4)].find(
      ([x, z]) => paved(x, z) == null && world.free(x, z, 1.75) && !guide.nearest({ x, z }, 3.5)
    )
    if (!a) continue
    const [x, z] = a,
      y = world.deck(x, z)
    const base = frame.frame(x, y, z, theta)
    base(0, 0.94, 0, 3.09, 0.82, 0.074, blue)
    for (const s of [-1, 1]) base(1.185 * s, 0.136, 0, 0.092, 0.87, 0.071, metal)
    panel(x, z, theta, p, y + 0.55, 0.79, 3.08)
  }
  const texture = new T.CanvasTexture(ctx.canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const m = g.mesh(
    new T.MeshLambertMaterial({ map: texture, emissiveMap: texture, emissive: '#353535' }),
    false
  )
  parent.add(m)
  return frame
}

function lighting(world: Campus, g: Batch) {
  const lamps: Luminaire[] = []
  const occupied = new Neighbours(),
    trees = new Neighbours()
  for (const [x, z] of world.data.trees) trees.insert(x, z)
  for(const [u,v] of gatewayLanterns)occupied.insert(...plan(engineeringGatewayGrid,u,v))
  function place(x: number, z: number, small: boolean, banner: boolean, precise = false) {
    if(!precise&&x> -333&&x< -273&&z> -536&&z< -448){
      const curb=mesaLamp(x,z)
      if(curb)[x,z]=curb
    }
    if (!precise && paved(x, z) != null) return false
    if(!precise&&x>458&&x<505&&z> -161&&z< -124){
      // The two SSPS bridges have separate guard walls and soffit lights.
      // A lamp offset from the lower path would stand in the traffic lane.
      const [u,v]=metric(sspsGrid,x,z)
      if(u> -23.5&&u<10.44&&v>28&&v<46.2)return false
    }
    if(!precise&&x>0&&x<23&&z>348&&z<364){
      // Keep the walk between the two University Club sconces clear.
      const [u,v]=metric(universityClubGrid,x,z)
      if(Math.abs(u+12.58)<3.01&&v>12.44&&v<26.6)return false
    }
    if(!precise&&x> -252&&x< -189&&z>121&&z<182){
      const [u,v]=metric(naturalOneGrid,x,z)
      if(u>33.77&&u<69.44&&v> -2.84&&v<32.77)return false
    }
    if(!precise&&x> -282&&x< -251&&z> -72&&z< -42){
      // The post faces the bend, clear of the sloping name wall.
      const [u,v]=metric(quresheyGrid,x,z)
      if(u>15.2&&u<32&&v> -12&&v<14)return false
    }
    if(!precise&&x>20&&x<70&&z>-282&&z< -248){
      const [u,v]=metric(studentGrid,x,z)
      // Keep the measured opening between the two banks of planters clear.
      if(u>78.369&&u<95.115&&v>-9.881&&v<9.653)return false
    }
    if (!precise && x>315 && x<400 && z>-162 && z<-103) {
      const [u,v]=metric(behaviorGrid,x,z)
      // Bell lights surveyed along the lawn also serve the adjacent path.
      if(u>0 && u<61 && v>5 && v<29)return false
    }
    if (!precise && x > 200 && x < 378 && z < -266 && z > -457) {
      const [u, v] = axes(x, z)
      if (u > 460.5 && u < 502.2 && v > -26 && v < 38.5) return false
    }
    if (!precise && nearWatson(x, z)) {
      const [u, v] = axes(x, z)
      if ((u > 396 && u < 495 && v >= -6 && v <= 6) || (u > 469 && u < 495 && v > 3 && v < 23.1)) return false
    }
    if (!precise && (!world.free(x, z, 0.55) || occupied.nearby(x, z, small ? 12 : 16))) return false
    if (!precise && trees.nearby(x, z, 1.3, true)) return false
    const y = world.deck(x, z),
      h = banner ? 4.82 : small ? 2.74 : 3.32
    occupied.insert(x, z)
    lamps.push({
      x,
      z,
      y: y + h + 0.33,
      reach: banner ? 13.6 : small ? 8.35 : 10.4,
      intensity: banner ? 1.3 : 0.85,
    })
    return true
  }
  // The Parkview fixtures face the glazed returns across the path.
  // Their occupied radii also keep generic light poles off the doors.
  for(const [u,v] of [[6.11,-18.95],[-19.99,-6.1]])
    place(...plan(parkviewGrid,u,v),false,false,true)
  for(const [u,v] of [[-38.056,-20.467],[42.722,5.037]])
    place(...plan(mstbGrid,u,v),false,false,true)
  place(...plan(rockwellGrid,15.93,18.98),false,false,true)
  place(...plan(quresheyGrid,23.32,9.88),false,false,true)
  // The post by the theatre is on the west path, clear of the marquee.
  place(...via(367.817,-59.39),false,false,true)
  for(const [u,v] of socialLamps)place(...plan(socialGrid,u,v),false,true,true)
  for (const [x,z] of parkLamps) place(x,z,true,false,true)
  for(const [u,v] of gardenLights)place(...via(u,v),false,false,true)
  for (const s of [-1, 1]) {
    const [a, b] = offsite(-37.86, 1.2 + s * 4.065)
    place(a, b, true, false, true)
    const [x, z] = offsite(officeEntrance + s * 3.965, 25.611)
    place(x, z, true, false, true)
  }
  for (const u of [-14.2, -31.5, -50.13, -68.24]) {
    for (const v of [-6.42, 6.42]) {
      if (v < 0) continue
      place(-77.88 + 0.487 * u + 0.873 * v, 142.32 - 0.873 * u + 0.487 * v, false, false, true)
    }
  }
  for (const v of world.data.paths.filter(
    (p) => p.k === 'inner' || p.k === 'ring' || p.k === 'walk' || p.k === 'street'
  )) {
    const walk = v.k === 'walk',
      street = v.k === 'street'
    const central = Math.hypot(v.p[0], v.p[1]) < 172
    const len = nearestOnLine(0, 0, v.p).len
    if (v.park || v.bridge || (walk && len < (central ? 14 : 51))) continue
    for (
      let d = walk ? (central ? 9 : 15) : 10;
      d < len;
      d += walk ? (central ? 24 : 32) : street ? 53 : v.k === 'ring' ? 23 : 29
    ) {
      const q = sampleLine(v.p, d),
        f = local(q.x, q.z, q.theta)
      const [x, z] = f(0, v.w * 0.5 + (walk ? 0.65 : 1.23))
      const u = 0.5988 * x - 0.8009 * z,
        v0 = 0.8009 * x + 0.5988 * z - 1.5
      if (u > 152 && u < 299 && Math.abs(v0) < 17) continue
      if (!place(x, z, v.k === 'inner' || walk, v.k === 'ring' || street)) continue
      const y = world.deck(x, z)
      const frame = g.frame(x, y, z, q.theta)
      if (v.k !== 'ring') continue
      frame(0, 4.34, -0.494, 0.054, 0.068, 1.13, metal)
      frame(0, 3.34, -0.56, 0.04, 1.93, 0.83, blue)
      frame(0, 2.41, -0.56, 0.051, 0.108, 0.847, gold)
      // A gold collegiate U on a blue banner.
      for (const s of [-1, 1]) frame(0, 3.69, -0.56 + s * 0.194, 0.058, 0.596, 0.115, gold)
      frame(0, 3.42, -0.56, 0.058, 0.117, 0.39, gold)
      frame(0, 2.93, -0.56, 0.055, 0.048, 0.46, white)
      frame(0, 2.824, -0.56, 0.055, 0.047, 0.31, white)
    }
  }
  for (const [u, v] of centreLanterns) place(...via(u, v), false, false, true)
  standards(g, world)
  arrival(world, g)
  return lamps
}

function studentLife(world: Campus, g: Batch) {
  const rng = random(557)
  for (const [px, pz, theta] of [
    [58, -253, 0.115],
    [91, -240, 0.34],
    [206, -147, 0.892],
    [124, 225, 2.71],
  ]) {
    const y = world.deck(px, pz)
    if (!world.free(px, pz, 1.45)) continue
    const f = local(px, pz, theta),
      b = g.frame(px, y, pz, theta)
    const c = pick(rng, [blue, blue, gold])
    b(0, 2.32, 0, 3.05, 0.21, 3.05, c)
    const top: XYZ = [px, y + 3.11, pz]
    const corners = [f(-1.5, -1.5), f(1.5, -1.5), f(1.5, 1.5), f(-1.5, 1.5)]
    for (let i = 0; i < 4; i++) {
      const [x, z] = corners[i],
        [a, d] = corners[(i + 1) % 4]
      g.rod([x, world.deck(x, z) - 0.12, z], [x, y + 2.32, z], 0.031, metal)
      g.tri([a, y + 2.4, d], [x, y + 2.4, z], top, c)
    }
    b(0, 0.46, -0.55, 1.92, 0.9, 0.72, blue)
    b(0, 0.925, -0.55, 1.97, 0.066, 0.78, white)
    b(0, 0.684, -0.55, 1.935, 0.113, 0.742, gold)
    for (let j = 0; j < 3; j++)
      b(-0.58 + 0.56 * j, 0.991, -0.57, 0.34, 0.059, 0.24, pick(rng, [blue, white, gold]))
  }
  for (const [px, pz] of [
    [-38, -123],
    [-49, 113],
    [45, 86],
    [-126, 41],
    [124, -35],
    // The terrace at Student Services has its own tables and umbrellas.
    [-252, -21],
    [293, -80],
    [-330, -389],
  ]) {
    for (let k = 0; k < 3; k++) {
      const x = px + Math.cos(k * 2.1) * 5,
        z = pz + Math.sin(k * 2.1) * 5
      if (paved(x, z) != null || !world.free(x, z, 2.1)) continue
      const y = world.deck(x, z)
      g.cylinder(x, y - 0.4, z, 0.145, 1.25, metal, 6)
      g.cylinder(x, y + 0.752, z, 0.79, 0.083, '#9d7753', 12)
      for (let j = 0; j < 4; j++) {
        const a = (j * TAU) / 4 + 0.59,
          xx = x + Math.cos(a) * 1.12,
          zz = z + Math.sin(a) * 1.12
        g.cylinder(xx, world.deck(xx, zz) - 0.24, zz, 0.081, 0.66, metal, 6)
        g.cylinder(xx, world.deck(xx, zz) + 0.42, zz, 0.298, 0.075, '#8c7359', 7)
      }
    }
  }
  for (const [px, pz, theta] of [
    [145, 213, 0.71],
    [57, 239, 0.33],
    [-173, 41, 1.02],
    [-218, -146, -0.8],
    [-178, -419, -0.53],
    [1336, 251, 1.5],
  ]) {
    const f = local(px, pz, theta)
    for (let i = -3; i <= 3; i++) {
      const [x, z] = f(i * 0.89, 0),
        y = world.deck(x, z)
      if (!world.free(x, z, 0.7)) continue
      const b = g.frame(x, y, z, theta)
      b(0, 0.4, -0.35, 0.048, 1, 0.05, metal)
      b(0, 0.4, 0.35, 0.048, 1, 0.05, metal)
      b(0, 0.89, 0, 0.048, 0.05, 0.76, metal)
    }
  }
}

function cars(world: Campus, parent: T.Group, material: T.Material) {
  const rng = random(581),
    vehicles = new Batch()
  let count = 0
  for (const a of world.data.areas) {
    if (a.k !== 'parking' || !a.r || count > 320) continue
    const { x, z, theta, w, d } = rectangle(a.r)
    if (Math.hypot(x, z) > 935 || w < 15 || d < 9) continue
    const f = local(x, z, theta)
    for (let i = -w * 0.5 + 4; i < w * 0.5 - 4; i += 3.12) {
      if (rng() < 0.53) continue
      const [xx, zz] = f(i, d * 0.5 - 3.62)
      if (!world.free(xx, zz, 2.4)) continue
      const y = world.deck(xx, zz)
      const b = vehicles.frame(xx, y, zz, theta)
      const color = pick(rng, ['#8a3831', '#999c9d', '#58636c', '#e1e0d9', '#1c445f', '#dcd7cd', '#30333f'])
      b(0, 0.56, 0, 1.84, 0.66, 4.28, color)
      b(0, 1.127, 0.21, 1.66, 0.514, 2.52, '#384b57', GLASS, 2)
      b(0, 1.428, 0.21, 1.66, 0.096, 2.54, color)
      for (const s of [-1, 1]) b(0, 0.273, s * 1.31, 1.88, 0.52, 0.6, '#262932')
      count++
    }
  }
  const carMesh = vehicles.mesh(material)
  carMesh.name = 'Parked cars'
  parent.add(carMesh)
}

// Index street furniture by district to avoid drawing every bench on campus.
function chunks(
  batch: Batch,
  material: T.Material,
  group: T.Group,
  shadow = true,
  name = 'Furniture',
  size = 130
) {
  const cells = new Map<number, {n:number, indices?:Uint16Array|Uint32Array}>()
  const src = batch.geo(false)
  const pos=src.attributes.position
  const idx = batch.idx
  const keys = new Int32Array(idx.length/3)
  for (let i = 0,j=0; i < idx.length; i += 3,j++) {
    const x = pos.getX(idx[i]),
      z = pos.getZ(idx[i])
    const key = Math.floor(x / size) * 1000 + Math.floor(z / size)
    keys[j]=key
    const group=cells.get(key)
    if(group)group.n+=3
    else cells.set(key,{n:3})
  }
  for(const cell of cells.values()){
     cell.indices=idx instanceof Uint16Array?new Uint16Array(cell.n):new Uint32Array(cell.n)
     cell.n=0
  }
  for(let i=0,j=0;i<idx.length;i+=3,j++){
    const cell=cells.get(keys[j])!,list=cell.indices!,n=cell.n
    list[n]=idx[i]
    list[n+1]=idx[i+1]
    list[n+2]=idx[i+2]
    cell.n+=3
  }
  for (const cell of cells.values()) {
    const list=cell.indices!
    const geom = new T.BufferGeometry()
    for (const [name, attr] of Object.entries(src.attributes)) geom.setAttribute(name, attr)
    geom.setIndex(new T.BufferAttribute(list,1))
    const bounds = new T.Box3(),
      v = new T.Vector3()
    for (const i of list) bounds.expandByPoint(v.fromBufferAttribute(pos, i))
    geom.boundingBox = bounds
    geom.boundingSphere = bounds.getBoundingSphere(new T.Sphere())
    const obj = new T.Mesh(geom, material)
    obj.name = name
    obj.castShadow = shadow
    obj.receiveShadow = true
    group.add(obj)
  }
}

export function streets(world: Campus, material: T.Material, guide: Guide) {
  const group = new T.Group()
  group.name = 'Campus streets'
  const street = new Batch()
  bridges(world, street)
  pool(world, street)
  const seats = benches(world, street)
  const permanent = new Batch()
  const film = new Batch()
  const tablets = new Inscriptions()
  plazas(world, permanent, seats, film, tablets)
  group.add(tablets.mesh())
  chunks(permanent, material, group, true, 'Plaza', 42)
  const lamps = lighting(world, street)
  studentLife(world, street)
  chunks(street, material, group)
  roadPaint(world, group)
  group.add(laneMarkings(world,world.data.paths.find(p=>p.k==='inner')!))
  group.add(signs(world, guide, group).mesh(material))
  cars(world, group, material)
  serviceFleet(group,material)
  return { group, seats, lamps, film }
}
