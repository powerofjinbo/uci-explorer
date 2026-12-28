import { Batch, PANTILES, GLASS, LOUVER, TILES } from './mesh'
import type { Placement } from './craft'

type Frame = ReturnType<Batch['frame']>
const flashing = '#e5e2da',
  pale = '#ded8cb'
const clay = '#a77260',
  oldClay = '#947164'

// Both of the library ridges run perpendicular to Gateway. The middle
// bay is open to the terrace, with a pale lattice spanning the slot.
function roofWing(g: Batch, p: Placement, b: Frame, u: number) {
  const eave = 21.215,
    ridge = 22.98338,
    a = 10.486,
    d = 17.42504
  const point = (s: number, t: number, y = eave) => p(u + s * a, y, t * d)
  const top = (sign: number) => p(u, ridge, sign * (d - a))
  b(u, 20.988, 0, a * 2, 0.454, d * 2, oldClay)
  for (const k of [-1, 1]) {
    const A = point(k, k),
      B = point(k, -k)
    const C = top(-k),
      D = top(k)
    const len = Math.hypot(a, ridge - eave)
    g.quad(A, B, C, D, oldClay, PANTILES)
    g.mapUV(0, 0, 2 * d, 0, 2 * d - a, len, a, len)
    g.tri(point(-k, k), A, D, oldClay, PANTILES)
    g.mapUV(0, 0, a * 2, 0, a, len)
    for (const s of [-1, 1]) {
      g.rod(point(s, k, eave + 0.03), p(u, ridge + 0.026, k * (d - a)), 0.097, '#805f56', 9)
    }
    g.rod(A, B, 0.052, '#856757', 7)
    g.rod(A, point(-k, k), 0.052, '#856757', 7)
    // A pale metal drip nose and a much darker continuous gutter.
    b(u + k * (a - 0.047), eave - 0.095, 0, 0.121, 0.176, 2 * d, '#705546')
    b(u + k * a, eave - 0.04, 0, 0.089, 0.074, 2 * d, '#b6b3a6')
    b(u, eave - 0.086, k * (d - 0.05), a * 2, 0.16, 0.09, '#836550')
  }
  g.rod(top(-1), top(1), 0.115, '#946f5e', 10)
  for (const [s, t, size] of u < 0
    ? [
        [1.69, 1.34, 1.285],
        [0.77, 9.39, 0.877],
      ]
    : [
        [-1.745, -1.89, 1.212],
        [-1.258, 5.733, 0.988],
      ]) {
    const fall = Math.max(Math.abs(s), Math.abs(t) - d + a)
    const y = ridge - 0.168631 * fall
    b(u + s, y - 0.019, t, size + 0.224, 0.116, size + 0.224, '#806456')
    b(u + s, y + 0.183, t, size, 0.466, size, '#ab9989', LOUVER)
    b(u + s, y + 0.441, t, size + 0.055, 0.091, size + 0.055, '#d0c3ae')
  }
}

export function langsonRoof(g: Batch, p: Placement, b: Frame) {
  for (const s of [-1, 1]) {
    const u = s * 13.77687
    b(u, 19.257, 0, 23.47, 3.052, 35.43, '#495351', GLASS, 13)
    b(u, 20.67, 0, 24.536, 0.313, 38.27, pale)
    b(u, 20.819, 0, 24.19, 0.076, 37.88, '#cec6b4', TILES)
    roofWing(g, p, b, u)
    b(s * 17.928, 20.596, 0, 0.083, 0.081, 35.65, '#c0b5a5')
    // Two lips return along the centre, over the dark open passage.
    b(s * 2.39, 20.935, 0, 1.612, 0.243, 34.814, flashing)
    b(s * 1.692, 20.754, 0, 0.141, 0.393, 34.572, '#cec6b7')
    b(s * 3.096, 21.081, 0, 0.196, 0.347, 34.67, '#e6e0d6')
    b(0, 20.711, s * 17.335, 4.038, 0.441, 3.442, pale)
    b(0, 20.998, s * 16.588, 6.131, 0.162, 2.178, flashing)
    b(0, 19.289, s * 16.153, 4.025, 2.628, 0.103, '#44433e')
  }
  const count = 18,
    step = 1.7272
  for (let i = 0; i <= count; i++) {
    const z = (i - count / 2) * step
    b(0, 20.79, z, 3.581, 0.489, 0.249, pale)
    b(0, 21.039, z, 3.652, 0.052, 0.292, flashing)
  }
  for (const u of [-29.254, 29.254]) {
    b(u, 17.985, -15.77, 1.427, 0.341, 1.395, '#a59385', LOUVER)
    b(u, 18.184, -15.77, 1.632, 0.092, 1.626, flashing)
  }
}

