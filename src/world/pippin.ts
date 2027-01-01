import type { Inscriptions } from './craft'
import { lobby } from './craft'
import { Section } from './construction'
import { ALUMINUM, GLASS, LIGHT, LOUVER, SANDED, type Batch } from './mesh'
import { pippinGrid } from './surveySites'
import { apronEdge, pippinFloor as floor, pippinLobby, pippinWalls } from './pippinPlan'
import { pippinEntrance } from './pippinLobby'
import { pippinRoof, roofSeat } from './pippinRoof'

const clay = '#c28058', ochre = '#d19467', plaster = '#c6ad8c'
const rust = '#844532', bronze = '#574136', slate = '#385258', blue = '#264567'
const concrete = '#a8987e', flashing = '#996554'

// Hole widths on the less photographed elevations are estimates. The
// wing lengths and floor heights come from the footprints and returns.
function bays(t: Section, a: number, b: number, n: number, near: boolean, sill = 13.658) {
  const bay = (b - a) / n
  for (let j = 0; j < n; j++) {
    const left = a + j * bay + 0.25, right = left + bay - 0.5, mid = (left + right) / 2
    if (!near) {
      t.face(left, right, sill, 15.791, 0.031, slate, GLASS, 2)
      continue
    }
    t.ribbon(left, right, sill, 15.791, 0.019, bay < 3.42 ? 2 : 3, slate, bronze, 0.064, 15.35)
    t.box(mid, sill - 0.052, 0.112, right - left + 0.19, 0.107, 0.243, '#d1ae87', SANDED)
    for (const u of [left - 0.114, right + 0.114])
      t.box(u, (15.836 + sill) / 2, 0.096, 0.168, 15.836 - sill, 0.207, ochre, SANDED)
    t.box(mid, 15.863, 0.155, right - left + 0.412, 0.111, 0.329, rust, ALUMINUM)
  }
}

function utility(t: Section, u: number, y: number, w: number, two = false) {
  t.box(u, y + 1.129, 0.03, w + 0.139, 2.258, 0.102, bronze)
  t.box(u, y + 1.098, 0.081, w, 2.192, 0.028, '#7c7362', ALUMINUM)
  t.box(u, y + 2.278, 0.177, w + 0.207, 0.056, 0.426, flashing, ALUMINUM)
  t.box(u, y + 0.163, 0.099, w - 0.032, 0.266, 0.029, '#867f73', ALUMINUM)
  if (two) t.box(u, y + 1.078, 0.105, 0.029, 2.182, 0.025, bronze)
  for (const x of two ? [u - 0.123, u + 0.123] : [u + w / 2 - 0.143]) {
    t.box(x, y + 1.06, 0.158, 0.027, 0.373, 0.034, '#c1bfaf')
    for (const h of [0.91, 1.205]) t.box(x, y + h, 0.132, 0.037, 0.044, 0.072, bronze)
  }
  t.box(u + w / 2 + 0.226, y + 2.284, 0.102, 0.151, 0.287, 0.218, bronze)
  t.box(u + w / 2 + 0.226, y + 2.262, 0.162, 0.158, 0.135, 0.131, '#f6d6a4', LIGHT)
}

function collector(t: Section, u: number, bottom: number) {
  t.box(u, (bottom + roofSeat) / 2, 0.106, 0.129, roofSeat - bottom, 0.14, flashing, ALUMINUM)
  t.box(u, roofSeat - 0.08, 0.132, 0.203, 0.166, 0.286, rust, ALUMINUM)
  for (let h = bottom + 0.26; h < roofSeat; h += 1.41)
    t.box(u, h, 0.093, 0.185, 0.047, 0.192, bronze)
  t.pipe([u, bottom + 0.063, 0.09], [u, bottom - 0.107, 0.29], 0.066, flashing)
}

