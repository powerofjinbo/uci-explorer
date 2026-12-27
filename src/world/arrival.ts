import { Batch, AGGREGATE, MULCH, shade, type XYZ } from './mesh'
import { type Campus, random, pick } from './campus'
import { gateway, via } from './terraces'
import { median, roadBox, courtPots, plantedEnds } from './courtSites'
import { placement } from './craft'

const theta = Math.atan2(gateway.s, gateway.c)
const f = placement(gateway.x, 0, gateway.z, theta)
const sand = '#bba995',
  asphalt = '#4a4546',
  red = '#aa4736'
type Plan = (t: number) => [number, number]

// Keep concrete edge strips conformal to the measured road crown. The top,
// chamfer, vertical face and drainage channel have separate surface normals.
export function curb(world: Campus, g: Batch, path: Plan, outer: Plan, n: number, tint: string, h = 0.136) {
  const edge = (t: number) => {
    const [u, v] = path(t),
      [a, b] = outer(t)
    const q = (d: number, y: number) => {
      const x = u + d * a,
        z = v + d * b
      return f(x, world.ground(...via(x, z)) + y, z)
    }
    return [
      q(-0.149, -0.076),
      q(-0.149, h),
      q(-0.033, h + 0.002),
      q(0.002, h - 0.032),
      q(0.012, 0.021),
      q(0.263, 0.017),
      q(0.272, -0.037),
    ]
  }
  let old = edge(0)
  for (let j = 1; j <= n; j++) {
    const current = edge(j / n)
    for (let i = 0; i < 6; i++) {
      const ink = i === 4 ? sand : i === 5 ? asphalt : i === 3 ? shade(tint, 0.77) : tint
      const a = old[i],
        b = current[i],
        c = current[i + 1],
        d = old[i + 1]
      g.quad(a, b, c, d, j % 4 === 0 ? shade(ink, 0.928) : ink, i === 4 ? AGGREGATE : 0)
    }
    if (j % 3 === 0) {
      g.rod(current[1], current[2], 0.0048, '#63584e', 4)
    }
    old = current
  }
}
function island(world: Campus, g: Batch) {
  const { left, right, v, r } = median
  for (const s of [-1, 1]) {
    const origin = s > 0 ? right : left
    const angle = (t: number) => t * Math.PI + (s > 0 ? 0 : Math.PI)
    const arc = (t: number): [number, number] => [Math.sin(angle(t)), -Math.cos(angle(t))]
    curb(
      world,
      g,
      (t) => {
        const [a, b] = arc(t)
        return [origin + a * r, v + r * b]
      },
      arc,
      32,
      '#dbc7ac',
      0.121
    )
    curb(
      world,
      g,
      (t) => [s < 0 ? left + (right - left) * t : right - (right - left) * t, v + s * r],
      () => [0, s],
      36,
      '#d8c7ae',
      0.121
    )
  }
  const { top, bottom } = roadBox
  for (const s of [-1, 1]) {
    const a = s < 0 ? top : bottom
    for (const [l, h, paint] of [
      [297.6, 301, 0],
      [301, 332, 1],
      [332, 343, 0],
      [343, 346.34, 1],
    ]) {
      curb(
        world,
        g,
        (t) => [s < 0 ? h + (l - h) * t : l + (h - l) * t, a],
        () => [0, -s],
        Math.ceil((h - l) / 0.68),
        paint && s < 0 ? red : sand
      )
    }
    const b = roadBox.left
    for (const [l, h] of [
      [1.88, 7.72],
      [7.72, 11.9],
      [11.9, 13.34],
    ]) {
      curb(
        world,
        g,
        (t) => [b, s < 0 ? -h + (h - l) * t : l + (h - l) * t],
        () => [1, 0],
        9,
        h < 11 ? red : sand
      )
    }
  }
}

