import { Section } from './construction'
import { ALUMINUM, EXPOSED, GLASS, LIGHT, SANDED, TERRAZZO, WOOD, type Batch } from './mesh'

const bronze = '#352e2b', dark = '#252322', nickel = '#b4aa97'
type Room = {
  left: number
  right: number
  foot: number
  ceiling: number
  depth: number
  doors: number[]
  door: number
}

// +v faces the court. The glazing plane is v=0. With a separate film
// batch the original opaque panes are omitted, including the transoms.
export function adminLobby(s: Section, film: Batch | undefined, room: Room) {
  const { left, right, foot: y, ceiling: h, doors, depth } = room
  const glass = film ? new Section(film, s.grid) : s
  const head = y + 2.13, w = room.door / 2
  const span = (a: number, b: number) => {
    if (b - a < 0.064) return
    const count = Math.max(1, Math.round((b - a) / 1.238))
    glass.face(a, b, y + 0.06, h - 0.042, 0, '#33444b', GLASS, count)
    for (let j = 0; j <= count; j++)
      s.box(a + (b - a) * j / count, (h + y) / 2, 0.017, 0.053, h - y, 0.112, bronze)
    for (const [top, size] of [[y + 0.055, 0.111], [y + 0.927, 0.061], [h - 0.047, 0.094]])
      s.box((a + b) / 2, top, 0.02, b - a, size, 0.092, bronze)
  }
  let previous = left
  for (const u of doors) {
    span(previous, u - w)
    glass.face(u - w, u + w, y + 0.16, head, 0.014, '#36474b', GLASS, 2)
    glass.face(u - w, u + w, head, h - 0.047, 0, '#36474b', GLASS, 2)
    s.box(u, h - 0.047, 0.033, 2 * w, 0.094, 0.114, bronze)
    s.box(u, (h + head) / 2, 0.033, 0.081, h - head, 0.108, bronze)
    s.box(u, head, 0.031, 2 * w, 0.116, 0.133, bronze)
    s.box(u, y + 0.014, 0.039, 2 * w, 0.026, 0.314, nickel, ALUMINUM)
    for (const e of [-1, 1]) {
      const mid = u + e * w / 2, latch = u + e * 0.141
      // Wide bronze stiles, a solid kick plate, a closer and three hinge barrels.
      s.box(mid, y + 0.15, 0.027, w - 0.017, 0.254, 0.089, bronze)
      s.box(mid, head - 0.127, 0.026, w - 0.017, 0.13, 0.085, bronze)
      s.box(mid + e * 0.094, head - 0.081, -0.048, 0.285, 0.058, 0.096, nickel, ALUMINUM)
      for (const x of [u + e * 0.033, u + e * (w - 0.045)])
        s.box(x, y + 1.071, 0.027, 0.061, 2.078, 0.085, bronze)
      for (const rise of [0.283, 1, 1.853])
        s.post(u + e * (w - 0.047), y + rise, 0.067, 0.012, 0.085, nickel, 6)
      // The U-pulls stand out in front of the sky reflection.
      for (const rise of [0.897, 1.167])
        s.pipe([latch, y + rise, 0.134], [latch, y + rise, 0.018], 0.014, '#77675a', 7)
      s.pipe([latch, y + 0.886, 0.134], [latch, y + 1.178, 0.134], 0.014, '#927e65', 8)
      s.box(mid, y + 1.061, -0.09, w - 0.15, 0.056, 0.047, nickel, ALUMINUM)
      // Notice sleeves on the glass, without inventing a message.
      const card = mid + e * 0.046
      s.face(card - 0.12, card + 0.12, y + 1.373, y + 1.578, 0.021, e < 0 ? '#cfc5ae' : dark)
      for (let j = 0; j < 4; j++) {
        const bottom = y + 1.408 + j * 0.039
        s.face(card - 0.092, card + (j % 2 ? 0.074 : 0.031), bottom, bottom + 0.015, 0.024, e < 0 ? '#68625b' : '#ddd2bd')
      }
      s.face(mid - 0.126, mid + 0.126, y + 1.311, y + 1.334, 0.021, '#ddd3bd')
    }
    previous = u + w
  }
  span(previous, right)
  // The visible returns, rear passage and screen at the registration desk
  // are estimates. All surfaces stop at the opaque walls of this bay.
  s.lid(left, right, -depth, 0, y, '#bcae95', TERRAZZO)
  s.lid(left, right, 0, -depth, h, '#cfc1aa', SANDED)
  for (const e of [-1, 1]) {
    const x = e < 0 ? left : right
    s.block(x - 0.021, x + 0.021, y, h, -depth, 0, '#ab977c', EXPOSED)
  }
  s.face(left, right, y, h, -depth, '#a49179', SANDED)
  s.face(left, right, y, y + 0.128, -depth + 0.006, bronze)
  const width = right - left, c = (left + right) / 2
  const opening = Math.min(1.32, width * 0.31)
  s.face(c - opening, c + opening, y, y + 2.327, -depth + 0.012, '#473931')
  for (const e of [-1, 0, 1])
    s.box(c + e * opening, y + 1.172, -depth + 0.079, 0.067, 2.344, 0.094, bronze)
  s.box(c, y + 2.328, -depth + 0.078, 2 * opening, 0.067, 0.092, dark)
  const n = Math.max(1, Math.ceil(width / 2.65))
  for (let i = 0; i < n; i++) {
    const u = left + width * (i + 0.5) / n
    for (const z of [-0.94, 0.736 - depth]) {
      s.box(u, h - 0.018, z, 0.806, 0.039, 0.249, '#746e63')
      s.box(u, h - 0.04, z, 0.741, 0.012, 0.186, '#fff2ce', LIGHT)
    }
  }
  if (width > 4) {
    // Hanging vertical blinds leave the doors and their sidelights clear.
    for (const e of [-1, 1]) {
      const end = e < 0 ? left : right
      const edge = e < 0 ? doors[0] - w - 0.708 : doors[doors.length - 1] + w + 0.708
      const k = Math.floor(Math.abs(edge - end) / 0.118)
      for (let j = 0; j < k; j++) {
        const u = end - e * 0.118 * (j + 0.5)
        const z = -0.334 + 0.024 * Math.sin(7 * u)
        s.turn(u, z, e * (0.587 + 0.124 * Math.cos(j * 0.5))).face(-0.073, 0.073, y + 0.14, h - 0.06, 0, '#867c6e')
      }
    }
    const counter = Math.min(3.201, width * 0.342)
    const u = width > 9 ? 3.041 : -1.476
    s.box(u, y + 0.484, -2.476, counter, 0.967, 0.677, '#996e47', WOOD)
    s.box(u, y + 1.005, -2.476, counter + 0.12, 0.074, 0.835, '#c3b390', SANDED)
    for (const e of [-1, 1]) {
      const x = u + e * counter * 0.24
      s.box(x, y + 1.213, -2.46, 0.052, 0.346, 0.06, dark)
      s.box(x, y + 1.359, -2.444, 0.472, 0.284, 0.042, dark)
    }
  }
}

export function queueRail(t: Section, u: number, y: number, v: number) {
  for (const z of [v + 0.184, v + 1.828]) {
    t.post(u, y, z, 0.081, 0.026, dark, 10)
    t.post(u, y, z, 0.022, 1.007, bronze, 8)
  }
  t.pipe([u, y + 1.001, v + 0.184], [u, y + 1.001, v + 1.828], 0.025, bronze, 8)
  t.pipe([u, y + 0.328, v + 0.184], [u, y + 0.328, v + 1.828], 0.016, dark, 6)
  for (const z of [v + 0.296, v + 1.704]) t.box(u, y + 0.667, z, 0.037, 0.656, 0.037, bronze)
  t.box(u, y + 0.667, v + 1, 0.027, 0.616, 1.406, '#47443e')
}
