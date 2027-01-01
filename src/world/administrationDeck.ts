import type { Section } from './construction'
import { AGGREGATE, LIGHT, SANDED, type Tint } from './mesh'
import { pier, placement } from './craft'
import { deck } from './plazas'
import { balconyEdge, mainTreads, outerTreads } from './administrationGrade'
import { lowerCourt } from './administrationCourt'
import { channelLetters } from './studentLetters'
import { heightOn, officeBalcony, officeBridge, officeDeck as level, officeEntrance, officePath, officeRibs, officeStairs } from './terraces'
import { adminGuard as guard } from './administrationPlan'
import { adminTint as tint } from './administrationPrecast'

const parapet = '#dfe0dc',
  cap = '#e9e8e2',
  walk = '#c0b6a7',
  graphite = '#28292b'
type Turn = -1 | 0 | 1
type Profile = [v: number, y: number][]
// The leaning parapet, clockwise from the soffit to the inner face, then the
// rail on top. Offsets are measured outdoors from the walking boundary.
const wall: Profile = [
  [-0.3, guard.foot],
  [0.04, guard.foot],
  [0.05, guard.fold],
  [guard.flare, 3.42],
  [0.03, guard.wall],
  [-0.1, guard.wall],
  [-0.1, level - 0.02],
]
const rail: Profile = [
  [-0.2, guard.rail - 0.1],
  [0.15, guard.rail - 0.1],
  [0.15, guard.rail],
  [-0.2, guard.rail],
  [-0.2, guard.rail - 0.1],
]
export type GuardRun = { side: Section; half: number; turns: [Turn, Turn]; posts: number[]; drop?: (u: number) => number }

export function guardRuns(s: Section): GuardRun[] {
  const list = officeBalcony,
    n = list.length
  const bend = (a: number, b: number): Turn => {
    const [u, v, x, z] = list[(a + n) % n],
      [p, q, r, t] = list[(b + n) % n]
    if (Math.hypot(x - p, z - q) > 0.01) return 0
    return (x - u) * (t - q) - (z - v) * (r - p) < 0 ? 1 : -1
  }
  return list.map(([u, v, x, z], i) => {
    const half = Math.hypot(x - u, z - v) / 2,
      middle = [(u + x) / 2, (v + z) / 2],
      along = Math.abs(x - u) > 0.1
    // Posts keep the 1.5 module rhythm of the bays above, centred on the tower.
    const origin = along ? (1.88 - middle[0]) * Math.sign(x - u) : (1.31 - middle[1]) * Math.sign(z - v)
    const posts: number[] = []
    for (let k = -30; k <= 30; k++) {
      const p = origin + (k + 0.5) * guard.pitch
      if (Math.abs(p) < half - 0.3) posts.push(p)
    }
    return { side: s.turn(middle[0], middle[1], Math.atan2(z - v, x - u)), half, turns: [bend(i - 1, i), bend(i, i + 1)], posts }
  })
}
function extrude({ side, half, turns, drop = () => 0 }: GuardRun, profile: Profile, c: Tint) {
  const end = (e: 0 | 1, [v, y]: Profile[number]) => {
    const u = e ? half + turns[1] * v : -half - turns[0] * v
    return side.at(u, y + drop(u), v)
  }
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1],
      b = profile[i]
    side.g.quad(end(1, a), end(1, b), end(0, b), end(0, a), c, SANDED)
  }
  // Openings show the section of the casting.
  for (const e of [0, 1] as const)
    if (!turns[e])
      for (let i = 2; i < profile.length - 1; i++) {
        const [a, b, d] = [profile[1], profile[i], profile[i + 1]].map((p) => end(e, p))
        if (e) side.g.tri(a, d, b, c, SANDED)
        else side.g.tri(a, b, d, c, SANDED)
      }
}
function guardLine(run: GuardRun, detail: boolean) {
  extrude(run, detail ? wall : [wall[1], wall[3], wall[4], wall[5], wall[6]], parapet)
  extrude(run, rail, cap)
  const { side, posts, drop = () => 0 } = run
  posts.forEach((u, i) => {
    const y = drop(u)
    if (!detail) {
      side.face(u - 0.17, u + 0.17, guard.wall + y, guard.rail - 0.1 + y, 0.1, parapet, SANDED)
      return
    }
    // A tapered post hangs in front of the sloping face.
    pier(
      side.g,
      side.at,
      u,
      [
        [guard.post + y, 0.2, 0.02, 0.15],
        [guard.wall + y, 0.34, -0.08, 0.115],
        [guard.rail - 0.095 + y, 0.45, -0.1, 0.125],
      ],
      cap
    )
    if (i === posts.length - 1) return
    const x = u + guard.pitch / 2,
      p = side.at,
      h = drop(x),
      w = 0.009
    side.g.quad(
      p(x + w, 3.44 + h, guard.flare - 0.002),
      p(x + w, guard.wall + h, 0.034),
      p(x - w, guard.wall + h, 0.034),
      p(x - w, 3.44 + h, guard.flare - 0.002),
      tint.groove
    )
  })
}
const field = (() => {
  // The lines of the cross come from edges running along them, so the two
  // approaches can be moved without touching the slab.
  const lines = (list: number[]) => [...new Set(list)].sort((a, b) => a - b)
  return {
    x: lines(officeBalcony.filter(([u, , x]) => u === x).map(([u]) => u)),
    z: lines(officeBalcony.filter(([, v, , z]) => v === z).map(([, v]) => v)),
  }
})()

