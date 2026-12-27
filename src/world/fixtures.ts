import { Batch, WOOD, AGGREGATE, type XYZ } from './mesh'
import { placement } from './craft'
import { TAU, random, pick } from './campus'
import type { Seat } from './streets'

const steel = '#3d4240',
  tire = '#292e31',
  tube = '#242c2f'
export function bench(g: Batch, seats: Seat[], x: number, y: number, z: number, yaw: number, stone = false) {
  const theta = yaw - Math.PI
  const b = g.frame(x, y, z, theta)
  const p = placement(x, y, z, theta)
  seats.push({ x, z, y, yaw })
  if (stone) {
    for (const s of [-1, 1]) b(s * 0.68, 0.177, 0, 0.216, 0.45, 0.398, '#a19885', AGGREGATE)
    b(0, 0.415, 0, 2.26, 0.143, 0.527, '#c5b7a1', AGGREGATE)
    return
  }
  for (const s of [-1, 1]) {
    b(0.73 * s, 0.187, 0, 0.074, 0.49, 0.221, steel)
    b(0.73 * s, 0.385, 0, 0.101, 0.089, 0.526, tube)
    b(0.73 * s, 0.014, 0, 0.17, 0.054, 0.38, steel)
    g.rod(p(s * 0.736, 0.381, -0.183), p(s * 0.736, 1.016, -0.33), 0.047, steel, 5)
  }
  const slats = ['#b2845e', '#ad7149', '#a86742', '#b8845d', '#be8865', '#956040', '#c28757', '#bd875b']
  for (let i = 0; i < 7; i++) b(0, 0.468, -0.176 + 0.067 * i, 1.98, 0.045, 0.059, slats[(i + 1) % 8], WOOD)
  for (let i = 0; i < 8; i++) {
    const q = -0.181 - 0.016 * i,
      h = 0.534 + 0.061 * i
    b(0, h, q, 1.98, 0.052, 0.046, slats[i], WOOD)
    for (const side of [-1, 1]) b(side * 0.736, h, q + 0.0235, 0.018, 0.018, 0.009, '#675e51')
  }
  b(0, 0.856, -0.204, 0.244, 0.082, 0.012, '#252b2c')
  for (let i = 0; i < 3; i++)
    b(0, 0.883 - 0.021 * i, -0.195, 0.116 + 0.032 * (i % 2), 0.006, 0.005, '#c6b389')
}

export function bins(g: Batch, base: XYZ, theta: number) {
  const f = g.frame(...base, theta),
    p = placement(...base, theta)
  for (const s of [-1, 1]) {
    const x = s * 0.381
    const [a, b, c] = p(x, 0, 0)
    g.cylinder(a, b - 0.028, c, 0.342, 0.891, '#9d988a', 12, 0.36, AGGREGATE)
    g.cylinder(a, b + 0.869, c, 0.36, 0.088, s < 0 ? '#246779' : '#464d50', 12, 0.32)
    g.cylinder(a, b + 0.951, c, 0.271, 0.008, '#222728', 12)
    f(x, 0.61, 0.354, 0.23, 0.18, 0.02, s < 0 ? '#1e627c' : '#3b4541')
    f(x, 0.63, 0.368, 0.147, 0.034, 0.018, '#d8ddd9')
    f(x, 0.579, 0.368, 0.093, 0.016, 0.018, '#d8ddd9')
    for (let j = 0; j < 10; j++) {
      const t = (j * TAU) / 10
      f(x + 0.347 * Math.sin(t), 0.435, 0.347 * Math.cos(t), 0.016, 0.809, 0.018, '#938b7f')
    }
  }
}

function circle(
  g: Batch,
  p: ReturnType<typeof placement>,
  u: number,
  h: number,
  v: number,
  r: number,
  rim: number,
  color: string,
  n = 16
) {
  const point = (i: number) => p(u + r * Math.cos((i * TAU) / n), h + r * Math.sin((i * TAU) / n), v)
  for (let i = 0; i < n; i++) g.rod(point(i), point(i + 1), rim, color, 5)
  return point
}

