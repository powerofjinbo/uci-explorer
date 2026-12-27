import type { Point } from '../world/campus'
import {
  atWatson,
  axes,
  nearWatson,
  watsonLevel,
  span,
  ramp,
  upperFlight,
  diagonal,
  toCenter,
  toSidewalk,
  corner,
  landing,
  endNode,
  type Node,
  type Platform,
} from '../world/watsonSite'

export type Footpoint = Point & { y?: number }
type Junction = Required<Footpoint> & { parent?: Junction }
const add = (n: Node, parent?: Junction): Junction => {
  const item = { ...atWatson(n), parent }
  nodes.push(item)
  return item
}
const nodes: Junction[] = []
const mean = (p: Platform): Node => {
  let u = 0,
    v = 0
  for (const a of p.points) {
    u += a.u
    v += a.v
  }
  return { u: u / p.points.length, v: v / p.points.length, y: p.points[0].y }
}
// A small tree describes which stair, ramp and through-walk actually meet.
// Its coordinates are independent of the coarser campus-wide route grid.
const west = add({ u: 397.29, v: 1.417, y: -1.311 })
let fork = west
for (const p of span.rows) fork = add(p, fork)
fork = add({ u: 475.984, v: 1.79, y: 1.366 }, fork)
let hall = add(upperFlight.rows[0], fork)
hall = add(endNode(upperFlight), hall)
hall = add(mean(corner), hall)
hall = add(diagonal.rows[0], hall)
hall = add(endNode(diagonal), hall)
hall = add(mean(landing), hall)
const stairs = (end: Node, first: Node, landing: Node) => add(landing, add(end, add(first, hall)))
const east = stairs(endNode(toCenter), toCenter.rows[0], { u: 494.071, v: 2.518, y: -4.336 })
const street = stairs(endNode(toSidewalk), toSidewalk.rows[0], { u: 475.639, v: 2.518, y: -4.319 })
let base = fork
for (let i = 0; i < ramp.rows.length; i++) {
  if (i === 0 || i === 1 || i % 3 === 0 || i === ramp.rows.length - 1) base = add(ramp.rows[i], base)
}
base = add({ u: 472.268, v: 20.639, y: -3.96 }, base)

const flat = (a: Footpoint, b: Footpoint) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2
function anchor(p: Footpoint) {
  if (!nearWatson(p.x, p.z)) return
  const y = watsonLevel(p.x, p.z, p.y)
  if (y == null) return
  let result: Junction | undefined,
    score = Infinity
  for (const n of nodes) {
    const candidate = flat(p, n) + 2.566 * (y - n.y) ** 2
    if (candidate < score) {
      result = n
      score = candidate
    }
  }
  return score < 13 ? result : undefined
}
function exit(p: Footpoint) {
  const [u, v] = axes(p.x, p.z)
  if (u < 462) return west
  if (u > 488 || (u > 481 && v < 7)) return east
  if (v > 11) return base
  return street
}
function trace(node: Junction | undefined) {
  const path: Junction[] = []
  while (node) {
    path.push(node)
    node = node.parent
  }
  return path
}
const plain = ({ x, y, z }: Junction): Required<Footpoint> => ({ x, y, z })
type GridRoute = (a: Footpoint, b: Footpoint) => Footpoint[] | undefined
export function watsonRoute(from: Footpoint, to: Footpoint, grid: GridRoute): Footpoint[] | undefined {
  const here = anchor(from),
    there = anchor(to)
  if (!here && !there) {
    const [u, v] = axes(from.x, from.z),
      [i, j] = axes(to.x, to.z)
    const across =
      (u < 401.7 && i > 489.5 && Math.abs(j) < 134) || (i < 401.7 && u > 489.5 && Math.abs(v) < 134)
    if (!across) return
  }
  const a = here ?? exit(from),
    b = there ?? exit(to)
  if (a === b) return
  const first = here ? [from, plain(a)] : grid(from, plain(a))
  const last = there ? [plain(b), to] : grid(plain(b), to)
  if (!first?.length || !last?.length) return
  const left = trace(a),
    right = trace(b)
  let root: Junction | undefined
  while (left.length && right.length && left.at(-1) === right.at(-1)) {
    root = left.pop()
    right.pop()
  }
  const spine = [...left, root!, ...right.reverse()].map(plain)
  const route = [...first, ...spine.slice(1, -1), ...last]
  // Omit collinear internal samples for arrows and turn-by-turn steering.
  const output: Footpoint[] = []
  for (const q of route) {
    const n = output.length
    if (n && flat(output[n - 1], q) < 0.000001) continue
    if (n > 1) {
      const a = output[n - 2],
        b = output[n - 1]
      const dx = b.x - a.x,
        dz = b.z - a.z,
        x = q.x - b.x,
        z = q.z - b.z
      if (Math.abs(dx * z - dz * x) < 0.0001 && dx * x + dz * z > 0 && dx * dx + dz * dz < 11.6) output.pop()
    }
    output.push(q)
  }
  return output.length > 1 ? output : undefined
}
