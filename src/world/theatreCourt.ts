import { type Campus, TAU, random, inside, pick } from './campus'
import { Batch, type Tint, TILES, AGGREGATE, LIGHT, MULCH, FOYER, shade, type XYZ } from './mesh'
import { barAngle, theatre, barVia, barGrade, barRails, barBorders, barWalk, heightOn } from './terraces'
import { type Inscriptions, placement } from './craft'
import { boulder } from './rock'
import { flax } from './arrival'

const [start, end, low, high, count] = barGrade
const [a, b] = barWalk
const f = placement(theatre.x, 0, theatre.z, barAngle)
const sand = '#d1c0aa',
  warm = '#bc9a7c',
  metal = '#918e80',
  bronze = '#524739',
  light = '#ffe39e'
const at = (u: number, v: number, y = low) => f(u, y, v)
const height = (p: XYZ, y: number): XYZ => [p[0], p[1] + y, p[2]]
const bounds = [-19.528, 15.962, -4.725, 16.22]

function slab(
  g: Batch,
  u: number,
  v: number,
  x: number,
  z: number,
  y: number,
  tone: Tint,
  mode = TILES,
  depth = 0
) {
  const q = [at(u, v, y), at(u, z, y), at(x, z, y), at(x, v, y)]
  const k = g.uv.length
  g.quad(q[0], q[1], q[2], q[3], tone, mode)
  g.uv.splice(k, 8, u, v, u, z, x, z, x, v)
  if (depth)
    for (let i = 0; i < 4; i++) {
      const p = q[i],
        r = q[(i + 1) % 4]
      g.quad(p, height(p, -depth), height(r, -depth), r, warm, AGGREGATE)
    }
}
function apron(world: Campus, g: Batch) {
  // Blend each open edge into the surveyed surface. The two high sides
  // of the forecourt end at the planted retaining walls.
  function strip(u: number, v: number, x: number, z: number, y: number, w: number) {
    const length = Math.hypot(x - u, z - v)
    const n = Math.ceil(length / 0.64),
      du = ((v - z) * w) / length,
      dv = ((x - u) * w) / length
    const row = (i: number) => {
      const p = u + ((x - u) * i) / n,
        q = v + ((z - v) * i) / n
      return [at(p, q, y), at(p + du, q + dv, world.ground(...barVia(p + du, q + dv)) - 0.057)]
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = row(i),
        [d, c] = row(i + 1)
      g.quad(a, b, c, d, sand, AGGREGATE)
    }
  }
  const [l, r, m, t] = bounds
  strip(l, m, l, 7.93, low, 5.578)
  strip(r, 7.72, r, m, low, 5.371)
  strip(14.381, 7.721, 15.963, 7.721, low, 4.327)
  strip(a, t, b, t, high, 4.72)
  // Long off-white bands around muted terracotta fields.
  slab(g, l, m, r, 7.721, low, sand, AGGREGATE, 0.443)
  slab(g, a, 7.721, b, start, low, sand, AGGREGATE, 0.462)
  slab(g, a, end, b, t, high, sand, AGGREGATE, 0.901)
  for (const [v, z] of [
    [-2.701, -0.414],
    [0.113, 6.995],
    [7.815, 13.646],
  ]) {
    for (const [u, x] of [
      [-19.002, -13.469],
      [-12.691, -7.031],
      [-6.321, 0.199],
      [0.994, 7.167],
      [7.923, 13.937],
      [14.72, 15.564],
    ]) {
      const m = v > 7 ? Math.max(a + 0.43, u) : u,
        n = v > 7 ? Math.min(b - 0.412, x) : x
      if (m < n) slab(g, m, v, n, z, low + 0.012, '#ae8574')
    }
  }
  for (const i of [-1, 1]) {
    const u = -2.95 + i * 3.68
    slab(g, u - 0.045, 7.696, u + 0.045, 13.887, low + 0.019, bronze, 0)
  }
}

function stair(g: Batch) {
  const d = (end - start) / count
  for (let i = 0; i < count; i++) {
    const v = start + i * d
    const y = heightOn(barGrade, v + d * 0.51)
    slab(g, a, v, b, v + d, y, sand, AGGREGATE, 1.208)
    slab(g, a + 0.013, v + 0.01, b - 0.013, v + 0.041, y + 0.006, '#6b6252', 0)
    slab(g, a + 0.013, v + 0.061, b - 0.013, v + 0.077, y + 0.007, '#eadab6', 0)
    for (let j = 1; j < barRails.length; j++) {
      const k = (barRails[j - 1] + barRails[j]) * 0.5
      slab(g, k - 0.392, v + 0.065, k + 0.392, v + 0.112, y + 0.008, shade(sand, 0.74), 0)
    }
  }
  for (const u of barRails) {
    const rail = (z: number) => f(u, heightOn([start, end, low, high, 0, 0], z) + 0.907, z)
    for (const v of [start - 0.314, start + d * 1.619, end + 0.213]) {
      const y = heightOn(barGrade, v)
      g.rod(at(u, v, y), rail(v), 0.035, metal, 9)
      g.cylinder(...f(u, y - 0.005, v), 0.079, 0.047, bronze, 9, 0.073)
    }
    const sweep = [rail(start - 0.441), rail(start - 0.236), rail(end - 0.24), rail(end + 0.352)]
    for (let j = 0; j < 3; j++) g.rod(sweep[j], sweep[j + 1], 0.037, sand, 9)
    for (const j of [0, 3]) {
      let p = sweep[j]
      for (let k = 1; k <= 6; k++) {
        const angle = (TAU * k) / 12,
          r = 0.095
        const q = sweep[j],
          z = j ? end + 0.352 : start - 0.441
        const w = f(u, q[1] + r * (Math.cos(angle) - 1), z + (j ? 1 : -1) * Math.sin(angle) * r)
        g.rod(p, w, 0.033, sand, 8)
        p = w
      }
    }
    g.cylinder(...at(u, start - 0.314, low + 0.452), 0.049, 0.154, light, 9, 0.042, LIGHT)
  }
}

