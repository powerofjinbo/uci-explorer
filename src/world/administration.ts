import * as T from 'three'
import { Batch, GLASS, LIGHT, AGGREGATE, RIBS, type Tint } from './mesh'
import { placement, lobby, pier, type Placement, type Inscriptions } from './craft'
import { deck, flight } from './plazas'
import {
  office,
  officeAngle as theta,
  officeBalcony,
  officePiers,
  officeDeck as level,
  officeEntrance,
  officeBridge,
  officeStairs,
  officeRibs,
  officePath,
  heightOn,
} from './terraces'

const at = placement(office.x, 0, office.z, theta)
const cream = '#eee8db',
  wash = '#e3ddcf',
  shadow = '#80776c',
  stone = '#cdbfac',
  graphite = '#28292b',
  bronze = '#403837',
  obsidian = '#20333d'
const clockX = -12.82,
  clockY = 28.43,
  clockZ = 8.18
const center = at(1.88, 0, 1.345)
const W = 52.86,
  D = 23.55

// The concrete clock housing is offset toward the short end of the slab.
// Keep its couple of moving parts independent from the static facade batch.
export class CampusClock {
  readonly group = new T.Group()
  private readonly hands: T.Mesh[] = []
  constructor() {
    this.group.name = 'Aldrich Hall clock'
    this.group.position.set(...at(clockX, clockY, clockZ + 0.067))
    this.group.rotation.y = -theta
    const metal = new T.MeshStandardMaterial({ color: '#1e1c1e', metalness: 0.28, roughness: 0.46 })
    for (const [length, width, off] of [
      [0.72, 0.102, 0.034],
      [1.056, 0.076, 0.104],
    ]) {
      const g = new T.BoxGeometry(width, length + 0.225, 0.041)
      g.translate(0, (length - 0.225) * 0.5, off)
      const hand = new T.Mesh(g, metal)
      hand.castShadow = hand.receiveShadow = true
      this.hands.push(hand)
      this.group.add(hand)
    }
  }
  update(minutes: number) {
    this.hands[0].rotation.z = (-minutes * Math.PI) / 360
    this.hands[1].rotation.z = (-minutes * Math.PI) / 30
  }
}
function penthouse(g: Batch, far = false) {
  const f = g.frame(office.x, 0, office.z, theta)
  f(1.825, 24.586, 1.38, 43.5, 2.412, 14.36, '#213038', GLASS, 12)
  f(1.825, 25.696, 1.38, 44.16, 0.212, 15.168, cream)
  const corners = (w: number, d: number, y: number) =>
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([a, b]) => at(1.825 + a * w, y, 1.38 + b * d))
  const coping = corners(22.06, 7.58, 25.802),
    ridge = corners(19.31, 4.99, 26.59)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.quad(coping[i], coping[j], ridge[j], ridge[i], '#694f45')
  }
  g.quad(ridge[0], ridge[1], ridge[2], ridge[3], '#988d83')
  f(-12.75, 27.948, 6.475, 7.7, 4.744, 3.41, wash)
  if (!far) {
    for (let i = 0; i < 4; i++) {
      const u0 = i % 2 ? 7.32 : 21.81,
        edge = i % 2 ? 21.81 : 7.32,
        n = i % 2 ? 4 : 12
      const f = g.frame(...at(1.825, 0, 1.38), theta + i * Math.PI * 0.5)
      for (let k = 0; k <= n; k++) {
        const u = u0 * ((2 * k) / n - 1)
        f(u, 24.48, edge - 0.071, 0.287, 2.36, 0.354, cream)
        if (k < n && !(k % 4 === 1)) f(u + u0 / n, 24.48, edge - 0.157, 0.041, 2.22, 0.064, bronze)
        if ((i + k) % 7 === 3 && k < n)
          f(u + u0 / n, 24.48, edge - 0.096, (2 * u0) / n - 0.215, 2.211, 0.14, '#d9cbb1')
      }
    }
    for (let j = 1; j <= 6; j++) f(-16.6 + j * 1.1, 27.948, clockZ + 0.002, 0.014, 4.731, 0.011, '#bba995')
    f(-12.75, 30.308, 6.475, 7.756, 0.079, 3.46, '#c5b7a5')
    for (const [u, v, h] of [
      [13, -2, 0.59],
      [17.6, 0.33, 0.41],
      [15.1, -2, 0.59],
      [-6, 0.27, 0.23],
    ]) {
      f(u, 26.56 + h / 2, v, 0.32, h, 0.36, bronze)
      f(u, 26.56 + h, v, 0.4, 0.073, 0.427, graphite)
    }
  }
  for (let i = 0; i < 12; i++) {
    const r = (i * Math.PI) / 6,
      major = i % 3 === 0
    const p = (d: number) => at(clockX + d * Math.sin(r), clockY + d * Math.cos(r), clockZ + 0.059)
    g.rod(p(major ? 0.913 : 0.986), p(1.207), major ? 0.051 : 0.039, graphite, 6)
  }
  g.rod(at(clockX, clockY, clockZ), at(clockX, clockY, clockZ + 0.23), 0.115, graphite, 16)
}

