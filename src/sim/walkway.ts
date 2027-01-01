import { lowerOffice } from '../world/administrationGrade'
import {sspsRoute} from './sspsPath'
import {mesaWalk} from './mpsLinks'
import {mpsRoute} from './mpsPath'
import {scpsRoute} from './scpsPath'
import {rowlandRoute} from './rowlandPath'
import {plazaStairRoute} from './plazaStairPath'
import { apsRoute } from './apsPath'
import { watsonRoute, type Footpoint } from './watsonPath'
import { roseU, roseV, tablet } from '../world/roseLayout'
import { dividers, spread } from '../world/barclayApron'
import { outerPost, outerSide, sideColumns } from '../world/barclayPlan'
import { barVia, barRails, barGrade, barColumns } from '../world/terraces'
import { centreBlocks } from '../world/centreSite'
import { courtBounds } from '../world/courtSites'
import { patioBounds } from '../world/gardenSites'
import { type Campus, type Point, clamp, distance, lerp } from '../world/campus'
import {
  officeBalcony,
  officePiers,
  flagSites,
  officeRibs,
  officeEntrance,
  offsite,
  onAxis,
  via,
  entries,
  gateway,
  physical,
} from '../world/terraces'
import type { Seat } from '../world/streets'
import {parkObstacles} from '../world/parkSite'
import {bankLines} from '../world/flowerBanks'
import { plazaLip } from '../world/parkApproach'
import { beds } from '../world/pineCourt'
import { Queue } from './pathfinder'

type Capsule = { x: number; z: number; dx: number; dz: number; inv: number; r: number }
const cell = (x: number, z: number) => Math.floor(x / 6) * 2048 + Math.floor(z / 6)
const clearance = (b: Capsule, x: number, z: number) => {
  const u = x - b.x,
    v = z - b.z
  const t = clamp((u * b.dx + v * b.dz) * b.inv)
  return (u - t * b.dx) ** 2 + (v - t * b.dz) ** 2
}

