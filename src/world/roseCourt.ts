import { Batch, CONCRETE, MULCH, AGGREGATE, LIGHT, POLISHED, type XYZ } from './mesh'
import { roseCut, roseColumns } from './barclayApron'
import { gateway, via } from './terraces'
import { type Campus, clamp } from './campus'
import { placement, type Inscriptions } from './craft'
import {
  roseU,
  roseV,
  roseSite,
  roseBeds,
  roseHeight,
  pathEnd,
  plinthFloor,
  centerPath,
  backBed,
  tablet,
  clipped,
  type BedPoint,
  disc,
} from './roseLayout'

const theta = Math.atan2(gateway.s, gateway.c)
const f = placement(gateway.x, 0, gateway.z, theta)
const walk = '#c8beae'
const at = (a: number, b: number, dy = 0) => f(a + roseU, roseHeight(a, b) + dy, b + roseV)
const lifted = (p: XYZ, d: number): XYZ => [p[0], p[1] + d, p[2]]

// A continuous, shallow grade. Use one shared coordinate frame for scores,
// independent of the chosen tessellation of the surface.
function approach(g: Batch, world: Campus) {
  const [l, r, t, b] = roseSite
  const n = roseColumns,
    m = 26
  const tile = (row: number, col: number) => {
    const x = l + (r - l) * clamp(col / n)
    const z = t + (b - t) * clamp(row / m)
    const u = x + (col < 0 ? -2.98 : col > n ? 2.98 : 0)
    const v = z + (row < 0 ? -2.98 : row > m ? 2.98 : 0)
    const corner = u !== x || v !== z
    const h = corner ? world.ground(...via(u + roseU, v + roseV)) - 0.062 : roseHeight(u, v)
    const p = f(u + roseU, h, v + roseV)
    return { p, uv: [u + centerPath + 0.07, v + centerPath] as BedPoint }
  }
  for (let j = -1; j <= m; j++)
    for (let i = -1; i <= n; i++) {
      // The sloping walk from Barclay meets the garden at this edge.
      if (j < 0 && i >= roseCut && i < n) continue
      const a = tile(j, i),
        b = tile(j + 1, i),
        c = tile(j + 1, i + 1),
        d = tile(j, i + 1)
      g.quad(a.p, b.p, c.p, d.p, walk, CONCRETE)
      g.mapUV(...a.uv, ...b.uv, ...c.uv, ...d.uv)
    }
  // Granite expansion joints and the darker band along the outer walks.
  for (const a of [-15.247, 16.394, 21.082, 25.72, 29.08]) {
    const stretch = a > 20 ? 7.73 : 18.34
    for (let p = -stretch; p < stretch; p += 1.446) {
      const q = Math.min(stretch, p + 1.446)
      g.quad(
        at(a - 0.105, p, 0.014),
        at(a - 0.105, q, 0.014),
        at(a + 0.105, q, 0.014),
        at(a + 0.105, p, 0.014),
        '#a78e74',
        AGGREGATE
      )
    }
  }
}