// The white membrane of the study centre sits in a turned-up band of
// clay tile. The back half steps up again around the roof plant.
export function studyRoof(g: Batch, p: Placement, b: Frame, w: number, d: number) {
  const a = w / 2 - 0.114,
    h = d / 2 - 0.056,
    trim = 3.32
  const y = 13.318,
    rise = 0.946
  b(0, y - 0.143, 0, 2 * a, 0.198, 2 * h, '#b3957d')
  b(0, 13.569, 0, (a - trim) * 2 + 0.19, 1.028, (h - trim) * 2 + 0.17, '#c2c0b7')
  const corners = [
    [a, h],
    [a, -h],
    [-a, -h],
    [-a, h],
  ]
  for (let i = 0; i < 4; i++) {
    const edge = (j: number, r = 0) => {
      const [u, v] = corners[j % 4]
      return p(u - Math.sign(u) * r, y + (rise * r) / trim, v - Math.sign(v) * r)
    }
    const len = 2 * (i % 2 === 0 ? h : a),
      across = Math.hypot(rise, trim)
    const A = edge(i),
      B = edge(i + 1),
      C = edge(i + 1, trim),
      D = edge(i, trim)
    g.quad(A, B, C, D, clay, PANTILES)
    g.mapUV(0, 0, len, 0, len - trim, across, trim, across)
    g.rod(A, D, 0.114, '#a17360', 9)
    g.rod(A, B, 0.079, '#985e4e', 8)
    g.rod(C, D, 0.107, '#96604e', 8)
  }
  const innerW = a - trim,
    innerD = h - trim
  b(0, 14.076, 0, 2 * innerW, 0.104, 2 * innerD, '#dddcd4')
  for (const v of [-innerD, innerD]) b(0, 14.175, v, innerW * 2, 0.18, 0.165, flashing)
  for (const u of [-innerW, innerW]) b(u, 14.175, 0, 0.159, 0.189, innerD * 2, flashing)
  b(0, 14.206, -5.21, 30.642, 0.219, 10.537, '#a79c8d')
  b(0, 14.352, -5.25, 30.221, 0.133, 10.23, '#dad7d0')
  for (const s of [-1, 1]) {
    b(s * 15.18, 14.404, -5.187, 0.159, 0.225, 10.617, pale)
    b(0, 14.41, -5.25 + s * 5.141, 30.36, 0.232, 0.187, flashing)
  }
  for (let i = -4; i <= 4; i++) {
    b(3.33 * i, 14.421, -5.229, 0.051, 0.045, 10.187, '#c8c5b8')
    b(3.33 * i, 14.128, 5.31, 0.053, 0.061, 10.179, '#c7c4ba')
  }
  b(-1.24, 14.604, -7.093, 2.96, 0.466, 4.114, '#666159', LOUVER)
  for (const z of [-5.856, -7.21, -8.564]) {
    b(-1.24, 14.868, z, 2.839, 0.148, 1.138, '#636364')
    for (const u of [-1.972, -0.53]) {
      const [x, , w] = p(u, 0, z)
      g.cylinder(x, 14.945, w, 0.518, 0.069, '#434544', 12)
      g.cylinder(x, 14.993, w, 0.395, 0.051, '#686961', 12)
    }
  }
  b(-6.022, 14.61, -9.521, 8.29, 0.57, 1.328, '#c6c1b4', LOUVER)
  b(-6.022, 14.938, -9.521, 8.42, 0.128, 1.4, flashing)
}
