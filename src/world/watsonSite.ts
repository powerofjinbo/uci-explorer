import type { Bridge } from './campus'
import { gateway, toAxis, via } from './terraces'
import { roseHeight, roseU, roseV } from './roseLayout'

// Cross sections are in the local coordinates of the campus walk. They
// provide exactly the same treads, landings and curved joins to the mesh,
// foot collision, guide lines and tap navigation.
export type Node = { u: number; v: number; y: number }
export type Section = Node & { c: number; s: number; r: number }
export type Run = { id: string; rows: Section[]; chain: number[]; length: number; steps: boolean }
export type Platform = { points: Node[]; rail: number[] }

export const bridgeID = 171194239,
  rampID = 171194269
export const atWatson = (q: Node) => {
  const [x, z] = via(q.u, q.v)
  return { x, z, y: q.y }
}
export const axes = (x: number, z: number) => toAxis(gateway, x, z)
export const onWatson = (id?: number) => id === bridgeID || id === rampID
export const westEnd = 401.697,
  fork = 475.64
export const round = { u: 484.63, v: 13.472, r: 7.155 }
const width = 2.226,
  across = 1.79,
  top = 1.366,
  narrow = width * Math.SQRT1_2
const board = (u: number, v: number, y: number): Node => ({ u, v, y })
const between = (a: number, b: number, t: number) => a + (b - a) * t
const middle = (a: Node, b: Node) => board((a.u + b.u) * 0.5, (a.v + b.v) * 0.5, (a.y + b.y) * 0.5)
const offset = (q: Node, u: number, v: number, y = q.y) => board(q.u + u, q.v + v, y)
const row = (p: Node, angle: number, r = narrow): Section => ({
  ...p,
  c: Math.cos(angle),
  s: Math.sin(angle),
  r,
})
export const cross = (a: Section, k: number, dy = 0) => board(a.u - a.s * k, a.v + a.c * k, a.y + dy)
const position = (a: Node, b: Node, t: number) =>
  board(between(a.u, b.u, t), between(a.v, b.v, t), between(a.y, b.y, t))

function run(id: string, rows: Section[], steps = false): Run {
  const chain = [0]
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i]
    chain.push(chain[i - 1] + Math.hypot(a.u - b.u, a.v - b.v))
  }
  return { id, rows, chain, length: chain[chain.length - 1], steps }
}

export function sectionAt(strip: Run, d: number) {
  const { rows, chain } = strip
  const i = Math.max(
    1,
    chain.findIndex((t) => t >= Math.min(d, strip.length))
  )
  const a = rows[i - 1],
    b = rows[i]
  const t = Math.max(0, Math.min(1, (d - chain[i - 1]) / (chain[i] - chain[i - 1])))
  const item = position(a, b, t)
  const s = between(a.s, b.s, t),
    c = between(a.c, b.c, t)
  return row(item, Math.atan2(s, c), between(a.r, b.r, t))
}

// Interpolate the crown through the median returns in the centre of the span.
// Match the first seam to the grade of the approach, with no raised end cap.
const startV = 1.432
const profile = [
  [westEnd, roseHeight(westEnd - roseU, startV - roseV), 0],
  [403.1, -1.313, 0.061],
  [410, -0.807, 0.071],
  [421, -0.011, 0.071],
  [435, 1.003, 0.061],
  [444, 1.457, 0.046],
  [450, 1.668, 0.0218],
  [455, 1.728, 0],
  [460, 1.683, -0.015],
  [469, 1.517, -0.019],
  [fork, top, -0.014],
]
export function spanHeight(u: number) {
  for (let j = 1; j < profile.length; j++) {
    const [a, y, m] = profile[j - 1],
      [b, h, w] = profile[j]
    if (u > b) continue
    const t = Math.max(0, (u - a) / (b - a)),
      q = 1 - t
    return y * q * q * (1 + 2 * t) + h * t * t * (3 - 2 * t) + (m * q - w * t) * t * q * (b - a)
  }
  return top
}
export const span = run(
  'span',
  Array.from({ length: 51 }, (_, i) => {
    const t = i / 50,
      u = between(westEnd, fork, t)
    return row(board(u, between(startV, across, t), spanHeight(u)), 0, width)
  })
)

const last = span.rows.at(-1)!
const p = cross(last, -width),
  q = cross(last, width),
  tip = offset(last, width, 0)
export const topLanding: Platform = { points: [p, tip, q], rail: [] }
function flight(id: string, from: Node, dir: number, count: number, length: number, end: number) {
  const to = offset(from, Math.cos(dir) * length, Math.sin(dir) * length, end)
  return run(
    id,
    Array.from({ length: count + 1 }, (_, i) => row(position(from, to, i / count), dir)),
    true
  )
}

export const upperFlight = flight('upper', middle(p, tip), -Math.PI / 4, 12, 3.759, -0.581)
const atTurn = upperFlight.rows.at(-1)!
const a = cross(atTurn, -narrow),
  b = cross(atTurn, narrow)
