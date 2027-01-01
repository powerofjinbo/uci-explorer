import { ShapeUtils, Vector2 } from 'three'
import { ALUMINUM, GLASS, LOUVER, MEMBRANE, SANDED, STANDING_SEAM, type XYZ } from './mesh'
import type { Section } from './construction'
import type { XY } from './surveySites'
import { roofUnit } from './roofWorks'
import { mainDeck, northDeck, northPitch, lobbyPitch, lanternPitch, galleryPitch, southPitch, eastPitch,
  endDeck, joinDeck, type Plane } from './pippinPlan'

const copper = '#8d3b35', edge = '#67352e', apron = '#a97555', rubber = '#d9d6cb'
const ridge = '#bd6b57', grey = '#aca99c', soffit = '#ba906e'
export const roofSeat = 16.381
const rect = (a: number, b: number, c: number, d: number): XY[] => [[a, c], [b, c], [b, d], [a, d]]

// Trim two planar fields against each other. The same intersection
// points are used by the paired sheets and their raised joint cover.
function fold(poly: XY[], a: Plane, b: Plane) {
  const low: XY[] = [], high: XY[] = [], cut: XY[] = []
  const delta = (x: XY) => a(...x) - b(...x)
  for (let j = 0; j < poly.length; j++) {
    const p = poly[j], q = poly[(j + 1) % poly.length], h = delta(p), k = delta(q)
    ;(h < 0 ? low : high).push(p)
    if (h * k >= 0) continue
    const t = h / (h - k)
    const v: XY = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    low.push(v)
    high.push(v)
    cut.push(v)
  }
  return { low, high, cut }
}

function highLights(s: Section, v: number, bottom: number, top: number, x: number, end: number, n: number, near: boolean) {
  // North-facing raised lights at both sawtooth breaks. The jamb
  // divisions are inferred. The clear openings stop below the caps.
  const t = s.turn(end, v, Math.PI)
  const l = end - x
  t.face(0, l, bottom, top, 0.024, '#364b4d', GLASS, n)
  if (!near) return
  const metal = '#583833'
  for (let i = 0; i <= n; i++)
    t.box(l * i / n, (top + bottom) / 2, 0.062, i % 3 ? 0.054 : 0.115, top - bottom + 0.071, 0.135, metal)
  for (const y of [bottom, bottom + (top - bottom) * 0.59, top])
    t.box(l / 2, y, 0.059, l + 0.086, 0.081, 0.169, metal)
  t.box(l / 2, bottom - 0.067, 0.112, l + 0.115, 0.055, 0.274, '#a69b83', ALUMINUM)
}

