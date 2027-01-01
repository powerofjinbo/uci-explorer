import { Section } from './construction'
import { ALUMINUM, GLASS, LIGHT, SANDED, TERRAZZO, WOOD, type Batch } from './mesh'
import type { Inscriptions } from './craft'
import { pippinFloor as y, pippinLobby as plan } from './pippinPlan'
import { roofSeat } from './pippinRoof'

const teal = '#126367', shadow = '#133e43', navy = '#1c4286', ink = '#21333c'
const sand = '#bd7951', silver = '#c0b8a7'
const head = 15.346, top = 16.27, width = 3.624, outer = plan.glass - plan.x

// Projecting trellis in the pre-conversion west photograph. The survey
// resolves the porch recess and the slab but not the individual battens.
function trellis(s: Section) {
  const span = 3.841, front = outer + 0.419, beam = 15.55
  const dx = span / 14, dy = (top - y) / 13
  s.box(0, top, front, 2 * span + 0.184, 0.122, 0.192, shadow)
  s.box(0, top + 0.079, front, 2 * span + 0.252, 0.042, 0.21, teal)
  for (let i = -14; i <= 14; i++) {
    const h = Math.abs(i) < 11 ? beam : y - 0.08
    s.box(dx * i, (h + top) / 2, front, Math.abs(i) % 11 === 0 ? 0.078 : 0.048, top - h, 0.092, teal)
  }
  for (let i = 10; i <= 12; i++) s.box(0, y + dy * i, front - 0.028, 2 * span + 0.032, 0.055, 0.098, teal)
  for (const d of [-1, 1]) {
    for (const v of [outer + 0.047, (outer + front) * 0.5])
      s.box(span * d, (top + y) / 2, v, 0.061, top - y, 0.055, shadow)
    for (let i = 1; i <= 13; i++) {
      s.box(span * d, y + i * dy, (front + outer) / 2, 0.06, 0.052, front - outer, teal)
      if (i < 10) s.box(d * dx * 12.5, y + i * dy, front - 0.028, dx * 3, 0.045, 0.094, teal)
    }
    s.box(d * dx * 11, (y + beam) / 2, front - 0.056, 0.091, beam - y, 0.137, shadow)
    s.box(d * dx * 11, beam, (outer + front) / 2, 0.102, 0.079, front - outer, teal)
  }
  // Recessed light track running across the inside of the arch.
  s.box(0, 16.275, 1.648, 7.62, 0.139, 0.284, shadow)
  for (const u of [-2.4, 0, 2.4]) {
    s.box(u, 16.203, 1.648, 0.673, 0.044, 0.191, ink)
    s.box(u, 16.172, 1.648, 0.605, 0.031, 0.146, '#ffefd3', LIGHT)
  }
}

// A shallow room visible across the glass, with a parcel counter, letter
// slots and recessed fixtures. The furniture arrangement is illustrative.
function mailRoom(s: Section) {
  const rear = -4.414, ceiling = 16.09
  s.block(-width, width, y - 0.127, y, rear, 0, '#a2957f', TERRAZZO)
  s.block(-width, width, ceiling, ceiling + 0.128, rear, 0, '#d6c6b3', SANDED)
  s.face(-width, width, y, ceiling, rear, '#c4b198', SANDED)
  for (const d of [-1, 1]) {
    s.box((width - 0.04) * d, (y + ceiling) / 2, rear / 2, 0.08, ceiling - y, -rear, '#b68e69', WOOD)
    for (const u of [-2.4, 0, 2.4]) {
      s.box(u, 16.064, -2.09 + d, 0.591, 0.054, 1.198, silver, ALUMINUM)
      s.box(u, 16.031, -2.09 + d, 0.524, 0.024, 1.126, '#fff4e8', LIGHT)
    }
  }
  // Keep a passage between the service counter and the parcel wall.
  s.block(-3.573, -0.654, y, y + 1.01, -2.772, -2.088, '#87583a', WOOD)
  s.block(-3.573, -0.58, y + 1.01, y + 1.078, -2.859, -2.012, '#c0ae92', TERRAZZO)
  for (let i = 0; i < 12; i++) s.box(-3.436 + i * 0.242, y + 0.5, -2.073, 0.028, 1.01, 0.034, '#603f2d')
  s.box(-1.392, y + 1.214, -2.427, 0.056, 0.297, 0.122, ink)
  s.box(-1.392, y + 1.423, -2.508, 0.532, 0.326, 0.05, ink)
  s.block(0.16, 3.374, y + 0.393, y + 2.452, rear, rear + 0.252, ink)
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
    const u = 0.382 + i * 0.397, h = y + 0.58 + j * 0.336
    s.face(u - 0.185, u + 0.185, h - 0.159, h + 0.159, rear + 0.26, (i + j) % 5 ? '#8c928a' : '#b3b1a2', ALUMINUM)
    s.face(u + 0.042, u + 0.164, h + 0.069, h + 0.109, rear + 0.268, ink)
  }
  for (let i = 1; i < 5; i++)
    s.box(-1.901, y + i * 0.485, rear + 0.176, 2.731, 0.058, 0.35, '#78553b', WOOD)
  for (let i = 0; i < 11; i++) {
    const h = 0.177 + (i % 3) * 0.091
    s.box(-2.857 + (i % 4) * 0.695, y + (1 + Math.floor(i / 4)) * 0.485 + 0.029 + h / 2,
      rear + 0.157, 0.497, h, 0.295, i % 4 ? '#b98c5f' : '#e7dcc2')
  }
}