// Shadow boxes sit in rows between narrow precast webs. The lower clerestory
// uses one tall pane in the same section as the three office windows above.
function facade(g: Batch, p: Placement, a: number, span: number, count: number, upper: boolean) {
  const b = g.frame(...p(0, 0, 0), a)
  const x0 = -span * 0.5 + 0.26,
    pitch = (span - 0.52) / count
  const low = upper ? 10.91 : level,
    top = upper ? 23.412 : 7.72,
    h = top - low
  const half = pitch * 0.5 - 0.048
  const rows = upper ? [13.03, 17.09, 21.09] : [5.447]
  const inset = upper ? 0.915 : 1.537
  const band = (start: number, end: number, z: number, h0: number, h1: number, tint: Tint, m = 0, n = 1) => {
    g.quad(p(end, h0, z), p(end, h1, z), p(start, h1, z), p(start, h0, z), tint, m, n)
  }
  // The face is recessed behind the projections at the sill and the crown.
  // The small, concave head of each opening catches the late afternoon sun.
  b(0, top - 0.115, -0.27, span, 0.23, 0.544, cream)
  b(0, low + 0.084, -0.245, span, 0.168, 0.49, cream)
  for (const sign of [-1, 1]) b(sign * (span * 0.5 - 0.114), (low + top) * 0.5, -0.31, 0.228, h, 0.62, wash)
  for (let i = 0; i <= count; i++) {
    const u = x0 + pitch * i
    pier(
      g,
      p,
      u,
      [
        [low + 0.019, 0.079, -0.604, -0.036],
        [low + 0.327, 0.132, -0.604, 0.038],
        [top - 0.272, 0.132, -0.604, 0.038],
        [top - 0.037, 0.089, -0.604, -0.033],
      ],
      cream
    )
    if (i === count) continue
    const mid = u + pitch * 0.5,
      l = mid - half,
      r = mid + half,
      w = Math.min(half - 0.057, upper ? 0.426 : 0.438)
    for (const sign of [-1, 1]) {
      const e = mid + w * sign,
        t = mid + half * sign
      // Return from the back of the glass to the front of the fin.
      const outer = [p(t, low, -0.22), p(t, top, -0.22), p(e, top, -0.417), p(e, low, -0.417)] as const
      if (sign > 0) g.quad(...outer, wash)
      else g.quad(outer[3], outer[2], outer[1], outer[0], wash)
      const lip = e - sign * 0.016
      if (sign > 0) band(lip, e + 0.021, -0.418, low, top, shadow)
      else band(e - 0.021, lip, -0.418, low, top, shadow)
    }
    let y = low + 0.01
    for (let j = 0; j <= rows.length; j++) {
      const end = j < rows.length ? rows[j] - inset : top - 0.048
      const join = j > 0 && j < rows.length ? (rows[j - 1] + rows[j]) * 0.5 : NaN
      const patch = (y0: number, y1: number) => {
        let prev = l,
          depth = -0.225
        for (let k = 1; k <= 4; k++) {
          const t = k / 4,
            u = l + 2 * half * t,
            z = -0.225 - 0.126 * 4 * t * (1 - t)
          g.quad(p(u, y0, z), p(u, y1, z), p(prev, y1, depth), p(prev, y0, depth), wash)
          g.quad(p(prev, y0, -0.496), p(u, y0, -0.496), p(u, y0, z), p(prev, y0, depth), shadow)
          g.quad(p(prev, y1, depth), p(u, y1, z), p(u, y1, -0.496), p(prev, y1, -0.496), cream)
          depth = z
          prev = u
        }
      }
      if (Number.isFinite(join)) {
        patch(y, join - 0.012)
        patch(join + 0.012, end)
        band(l, r, -0.36, join - 0.015, join + 0.015, '#7c726a')
      } else patch(y, end)
      if (j === rows.length) break
      y = rows[j] + inset
      band(mid - w - 0.022, mid + w + 0.022, -0.446, end - 0.014, y + 0.014, graphite)
      band(mid - w + 0.003, mid + w - 0.003, -0.433, end + 0.016, y - 0.016, obsidian, GLASS)
      b(mid, end - 0.007, -0.337, 2 * w + 0.036, 0.046, 0.286, '#70685f')
    }
  }
}

