import { type Campus, TAU } from './campus'
import { Batch, AGGREGATE, MULCH, TILES, LIGHT, type XYZ, shade } from './mesh'
import { placement, type Inscriptions } from './craft'
import { gateway, via } from './terraces'
import { shadeTable } from './patio'
import type { Seat } from './streets'
import { waiting, curb, bay, cafe, stopSigns, recycling, pots, streetTrees } from './centreSite'
import { curb as kerb, flax } from './arrival'
import { bins } from './fixtures'

const angle = Math.atan2(gateway.s, gateway.c)
const white = '#e3e5dc',
  grey = '#b4b8b2',
  dark = '#35433e',
  terra = '#a75b43'
const towardRoad = angle + Math.PI * 0.5 + 0.017
const f = placement(gateway.x, 0, gateway.z, angle)
function foot(world: Campus, u: number, v: number): XYZ {
  const [x, z] = via(u, v)
  return [x, world.ground(x, z), z]
}

function shelter(world: Campus, g: Batch, v: number, seats: Seat[]) {
  const site = foot(world, bay(v), v)
  const b = g.frame(...site, towardRoad)
  const p = placement(...site, towardRoad)
  // White metal tube frame with an almost flat, shallow V canopy.
  for (const side of [-1, 1]) {
    const a = side * 2.547
    b(a, 1.117, -0.526, 0.084, 2.487, 0.094, white)
    b(a, 0.002, -0.526, 0.172, 0.181, 0.181, grey)
    for (const k of [-1, 1]) b(a + k * 0.063, 0.09, -0.523, 0.021, 0.031, 0.024, dark)
    b(a, 2.244, 0.008, 0.065, 0.112, 1.588, grey)
    b(0, 2.355, side * 0.804, 5.565, 0.118, 0.062, white)
    b(side * 2.767, 2.355, 0, 0.062, 0.118, 1.604, white)
    for (let i = 0; i < 17; i++) b(-2.623 + 0.326 * i, 2.34, side * 0.393, 0.034, 0.04, 0.79, grey)
  }
  b(0, 1.157, -0.526, 0.083, 2.397, 0.081, white)
  b(0, 2.299, 0, 0.103, 0.096, 1.627, white)
  b(0, 2.366, 0, 5.493, 0.055, 1.604, '#eeeae4')
  b(0, 2.284, -0.447, 5.526, 0.127, 0.071, white)
  b(0, 2.304, 0.322, 5.48, 0.051, 0.094, grey)
  for (const sign of [-1, 1]) {
    const u = sign * 1.268
    b(u, 2.265, -0.102, 1.373, 0.054, 0.153, '#f4e0b4', LIGHT)
    const [x, y, z] = p(u, 0, -0.092)
    seats.push({ x, y, z, yaw: towardRoad - Math.PI })
    for (const k of [-1, 1]) {
      const a = u + k * 1.085
      b(a, 0.192, -0.112, 0.057, 0.592, 0.075, white)
      b(a, 0.04, -0.112, 0.161, 0.067, 0.322, grey)
      b(a, 0.416, -0.127, 0.061, 0.053, 0.621, white)
    }
    // Slatted seat, back, arm rests and lower cross piece.
    for (let i = 0; i < 10; i++) {
      b(u, 0.451, -0.328 + i * 0.0486, 2.319, 0.028, 0.038, white)
      b(u, 0.502 + i * 0.039, -0.329 - 0.012 * i, 2.319, 0.031, 0.037, white)
    }
    for (let i = -1; i < 2; i++) {
      const x = u + 1.127 * i
      const rail = (h: number, d: number) => p(x, h, d)
      g.rod(rail(0.409, 0.083), rail(0.652, 0.083), 0.024, white, 8)
      g.rod(rail(0.652, 0.083), rail(0.652, -0.329), 0.024, white, 8)
      g.rod(rail(0.404, -0.325), rail(0.888, -0.441), 0.022, grey, 7)
      b(x, 0.387, -0.124, 0.051, 0.116, 0.496, grey)
    }
    b(u, 0.259, -0.108, 2.202, 0.052, 0.064, grey)
  }
}

function transit(world: Campus, g: Batch) {
  for (const [u, v] of stopSigns) {
    const base = foot(world, u, v)
    const b = g.frame(...base, towardRoad)
    g.cylinder(...base, 0.044, 3.076, '#868a87', 10)
    b(0, 2.646, 0.061, 0.528, 0.823, 0.029, white)
    b(0, 2.883, 0.081, 0.508, 0.295, 0.018, '#153665')
    b(0, 2.339, 0.081, 0.51, 0.121, 0.014, '#e19438')
    b(0, 2.525, 0.086, 0.489, 0.035, 0.012, '#6eafa9')
    b(0, 1.473, 0.033, 0.302, 0.571, 0.096, grey)
    b(0, 1.475, 0.091, 0.267, 0.494, 0.015, white)
    b(0, 1.695, 0.102, 0.26, 0.051, 0.01, '#0e4276')
    for (let i = 0; i < 12; i++)
      b(
        -0.022 + 0.013 * Math.cos(i * 2),
        1.644 - 0.029 * i,
        0.101,
        0.172 + 0.031 * Math.sin(i * 1.33),
        0.009,
        0.012,
        '#455560'
      )
  }
  for (const [u, v] of recycling) bins(g, foot(world, u, v), towardRoad)
}