export function pippin(g: Batch, text?: Inscriptions, film?: Batch) {
  const s = new Section(g, pippinGrid), near = !!(text || film)
  pippinRoof(s, near)
  pippinEntrance(s.turn(pippinLobby.glass, 0, Math.PI / 2), text, film)
  s.edges(pippinWalls, (t, i, len) => {
    if (i === 24) return
    const yard = i >= 3 && i <= 12
    const base = yard ? 12.925 : 12.966
    t.face(0, len, 8.56, base, 0, concrete, SANDED)
    t.face(0, len, base, roofSeat, 0, yard ? plaster : clay, SANDED)
    if (near) {
      // The split level leaves an exposed concrete plinth along the
      // loading drive. Continue the joint lines around its angled end.
      t.box(len / 2, roofSeat - 0.085, 0.067, len, 0.181, 0.153, rust)
      if (yard) {
        t.box(len / 2, base, 0.036, len, 0.064, 0.093, '#b9ab96', SANDED)
        const count = Math.ceil(len / 3.681)
        for (let j = 1; j < count; j++)
          t.face(len * j / count - 0.011, len * j / count + 0.011, 9.48, base - 0.042, 0.012, '#857669')
      }
      if (len > 5.4 && ![23, 25, 28].includes(i)) {
        const low = i === 10 ? 10.461 : i === 12 ? 11.831 : i === 4 ? 12.026 : 13.246
        collector(t, 0.237, low)
      }
    }
    switch (i) {
      case 0: // North patio
        bays(t, 0.53, 8.17, 2, near)
        if (near) lobby(g, t.at, t.grid.angle, 9.453, 13.084, 0.047, 1.793, 2.114, 2)
        break
      case 1:
        if (near) utility(t, 1.919, 13.08, 1.021)
        break
      case 4:
        if (near) {
          utility(t, 6.96, 11.967, 2.218, true)
          t.box(2.424, 14.677, 0.038, 2.948, 1.188, 0.096, bronze, LOUVER)
        }
        break
      case 6:
        if (near) utility(t, 2.538, 11.966, 2.228, true)
        break
      case 10:
      case 12:
        for (let j = 1; j < len / 4; j++) {
          const x = 4 * j - 0.9
          t.face(x - 1.123, x + 1.123, 14.396, 15.647, 0.021, bronze, LOUVER)
          if (near) {
            t.box(x, 15.664, 0.102, 2.369, 0.068, 0.234, flashing)
            t.box(x, 14.381, 0.061, 2.333, 0.071, 0.136, flashing)
          }
        }
        break
      case 14:
      case 16:
        bays(t, 0.681, len - 0.443, 2, near, 13.947)
        break
      case 17:
        if (near) utility(t, 4.367, floor, 1.088)
        break
      case 19: // Long return under the court-side hip
        bays(t, 0.745, 10.994, 3, near, 13.867)
        bays(t, 12.475, len - 0.658, 3, near, 13.867)
        if (near) collector(t, 11.735, 13.273)
        break
      case 20: {
        const back = apronEdge.back - 12.051, front = apronEdge.front - 12.051
        bays(t, 0.817, back - 0.168, 2, near)
        bays(t, front + 0.164, len - 0.287, 1, near)
        const mid = (back + front) / 2
        if (near) {
          lobby(g, t.at, t.grid.angle, mid, 13.027, 0.064, 2.017, 2.143, 2)
          for (const d of [-1, 1]) {
            const u = mid + d * 2.036
            t.ribbon(u - 0.872, u + 0.872, 13.363, 15.193, 0.039, 2, slate, blue)
            t.box(u, 15.511, 0.498, 0.075, 0.161, 1.001, bronze)
            t.box(u, 15.411, 0.482, 0.368, 0.041, 0.213, '#fff7e4', LIGHT)
          }
          t.box(mid, 15.629, 0.546, front - back - 0.316, 0.123, 1.122, rust, ALUMINUM)
        } else t.face(back + 0.452, front - 0.452, 13.057, 15.172, 0.042, slate, GLASS, 6)
        break
      }
      case 22:
        bays(t, 1.939, len - 0.388, 1, near)
        break
      case 28:
        bays(t, 0.185, len - 0.19, 3, near)
        break
      case 30:
        bays(t, 1.093, len - 0.393, 2, near)
        break
    }
  })
}