function tower(g: Batch) {
  const b = g.frame(...center, theta)
  b(0, 17.2, 0, W - 1.105, 12.33, D - 1.105, '#4c4946')
  b(0, 10.79, 0, W - 0.415, 0.254, D - 0.411, '#59514b')
  b(0, 10.637, 0, W - 1.041, 0.093, D - 1.042, '#beb4a7')
  b(0, 23.346, 0, W - 0.31, 0.135, D - 0.31, '#aba49a')
  b(0, 9.13, 0, W - 9.21, 3.142, D - 5.61, '#23353d', GLASS, 22)
  for (let s = 0; s < 4; s++) {
    const w = s % 2 ? D : W,
      d = s % 2 ? W : D,
      n = s % 2 ? 18 : 42
    const a = theta + (s * Math.PI) / 2,
      f = placement(...center, a)
    facade(g, placement(...f(0, 0, d * 0.5), a), a, w, n, true)
    const beam = g.frame(...center, a)
    const cols = s % 2 ? 3 : 6
    const span = w - (s % 2 ? 2.97 : 8.49)
    for (let j = 0; j < cols; j++) {
      const u = span * (j / cols - 0.5),
        v = s % 2 ? (d - 8.49) / 2 : (d - 2.97) / 2
      beam(u, 9.16, v, 0.48, 2.95, 0.524, '#d7d0c0')
      beam(u, 10.494, v, 0.571, 0.27, 1.275, cream)
    }
  }
  penthouse(g)
}

