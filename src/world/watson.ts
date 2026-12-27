import { Batch, CONCRETE, AGGREGATE, GLAZED_TILE, LIGHT, shade, type XYZ } from './mesh'
import { gateway, via } from './terraces'
import type { Campus } from './campus'
import { placement, type Inscriptions } from './craft'
import {
  type Section,
  type Run,
  type Node,
  type Platform,
  span,
  ramp,
  runs,
  platforms,
  supports,
  cross,
  sectionQuad,
  sectionAt,
  atWatson,
  round,
  toCenter,
} from './watsonSite'

const axis = Math.atan2(gateway.s, gateway.c)
const f = placement(gateway.x, 0, gateway.z, axis)
const pt = (p: Node, h = 0.0) => f(p.u, p.y + h, p.v)
const concrete = '#cdc4b0',
  top = '#ded3c0',
  base = '#b6ae9f',
  red = '#702d26',
  pipe = '#2e2e30'
const tread = '#b1a798',
  soffit = '#a89d8b',
  pewter = '#554a40'
const paving = '#baae96'
const section = (p: Section, d: number, h: number) => pt(cross(p, d, h))
const shifted = (v: XYZ, h: number): XYZ => [v[0], v[1] + h, v[2]]

// Actual walking strips, kept separate from the inclined outer stringers.
function slab(g: Batch, run: Run, i: number) {
  const a = run.rows[i],
    b = run.rows[i + 1]
  const [p, q, r, s] = sectionQuad(run, i).map((t) => pt(t))
  const start = run.chain[i],
    end = run.chain[i + 1]
  const depth = run === span ? 0.612 : 0.471
  const index = g.uv.length
  if (run === ramp) {
    g.quad(p, pt(a), pt(b), s, paving, CONCRETE)
    g.quad(pt(a), q, r, pt(b), paving, CONCRETE)
    g.uv.splice(index, 16, start, -a.r, start, 0, end, 0, end, -b.r, start, 0, start, a.r, end, b.r, end, 0)
  } else g.quad(p, q, r, s, run.steps ? tread : paving, run.steps ? AGGREGATE : CONCRETE)
  if (!run.steps) {
    if (run !== ramp) g.uv.splice(index, 8, start, -a.r, start, a.r, end, b.r, end, -b.r)
    if (i > 0 && i % (run === span ? 11 : 22) === 0) {
      const frame = g.frame(...pt(a), axis + Math.atan2(a.s, a.c))
      frame(0, -0.011, 0, 0.057, 0.029, a.r * 2 - 0.619, pewter)
      for (const j of [-0.041, 0.041]) frame(j, -0.009, 0, 0.017, 0.026, a.r * 2 - 0.619, '#b9a795')
    }
  } else {
    const rise = a.y - b.y
    g.quad(r, shifted(r, -rise), shifted(s, -rise), s, base, CONCRETE)
    const frame = g.frame(...pt(b, rise), axis + Math.atan2(b.s, b.c))
    frame(-0.051, 0.001, 0, 0.054, 0.005, a.r * 2 - 0.636, '#625c54')
    frame(-0.014, -0.004, 0, 0.023, 0.011, a.r * 2 - 0.624, '#d7cdb9')
    if (i === 0 || i === run.rows.length - 2)
      frame(-0.114, 0.002, 0, 0.035, 0.006, a.r * 2 - 0.636, '#dfbc62')
  }
  const r2 = run.steps ? 0.283 : 0.242
  g.quad(
    section(a, -a.r + r2, -depth),
    section(b, -b.r + r2, -depth),
    section(b, b.r - r2, -depth),
    section(a, a.r - r2, -depth),
    soffit
  )
  // The underside of each sloping flight meets the separate horizontal pad.
  if (run.steps && i === run.rows.length - 2)
    g.quad(
      section(b, b.r - r2, -depth),
      section(b, b.r - r2, 0.03),
      section(b, -b.r + r2, 0.03),
      section(b, -b.r + r2, -depth),
      soffit
    )
}