const a1 = offset(a, width, -width),
  b1 = offset(b, width, -width)
export const corner: Platform = { points: [a, a1, b1, b], rail: [0, 1] }
export const diagonal = flight('diagonal', middle(b, b1), Math.PI / 4, 8, 2.562, -1.863)
const stop = diagonal.rows.at(-1)!
const c = cross(stop, narrow),
  d = cross(stop, -narrow)
const e = offset(d, width, width),
  f = offset(e, 0, narrow * 2),
  h = offset(c, 0, narrow * 2)
export const landing: Platform = { points: [c, d, e, f, h], rail: [1, 3] }
export const toCenter = flight('centre stair', middle(e, f), 0, 14, 4.383, -4.212)
export const toSidewalk = flight('sidewalk stair', middle(c, h), Math.PI, 14, 4.384, -4.218)
export const platforms = [topLanding, corner, landing]

function rampRun() {
  const rows: Section[] = []
  const start = middle(tip, q)
  const elbow = 3.442
  const z = round.v - round.r
  const delta = z - elbow * (1 - Math.SQRT1_2) - start.v
  const u = start.u + delta + elbow * Math.SQRT1_2
  const center = board(u, z - elbow, 1.302)
  rows.push(row(start, Math.PI / 4))
  for (let i = 0; i <= 10; i++) {
    const t = i / 10,
      angle = Math.PI * 0.25 * (1 - t)
    const point = offset(center, -Math.sin(angle) * elbow, Math.cos(angle) * elbow, 1.316 - t * 0.023)
    rows.push(row(point, angle))
  }
  // The lower part of the spiral is underneath its own first turn.
  // A complete turn loses just under three metres of elevation.
  for (let i = 0; i <= 144; i++) {
    const angle = (i * Math.PI) / 48
    const p = board(
      round.u + round.r * Math.sin(angle),
      round.v - round.r * Math.cos(angle),
      1.241 - (4.382 * i) / 144
    )
    rows.push(row(p, angle))
  }
  for (let j = 1; j <= 8; j++) {
    const point = board(round.u - (10.194 * j) / 8, round.v + round.r, -3.141 - (0.693 * j) / 8)
    rows.push(row(point, Math.PI))
  }
  return run('ramp', rows)
}
export const ramp = rampRun()
export const runs = [span, upperFlight, diagonal, toCenter, toSidewalk, ramp]
export function endNode(k: Run) {
  return k.rows[k.rows.length - 1]
}

// Retain the two way IDs for routing, but align their centre lines and slopes
// with the measured deck. The stacked turns require the multi-level query below.
function guidePath(id: number, strip: Run, rows: Section[], reversed: boolean): Bridge {
  const p = rows.flatMap((q) => via(q.u, q.v))
  const length = strip.chain[rows.length - 1]
  return {
    id,
    p,
    bridge: true,
    n: 'Watson Bridge',
    k: 'walk',
    w: rows[0].r * 2,
    len: length,
    height: (along) => sectionAt(strip, reversed ? length - along : along).y,
  }
}
export const spans = [
  guidePath(bridgeID, span, span.rows, false),
  guidePath(rampID, ramp, ramp.rows.slice(0, 29).reverse(), true),
]

export type WatSide = { a: Node; b: Node }
export const sideWalls: WatSide[] = []
type Tri = { a: Node; dx: number; dz: number; dy: number; ex: number; ez: number; ey: number; den: number }
type Patch = { tri: Tri[]; rail: WatSide[] }
const grid = new Map<number, Patch>()
const cell = (u: number, v: number) => Math.floor(u / 3) * 1024 + Math.floor(v / 3)
const at = (u: number, v: number) => grid.get(cell(u, v))
function include(a: Node, b: Node, c: Node, pad: number, add: (item: Patch) => void) {
  const minX = Math.floor((Math.min(a.u, b.u, c.u) - pad) / 3),
    maxX = Math.floor((Math.max(a.u, b.u, c.u) + pad) / 3)
  const minZ = Math.floor((Math.min(a.v, b.v, c.v) - pad) / 3),
    maxZ = Math.floor((Math.max(a.v, b.v, c.v) + pad) / 3)
  for (let i = minX; i <= maxX; i++)
    for (let j = minZ; j <= maxZ; j++) {
      const k = i * 1024 + j
      let patch = grid.get(k)
      if (!patch) {
        patch = { tri: [], rail: [] }
        grid.set(k, patch)
      }
      add(patch)
    }
}
function triangle(a: Node, b: Node, c: Node) {
  const dx = b.u - a.u,
    dz = b.v - a.v,
    dy = b.y - a.y
  const ex = c.u - a.u,
    ez = c.v - a.v,
    ey = c.y - a.y
  const t = { a, dx, dz, dy, ex, ez, ey, den: 1 / (dx * ez - dz * ex) }
  include(a, b, c, 0.022, (p) => p.tri.push(t))
}
function wall(a: Node, b: Node) {
  const rail = { a, b }
  sideWalls.push(rail)
  include(a, b, b, 1.78, (p) => p.rail.push(rail))
}