export function adminDeck(s: Section, detail: boolean) {
  const { x, z } = field,
    p = s.at
  // Three non-overlapping slabs make the cross, each with a soffit.
  for (const [a, b, c, d] of [
    [x[1], x[2], z[0], z[3]],
    [x[0], x[1], z[1], z[2]],
    [x[2], x[3], z[1], z[2]],
  ]) {
    s.g.quad(p(a, level, c), p(a, level, d), p(b, level, d), p(b, level, c), walk, AGGREGATE)
    s.g.quad(p(b, guard.foot, c), p(b, guard.foot, d), p(a, guard.foot, d), p(a, guard.foot, c), '#8f8575', SANDED)
  }
  // Slab edges at the two breaks in the guard.
  officeBalcony.forEach(([, , a, b], i) => {
    const [c, d] = officeBalcony[(i + 1) % officeBalcony.length],
      half = Math.hypot(c - a, d - b) / 2
    if (half > 0.01) s.turn((a + c) / 2, (b + d) / 2, Math.atan2(d - b, c - a)).face(-half, half, guard.foot, level, 0, tint.cast, SANDED)
  })
  for (const run of guardRuns(s)) guardLine(run, detail)
  bridge(s, detail)
  lowerCourt(s, detail)
  stairs(s, detail)
}
function bridge(s: Section, detail: boolean) {
  const [a, b, h0, h1, , r] = officeBridge
  deck(s.g, s.at, a, b, 1.2 - r, 1.2 + r, h0, h1, walk, AGGREGATE, 0.41)
  const half = (b - a) / 2
  for (const e of [-1, 1]) {
    const line = 1.2 + e * (r - 0.081),
      side = s.turn((a + b) / 2, line, e > 0 ? 0 : Math.PI)
    const drop = (u: number) => heightOn(officeBridge, (a + b) / 2 + e * u) - level
    const posts = [-1.5, -0.5, 0.5, 1.5].map((k) => k * guard.pitch)
    guardLine({ side, half, turns: [0, 0], posts, drop }, detail)
    if (!detail) continue
    for (const k of [-1, 1]) {
      const u = k * guard.pitch,
        y = level + drop(u)
      side.box(u, y + 0.275, -0.115, 0.371, 0.182, 0.05, graphite)
      side.box(u, y + 0.267, -0.145, 0.315, 0.108, 0.019, '#ffe6bd', LIGHT)
    }
  }
}
function stairs(s: Section, detail: boolean) {
  const g = s.g,
    p = placement(...s.at(officeEntrance, 0, 0), s.grid.angle + Math.PI / 2)
  const [start, end, y0, y1, count] = officeStairs
  const dv = (end - start) / count, dy = (y0 - y1) / count
  const pitch = (v: number) => y0 - (v - start) * dy / dv
  const a = balconyEdge, r = officeRibs[3]
  // Cast stair slab. Its soffit is parallel to the nosings. Keep the
  // diagonal open to the sky behind it when viewed from the side path.
  const h0 = y0 - 0.07, h1 = y1 - 0.09, thick = 0.377
  deck(g, p, a, end, -r, r, h0, h1, '#84796d', SANDED, thick)
  g.quad(p(a, h0 - thick, r), p(a, h0 - thick, -r), p(end, h1 - thick, -r), p(end, h1 - thick, r), '#928675', SANDED)
  if (detail) {
    for (const [v, z, , y] of mainTreads) {
      deck(g, p, v, z, -r + 0.055, r - 0.055, y, y, walk, AGGREGATE, dy + 0.01)
      deck(g, p, z - 0.067, z - 0.014, -r + 0.095, r - 0.095, y + 0.004, y + 0.004, '#635a54', SANDED)
      s.box(officeEntrance, y - 0.018, z - 0.001, 2 * r - 0.128, 0.032, 0.011, '#d3c4b0', SANDED)
    }
  } else deck(g, p, a, end, -r + 0.08, r - 0.08, y0, y1, walk, AGGREGATE, 0.12)
  for (const [v, z, half, y] of outerTreads) {
    deck(g, p, v, z, -half, half, y, y, walk, AGGREGATE, 0.567)
    if (detail) {
      deck(g, p, z - 0.09, z - 0.022, -half + 0.02, half - 0.02, y + 0.004, y + 0.004, '#e6ddc8', SANDED)
      for (const e of [-1, 1]) deck(g, p, v, z - 0.09, half * e - 0.034 - e * 0.056,
        half * e + 0.034 - e * 0.056, y + 0.004, y + 0.004, '#e6ddc8', SANDED)
    }
  }
  for (const e of [-1, 1]) {
    const side = s.turn(officeEntrance + e * r, (a + end) / 2, -e * Math.PI / 2)
    const half = (end - a) / 2
    const drop = (u: number) => (y1 - y0) * (0.5 - e * u / (end - a))
    if (!detail) {
      deck(g, p, a, end, e * r - 0.17, e * r + 0.17, y0 + 1.03, y1 + 1.03, cap, SANDED, 1.45)
      continue
    }
    const posts = [-1.5, -0.5, 0.5, 1.5].map(k => k * guard.pitch)
    guardLine({ side, half, turns: [0, 0], posts, drop }, true)
    // The two shielded lamps on each cheek sit inside the concrete.
    for (const v of [start + dv * 1.36, end - dv * 2.32]) {
      const y = pitch(v) + 0.361, u = officeEntrance + e * r
      s.box(u - e * 0.12, y, v, 0.059, 0.182, 0.205, '#7c7062')
      s.box(u - e * 0.154, y - 0.02, v, 0.028, 0.098, 0.155, '#ffe0a8', LIGHT)
      s.box(u - e * 0.145, y + 0.06, v, 0.12, 0.049, 0.222, '#685447')
    }
  }
  if (!detail) return
  // Two bronze rails break at the wide landing, each with a horizontal
  // extension which turns down over the additional pair of shallow steps.
  const bronze = '#3b302b', rail = '#483933'
  for (const z of officeRibs.slice(1, -1)) {
    const railHeight = (v: number) => pitch(v) + 0.963
    const last = end + 0.106, first = start + 0.135, toe = officePath[1] + 0.253
    const stations = [[26.27, railHeight(first)], [first, railHeight(first)],
      [last, railHeight(last)], [33.685, railHeight(last)], [toe, officePath[3] + 0.902]]
    for (let j = 1; j < stations.length; j++) {
      const [v, y] = stations[j - 1], [q, h] = stations[j]
      g.rod(p(v, y, z), p(q, h, z), 0.038, rail, 8)
    }
    for (let j = 0; j < count; j += 2) {
      const v = start + (j + 0.613) * dv
      g.rod(p(v, y0 - j * dy, z), p(v, railHeight(v), z), 0.021, bronze, 7)
      s.post(officeEntrance - z, y0 - j * dy, v, 0.056, 0.031, graphite, 8)
    }
    for (const [v, y, h] of [[26.27, y0, railHeight(first)], [last, y1, railHeight(last)],
      [33.685, y1, railHeight(last)], [toe, officePath[3] - 0.01, officePath[3] + 0.902]]) {
      g.rod(p(v, y, z), p(v, h, z), 0.026, bronze, 7)
      s.post(officeEntrance - z, y, v, 0.056, 0.031, graphite, 8)
    }
  }
}

