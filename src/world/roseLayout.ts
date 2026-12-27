// The middle of the plinth and the two clipped axes are read in the same
// coordinate system as the Gateway stairs and Watson Bridge. All offsets in
// this file are metres relative to the garden's centre.
export const roseU = 371.577,
  roseV = 1.293,
  plinthFloor = -0.671
export type BedPoint = [u: number, v: number]
export type BedSection = {
  side: number
  sign: number
  from: number
  to: number
  outer0: number
  outer1: number
}
export const roseSite = [-16.218, 30.12, -20.677, 18.947]
export const centerPath = 1.171,
  disc = 2.846
export const tablet: [number, number] = [1.992, 1.916]
const farEnd = 14.744,
  lateral = 16.133

// Ramp down towards Pereira Drive, the paved walks on either side and the
// abutment. The small octagon surrounding the artwork is level.
const blend = (v: number, a: number, b: number) => {
  const w = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return w * w * (3 - 2 * w)
}
export function roseHeight(a: number, b: number) {
  const d = Math.abs(b)
  const u = Math.max(0, Math.abs(a) - disc),
    v = Math.max(0, d - disc)
  const east = a > 0
  const rise = Math.hypot(u * (east ? 0.03755 : 0.0201), v * (b > 0 ? 0.0306 : 0.0375))
  const pitched = plinthFloor - rise
  const y = -1.195 - 0.0125 * (a - 10) + 0.005 * b - 0.0031 * d
  const outer = Math.max(
    east ? blend(a, 10.82, 18) : blend(-a, 9.7, 13.65),
    blend(d, 10 + 1.7 * blend(a, 0, 9), 17.4)
  )
  const apron = east
    ? y + 0.086 * blend(a, 17, 30) - 0.548 * blend(a, 16.82, 30.12) * blend(d, 2.17, 17.32)
    : y - 0.046 * blend(-a, 9, 14)
  return pitched * (1 - outer) + apron * outer
}

export function roseMargin(a: number, b: number) {
  const [left, right, top, bottom] = roseSite
  return Math.min(right - a, a - left, b - top, bottom - b)
}
export function pathEnd(offset: number) {
  return centerPath + Math.max(0, disc - offset)
}

export const roseBeds: BedSection[] = []
export const plantings: BedPoint[][] = []
export const clipped: BedPoint[][] = []
const borders: [number, number, number, number][][] = [
  [
    [centerPath, disc, 10.131, 10.131],
    [disc, 6.212, 10.131, 10.131],
    [6.212, 8.581, 10.131, 10.841],
    [8.581, 12.108, 10.841, 13.022],
    [12.108, lateral, 13.022, 13.022],
  ],
  [
    [centerPath, disc, farEnd, farEnd],
    [disc, 6.782, farEnd, farEnd],
    [6.782, 9.944, 11.789, 11.789],
    [9.944, 13.071, 8.779, 8.779],
    [13.071, lateral, 5.742, 5.742],
  ],
]
for (const side of [-1, 1])
  for (const sign of [-1, 1]) {
    const outer: BedPoint[] = [],
      inner: BedPoint[] = []
    for (const [from, to, outer0, outer1] of borders[side < 0 ? 0 : 1]) {
      roseBeds.push({ side, sign, from, to, outer0, outer1 })
      const p: BedPoint = [side * outer0, sign * from]
      if (!outer.length || outer[outer.length - 1][0] !== p[0]) outer.push(p)
      outer.push([side * outer1, sign * to])
      inner.push([side * pathEnd(from), sign * from])
    }
    outer.push([side * centerPath, sign * lateral])
    clipped.push(outer)
    plantings.push([...outer, ...inner.reverse()])
  }
export const backBed = 12.692
plantings.push([
  [backBed, -centerPath],
  [farEnd, -centerPath],
  [farEnd, centerPath],
  [backBed, centerPath],
])
clipped.push([
  [farEnd, -centerPath],
  [farEnd, centerPath],
])

// Random jitter comes from the seeded garden generator, so plant locations
// are invariant under changes of drawing distance or graphics quality.
export function plantedAt(a: number, b: number, margin = 0.0) {
  const v = Math.abs(b),
    u = Math.abs(a)
  if (v <= centerPath + margin || v >= lateral - 1.024 - margin) return false
  if (u < pathEnd(v) + margin) return false
  for (const row of roseBeds) {
    if (row.sign * b < 0 || a * row.side < 0) continue
    if (v < row.from || v > row.to) continue
    const r = row.outer0 + ((v - row.from) * (row.outer1 - row.outer0)) / (row.to - row.from)
    if (a > 0 && u >= r - 2.96 && row.to - v < margin + 1.164 && row.to > disc) return false
    return u < r - (a > 0 ? 1.111 : 0.712) - margin
  }
  return false
}