// Ground-level obstacles finer than the campus-wide route grid. A capsule
// can represent a long handrail with the same cost as a single tree trunk.
export class Walkway {
  private readonly items = new Map<number, Capsule[]>()
  constructor(
    readonly world: Campus,
    readonly carts: readonly Point[],
    seats: Seat[],
    lamps: Point[]
  ) {
    for (const [x, z] of flagSites) this.add(x, z, 0.178)
    this.add(...via(roseU + tablet[0], roseV + tablet[1]), 0.353)
    courtBounds((x, z, r, a, b) => this.add(x, z, r, a, b))
    for (const x of barRails)
      for (const u of dividers.includes(x) ? [x - spread, x + spread] : [x])
        this.add(...barVia(u, barGrade[0] - 0.484), 0.066, ...barVia(u, barGrade[1] + 0.388))
    for (const u of barColumns) this.add(...barVia(u, outerPost), 0.167)
    for (const z of sideColumns) this.add(...barVia(outerSide, z), 0.167)
    centreBlocks((x, z, r, a, b) => this.add(x, z, r, a, b))
    patioBounds((x, z, r) => this.add(x, z, r))
    // The south parapet spans the lower ramp, so that edge uses the
    // floor-aware obstacle in Campus instead of an infinite wall here.
    for (const [a, b, c, d] of officeBalcony.slice(1)) this.add(...offsite(a, b), 0.114, ...offsite(c, d))
    for (const v of officePiers) this.add(...offsite(-35.19, v), 0.229)
    for (const v of [1.818, 4.412]) this.add(...offsite(-32.134, v), 0.048, ...offsite(-33.778, v))
    for (const offset of officeRibs) {
      const u = officeEntrance + offset
      const inner = Math.abs(offset) < 2
      this.add(...offsite(u, inner ? 26.25 : 26.43), inner ? 0.061 : 0.116, ...offsite(u, inner ? 34.68 : 32.39))
    }
    for (const h of [-1.541, 3.941]) this.add(...offsite(-46.25, h), 0.121, ...offsite(-38.93, h))
    for(let i=1;i<plazaLip.length;i++){
      const [a,b]=plazaLip[i-1],[c,d]=plazaLip[i]
      this.add(...via(a,b),.234,...via(c,d))
    }
    this.add(...via(152.6,-12.88),.925)
    parkObstacles((a,b,r,c,d)=>this.add(a,b,r,c,d))
    for(const {r,line} of bankLines)
      for(let i=1;i<line.length;i++)this.add(...line[i-1],r,...line[i])
    for (const [u, v] of [
      [9.64, 31.16],
      [19.23, 31.25],
      [28.84, 31.34],
    ])
      this.add(...offsite(u, v), 0.396)
    for (const [x,z,h,kind,,,,,dbh] of world.data.trees) {
      this.add(x, z, clamp(dbh ? dbh*.00545 : h*(kind==='palm'?.013:.024),.096,.655))
    }
    for (const { x, z } of lamps) this.add(x, z, 0.095)
    for (const { x, z, yaw } of seats) {
      const c = Math.cos(yaw) * 0.805,
        s = Math.sin(yaw) * 0.805
      this.add(x - c, z - s, 0.304, x + c, z + s)
    }
    for (const axis of [gateway, physical]) {
      for (const [a, b, , , n] of axis.segments) {
        if (!n) continue
        const wide = axis === gateway && a > 265
        for (const side of [-1, 1]) {
          for (const offset of axis === physical ? [2.6, 5.9] : wide ? [10.7, 15.4] : [4.55, 7.83]) {
            this.add(
              ...onAxis(axis, a - 0.246, side * offset),
              0.077,
              ...onAxis(axis, b + 0.246, side * offset)
            )
          }
        }
      }
    }
    for (const e of entries)
      for (const sign of [-1, 1]) {
        const u = e.u + sign * (e.width * 0.5 - 0.09)
        this.add(...via(u, e.start * e.sign), 0.171, ...via(u, e.end * e.sign))
      }
    for (const k of [-1, 1]) {
      for(const b of beds){
        const a=b.u[0],d=b.u.at(-1)!
        for(const u of [a,d])this.add(...via(u,k*b.v0),.115,...via(u,k*b.v1))
        for(const v of [b.v0,b.v1])this.add(...via(a,k*v),.115,...via(d,k*v))
      }
    }
  }
  add(x: number, z: number, r: number, endX = x, endZ = z) {
    const dx = endX - x,
      dz = endZ - z
    const c = { x, z, r, dx, dz, inv: dx || dz ? 1 / (dx * dx + dz * dz) : 0 }
    const w = r + 0.58
    for (let i = Math.floor((Math.min(x, endX) - w) / 6); i <= Math.floor((Math.max(x, endX) + w) / 6); i++) {
      for (
        let j = Math.floor((Math.min(z, endZ) - w) / 6);
        j <= Math.floor((Math.max(z, endZ) + w) / 6);
        j++
      ) {
        const key = i * 2048 + j
        const list = this.items.get(key)
        if (list) list.push(c)
        else this.items.set(key, [c])
      }
    }
  }
  free(x: number, z: number, r = 0.269, previous?: Point) {
    const obstacles = this.items.get(cell(x, z))
    if (!obstacles) return true
    for (const b of obstacles) {
      const d = clearance(b, x, z)
      // Allow a seated visitor, or someone arriving by a shortcut, to
      // walk out of the initial contact without becoming trapped.
      if (d < (b.r + r) ** 2 && (!previous || clearance(b, previous.x, previous.z) > d + 1e-7)) return false
    }
    return true
  }
  private open(p: Point) {
    return (
      this.world.free(p.x, p.z, 0.535) &&
      this.free(p.x, p.z, 0.337) &&
      !this.carts.some((c) => distance(c, p) < 1.47)
    )
  }
  private clear(from: Footpoint, to: Footpoint) {
    const count = Math.ceil(distance(from, to) / 0.204)
    let h = this.world.deck(from.x, from.z, from.y)
    for (let i = 1; i <= count; i++) {
      const t = i / count
      const x = lerp(from.x, to.x, t),
        z = lerp(from.z, to.z, t)
      const level = this.world.deck(x, z, h)
      if (Math.abs(level - h) > 0.42 || this.world.blockedAt(x, z, level, 0.308) || !this.open({ x, z }))
        return false
      h = level
    }
    return to.y == null || Math.abs(h - to.y) < 0.36
  }
  // Bounded, finer A* for a tap a few metres away. Far destinations
  // continue to use the path-weighted campus graph and turn-by-turn UI.
  route(from: Footpoint, point: Footpoint): Footpoint[] | undefined {
    if (distance(from, point) > 60) return
    const rowland=rowlandRoute(this.world,from,point,(a,b)=>this.search(a,b))
    if(rowland)return rowland
    if (this.clear(from, point)) return [point]
    const stairs=plazaStairRoute(from,point,(a,b)=>this.clear(a,b),(a,b)=>this.search(a,b))
    if(stairs)return stairs
    const garage = apsRoute(from, point, (a, b) => this.clear(a, b))
      ?? scpsRoute(from, point, (a, b) => this.clear(a, b))
      ?? sspsRoute(from, point, (a, b) => this.clear(a, b))
      ?? mpsRoute(from, point, (a, b) => this.clear(a, b))
    if (garage) return garage
    const mesa=mesaWalk(this.world,from,point,(a,b)=>this.clear(a,b))
    if(mesa)return mesa.slice(1)
    const levels = watsonRoute(from, point, (a, b) => {
      const path = this.search(a, b)
      return path && [a, ...path]
    })
    if (
      levels?.length &&
      this.open(point) &&
      !this.world.blockedAt(point.x, point.z, this.world.deck(point.x, point.z, point.y))
    )
      return levels.slice(1)
    return this.search(from, point)
  }
  private search(from: Footpoint, point: Footpoint): Footpoint[] | undefined {
    const dest = { ...point }
    if (!this.open(point)) {
      let best = Infinity
      for (let i = 0; i < 56; i++) {
        const r = 0.23 + 0.019 * i
        const candidate = { x: point.x + r * Math.sin(2.4 * i), z: point.z + r * Math.cos(2.4 * i) }
        const cost = r + distance(candidate, from) * 0.71
        if (cost < best && this.open(candidate)) {
          best = cost
          Object.assign(dest, candidate)
        }
      }
      if (!Number.isFinite(best)) return
    }
    if (this.clear(from, dest)) return [dest]
    // The turn at the bottom of the return can be sixteen metres
    // beyond the two endpoints even when they are just a storey apart.
    const lower = (p: Footpoint) => p.y !== undefined && lowerOffice(p.x, p.z, p.y) !== undefined
    const step = 0.424,
      pad = lower(from) || lower(dest) ? 48 : 20
    const col = Math.round((dest.x - from.x) / step)
    const row = Math.round((dest.z - from.z) / step)
    const width = Math.abs(col) + 2 * pad + 1
    const height = Math.abs(row) + 2 * pad + 1
    // The south walk at Aldrich overlaps the lower lobby for more than
    // 20 metres. Give those cells an independent cost on each level, so
    // reaching the ramp first cannot close the balcony to a later path.
    const area = width * height
    const stacked = Math.min(from.x, dest.x) < 171 && Math.max(from.x, dest.x) > 134 &&
      Math.min(from.z, dest.z) < -230 && Math.max(from.z, dest.z) > -270
    const n = stacked ? 2 * area : area
    const layer = (p: Footpoint, h?: number) => stacked && h !== undefined &&
      lowerOffice(p.x, p.z, h) !== undefined ? area : 0
    const x0 = Math.max(0, -col) + pad,
      z0 = Math.max(0, -row) + pad
    const origin = x0 + z0 * width
    const src = origin + layer(from, from.y)
    const goal = origin + row * width + col + layer(dest, dest.y)
    const cost = new Float32Array(n).fill(Infinity)
    const prev = new Int32Array(n).fill(-1)
    const state = new Uint8Array(n)
    const heights = new Float32Array(n)
    const pos = (i: number): Footpoint => {
      const x = from.x + ((i % width) - x0) * step
      const z = from.z + (Math.floor((i % area) / width) - z0) * step
      return i < area ? { x, z } : { x, z, y: heights[i] }
    }
    const queue = new Queue()
    cost[src] = 0
    heights[src] = this.world.deck(from.x, from.z, from.y)
    queue.put(src, 0)
    const moves = [1, -1, width, -width, width + 1, width - 1, 1 - width, -width - 1]
    let remaining = 6900
    while (queue.keys.length && remaining > 0) {
      const u = queue.pop()
      if (state[u] === 2) continue
      remaining--
      state[u] = 2
      const here = pos(u)
      if (u === goal || (distance(here, dest) < 0.535 && (u < area) === (goal < area) && this.clear(here, dest))) {
        const path: Footpoint[] = [dest]
        for (let i = u; i !== src; i = prev[i]) path.push(pos(i))
        // Skip intermediate grid nodes on each visible straight section.
        const result: Point[] = []
        let prevPoint = from
        while (path.length) {
          let j = 0
          while (j < path.length - 1 && !this.clear(prevPoint, path[j])) j++
          prevPoint = path[j]
          result.push(prevPoint)
          path.length = j
        }
        return result
      }
      for (let j = 0; j < moves.length; j++) {
        const next = u % area + moves[j]
        if (next < 0 || next >= area || Math.abs((next % width) - (u % width)) > 1) continue
        const pt = pos(next)
        const v = next + layer(pt, heights[u])
        if (state[v] === 2) continue
        const price = cost[u] + (j < 4 ? step : step * Math.SQRT2)
        if (price >= cost[v] - 0.00001) continue
        if (state[v] === 0) {
          if (!this.open(pt)) {
            state[v] = 2
            continue
          }
          heights[v] = this.world.deck(pt.x, pt.z, heights[u])
          state[v] = 1
        }
        if (Math.abs(heights[u] - heights[v]) > 0.43 || this.world.blockedAt(pt.x, pt.z, heights[v], 0.306))
          continue
        // At the tight turn a diagonal can skim the divider even when
        // both endpoints are clear. Test the same sweep as route pruning.
        if (stacked && heights[u] < 1.4 && pt.x > 140 && pt.x < 173 && pt.z > -267 && pt.z < -231 &&
            !this.clear(here, { ...pt, y: heights[v] })) continue
        if (j >= 4 && !this.open({ x: (pt.x + here.x) * 0.5, z: (pt.z + here.z) * 0.5 })) continue
        cost[v] = price
        prev[v] = u
        queue.put(v, price + 1.035 * distance(pt, dest))
      }
    }
  }
}
