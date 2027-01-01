import { axis, metric } from './surveySites'
import { gatewayAngle } from './gatewayRampPlan'
import { CourtGrade, courtSurface, profile } from './highBayGrade'
import type { Grade } from './terraces'

// Easting, southing and azimuth of the precast grid. In this frame +v
// points toward the flag court. Returns along the stairs give a centre
// at u=1.88, on the axis of the portal and the column grid.
export const adminGrid = axis(139.99, -275.21, gatewayAngle + 0.0053)
export const officeEntrance = 1.88
export const officeRibs = [-3.448, -1.097, 1.097, 3.448]
export const officeDeck = 3.413
export const officeStairs: Grade = [26.659, 32.286, officeDeck, 0.646, 18, 3.264]
export const officePath: Grade = [33.521, 34.421, 0.646, 0.342, 2, 4.628]
export const firstStepWidth = 4.227
export const stairToe = 36.184
export const balconyEdge = 26.43

type Tread = [from: number, to: number, half: number, y: number]
export const mainTreads: Tread[] = []
export const outerTreads: Tread[] = []
const [start, end, high, low, n, w] = officeStairs
for (let i = 0; i < n; i++) {
  mainTreads.push([i ? start + (end - start) * i / n : balconyEdge,
    start + (end - start) * (i + 1) / n, w, high + (low - high) * i / n])
}
const [a, b, h, k, , half] = officePath
outerTreads.push([end, (a + b) / 2, firstStepWidth, h], [(a + b) / 2, b, half, (h + k) / 2])

export const flagCourt = new CourtGrade()
const f = flagCourt
// Separate patches for the nosings and the two flared bottom treads.
// Their vertical faces and cast soffits are drawn by administrationDeck.
for (const [v, z, r, y] of [...mainTreads, ...outerTreads]) {
  f.pad([officeEntrance - r, officeEntrance + r], [v, z], () => y, 'step', 0)
}
const toe = profile([[b, k], [stairToe, 0.306]])
const toeRight = officeEntrance + half
f.pad([officeEntrance - half, toeRight], [b, stairToe], (_, v) => toe(v), 'walk', 0.59)
// The surveyed concrete in front of the steps follows the cross-fall
// of the mall. Blend its profile back into the terrain beyond the seam.
const cross = profile([[-2.748, 0.306], [1.88, 0.27], [4.8, 0.214], [6.6, 0.176], [8.46, 0.127]])
const extent = [officeEntrance - half, 1.88, 4.8, toeRight]
f.pad(extent, [stairToe, 37.92], (u, v) => 0.306 + (cross(u) - 0.306) * (v - stairToe) / (37.92 - stairToe), 'walk', 0.52)
f.pad([toeRight, 8.46], [33.26, b, stairToe, 37.92], (u, v) =>
  u === toeRight ? v <= b ? k : v <= stairToe ? toe(v) : cross(u) : 0.15 - (v - 36) * 0.011, 'walk', 0.46)

// Cut behind the planter. The ramp drops on the outside of the long
// divider, turns through 180 degrees and returns *under* the balcony.
// Heights are local medians along the walk, without the walls and coping.
const inside = profile([[-23.1, -0.769], [-21.5, -0.781], [-18, -0.866],
  [-14, -0.99], [-10.11, -1.051], [-7.1, -1.059], [-4.1, -1], [-1.634, -0.894]])
const outside = profile([[-23.1, -0.769], [-20.56, -0.735], [-18, -0.612],
  [-15, -0.45], [-11.5, -0.29], [-8.5, -0.134], [-6.664, -0.038], [-4.72, 0.022], [-2, 0.143]])
export const rampHeight = (u: number, v: number) => outside(u) + (v - 28.92) * 0.009
export const lobbyHeight = (u: number, v: number) => inside(u) - (v - 23.32) * 0.008
const bend = (u: number, v: number) => {
  const back = lobbyHeight(u, 27.46)
  return back + (rampHeight(u, 27.899) - back) * (v - 27.46) / 0.439
}
const pads = [-23.1, -21.5, -20.56, -18, -14, -10.11, -7.1, -4.1, -1.634]
f.pad(pads, [22.69, 23.4, 26.43, 27.46], lobbyHeight, 'walk')
f.pad([-23.1, -21.5, -20.56], [27.46, 27.899], bend, 'walk')
const apron = [-23.1, -21.5, -20.56, -18, -15, -11.5, -8.5, -7.26, -6.664, -4.72, -2, -1.634]
f.pad(apron, [27.899, 29.1, 30.1], rampHeight, 'walk')
const approach = (u: number, v: number) => {
  const y = rampHeight(u, 30.1)
  const lip = 0.342 + Math.max(-u - 2.748, 0) * 0.019
  if (v < b) return y + (lip - y) * (v - 30.1) / (b - 30.1)
  return lip + toe(v) - k
}
// The apron meets successively wider treads. The joints at the left
// corner follow the outline, leaving no sliver intruding into the ramp.
const side = [-7.26, -6.664, -4.72, officeEntrance - half]
f.pad([...side, officeEntrance - firstStepWidth, -2, -1.634], [30.1, end], approach, 'walk')
f.pad([...side, officeEntrance - firstStepWidth], [end, outerTreads[0][1]], approach, 'walk')
f.pad(side, [outerTreads[0][1], b, stairToe], approach, 'walk')
export const bedHeight = profile([[-23.1, 0.916], [-20.56, 0.816], [-14, 0.644], [-9.1, 0.51], [-7.26, 0.447]])
f.pad([-23.1, -20.56, -14, -9.1, -7.26], [30.35, 35.39], bedHeight, 'earth', 1.9)

export const { level: flagCourtLevel, under: underAldrich } = courtSurface(f, adminGrid, 48)

// A default ray sees the upper walk. A person entering from the return
// ramp, or a ray capped below the slab, stays on the recessed pavement.
export function lowerOffice(x: number, z: number, previous?: number, ceiling?: number) {
  if ((previous ?? Infinity) > 1.4 && (ceiling ?? Infinity) >= officeDeck) return
  if (Math.abs(x - adminGrid.x) > 40 || Math.abs(z - adminGrid.z) > 42) return
  const [u, v] = metric(adminGrid, x, z)
  if (u < -1.634 && v <= balconyEdge + 0.02) return f.level(u, v)
}

export function officeObstacle(x: number, z: number, y: number, r: number) {
  if (Math.abs(x - adminGrid.x) > 40 || Math.abs(z - adminGrid.z) > 45) return false
  const [u, v] = metric(adminGrid, x, z)
  if (v < 22 || v > 36.4 || u < -25 || u > 7) return false
  const near = (a: number, b: number, c: number, d: number) =>
    Math.max(0, a - u, u - b) ** 2 + Math.max(0, c - v, v - d) ** 2 <= r * r
  if (y > 1.4) return near(-24.12, officeEntrance + officeRibs[0], 26.316, 26.544)
  if ((u + 6.99) ** 2 + (v - 30.63) ** 2 < (r + 0.044) ** 2) return true
  if (near(-20.56, -1.634, 27.46, 27.899) || near(-23.37, -23.1, 22.64, 30.35) ||
      near(-23.1, -7.26, 30.1, 35.39) || near(-1.634, -1.48, 22.69, end)) return true
  if (v <= 22.83 + r && u >= -20.33 - r) return true
  for (const offset of [-3, -2, -1]) {
    const p = officeEntrance + 7.384 * offset
    if (near(p - 0.25, p + 0.25, 22.9, 23.4)) return true
  }
  return false
}