function beds(g: Batch) {
  const rand = random(667361)
  for (const [i, shape] of barBorders.entries()) {
    const p = shape.flat()
    const wall = shape.flatMap(([u, v]) => barVia(u, v))
    const top = i ? -1.172 : -1.188
    g.shell(wall, [], low - 0.985, top, '#b6a698', sand, AGGREGATE)
    g.cap(wall, [], top + 0.015, '#5c482f', MULCH)
    for (let j = 0; j < shape.length; j++) {
      const [u, v] = shape[j],
        [x, z] = shape[(j + 1) % shape.length]
      const w = Math.hypot(x - u, z - v)
      const yaw = barAngle + Math.atan2(z - v, x - u)
      const b = g.frame(...at((u + x) / 2, (v + z) / 2, top), yaw)
      b(0, 0, 0, w + 0.141, 0.126, 0.233, sand, AGGREGATE)
      b(0, -0.133, 0, w + 0.074, 0.115, 0.122, '#8b7b6f')
      const count = Math.ceil(w / 2.802)
      for (let l = 0; l < count; l++)
        for (const side of [-1, 1]) {
          const a = w * ((l + 0.512) / count - 0.5)
          b(a, -0.548, side * 0.049, 0.346, 0.183, 0.056, '#544c44')
          b(a, -0.537, side * 0.08, 0.244, 0.092, 0.016, light, LIGHT)
        }
    }
    for (let j = 0; j < 128; j++) {
      const u = i ? 5.031 + rand() * 9.11 : -18.51 + rand() * 7.7,
        v = 7.331 + rand() * 7.898
      if (!inside(u, v, p)) continue
      if (j < 79) {
        const r = 0.119 + 0.291 * rand()
        const hue = pick(rand, ['#968474', '#c4b8a3', '#b3a083', '#9e998c', '#a59582'])
        boulder(g, at(u, v, top + 0.007), r, 0.66 * r, 0.73 * r, TAU * rand(), 45457 + j, hue, 7)
      }
      if (j % 3 === 0) {
        const [x, z] = barVia(u, v)
        flax(g, x, top + 0.062, z, 0.257 + rand() * (i || v < 9.966 ? 0.523 : 0.177), 2685 + j + 100 * i)
      }
    }
  }
  const b = g.frame(theatre.x, 0, theatre.z, barAngle)
  b(-14.338, -0.584, 10.088, 0.771, 1.322, 0.557, '#796f5e')
  b(-14.338, 0.086, 10.088, 4.724, 1.349, 0.43, '#998770', AGGREGATE)
  b(-14.338, 0.061, 10.291, 4.661, 1.213, 0.049, '#7d6d57', FOYER)
  b(-14.338, 0.763, 10.089, 4.767, 0.074, 0.473, '#c5b6a0')
}

export function marqueeText(text: Inscriptions) {
  for (const [y, caption, w, h] of [
    [0.302, 'IRVINE BARCLAY THEATRE', 4.163, 0.243],
    [-0.109, 'CHENG HALL', 2.351, 0.217],
  ] as const)
    text.put(f(-14.338, y, 10.327), barAngle, caption, w, h, '#f1deb7')
}

function lightStrings() {
  const pole = f(-4.597, 2.114, 7.045)
  const lights: { old: XYZ; p: XYZ; last: boolean }[] = []
  // Five steel suspension cables with different sag, sockets and bulbs.
  for (const u of [-11.736, -8.032, -4.068, 0.143, 4.187]) {
    const count = Math.ceil(Math.hypot(u + 4.597, 9.74) / 0.693)
    const from = f(u, 6.962, -2.592)
    let old = from
    for (let i = 1; i <= count; i++) {
      const t = i / count
      const p: XYZ = [
        from[0] + (pole[0] - from[0]) * t,
        from[1] + (pole[1] - from[1]) * t - 3.28 * t * (1 - t),
        from[2] + (pole[2] - from[2]) * t,
      ]
      lights.push({ old, p, last: i === count })
      old = p
    }
  }
  return lights
}
const wires = lightStrings()
export const theatreBulbs = wires
  .filter((x) => !x.last)
  .map(({ p: [x, y, z] }) => ({ x, y: y - 0.139, z, reach: 2.264, intensity: 0.056 }))
function strings(g: Batch) {
  g.cylinder(...f(-4.597, low - 0.133, 7.045), 0.059, 4.283, '#5e594c', 9, 0.04)
  g.cylinder(...f(-4.597, low, 7.045), 0.113, 0.219, bronze, 9, 0.085)
  for (const { old, p, last } of wires) {
    g.rod(old, p, 0.0113, '#36322d', 5)
    if (last) continue
    g.rod(p, height(p, -0.092), 0.019, bronze, 5, 0.032)
    g.cylinder(...height(p, -0.188), 0.018, 0.055, light, 8, 0.053, LIGHT)
    g.cylinder(...height(p, -0.134), 0.053, 0.058, light, 8, 0.029, LIGHT)
  }
}
export function theatreCourt(world: Campus, g: Batch) {
  apron(world, g)
  stair(g)
  beds(g)
  strings(g)
}