function frontage(g: Batch, start: BedPoint, end: BedPoint, half: number, height: number, tint: string) {
  const [a, b] = start,
    [x, z] = end
  const dx = x - a,
    dz = z - b
  const len = Math.hypot(dx, dz),
    count = Math.ceil(len / 1.093)
  const p = (i: number, k: number) => {
    const delta = ((i === 0 ? -0.493 : i === count ? 0.493 : 0) * half) / len
    return at(
      a + (i / count + delta) * dx - (k * half * dz) / len,
      b + (i / count + delta) * dz + (k * half * dx) / len,
      height
    )
  }
  for (let i = 0; i < count; i++) {
    const l = p(i, -1),
      r = p(i, 1),
      s = p(i + 1, 1),
      t = p(i + 1, -1)
    g.quad(l, r, s, t, tint, CONCRETE)
    // Vertical outer and inner faces down into the concrete walk.
    const face = (a: XYZ, b: XYZ) =>
      g.quad(b, a, lifted(a, -height - 0.058), lifted(b, -height - 0.058), '#a89d8d')
    face(l, r)
    face(r, s)
    face(s, t)
    face(t, l)
  }
}
function plantBeds(g: Batch) {
  for (const { side, sign, from, to, outer0, outer1 } of roseBeds) {
    const nu = 8,
      nv = Math.max(2, Math.ceil(to - from))
    const point = (i: number, j: number) => {
      const v = from + ((to - from) * j) / nv
      const u = pathEnd(v)
      const a = u + ((outer0 + ((outer1 - outer0) * j) / nv - u) * i) / nu
      const h =
        0.048 +
        0.043 * Math.sin(Math.min(1, (a - u) * 0.26) * Math.PI) +
        0.014 * Math.sin(a * 3.2 + v * 1.947)
      return at(a * side, v * sign, h)
    }
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = point(i, j),
          b = point(i, j + 1),
          c = point(i + 1, j + 1),
          d = point(i + 1, j)
        if (sign === side) g.quad(a, b, c, d, '#7a5139', MULCH)
        else g.quad(a, d, c, b, '#7a5139', MULCH)
      }
    // Stepped outlines have T-junctions at the two sides of a bed.
    // A short earth skirt closes the edge at glancing camera angles.
    for (const j of [0, nv])
      for (let i = 0; i < nu; i++) {
        const a = point(i, j),
          b = point(i + 1, j)
        const c = lifted(b, -0.112),
          d = lifted(a, -0.112)
        g.quad(a, b, c, d, '#513528', MULCH)
        g.quad(b, a, d, c, '#513528', MULCH)
      }
    const curb = (a: number, b: number, c: number, d: number, h = 0.126) =>
      frontage(g, [side * a, sign * b], [side * c, sign * d], 0.087, h, '#bcb6ab')
    curb(pathEnd(from), from, pathEnd(to), to, side < 0 ? 0.166 : 0.109)
    if (from === centerPath) curb(disc, from, side < 0 ? outer0 : backBed, from, side < 0 ? 0.167 : 0.106)
  }
  const r = centerPath,
    a = backBed,
    b = 14.744
  g.quad(at(a, -r, 0.072), at(a, r, 0.072), at(b, r, 0.072), at(b, -r, 0.072), '#654a37', MULCH)
  frontage(g, [a, -r], [a, r], 0.08, 0.091, '#cec8b8')
  for (const edge of clipped) {
    for (let i = 1; i < edge.length; i++) frontage(g, edge[i - 1], edge[i], 0.089, 0.102, '#bdb29d')
  }
}
function base(g: Batch) {
  const [x, z] = via(roseU, roseV)
  const ring = (y: number, r: number, h: number, tint: string, r2 = r, m = 0) =>
    g.cylinder(x, plinthFloor + y, z, r, h, tint, 72, r2, m)
  ring(-0.016, 1.061, 0.224, '#aba69c', 1.051, AGGREGATE)
  ring(0.208, 1.051, 0.013, '#c9c6bd', 1.034)
  ring(0.221, 0.862, 0.012, '#20222a')
  ring(0.232, 0.86, 0.136, '#29292d', 0.861)
  ring(0.367, 0.861, 0.014, '#181b1e', 0.847)
  ring(0.381, 0.848, 0.014, '#181a22', 0.848, POLISHED)
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5 + 0.633,
      u = 0.936 * Math.cos(a),
      v = 0.936 * Math.sin(a)
    const light = (dy: number, r: number, h: number, tint: string, m = 0) =>
      g.cylinder(...at(u, v, dy), r, h, tint, 12, r, m)
    light(0.221, 0.037, 0.018, '#333233')
    light(0.235, 0.027, 0.153, '#353138')
    light(0.387, 0.026, 0.037, '#faf5d9', LIGHT)
    light(0.425, 0.021, 0.003, '#c4ba98')
  }
}
const plaqueYaw = theta + 2.226,
  tip = 1.096
const place = placement(...at(...tablet), plaqueYaw)
function stone(g: Batch) {
  const a = 0.311,
    b = 0.227,
    h = 0.922,
    r = h - (2 * b) / Math.tan(tip)
  const l = place(-a, h, -b),
    s = place(a, h, -b),
    c = place(-a, r, b),
    d = place(a, r, b)
  const m = place(-a, -0.149, -b),
    n = place(a, -0.149, -b),
    o = place(-a, -0.149, b),
    p = place(a, -0.149, b)
  g.quad(o, p, d, c, '#9e9283', AGGREGATE)
  g.quad(m, o, c, l, '#a49e92', AGGREGATE)
  g.quad(p, n, s, d, '#918a81', AGGREGATE)
  g.quad(n, m, l, s, '#a6a190', AGGREGATE)
  g.quad(l, c, d, s, '#b9b1a3', AGGREGATE)
  for (const [scale, y, tint] of [
    [0.872, 0.004, '#927d53'],
    [0.843, 0.008, '#393433'],
  ] as const) {
    const point = (x: number, v: number) =>
      place(a * scale * x, (h + r) * 0.5 - (v * b * scale) / Math.tan(tip) + y, v * b * scale)
    g.quad(point(-1, -1), point(-1, 1), point(1, 1), point(1, -1), tint)
  }
}

export function roseLettering(text: Inscriptions) {
  const y = 0.922 - 0.227 / Math.tan(tip)
  const label = (row: number, name: string, width: number, h: number, ink = '#e9dbb7') => {
    text.put(
      place(0, y + row * Math.cos(tip) + 0.016, -row * Math.sin(tip)),
      plaqueYaw,
      name,
      width,
      h,
      ink,
      tip
    )
  }
  label(0.137, 'LAUREL L. WILKENING', 0.417, 0.046)
  label(0.071, 'ROSE GARDEN', 0.264, 0.037)
  label(-0.024, 'FORM NO. 2', 0.236, 0.035)
  label(-0.103, 'BRIAN R. PELLAR', 0.217, 0.025)
  label(-0.149, 'BRONZE', 0.093, 0.017)
}
export function roseCourt(g: Batch, world: Campus) {
  approach(g, world)
  plantBeds(g)
  base(g)
  stone(g)
}