// Dark serif capitals stand on the leaning parapet at three corners. Only the
// first letter of the Ring Mall line is visible in the photographs.
export const adminNames = [
  { edge: 2, centre: 21.3, length: 4.8 },
  { edge: 7, centre: 20.92, length: 4.1 },
  { edge: 11, centre: 11.35, length: 4.4 },
]
export function adminLetters(s: Section) {
  const runs = guardRuns(s),
    lean = Math.atan2(guard.flare - 0.03, guard.wall - 3.42)
  for (const { edge, centre, length } of adminNames) {
    const [u, v, x, z] = officeBalcony[edge],
      along = Math.abs(x - u) > 0.1,
      side = runs[edge].side
    const at = along ? (centre - (u + x) / 2) * Math.sign(x - u) : (centre - (v + z) / 2) * Math.sign(z - v)
    const local = side.turn(at)
    // Tilt the line of type with the parapet: h follows the slope, d leaves it.
    const slope: Section['at'] = (a, h, d) =>
      local.at(a, 3.665 + h * Math.cos(lean) + d * Math.sin(lean), 0.17 - h * Math.sin(lean) + d * Math.cos(lean))
    const leaning = Object.assign(Object.create(local) as Section, { at: slope })
    channelLetters(leaning, 'ALDRICH HALL', length, 0, 0.34, 0.002, '#2a2624', '#3d3733', '#1f1c1b', 0.045)
  }
}
