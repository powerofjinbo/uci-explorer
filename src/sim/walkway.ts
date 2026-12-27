import { patioBounds } from '../world/gardenSites'
import { type Campus, type Point, clamp, distance, lerp } from '../world/campus'
import { onAxis, via, entries, gateway, physical } from '../world/terraces'
import type { Seat } from '../world/streets'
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
    patioBounds((x, z, r) => this.add(x, z, r))
    for (const [x, z, h, kind] of world.data.trees) {
      this.add(x, z, clamp(h * (kind === 'palm' ? 0.013 : 0.024), 0.096, 0.53))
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
      this.add(...via(175.8, k * 8), 0.11, ...via(175.8, k * 16.6))
      this.add(...via(175.8, k * 8), 0.11, ...via(185.51, k * 8))
      this.add(
        ...onAxis(physical, -15.247 + k * 1.485, -6.723),
        0.1,
        ...onAxis(physical, -15.247 + k * 1.485, -15.88)
      )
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
  private clear(from: Point, to: Point) {
    const count = Math.ceil(distance(from, to) / 0.204)
    let h = this.world.deck(from.x, from.z)
    for (let i = 1; i <= count; i++) {
      const t = i / count
      const x = lerp(from.x, to.x, t),
        z = lerp(from.z, to.z, t)
      const level = this.world.deck(x, z, h)
      if (Math.abs(level - h) > 0.42 || !this.open({ x, z })) return false
      h = level
    }
    return true
  }
  // Bounded, finer A* for a tap a few metres away. Far destinations
  // continue to use the path-weighted campus graph and turn-by-turn UI.
  route(from: Point, point: Point): Point[] | undefined {
    const dest = { ...point }
    if (distance(from, point) > 60) return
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
    const step = 0.424,
      pad = 20
    const col = Math.round((dest.x - from.x) / step)
    const row = Math.round((dest.z - from.z) / step)
    const width = Math.abs(col) + 2 * pad + 1
    const height = Math.abs(row) + 2 * pad + 1
    const n = width * height
    const x0 = Math.max(0, -col) + pad,
      z0 = Math.max(0, -row) + pad
    const src = x0 + z0 * width
    const goal = src + row * width + col
    const cost = new Float32Array(n).fill(Infinity)
    const prev = new Int32Array(n).fill(-1)
    const state = new Uint8Array(n)
    const heights = new Float32Array(n)
    const pos = (i: number) => ({
      x: from.x + ((i % width) - x0) * step,
      z: from.z + (Math.floor(i / width) - z0) * step,
    })
    const queue = new Queue()
    cost[src] = 0
    heights[src] = this.world.deck(from.x, from.z)
    queue.put(src, 0)
    const moves = [1, -1, width, -width, width + 1, width - 1, 1 - width, -width - 1]
    let remaining = 6900
    while (queue.keys.length && remaining > 0) {
      const u = queue.pop()
      if (state[u] === 2) continue
      remaining--
      state[u] = 2
      const here = pos(u)
      if (u === goal || (distance(here, dest) < 0.535 && this.clear(here, dest))) {
        const path: Point[] = [dest]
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
        const v = u + moves[j]
        if (v < 0 || v >= n || state[v] === 2 || Math.abs((v % width) - (u % width)) > 1) continue
        const price = cost[u] + (j < 4 ? step : step * Math.SQRT2)
        if (price >= cost[v] - 0.00001) continue
        const pt = pos(v)
        if (state[v] === 0) {
          if (!this.open(pt)) {
            state[v] = 2
            continue
          }
          heights[v] = this.world.deck(pt.x, pt.z)
          state[v] = 1
        }
        if (Math.abs(heights[u] - heights[v]) > 0.43) continue
        if (j >= 4 && !this.open({ x: (pt.x + here.x) * 0.5, z: (pt.z + here.z) * 0.5 })) continue
        cost[v] = price
        prev[v] = u
        queue.put(v, price + 1.035 * distance(pt, dest))
      }
    }
  }
}