function entrance(g: Batch, text: Inscriptions, west: boolean) {
  const width = west ? 17.086 : 8.142
  const angle = west ? theta + Math.PI / 2 : theta
  const anchor = west ? at(-32.08, level, 1.301) : at(1.159, level, 19.747)
  const b = g.frame(...anchor, angle),
    f = placement(...anchor, angle)
  const lintel = west ? 2.635 : 2.444
  b(0, 1.85, -0.154, width, 3.71, 0.22, obsidian, GLASS, west ? 14 : 8)
  b(0, 3.741, 1.667, width + 0.2, 0.214, 3.45, '#b2aba0')
  b(0, 3.92, 3.201, width + 0.201, 0.574, 0.422, '#d6cebf')
  for (const sign of [-1, 1]) {
    const half = width * 0.5
    b(sign * (half + 0.046), 1.85, 1.652, 0.197, 3.74, 3.375, '#c1b8aa')
    b(sign * (half - 0.048), 1.855, 3.132, 0.294, 3.735, 0.421, wash)
    const x = sign * (west ? 1.596 : 1.065)
    lobby(g, f, angle, x, 0, 0, west ? 2.215 : 2.06, lintel, 2)
    for (const side of [-1, 1]) {
      const u = x + side * 0.53
      b(u, 1.46, 0.11, 0.242, 0.094, 0.011, '#bad0d7')
      b(u, 1.46, 0.119, 0.167, 0.018, 0.016, '#2e4c63')
    }
    if (west) {
      for (let i = 0; i < 5; i++) b(sign * (2.966 + i * 1.08), 1.828, 0.015, 0.082, 3.6, 0.142, bronze)
      b(sign * 5.56, 0.11, 0.036, 5.69, 0.216, 0.21, '#75695b')
      b(sign * 5.56, 1.056, 0.013, 5.69, 0.052, 0.126, '#4b433d')
    }
    b(sign * (half - 0.306), 2.424, 2.914, 0.042, 0.418, 0.092, bronze)
    b(sign * (half - 0.331), 2.424, 2.914, 0.024, 0.381, 0.075, '#fff1cd', LIGHT)
    for (const q of west ? [1.59, 4.72, 7.894] : [0.999, 3.098]) {
      g.cylinder(...f(sign * q, 3.581, 1.495), 0.134, 0.057, bronze, 12)
      g.cylinder(...f(sign * q, 3.578, 1.495), 0.11, 0.045, '#ffebc1', 12, 0.11, LIGHT)
    }
  }
  b(0, lintel + 0.115, 0.051, width - 0.079, 0.232, 0.169, '#3f3632')
  b(0, 3.466, 0.064, width - 0.079, 0.339, 0.147, '#4e4541')
  for (let i = 0; i <= (west ? 14 : 8); i++) {
    const u = width * (i / (west ? 14 : 8) - 0.5)
    b(u, 3.019, 0.05, 0.052, 0.984, 0.109, bronze)
  }
  // Name and tactile push plate sit behind the overhang.
  text.put(f(0, 3.465, 0.152), angle, 'ALDRICH HALL', 3.35, 0.236, '#f3ead4')
  const plaque = west ? 3.449 : 2.764
  b(plaque, 1.48, 0.12, 0.464, 0.665, 0.055, '#254557')
  text.put(f(plaque, 1.626, 0.155), angle, '111', 0.31, 0.134, '#fffcee')
  text.put(f(plaque, 1.438, 0.155), angle, 'ALDRICH HALL', 0.394, 0.061, '#fffcee')
  for (const h of [1.282, 1.334]) b(plaque, h, 0.149, 0.335, 0.014, 0.009, '#9ab8c8')
  b(-plaque, 0.982, 0.157, 0.181, 0.362, 0.091, '#a89b88')
  g.rod(f(-plaque, 0.982, 0.197), f(-plaque, 0.982, 0.233), 0.068, '#273a49', 12)
  // Exposed cast columns on the Ring Mall side.
  if (west)
    for (const v of officePiers) {
      b(v - 1.301, 1.875, 3.114, 0.326, 3.75, 0.453, '#cebfab')
      b(v - 1.301, 0.095, 3.114, 0.342, 0.191, 0.465, '#908477')
    }
}
function podium(g: Batch, text: Inscriptions) {
  const b = g.frame(office.x, 0, office.z, theta)
  // A cross in plan. Keep the two entry voids free to head height.
  b(1.99, 5.48, 1.236, 43.79, 3.93, 35.94, '#4b433b')
  b(1.871, 5.46, 1.443, 66.75, 3.891, 21.65, '#48403a')
  b(1.9, 3.184, 1.14, 43.26, 0.478, 42.72, '#7e7165')
  b(0, 3.122, 1.123, 68.68, 0.478, 22.29, '#7e7165')
  const wings = [
    [-20.47, 23.09, -2.912, 23.09, 15],
    [5.23, 23.09, 24.47, 23.09, 16],
    [24.47, 23.09, 24.47, 12.916, 8],
    [24.47, 12.916, 35.46, 12.916, 9],
    [35.46, 12.916, 35.46, -10.03, 19],
    [35.46, -10.03, 24.47, -10.03, 9],
    [24.47, -10.03, 24.47, -20.61, 9],
    [24.47, -20.61, -20.47, -20.61, 37],
    [-20.47, -20.61, -20.47, -10.055, 9],
    [-20.47, -10.055, -35.42, -10.055, 12],
    [-35.42, -10.055, -35.42, -7.242, 0],
    [-35.42, 9.844, -35.42, 12.916, 0],
    [-35.42, 12.916, -20.47, 12.916, 12],
    [-20.47, 12.916, -20.47, 23.09, 8],
  ]
  for (const [x, z, u, v, n] of wings) {
    const width = Math.hypot(x - u, z - v),
      a = theta + Math.atan2(v - z, u - x)
    const origin = at((x + u) * 0.5, 0, (v + z) * 0.5)
    const f = placement(...origin, a),
      box = g.frame(...origin, a)
    if (n) facade(g, f, a, width, n, false)
    else box(0, 5.448, -0.29, width, 4.133, 0.58, wash)
    box(0, 7.664, -0.259, width + 0.084, 0.22, 0.619, wash)
    box(0, 7.797, -0.261, width + 0.13, 0.059, 0.667, '#a09283')
  }
  for (const [x, z, w, d] of [
    [0.019, 1.436, 70.78, 22.91],
    [2, -15.312, 44.84, 10.543],
    [2, 17.96, 44.84, 10.148],
  ]) {
    b(x, 7.47, z, w, 0.424, d, '#aba395')
    b(x, 7.674, z, w - 0.224, 0.085, d - 0.075, '#594b43')
  }
  // The podium is cantilevered past the glazed ground-floor wall.
  b(1.964, -0.451, 1.317, 45.043, 6.398, 43.866, '#374140', GLASS, 28)
  b(0.016, -0.447, 1.335, 70.597, 6.397, 22.755, '#333d3d', GLASS, 38)
  for (const [x, z, w, d] of [
    [0.135, 1.1335, 78.09, 30.127],
    [1.82, -18.84, 51.88, 9.82],
    [1.82, 21.3135, 51.88, 10.233],
  ]) {
    b(x, level - 0.259, z, w, 0.518, d, '#c0b6a7', AGGREGATE)
    b(x, level - 0.546, z, w - 0.316, 0.129, d - 0.317, '#73665a')
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = -20.183 + j * 6.293
      b(x, -0.319, 1.317 + s * 22.42, 0.381, 6.604, 0.381, '#9c8e7e')
      b(x, 2.79, 1.317 + s * 22.42, 0.531, 0.3, 0.531, stone)
    }
    for (let j = 0; j < 5; j++) {
      const z = -9.477 + j * 5.522
      b(s * 35.642, -0.319, z, 0.383, 6.604, 0.396, '#9c8e7e')
    }
  }
  for (const west of [false, true]) entrance(g, text, west)
  for (const [u, v, x, z] of officeBalcony) {
    const a = theta + Math.atan2(z - v, x - u),
      len = Math.hypot(u - x, v - z)
    const f = placement(...at((u + x) * 0.5, level, (v + z) * 0.5), a),
      post = g.frame(...f(0, 0, 0), a)
    post(0, -0.194, -0.086, len + 0.031, 0.408, 0.226, cream)
    post(0, 0.31, -0.087, len, 0.635, 0.221, wash)
    post(0, 0.63, -0.087, len + 0.026, 0.064, 0.274, '#c2b7a7')
    post(0, 1.031, -0.076, len + 0.026, 0.091, 0.207, '#dcd9d1')
    post(0, 1.082, -0.085, len + 0.039, 0.027, 0.222, '#8c8579')
    const n = Math.ceil(len / 1.42)
    for (let i = 0; i < n; i++) {
      const mid = len * ((i + 0.5) / n - 0.5)
      pier(
        g,
        f,
        mid,
        [
          [0.622, 0.062, -0.159, 0.0],
          [0.984, 0.121, -0.161, 0.033],
        ],
        wash
      )
    }
  }
}