// The returns along the exterior parapets are about 1.04 m higher than the
// deck. The rolled bottom edge and the red ceramic band continue around
// the entire spiral. Positive 'inset' goes toward the walking surface.
type Profile = [number, number, string, number?]
function profile(deep: boolean): Profile[] {
  const depth = deep ? 0.612 : 0.471
  return [
    [0.292, -depth, soffit],
    [0.212, -depth, soffit],
    [0.124, -depth + 0.019, base],
    [0.053, -depth + 0.061, base],
    [0.018, -depth + 0.122, base],
    [0.002, -depth + 0.211, base],
    [0.002, -0.172, concrete],
    [0.008, -0.153, base],
    [0.002, -0.138, concrete],
    [0.002, 0.678, concrete],
    [0.012, 0.689, '#93877a'],
    [0.012, 0.704, '#672823'],
    [0.01, 0.804, red, GLAZED_TILE],
    [0.01, 0.815, pewter],
    [0.001, 0.82, '#a99f91'],
    [0.001, 1.009, concrete],
    [0.021, 1.039, top],
    [0.247, 1.039, top],
    [0.282, 1.013, top],
    [0.282, 0.098, concrete],
    [0.305, 0.018, base],
    [0.346, 0.014, base],
    [0.346, -0.229, base],
  ]
}
const shell = profile(true),
  curved = profile(false)
type End = (inset: number, h: number) => XYZ
function parapet(g: Batch, a: End, b: End, sign: number, long: boolean, start: number, end: number) {
  const band = long ? shell : curved
  for (let i = 1; i < band.length; i++) {
    const [d0, h0] = band[i - 1],
      [d, h, tint, mat] = band[i]
    const u = a(d0, h0),
      v = b(d0, h0),
      w = b(d, h),
      x = a(d, h)
    const at = g.uv.length
    if (sign > 0) g.quad(u, v, w, x, tint, mat ?? 0)
    else g.quad(v, u, x, w, tint, mat ?? 0)
    if (mat === GLAZED_TILE) {
      let l = start / 0.1024,
        r = end / 0.1024
      if (sign < 0) [l, r] = [r, l]
      g.uv.splice(at, 8, l, 0, r, 0, r, 1, l, 1)
    }
  }
  g.rod(a(0.39, 0.858), b(0.39, 0.858), 0.026, pipe, 10)
}

function caps(g: Batch, q: End, sign: number) {
  const pts: Profile[] = [
    [0.003, -0.176, base],
    [0.003, 1.007, concrete],
    [0.023, 1.036, top],
    [0.245, 1.036, top],
    [0.282, 1.01, top],
    [0.282, 0.096, concrete],
    [0.345, 0.016, base],
    [0.345, -0.176, base],
  ]
  const o = q(0.13, 0.38)
  for (let k = 0; k < pts.length; k++) {
    const [a, b, m] = pts[k],
      [c, d] = pts[(k + 1) % pts.length]
    if (sign < 0) g.tri(o, q(a, b), q(c, d), m)
    else g.tri(o, q(c, d), q(a, b), m)
  }
  g.rod(q(0.292, 0.84), q(0.392, 0.858), 0.026, pipe, 9)
}
function edge(s: Section, sign: number): End {
  return (inset: number, h: number) => section(s, (s.r - inset) * sign, h)
}

// Sweep adjoining profiles to the intersection of both offset lines.
// Keys include height because the lower ramp passes directly below itself.
// Give long straight stair rails a single span to allow for inside mitres
// longer than the first tread.
const midJoint = (e: End) =>
  e(0, 0)
    .map((x) => x.toFixed(3))
    .join('/')
function joins() {
  const at = new Map<string, End>()
  function add(q: End) {
    const key = midJoint(q)
    const last = at.get(key)
    if (!last) {
      at.set(key, q)
      return
    }
    const [x, y, z] = q(0, 0),
      [a, , b] = q(1, 0),
      [u, , v] = last(1, 0)
    const dx = a - x + (u - x),
      dz = b - z + (v - z)
    const den = 1 + (a - x) * (u - x) + (b - z) * (v - z)
    if (den > 1e-5) at.set(key, (r, h) => [x + (r * dx) / den, y + h, z + (r * dz) / den])
  }
  for (const { rows } of runs)
    for (const sign of [-1, 1]) {
      add(edge(rows[0], sign))
      add(edge(rows.at(-1)!, sign))
    }
  for (const { points, rail } of platforms)
    for (const j of rail) {
      const a = points[j],
        b = points[(j + 1) % points.length]
      const f = nodeEdge(a, b)
      add(f(a))
      add(f(b))
    }
  return (e: End) => at.get(midJoint(e)) ?? e
}
function nodeEdge(start: Node, end: Node) {
  const theta = Math.atan2(end.v - start.v, end.u - start.u)
  return (p: Node): End =>
    (inset, h) =>
      f(p.u - inset * Math.sin(theta), p.y + h, p.v + inset * Math.cos(theta))
}
const joint = joins()