export function pippinEntrance(west: Section, text?: Inscriptions, film?: Batch) {
  const facade = west.turn(plan.centre)
  const half = (plan.right - plan.left) * 0.5
  const glass = film ? new Section(film, facade.grid) : facade
  const detail = !!(text || film)
  facade.face(-half, half, 8.56, y, 0, '#aa896c', SANDED)
  facade.face(-half, half, head, roofSeat, 0, sand, SANDED)
  const bay = width / 3
  for (const d of [-1, 1]) {
    const mid = d * (width + half) / 2
    facade.box(mid, (head + y) / 2, -0.061, half - width, head - y, 0.123, sand, SANDED)
    facade.box(d * (width + 0.48), (roofSeat + y) / 2, outer - 0.07, 0.96, roofSeat - y, 0.16, sand, SANDED)
    facade.box(d * (width + 0.057), (roofSeat + y) / 2, outer / 2, 0.116, roofSeat - y, outer, sand, SANDED)
    facade.box(d * (half - 0.306), (roofSeat + y) / 2, outer - 0.07, 0.613, roofSeat - y, 0.166, sand, SANDED)
  }
  if (!detail) {
    facade.face(-width, width, y, head, 0.02, '#365265', GLASS, 6)
    facade.box(0, 15.89, outer + 0.241, 7.79, 0.737, 0.42, teal)
    return
  }
  trellis(facade)
  mailRoom(facade)
  for (let i = -3; i < 3; i++) {
    const door = i === -1 || i === 0, v = door ? 0.093 : 0
    const u = (i + 0.5) * bay
    glass.face(u - bay / 2, u + bay / 2, y + 0.081, head, v, '#365266', GLASS)
    for (const d of [-1,1]) if (door || (d === -1 || i === 2))
      facade.box(u + d * (bay / 2 - (door ? 0.038 : 0)), (head + y) / 2, v + 0.026,
        0.077, head - y, 0.098, navy)
    for (const [h, depth] of [[0.078, 0.156], [0.877, 0.086], [2.16, 0.118]])
      facade.box(u, h + y, v + 0.03, bay, depth, 0.106, navy)
    if (door) {
      const latch = u - Math.sign(u) * 0.45
      facade.post(latch, y + 0.831, 0.271, 0.017, 0.529, silver)
      for (const h of [y + 0.868, y + 1.33]) facade.box(latch, h, 0.209, 0.031, 0.036, 0.127, silver)
      facade.box(u, y + 1.28, 0.109, 0.227, 0.308, 0.011, '#e4dcc4')
      for (let j = 0; j < 4; j++) facade.face(u - 0.078, u + 0.078, y + 1.277 + j * 0.032, y + 1.29 + j * 0.032, 0.117, ink)
    }
  }
  facade.box(0, head + 0.042, 0.049, width * 2 + 0.122, 0.14, 0.204, navy)
  facade.box(0, y + 0.011, 0.092, 2.548, 0.023, 0.199, silver, ALUMINUM)
  // The west photo shows a small vertical illustrated plaque, not
  // lettering across the roof edge. Retain a restrained entrance sign.
  const plaque = half + 0.591
  facade.box(plaque, y + 1.459, outer + 0.032, 0.624, 0.907, 0.06, '#793c2b')
  facade.face(plaque - 0.276, plaque + 0.276, y + 1.04, y + 1.873, outer + 0.068, '#dba95a')
  for (const d of [-1, 1]) facade.box(plaque + d * 0.161, y + 1.571, outer + 0.081, 0.164, 0.567, 0.018, '#a66748')
  facade.face(plaque - 0.27, plaque + 0.27, y + 1.057, y + 1.231, outer + 0.094, '#1b4353')
  text?.put(facade.at(plaque, y + 1.144, outer + 0.108), facade.grid.angle, 'PIPPIN', 0.461, 0.104, '#ffe79e')
}
