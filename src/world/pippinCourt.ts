import { ALUMINUM, SANDED, type Batch } from './mesh'
import type { Inscriptions } from './craft'
import { Section } from './construction'
import { pippinGrid } from './surveySites'
import { courtPaving } from './highBayPaving'
import { pippinField as field } from './pippinSite'
import { bleachers, court, courtSlope, firstSeat, goals, pippinLobby, rowDepth, shortFlights, stands } from './pippinPlan'

const ivory = '#e1ddcd', pale = '#bcb7a4', charcoal = '#474441', black = '#302f2e', rail = '#656965'
const { u, v, half, side } = court
const paint = '#e5e0d4'
const pi = Math.PI

function stripes(s: Section, tablets?: Inscriptions) {
  // Paint only the court plane. All four corners are evaluated on it,
  // including at the tangent between the arc and the corner stripe.
  const pt = (x: number, z: number) => s.at(u + x, courtSlope(u + x, v + z) + 0.011, v + z)
  function line(x: number, z: number, a: number, b: number, w = 0.078) {
    const k = w / (2 * Math.hypot(a - x, b - z))
    const p = (z - b) * k, q = (a - x) * k
    s.g.quad(pt(x - p, z - q), pt(x + p, z + q), pt(a + p, b + q), pt(a - p, b - q), paint)
  }
  function arc(x: number, radius: number, start: number, end: number, n: number, dotted = false) {
    const at = (i: number, r: number) => {
      const a = start + (end - start) * i / n
      return pt(x + r * Math.cos(a), r * Math.sin(a))
    }
    for (let i = 0; i < n; i += dotted ? 2 : 1)
      s.g.quad(at(i, radius + 0.039), at(i, radius - 0.039),
        at(i + 1, radius - 0.039), at(i + 1, radius + 0.039), paint)
  }
  line(0, -side, 0, side)
  arc(0, 1.818, 0, pi * 2, 60)
  for (const d of [-1, 1]) {
    const e = d * half, a = e - d * 5.803, mid = e - d * 1.455
    const turn = d === 1 ? pi / 2 : -pi / 2
    line(-half, d * side, half, d * side)
    line(e, -side - 0.034, e, side + 0.034)
    line(a, -1.829, a, 1.829)
    arc(a, 1.827, turn, turn + pi, 30)
    arc(a, 1.827, turn - pi, turn, 30, true)
    arc(mid, 6.317, turn, turn + pi, 62)
    line(mid + 0.216 * d, -0.763, mid + 0.216 * d, 0.763)
    for (const h of [-1, 1]) {
      line(e, h * 1.829, a, h * 1.829)
      line(e, h * 6.317, mid, h * 6.317)
      for (const dx of [1.231, 2.388, 3.286, 4.186]) {
        const x = e - d * dx
        line(x, 1.819 * h, x, 1.998 * h, dx === 1.231 ? 0.214 : 0.067)
      }
    }
    // Sideline lettering is tilted with the diagonal slab. Grade and
    // pitch reverse together at the other end of the court.
    const z = v + d * 8.056
    tablets?.put(s.at(u, courtSlope(u, z) + 0.017, z), s.grid.angle + (d < 0 ? pi : 0),
      'FOR MIDDLE EARTH RESIDENTS ONLY', 11.638, 0.302, paint, pi / 2 + d * 0.00686, 0, d * 0.00679)
  }
}

function goal(s: Section, x: number, sign: number) {
  const t = s.turn(x, v, sign * pi / 2)
  const base = courtSlope(x, v), board = 1.726, hoop = board + 0.402, y = base + 3.044
  t.post(0, base - 0.019, 0, 0.154, 0.106, charcoal, 10)
  t.post(0, base, 0, 0.092, 2.634, pale, 10)
  t.pipe([0, base + 2.63, 0], [0, y + 0.259, 0.717], 0.091, pale)
  t.pipe([0, y + 0.259, 0.714], [0, y + 0.259, board], 0.091, pale)
  for (const d of [-1, 1]) {
    t.pipe([0, base + 1.841, 0], [0.505 * d, y + 0.038, board], 0.031, rail)
    t.pipe([0, y + 0.264, 0.773], [0.505 * d, y + 0.739, board], 0.032, rail)
  }
  // Opaque park backboard, painted target, welded bracket and rim.
  t.box(0, y + 0.384, board, 1.822, 1.073, 0.069, ivory, ALUMINUM)
  for (const d of [-1, 1]) {
    t.box(0.298 * d, y + 0.236, board + 0.037, 0.048, 0.492, 0.014, charcoal)
    t.box(0, y + 0.236 + d * 0.222, board + 0.038, 0.599, 0.049, 0.013, charcoal)
    t.box(0, y + 0.384 + d * 0.525, board + 0.003, 1.832, 0.036, 0.091, rail)
  }
  const orange = '#b8582e'
  t.box(0, y - 0.024, board + 0.118, 0.186, 0.091, 0.196, orange)
  const ring = (k: number, r: number, drop: number): [number, number, number] =>
    [Math.cos(k * pi / 12) * r, y - drop, hoop + Math.sin(k * pi / 12) * r]
  for (let i = 0; i < 24; i++) {
    t.pipe(ring(i, 0.228, 0), ring(i + 1, 0.228, 0), 0.012, orange, 5)
    if (i % 2) continue
    for (const d of [-1, 1]) {
      t.pipe(ring(i, 0.226, 0), ring(i + d * 2, 0.145, 0.246), 0.0057, ivory, 3)
      t.pipe(ring(i + d * 2, 0.145, 0.246), ring(i + d * 3, 0.128, 0.418), 0.0054, ivory, 3)
    }
  }
}