export function parkedBike(g: Batch, x: number, y: number, z: number, theta: number, paint: string) {
  const p = placement(x, y, z, theta),
    b = g.frame(x, y, z, theta)
  const bar = (x0: number, h0: number, x1: number, h1: number, w: number, c = paint, z = 0) =>
    g.rod(p(x0, h0, z), p(x1, h1, z), w, c, 6)
  const spokes = '#b4b8b6'
  for (const side of [-1, 1]) {
    const u = side * 0.548
    const at = circle(g, p, u, 0.364, 0, 0.34, 0.025, tire, 20)
    for (let j = 0; j < 20; j++) g.rod(p(u, 0.364, j % 2 ? 0.022 : -0.022), at(j), 0.0036, spokes, 3)
    g.rod(p(u, 0.364, -0.061), p(u, 0.364, 0.061), 0.03, steel)
    for (const v of [-0.045, 0.045])
      bar(u, 0.364, side < 0 ? -0.171 : 0.427, side < 0 ? 0.88 : 0.823, 0.017, paint, v)
  }
  bar(-0.548, 0.364, -0.016, 0.339, 0.018)
  bar(-0.016, 0.339, 0.411, 0.793, 0.029)
  bar(-0.17, 0.872, 0.392, 0.884, 0.023)
  bar(-0.016, 0.339, -0.182, 0.912, 0.026)
  bar(-0.182, 0.912, -0.218, 1.016, 0.016, steel)
  b(-0.186, 1.021, 0, 0.246, 0.058, 0.137, tire)
  bar(0.436, 0.788, 0.365, 1.016, 0.023, steel)
  bar(0.365, 1.016, 0.493, 1.065, 0.017, steel)
  g.rod(p(0.493, 1.065, -0.31), p(0.493, 1.065, 0.31), 0.019, steel)
  for (const v of [-0.246, 0.246]) b(0.489, 1.065, v, 0.051, 0.053, 0.155, tire)
  circle(g, p, -0.016, 0.339, 0.073, 0.089, 0.015, steel, 10)
  bar(-0.548, 0.391, -0.025, 0.426, 0.008, steel, 0.075)
  bar(-0.548, 0.324, -0.025, 0.258, 0.008, steel, 0.075)
  for (const side of [-1, 1]) {
    g.rod(p(-0.016, 0.339, side * 0.059), p(side * 0.086, 0.339 + side * 0.088, side * 0.109), 0.013, steel)
    b(side * 0.086, 0.339 + side * 0.088, side * 0.141, 0.102, 0.023, 0.086, tire)
  }
}

export function bikeBank(g: Batch, center: XYZ, theta: number, n: number, slope = 0) {
  const [x, y, z] = center
  const p = placement(x, y, z, theta)
  const b = g.frame(x, y, z, theta)
  const rng = random(Math.floor(x * 9 + z * 129))
  if(!slope)b(0, -0.029, 0, n * 0.88 + 0.196, 0.106, 0.54, '#aaa497', AGGREGATE)
  else{
    const e=n*.44+.098
    const cap=(u:number,v:number,h:number)=>p(u,slope*u+h,v)
    g.quad(cap(-e,-.27,.024),cap(-e,.27,.024),cap(e,.27,.024),cap(e,-.27,.024),'#aaa497',AGGREGATE)
    for(const s of [-1,1])g.quad(cap(-s*e,s*.27,.024),cap(-s*e,s*.27,-.111),cap(s*e,s*.27,-.111),cap(s*e,s*.27,.024),'#9e978a')
  }
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) * 0.5) * 0.88
    const dh=u*slope
    b(u, dh+0.046, 0, 0.165, 0.036, 0.14, tube)
    g.rod(p(u, dh+0.064, 0), p(u, dh+1.062, 0), 0.033, tube, 7)
    circle(g, p, u, dh+0.818, 0, 0.244, 0.024, tube, 12)
    if (i % 4 === 1 || (i === 0 && rng() > 0.63)) {
      const [a, , c] = p(u + 0.215, 0, (rng() - 0.5) * 0.54)
      parkedBike(
        g,
        a,
        y + dh + 0.018,
        c,
        theta + 1.56 + (rng() - 0.5) * 0.3,
        pick(rng, ['#406583', '#4f7970', '#b3523b', '#aab6bc', '#c49b38', '#495059'])
      )
    }
  }
}