export function centreText(world: Campus, text: Inscriptions) {
  for (const [u, v] of stopSigns) {
    const p = placement(...foot(world, u, v), towardRoad)
    text.put(p(0, 2.886, 0.096), towardRoad, 'BUS STOP', 0.436, 0.105, '#fff9e8')
    text.put(p(0, 2.636, 0.089), towardRoad, 'CAMPUS DR', 0.404, 0.072, '#172955')
    text.put(p(0, 2.44, 0.09), towardRoad, 'UNIVERSITY CENTER', 0.426, 0.039, '#193648')
  }
}

// Stained concrete edge strips and soldier courses. Follow both triangles
// of the local grade rather than floating a level plane over the sidewalk.
function bands(world: Campus, g: Batch) {
  function strip(a: number, b: number, u: number, v: number, width: number, tone = terra, h = 0.018) {
    const dx = u - a,
      dz = v - b,
      len = Math.hypot(dx, dz),
      n = Math.ceil(len / 0.512)
    const row = (t: number, d: number) => {
      const x = a + dx * t - (d * dz) / len,
        z = b + dz * t + (d * dx) / len
      return f(x, world.ground(...via(x, z)) + h, z)
    }
    for (let i = 0; i < n; i++) {
      const start = i / n,
        end = (i + 1) / n
      const k = g.uv.length
      g.quad(
        row(start, -width * 0.5),
        row(start, width * 0.5),
        row(end, width * 0.5),
        row(end, -width * 0.5),
        tone,
        TILES
      )
      g.uv.splice(k, 8, len * start, 0, len * start, width, len * end, width, len * end, 0)
    }
  }
  kerb(
    world,
    g,
    (t) => {
      const v = 32.29 - t * 52.1
      return [curb(v), v]
    },
    () => [-1, -0.017],
    94,
    '#beb1a2',
    0.087
  )
  strip(curb(-20) + 0.45, -20, curb(32.27) + 0.45, 32.27, 0.594)
  for (const v of [0.519, 4.51]) {
    strip(470.924, v, 477.407, v, 0.365, terra, 0.021)
    strip(491.091, v, 497.41, v, 0.397)
    strip(497.42, v, 505.5, v - 3.02, 0.392)
  }
  strip(491.998, 0.704, 491.998, 4.335, 0.377, terra, 0.017)
  for (const v of [-8.629, 18.574, 22.673]) strip(470.592, v, 476.695, v, 0.374, terra, 0.024)
  strip(476.695, 22.69, 487.524, 22.298, 0.356, terra, 0.021)
  strip(477.013, 22.632, 484.63, 30.265, 0.372)
  strip(472.536, 24.71, 483.627, 35.39, 0.387)
  strip(477.504, -8.655, 487.763, -8.72, 0.409)
  strip(487.762, -8.72, 495.811, -3.522, 0.409)
  strip(495.811, -3.522, 495.447, 17.473, 0.409)
  strip(495.447, 17.473, 489.854, 23.202, 0.409)
  for (let i = 0; i < 8; i++) {
    const v = -16.365 + i * 6.377
    strip(470.902, v, 475.422, v + 0.1, 0.193, '#be7157', 0.021)
  }
}

function urns(world: Campus, g: Batch) {
  for (const [i, [u, v]] of pots.entries()) {
    const [x, y, z] = foot(world, u, v)
    const tone = i % 2 ? '#92513b' : '#ac6046'
    g.cylinder(x, y - 0.098, z, 0.254, 0.68, tone, 23, 0.42)
    g.cylinder(x, y + 0.542, z, 0.426, 0.111, shade(tone, 1.23), 23, 0.43)
    g.cylinder(x, y + 0.634, z, 0.39, 0.02, '#71583b', 23, 0.391, MULCH)
    flax(g, x, y + 0.644, z, 0.482, 8732 + i)
  }
  for (const [u, v] of streetTrees) {
    const [x, y, z] = foot(world, u, v)
    const b = g.frame(x, y, z, angle)
    g.cylinder(x, y - 0.176, z, 0.757, 0.218, '#aa9e89', 28, 0.754, AGGREGATE)
    g.cylinder(x, y + 0.038, z, 0.696, 0.019, '#655443', 28, 0.698, MULCH)
    for (let i = 0; i < 36; i++) {
      const a = (TAU * i) / 36
      b(0.459 * Math.cos(a), 0.066, 0.459 * Math.sin(a), 0.429, 0.025, 0.022, dark, 0, 1, 1, a)
    }
    for (const r of [0.254, 0.433, 0.672])
      for (let i = 0; i < 24; i++) {
        const x = (i * TAU) / 24
        g.rod(
          f(u + r * Math.cos(x), y + 0.065, v + r * Math.sin(x)),
          f(u + r * Math.cos(x + TAU / 24), y + 0.065, v + r * Math.sin(x + TAU / 24)),
          0.017,
          dark,
          5
        )
      }
  }
}
export function forecourt(world: Campus, g: Batch, seats: Seat[]) {
  for (const v of waiting) shelter(world, g, v, seats)
  for (const [i, [u, v]] of cafe.entries()) {
    const [x, y, z] = foot(world, u, v)
    shadeTable(g, x, z, angle + 0.783 + 0.098 * i, 2902 + i, y + 0.043, true)
  }
  bands(world, g)
  transit(world, g)
  urns(world, g)
}