function railBrackets(g: Batch, strip: Run, sign: number) {
  const n = Math.ceil(strip.length / 1.506)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.492) / n
    const p = sectionAt(strip, t * strip.length)
    const f = edge(p, sign)
    g.rod(f(0.275, 0.746), f(0.307, 0.746), 0.049, '#433833', 9)
    g.rod(f(0.298, 0.746), f(0.383, 0.787), 0.018, pipe, 7)
    g.rod(f(0.383, 0.787), f(0.39, 0.858), 0.018, pipe, 7)
  }
}
export const footlights = [span, ...runs.filter((r) => r !== span)].flatMap((strip) => {
  const n = strip.steps ? 1 : Math.ceil(strip.length / 6.935)
  return Array.from({ length: n }, (_, j) => sectionAt(strip, (strip.length * (j + 0.526)) / n)).flatMap(
    (q) => [-1, 1].map((sign) => ({ q, sign, ...atWatson(cross(q, sign * (q.r - 0.344), 0.516)) }))
  )
})
function hardware(g: Batch) {
  for (const { q, sign, x, z, y } of footlights) {
    const panel = g.frame(x, y, z, axis + Math.atan2(q.s, q.c))
    panel(0, 0, 0.043 * sign, 0.267, 0.207, 0.051, '#7f776c')
    panel(0, 0, 0.022 * sign, 0.225, 0.172, 0.028, '#494338')
    panel(0, 0, 0.003 * sign, 0.184, 0.136, 0.019, '#f1d7a0', LIGHT)
    for (const s of [-1, 1]) panel(0, s * 0.033, -sign * 0.008, 0.193, 0.009, 0.014, '#a78e6c')
  }
  // Scuppers set into the toe of the parapet on the straight span.
  for (let i = 0; i < 8; i++) {
    const p = sectionAt(span, 4.533 + 9.136 * i)
    const frame = g.frame(...pt(p), axis)
    for (const k of [-1, 1]) {
      frame(0, -0.003, k * (p.r - 0.446), 0.254, 0.013, 0.217, '#4f4948')
      for (let j = 0; j < 7; j++)
        frame(-0.108 + j * 0.036, 0.007, k * (p.r - 0.446), 0.016, 0.009, 0.218, '#77716b')
    }
  }
}

function pad(g: Batch, p: Platform) {
  const a = p.points
  for (let i = 1; i < a.length - 1; i++) {
    g.tri(pt(a[0]), pt(a[i + 1]), pt(a[i]), paving)
    g.tri(pt(a[0], -0.48), pt(a[i], -0.48), pt(a[i + 1], -0.48), soffit)
  }
  for (const j of p.rail) {
    const start = a[j],
      end = a[(j + 1) % a.length]
    const node = nodeEdge(start, end)
    parapet(
      g,
      joint(node(start)),
      joint(node(end)),
      -1,
      false,
      0,
      Math.hypot(end.v - start.v, end.u - start.u)
    )
    const mid = node({ u: (start.u + end.u) * 0.5, v: (start.v + end.v) * 0.5, y: start.y })
    g.rod(mid(0.26, 0.763), mid(0.39, 0.851), 0.021, pipe, 8)
  }
}