export function sectionQuad(strip: Run, i: number, lo = -1, hi = 1) {
  const a = strip.rows[i],
    b = strip.rows[i + 1]
  const sy = strip.steps ? a.y - b.y : 0
  return [cross(a, a.r * lo), cross(a, a.r * hi), cross(b, b.r * hi, sy), cross(b, b.r * lo, sy)]
}
for (const strip of runs)
  for (let i = 0; i < strip.rows.length - 1; i++) {
    const [a, b, c, d] = sectionQuad(strip, i)
    if (strip === ramp) {
      const p = strip.rows[i],
        q = strip.rows[i + 1]
      triangle(a, p, q)
      triangle(a, q, d)
      triangle(p, b, c)
      triangle(p, c, q)
    } else {
      triangle(a, b, c)
      triangle(a, c, d)
    }
    const end = strip.rows[i + 1]
    wall(a, cross(end, -end.r))
    wall(b, cross(end, end.r))
  }
for (const k of platforms) {
  const pts = k.points
  for (const i of k.rail) wall(pts[i], pts[(i + 1) % pts.length])
  for (let j = 1; j < pts.length - 1; j++) triangle(pts[0], pts[j], pts[j + 1])
}
export const nearWatson = (x: number, z: number) => x > 232 && x < 326 && z < -305 && z > -406
function altitude(u: number, v: number, t: Tri) {
  const x = u - t.a.u,
    z = v - t.a.v
  const r = (x * t.ez - z * t.ex) * t.den
  const s = (z * t.dx - x * t.dz) * t.den
  if (r >= -0.000004 && s >= -0.000004 && r + s <= 1.000004) return t.a.y + r * t.dy + s * t.ey
  return -Infinity
}

// At overlaps there may be a road and two pedestrian decks at the same
// horizontal position. Select the connected floor, never the highest floor,
// when the caller provides a previous foot height.
export function watsonLevel(x: number, z: number, previous?: number, ceiling = Infinity) {
  const [u, v] = axes(x, z)
  const patch = at(u, v)
  if (!patch) return
  let best = -Infinity
  for (const tri of patch.tri) {
    const h = altitude(u, v, tri)
    if (h === -Infinity || h > ceiling) continue
    if (previous !== undefined && Math.abs(h - previous) > 0.608) continue
    if (best === -Infinity || h > best + 0.214 || (Math.abs(best - h) < 0.2 && h < best)) best = h
  }
  return best === -Infinity ? undefined : best
}

export const supports = [
  ...[419.65, 436.08, 455.5, 474.15].map((u) => {
    const q = sectionAt(span, ((u - westEnd) * span.length) / (fork - westEnd))
    return { u, v: q.v, y: q.y, a: 0.47, b: 1.45, angle: 0 }
  }),
  { u: 480.61, v: -2.92, y: -0.581, a: 0.631, b: 0.98, angle: 0.785 },
  { u: 484.21, v: 2.112, y: -1.863, a: 0.891, b: 0.763, angle: 0 },
  ...[0, 32, 64, 96, 128].map((i) => {
    const q = ramp.rows[12 + i]
    const offset = i < 96 ? 1.942 : 1.909
    return {
      u: q.u - q.s * offset,
      v: q.v + q.c * offset,
      y: q.y,
      a: 0.632,
      b: 0.412,
      angle: Math.atan2(q.s, q.c),
    }
  }),
]
// Allow movement under the span, except through a support or below a
// descending flight without sufficient headroom. The cap and pipe rail
// occupy a band about 36 cm wide along both sides.
export function onStructure(x: number, z: number, y: number, r = 0.24) {
  const [u, v] = axes(x, z)
  const patch = at(u, v)
  if (patch) {
    for (const { a, b } of patch.rail) {
      const dx = b.u - a.u,
        dz = b.v - a.v
      const t = Math.max(0, Math.min(1, ((u - a.u) * dx + (v - a.v) * dz) / (dx * dx + dz * dz)))
      const dh = y - between(a.y, b.y, t)
      if (dh > 1.088 || dh < -2.219) continue
      if ((u - a.u - t * dx) ** 2 + (v - a.v - t * dz) ** 2 < (0.39 + r) ** 2) return true
    }
    for (const t of patch.tri) {
      const gap = altitude(u, v, t) - y
      if (gap > 0.321 && gap < 2.31) return true
    }
  }
  for (const p of supports) {
    const du = u - p.u,
      dv = v - p.v
    if (y > p.y - 0.336 || Math.abs(du) > 3.24 || Math.abs(dv) > 3.24) continue
    const c = Math.cos(p.angle),
      s = Math.sin(p.angle)
    if (Math.abs(c * du + s * dv) < p.a + r && Math.abs(c * dv - s * du) < p.b + r) return true
  }
  return false
}