export function flax(g: Batch, x: number, y: number, z: number, r: number, seed: number,
    colors = ['#416329', '#4b6d29', '#708431', '#566520', '#356534', '#637836']) {
  const rng = random(seed)
  const n = 57
  for (let i = 0; i < n; i++) {
    const age = (i + 0.5) / n
    const angle = i * 2.39996 + rng() * 0.34
    const a = Math.cos(angle),
      b = Math.sin(angle),
      twist = (rng() - 0.5) * 0.37
    const base = (0.05 + 0.46 * age) * r
    const tall = r * (1.47 - age * 0.76 + rng() * 0.58)
    const reach = r * (0.155 + age * 0.82) * (0.817 + 0.33 * rng())
    const tint = pick(rng, colors)
    const blade = (t: number, s: number): XYZ => {
      const d = base + reach * t ** 1.39
      const k = r * (twist * t * t + s * (0.049 + age * 0.041) * (1 - t ** 3))
      const h = tall * (1.21 * t - age * 0.737 * t * t * t)
      return [x + a * d - b * k, y + h - (s ? 0.012 : 0), z + b * d + a * k]
    }
    for (let j = 0; j < 4; j++) {
      const t = j * 0.25,
        q = t + 0.25
      for (const s of [-1, 1]) {
        const a0 = blade(t, Math.min(s, 0)),
          a1 = blade(t, Math.max(s, 0)),
          b0 = blade(q, Math.min(s, 0)),
          b1 = blade(q, Math.max(s, 0))
        const scale = 0.55 + 0.66 * t + s * 0.092
        g.quad(a0, b0, b1, a1, shade(tint, scale))
        g.quad(a1, b1, b0, a0, shade(tint, scale * 1.18))
      }
    }
  }
}

function planters(world: Campus, g: Batch) {
  for (const [i, [u, v]] of courtPots.entries()) {
    const [x, z] = via(u, v)
    const y = world.deck(x, z)
    const stone = i % 3 === 1 ? '#e0d7c4' : '#c7bcaa'
    // Drainage foot, moulded planter wall, return at the rim and soil.
    g.cylinder(x, y - 0.082, z, 0.364, 0.138, '#70675c', 24, 0.387)
    g.cylinder(x, y + 0.046, z, 0.391, 0.625, stone, 24, 0.505)
    g.cylinder(x, y + 0.633, z, 0.511, 0.085, shade(stone, 1.08), 24, 0.516)
    g.cylinder(x, y + 0.683, z, 0.471, 0.038, '#7b604c', 24, 0.474, MULCH)
    flax(g, x, y + 0.715, z, 0.415 + (i % 2) * 0.061, 90255 + i)
  }
  for (const [u, v] of [
    [312.84, -9.31],
    [339.1, -9.66],
    [342.6, 12.12],
    [314.6, 12.099],
  ]) {
    const y = world.deck(...via(u, v))
    const b = g.frame(...f(u, y, v), theta)
    b(0, 0.005, 0, 0.772, 0.025, 0.484, '#5b5653')
    for (let j = 0; j < 14; j++) b(j * 0.051 - 0.329, 0.023, 0, 0.025, 0.014, 0.429, '#262a2c')
    for (const s of [-1, 1]) b(0, 0.031, 0.214 * s, 0.689, 0.012, 0.021, '#7e7366')
  }
}

function borders(g: Batch) {
  const frame = g.frame(gateway.x, 0, gateway.z, theta)
  for (const [u, a, b] of plantedEnds) {
    const mid = (a + b) * 0.5,
      w = b - a
    frame(u + 1.04, 2.856, mid, 2.114, 0.596, w, '#aa9a81', AGGREGATE)
    frame(u + 1.08, 3.159, mid, 1.952, 0.035, w - 0.214, '#735538', MULCH)
    frame(u - 0.021, 3.079, mid, 0.156, 0.181, w + 0.066, '#c1b197')
    for (const v of [a, b]) frame(u + 1, 2.742, v, 2.211, 0.874, 0.152, '#d1c5af')
    for (const side of [a, b]) frame(u + 1, 3.185, side, 2.182, 0.05, 0.163, '#d9cdbc')
    for (let i = 0; i < 4; i++) {
      const k = 1.94 + i * 0.785,
        y = 3.02 - k * 0.34394
      frame(u + k, y + 0.227, mid, 0.851, 0.723, w - 0.156, '#6d5036', MULCH)
      for (let j = 0; j < 10; j++) {
        if ((i + j) % 2) continue
        const [x, z] = via(u + k, a + 0.515 + (j * (w - 1)) / 9)
        flax(g, x, y + 0.521, z, 0.345, 3554 + i * 50 + j)
      }
    }
  }
}

export function arrival(world: Campus, g: Batch) {
  island(world, g)
  planters(world, g)
  borders(g)
}