function piers(world: Campus, g: Batch) {
  for (const [i, p] of supports.entries()) {
    const [x, y, z] = pt(p),
      ground = world.ground(x, z) - 0.533
    const h = y - ground - (i < 4 ? 0.59 : 0.46)
    if (h < 0.15) continue
    const b = g.frame(x, ground, z, axis + p.angle)
    const w = p.a * 2,
      d = p.b * 2
    b(0, h * 0.5, 0, w - 0.084, h, d, base)
    b(0, h * 0.5, 0, w, h, d - 0.093, base)
    const f0 = placement(x, ground, z, axis + p.angle)
    for (const j of [-1, 1])
      for (const k of [-1, 1]) {
        g.cylinder(...f0(j * (w / 2 - 0.046), 0, k * (d / 2 - 0.054)), 0.047, h, base, 9)
      }
    b(0, h - 0.232, 0, w + 0.154, 0.204, d + 0.153, '#b9af9e')
    b(0, h - 0.102, 0, w + 0.236, 0.151, d + 0.214, concrete)
    b(0, h - 0.031, 0, w + 0.118, 0.073, d + 0.039, '#423c39')
    if (i < 4) {
      b(0, h - 0.072, 0, w + 0.132, 0.183, d + 0.733, base)
      for (const k of [-1, 1]) b(0, h - 0.198, k * (p.b - 0.066), w + 0.165, 0.071, 0.135, '#574f46')
    } else if (i >= 6) b(0, h - 0.071, -0.37, w + 0.124, 0.239, d + 0.979, base)
  }
}

// Raised lettering and a small oxidized plate beside each approach.
const plaques = [
  { p: sectionAt(span, 2.534), sign: 1 },
  { p: toCenter.rows.at(-2)!, sign: -1 },
]
export function bridgeText(text: Inscriptions) {
  for (const { p, sign } of plaques) {
    const yaw = axis + Math.atan2(p.s, p.c) + (sign > 0 ? Math.PI : 0)
    const face = placement(...section(p, sign * (p.r - 0.322), 0.483), yaw)
    text.put(face(0, 0.089, 0), yaw, 'RAYMOND L. WATSON', 0.764, 0.064, '#d3bf91')
    text.put(face(0, -0.012, 0), yaw, 'BRIDGE', 0.272, 0.052, '#ddcda6')
    text.put(face(0, -0.102, 0), yaw, 'OCTOBER  2005', 0.273, 0.034, '#c6b37e')
  }
}
function signs(g: Batch) {
  for (const { p, sign } of plaques) {
    const b = g.frame(...pt(p), axis + Math.atan2(p.s, p.c))
    b(0, 0.483, sign * (p.r - 0.297), 0.958, 0.426, 0.032, '#635f4c')
    b(0, 0.483, sign * (p.r - 0.31), 0.921, 0.39, 0.012, '#37443f')
    for (const k of [-1, 1])
      for (const j of [-1, 1])
        b(k * 0.424, 0.483 + 0.166 * j, sign * (p.r - 0.315), 0.021, 0.021, 0.013, '#bbad84')
  }
}
export function watsonBridge(world: Campus, g: Batch) {
  for (const run of runs) {
    for (let i = 0; i < run.rows.length - 1; i++) slab(g, run, i)
    for (const s of [-1, 1]) {
      const rows = run.rows
      const step = run.steps ? rows.length - 1 : 1
      for (let i = step; i < rows.length; i += step) {
        const a = edge(rows[i - step], s),
          b = edge(rows[i], s)
        parapet(
          g,
          i === step ? joint(a) : a,
          i === rows.length - 1 ? joint(b) : b,
          s,
          run === span,
          run.chain[i - step],
          run.chain[i]
        )
      }
      railBrackets(g, run, s)
      if (run === span) caps(g, edge(rows[0], s), -s)
      if (run === ramp || run === toCenter || run.id === 'sidewalk stair')
        caps(g, edge(rows[rows.length - 1], s), s)
    }
  }
  for (const p of platforms) pad(g, p)
  piers(world, g)
  hardware(g)
  signs(g)
  // Circular planter in the open core of the ramp, around the existing tree.
  const [x, z] = via(round.u, round.v)
  const y = world.ground(x, z)
  g.cylinder(x, y - 0.441, z, 4.723, 0.682, shade('#a9a090', 0.87), 50, 4.723, AGGREGATE)
  g.cylinder(x, y + 0.246, z, 4.463, 0.039, '#5b4c32', 50, 4.463, 15)
}