function approaches(g: Batch) {
  const b = g.frame(office.x, 0, office.z, theta)
  const p = placement(...at(officeEntrance, 0, 0), theta + Math.PI / 2)
  const [start, end, y0, y1, rise, run] = officeStairs
  flight(g, p, officeStairs, run, officeRibs, true, '#393736')
  // Join the treads to the flag court with a short landing and apron.
  deck(g, p, end, officePath[0], -3.889, 3.889, y1, officePath[2], stone, AGGREGATE, 0.91)
  deck(g, p, officePath[0], officePath[1], -3.91, 3.91, officePath[2], officePath[3], stone, AGGREGATE, 0.81)
  for (const z of officeRibs) {
    g.rod(p(start, y0 + 0.462, z), p(end, y1 + 0.462, z), 0.019, bronze, 6)
    for (let j = 0; j < rise; j += 2) {
      const v = start + ((end - start) * (j + 0.5)) / rise,
        h = heightOn(officeStairs, v)
      g.rod(p(v, h, z), p(v, h + 0.831, z), 0.011, bronze, 5)
    }
  }
  for (const s of [-1, 1]) {
    const u = officeEntrance + s * 3.65
    for (let j = 0; j < 3; j++) {
      const v = start + ((end - start) * (j + 0.5)) / 3,
        h = heightOn(officeStairs, v)
      b(u - s * 0.176, h + 0.19, v, 0.043, 0.142, 0.284, graphite)
      b(u - s * 0.202, h + 0.19, v, 0.019, 0.089, 0.231, '#ffecbb', LIGHT)
    }
  }
  const [a, c, h0, h1, , r] = officeBridge
  deck(g, at, a, c, 1.2 - r, 1.2 + r, h0, h1, '#c8bba9', AGGREGATE, 0.548)
  for (const s of [-1, 1]) {
    const v = 1.2 + s * (r - 0.081)
    deck(g, at, a, c, v - 0.117, v + 0.117, h0 + 0.636, h1 + 0.636, cream, 0, 0.657)
    deck(g, at, a, c, v - 0.117, v + 0.117, h0 + 1.091, h1 + 1.091, '#c4b9a7', 0, 0.11)
    for (let i = 0; i <= 6; i++) {
      const u = a + ((c - a) * (i + 0.125)) / 6.25,
        h = heightOn(officeBridge, u)
      b(u, h + 0.791, v, 0.113, 0.531, 0.17, wash)
      if (i === 1 || i === 5) {
        b(u, h + 0.275, v - s * 0.116, 0.371, 0.182, 0.08, graphite)
        b(u, h + 0.267, v - s * 0.162, 0.315, 0.108, 0.019, '#ffe6bd', LIGHT)
      }
    }
  }
}
export function administration(g: Batch, text: Inscriptions) {
  podium(g, text)
  approaches(g)
  tower(g)
}
export function officeSilhouette(g: Batch) {
  const b = g.frame(office.x, 0, office.z, theta)
  b(0.017, 2.171, 1.4, 70.82, 10.924, 22.94, wash, RIBS, 58, 2)
  b(2.002, 2.16, 1.238, 44.97, 10.94, 43.721, wash, RIBS, 37, 2)
  b(0.135, level - 0.156, 1.133, 78.09, 0.784, 30.127, cream)
  b(1.82, level - 0.144, 1.34, 51.88, 0.784, 50.18, cream)
  b(1.88, 9.247, 1.345, W - 7, 3.521, D - 3, obsidian, GLASS, 19)
  b(1.88, 17.161, 1.345, W, 12.502, D, cream, RIBS, 42, 3)
  penthouse(g, true)
}