function seating(s: Section) {
  for (const [a, b] of bleachers) {
    const mid = (a + b) / 2
    for (let i = 0; i < 3; i++) {
      const z = firstSeat + rowDepth * i, y = stands(mid, i)
      s.box(mid, y - 0.042, z, b - a, 0.084, 0.354, ivory, ALUMINUM)
      s.box(mid, y - 0.084, z - 0.163, b - a, 0.074, 0.022, pale)
      for (let k = -1; k <= 1; k++) {
        const x = mid + k * 1.768
        s.box(x, y - 0.237, z, 0.084, 0.4, 0.092, rail, ALUMINUM)
        s.box(x, y - 0.109, z, 0.067, 0.076, 0.329, rail, ALUMINUM)
        s.box(x, y - 0.385, z, 0.096, 0.069, 0.412, rail, ALUMINUM)
      }
    }
  }
  for (const { a, v, end, n, y, h, width } of shortFlights) {
    for (let i = 0; i < n; i++) {
      const x = a + width * i, level = y + (h > 0 ? i + 1 : i) * h
      const dx = h > 0 ? 0.017 : -0.048
      s.lid(x + dx, x + dx + 0.032, v, end, level + 0.006, rail)
    }
    if (n < 3) continue
    const edge = a + (n - 1) * width, top = y + n * h
    for (const z of [v + 0.039, end - 0.039]) {
      s.pipe([a, y + h + 0.91, z], [edge, top + 0.91, z], 0.022, rail)
      for (const [x, level, offset] of [[a, y + h, -0.33], [edge, top, 0.338]]) {
        s.pipe([x, level + 0.91, z], [x + offset, level + 0.91, z], 0.022, rail)
        const pad = field.level(x + offset, z)!
        s.post(x + offset, pad - 0.012, z, 0.026, level + 0.926 - pad, rail)
        s.post(x + offset, pad, z, 0.063, 0.041, charcoal, 8)
      }
    }
  }
}

function fixtures(s: Section) {
  // West photo. Metal slats and two end frames on the right of the entry.
  const t = s.turn(-12.931, 8.332, pi / 2), y = field.level(-12.931, 8.332)!
  for (const d of [-1, 1]) {
    const x = d * 0.82
    for (const z of [-0.225, 0.216]) t.post(x, y - 0.071, z, 0.024, 0.704, black)
    t.pipe([x, y + 0.42, -0.214], [x, y + 0.87, -0.383], 0.021, black)
    t.pipe([x, y + 0.629, -0.22], [x, y + 0.629, 0.214], 0.023, black)
  }
  for (let j = 0; j < 7; j++) {
    t.box(0, y + 0.43, 0.215 - j * 0.072, 1.803, 0.039, 0.058, charcoal)
    t.box(0, y + 0.476 + j * 0.061, -0.238 - j * 0.023, 1.803, 0.048, 0.038, charcoal)
  }
  const bin = s.turn(-11.756, pippinLobby.left + 0.773)
  bin.post(0, 13.009, 0, 0.253, 0.771, '#928e80', 14)
  bin.post(0, 13.779, 0, 0.269, 0.145, '#565751', 14, 0.198)
  bin.post(0, 13.924, 0, 0.142, 0.01, '#202323', 14)
  // The north patio overlooks the loading drive.
  s.box(-11.103, 12.545, -27.649, 0.166, 3.059, 6.954, '#af9879', SANDED)
  s.box(-11.103, 14.097, -27.649, 0.203, 0.071, 6.988, pale)
  for (const z of [-29.451, -27.566, -25.682]) {
    s.box(-11.196, 13.376, z, 0.095, 1.354, 0.119, '#d1b18e', SANDED)
  }
}

export function pippinCourt(g: Batch, tablets?: Inscriptions) {
  const s = new Section(g, pippinGrid)
  const joint = courtPaving(s, field)
  const { left, right, glass } = pippinLobby
  for (let i = 1; i < 6; i++) {
    const z = left + (right - left) * i / 6
    joint([-15.789, z], [glass, z])
  }
  for (const x of [-13.542, -11.186]) joint([x, left], [x, right])
  for (let i = 0; i < 12; i++) {
    const x = -15.074 + 2.78 * i
    joint([x, 32.337], [x, 35.286])
    joint([x, 52.386], [x, 53.688])
  }
  for (let i = 0; i < 7; i++) {
    const z = 35.674 + i * 2.714
    joint([-16.346, z], [-13.673, z])
    joint([15.129, z], [16.748, z])
  }
  stripes(s, tablets)
  for (let i = 0; i < 2; i++) goal(s, goals[i], i ? 1 : -1)
  seating(s)
  fixtures(s)
}