export function pippinRoof(s: Section, near: boolean) {
  const g = s.g
  // Sheets follow the same perimeter in both detail levels. Set UVs in
  // metres across each fall so the metal ribs meet at the diagonal hips.
  function sheet(poly: XY[], plane: Plane, colour: string, acrossV = false) {
    const metal = colour !== rubber
    const at = (i: number, dy = 0): XYZ => {
      const [u, v] = poly[i]
      return s.at(u, plane(u, v) + dy, v)
    }
    const foot = (i: number) => s.at(poly[i][0], roofSeat, poly[i][1])
    const uv = (i: number) => acrossV ? [poly[i][1], poly[i][0]] : poly[i]
    for (const [i, j, k] of ShapeUtils.triangulateShape(poly.map(p => new Vector2(...p)), [])) {
      g.tri(at(i), at(k), at(j), colour, metal ? STANDING_SEAM : MEMBRANE)
      g.mapUV(...uv(i), ...uv(k), ...uv(j))
      g.tri(foot(i), foot(j), foot(k), soffit, SANDED)
    }
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length
      const x = poly[i], z = poly[j]
      const length = Math.hypot(x[0] - z[0], x[1] - z[1])
      g.quad(foot(i), at(i, -0.124), at(j, -0.124), foot(j), metal ? '#96483c' : apron,
        metal ? STANDING_SEAM : SANDED, length, 1)
      g.quad(at(i, -0.124), at(i), at(j), at(j, -0.124), metal ? edge : grey, ALUMINUM)
      if (near && metal) g.rod(at(i, 0.003), at(j, 0.003), 0.034, ridge, 5)
    }
  }
  const hip = (poly: XY[], a: Plane, b: Plane, tin = true, alongV = true) => {
    const { low, high, cut } = fold(poly, a, b)
    sheet(low, a, tin ? copper : rubber, alongV)
    sheet(high, b, tin ? copper : rubber, !alongV)
    if (near && cut.length === 2) {
      const p = (xy: XY) => s.at(xy[0], a(...xy) + 0.047, xy[1])
      g.rod(p(cut[0]), p(cut[1]), 0.068, tin ? '#ab5643' : '#c4bfb3', 6)
    }
  }

  // Separate service and central decks. Both fall roughly 1:32 to
  // the access road, with a 1.01 m vertical jump at the wing junction.
  const nose = -16.162, shoulder = 6.449, high = 11.812, second = 17.861
  const ledge = -5.102, west = -11.537, jamb = -3.56, east = 9.114
  sheet([[-0.184, nose], [-0.184, -30.94], [-9.076, -30.94], [-9.076, -34.339],
    [2.292, -34.339], [2.292, -36.215], [9.211, -36.215], [9.211, -31.587],
    [14.372, -31.587], [13.151, -29.361], [13.151, -19.486], [16.138, -19.486],
    [16.138, nose]], northDeck, rubber)
  sheet(rect(ledge, 16.138, nose, shoulder), mainDeck, rubber)
  hip(rect(west, -0.184, -24.442, nose), lobbyPitch, northPitch)
  sheet(rect(west, ledge, nose, shoulder), lobbyPitch, copper, true)
  sheet(rect(west, jamb, shoulder, 11.773), lobbyPitch, copper, true)
  const seam = -11.171
  sheet(rect(-16.179, seam, 11.773, 31.085), galleryPitch, '#95453e', true)
  sheet(rect(seam, jamb, 11.773, second), lobbyPitch, copper, true)
  hip([[jamb, shoulder], [16.138, shoulder], [16.138, 6.772], [14.125, 11.62],
    [14.125, high], [jamb, high]], joinDeck, endDeck, false, false)
  sheet(rect(east, 14.125, high, second), endDeck, rubber, true)
  // A scan through the north eaves returns both the pitched cap and
  // the low roof below it for just over a metre. Set the window behind
  // this shadow line. The timber lining follows the pitch underneath.
  function lantern(v: number, bottom: number, rear: number, pitch: Plane, lower: Plane, recess: number) {
    const x = jamb, b = east, z = v + recess
    const rim = (u: number, d: number, offset = 0) => s.at(u, pitch(u, d) + offset, d)
    const lip = (u: number, d: number) => s.at(u, lower(u, d), d)
    const underside = (u: number, d: number) => rim(u, d, -0.169)
    sheet(rect(x, b, z, rear), pitch, copper)
    g.quad(rim(x, v), rim(x, z), rim(b, z), rim(b, v), copper, STANDING_SEAM)
    g.mapUV(x, v, x, z, b, z, b, v)
    g.quad(underside(x, v), underside(b, v), underside(b, z), underside(x, z), '#85563e', SANDED)
    g.quad(underside(x, v), rim(x, v), rim(b, v), underside(b, v), edge, ALUMINUM)
    for (const u of [x, b]) {
      if (u === x) g.quad(rim(u, v), underside(u, v), underside(u, z), rim(u, z), edge, ALUMINUM)
      else g.quad(rim(u, z), underside(u, z), underside(u, v), rim(u, v), edge, ALUMINUM)
    }
    g.quad(lip(x, v), lip(x, z), lip(b, z), lip(b, v), rubber, MEMBRANE)
    if (near) {
      for (let j = 0; j <= 9; j++) {
        const u = x + 0.101 + j * (b - x - 0.202) / 9
        g.rod(rim(u, v + 0.069, -0.204), rim(u, z, -0.204), 0.055, edge, 5)
      }
    }
    highLights(s, z, bottom, pitch((x + b) / 2, z) - 0.214, x + 0.102, b - 0.102, 9, near)
  }
  lantern(high, 21.049, second, lanternPitch, joinDeck, 1.116)
  hip(rect(seam, jamb, second, 31.085), lobbyPitch, southPitch)
  lantern(second, 21.473, 31.085, southPitch, (u, v) => lanternPitch(u, second) + 0.144 * (v - second), 1.023)
  hip(rect(east, 15.603, second, 25.015), southPitch, eastPitch, true, false)
  // The short raised section is only over the entrance bay.
  s.block(-5.393, -4.838, 18.224, 21.073, -4.389, 6.185, '#903e35', STANDING_SEAM, 1.2, 5)
  s.box(-5.116, 21.117, 0.898, 0.683, 0.098, 10.76, '#9e5342', ALUMINUM)

  if (!near) {
    s.block(-0.521, 2.263, 17.912, 21.402, -0.986, 1.946, grey, LOUVER)
    s.block(2.263, 9.132, 17.794, 20.806, -0.986, 1.946, grey)
    return
  }
  // A pair of condenser fans and a longer, lower air handler share a
  // common curb. The white flecks on the other deck are much smaller.
  roofUnit(s, 0.871, 0.474, 18.026, 2.756, 2.906, 3.323, 2, '#a8a493')
  s.block(2.241, 9.174, 17.768, 18.319, -0.917, 1.873, '#7f7972')
  s.block(2.27, 9.15, 18.315, 20.796, -0.945, 1.927, '#b8b29c', ALUMINUM)
  for (let j = 0; j <= 7; j++) {
    const x = 2.27 + 6.88 * j / 7
    s.box(x, 20.809, 0.491, 0.052, 0.054, 2.908, grey)
    for (const v of [-0.961, 1.937]) s.box(x, 19.556, v, 0.052, 2.493, 0.065, grey)
  }
  for (const v of [-0.968, 1.947]) s.box(7.264, 19.76, v, 2.631, 1.738, 0.058, '#847c70', LOUVER)
  for (const [u, v, r, h] of [[10.432, -12.815, 0.27, 0.591], [11.021, -12.822, 0.201, 0.395],
    [10.025, 5.55, 0.229, 0.817], [-4.613, -13.939, 0.132, 0.753], [3.313, -33.141, 0.161, 0.491],
    [11.358, -23.756, 0.211, 0.343], [11.389, -22.162, 0.213, 0.452], [7.433, -34.811, 0.18, 0.576]]) {
    const y = (v < nose ? northDeck : mainDeck)(u, v)
    s.box(u, y + 0.066, v, r * 2.51, 0.143, r * 2.51, grey, ALUMINUM)
    s.post(u, y, v, r, h, '#9c9991', 10)
    s.post(u, y + h, v, r * 1.166, 0.08, '#d3ccbd', 10, r * 0.97, ALUMINUM)
  }
  // Strip of darker white membrane along the raised curb.
  for (const [v, z, x, roof] of [[-33.614, nose, 4.072, northDeck], [nose, 0, 4.072, mainDeck],
    [1.983, shoulder, 5.611, mainDeck]] as const) {
    const at = (u: number, q: number) => s.at(u, roof(u, q) + 0.014, q)
    g.quad(at(x - 0.442, v), at(x - 0.442, z), at(x + 0.442, z), at(x + 0.442, v), '#aaa69d', MEMBRANE)
  }
}
