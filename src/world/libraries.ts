import { Batch, GLASS, LIGHT, TILES, type Tint, type XYZ } from './mesh'
import { Inscriptions, decking, parapet, pier, lobby, placement, type Placement } from './craft'
import { via, gateway, balcony, entries } from './terraces'

const cream = '#ebe5d8',
  edge = '#f4efe5',
  warm = '#d5c7b4',
  shade = '#958574',
  frame = '#3c4144',
  glass = '#385974'
const direction = Math.atan2(gateway.s, gateway.c)

// An extruded capsule with an outer lip, recessed inner face and curved ends.
function slot(g: Batch, at: Placement, u: number, d: number, y0: number, y1: number, width: number) {
  const radius = width * 0.5
  const surface = (rad: number, v: number) => {
    const ring: XYZ[] = []
    for (let j = 0; j <= 6; j++) {
      const a = (j * Math.PI) / 6
      ring.push(at(u + rad * Math.cos(a), y1 + rad * Math.sin(a), v))
    }
    for (let j = 0; j <= 6; j++) {
      const a = Math.PI + (j * Math.PI) / 6
      ring.push(at(u + rad * Math.cos(a), y0 + rad * Math.sin(a), v))
    }
    return ring
  }
  const outer = surface(radius, d + 0.204),
    lip = surface(radius - 0.109, d + 0.207)
  const back = surface(radius, d + 0.012),
    inner = surface(radius - 0.109, d + 0.046)
  const center = at(u, (y0 + y1) * 0.5, d + 0.047)
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    g.quad(back[i], back[j], outer[j], outer[i], warm)
    g.quad(outer[i], outer[j], lip[j], lip[i], edge)
    g.quad(lip[i], lip[j], inner[j], inner[i], shade)
    g.tri(center, inner[i], inner[j], '#ae9f8d')
  }
}

function arcade(
  g: Batch,
  f: Placement,
  u: number,
  base: number,
  top: number,
  inner: number,
  depth: number,
  step: number,
  finish: Tint
) {
  const rise = Math.min(depth * 0.71, 1.13, (top - base) * 0.42)
  const start = top - rise
  const profile: Parameters<typeof pier>[3] = [
    [base, 0.31, inner, inner + 0.424],
    [start, 0.306, inner, inner + 0.424],
  ]
  for (let i = 1; i <= 7; i++) {
    const t = (i * Math.PI) / 14
    const spread = 1 - Math.cos(t)
    profile.push([
      start + rise * Math.sin(t),
      0.306 + (step - 0.3) * spread,
      inner,
      inner + 0.424 + spread * (depth - 0.424),
    ])
  }
  pier(g, f, u, profile, finish)
}

function hip(g: Batch, f: Placement, y: number, w: number, d: number) {
  // The shallow hip is visibly set back from the bright perforated parapet.
  const corner = (sx: number, sz: number, l: number) =>
    f(sx * (w / 2 - l * 4.6), y + l * 1.62, sz * (d / 2 - l * 4.6))
  const corners = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ]
  for (let i = 0; i < 4; i++) {
    const [a, b] = corners[i],
      [c, d] = corners[(i + 1) % 4]
    g.quad(corner(a, b, 0), corner(c, d, 0), corner(c, d, 1), corner(a, b, 1), '#886d64')
    g.rod(corner(a, b, 0), corner(a, b, 1), 0.046, '#9a7567', 5)
  }
  g.quad(corner(1, 1, 1), corner(1, -1, 1), corner(-1, -1, 1), corner(-1, 1, 1), '#8b7166')
}

export function library(g: Batch, big: boolean, lettering: Inscriptions) {
  const u = big ? 198.78 : 189.08,
    v = big ? 40.67 : -31.69
  const [x, z] = via(u, v),
    theta = direction
  const w = big ? 63.46 : 44.66,
    d = big ? 41.75 : 26.48
  const bw = big ? 67.87 : 48.12,
    bd = big ? 46.36 : 32.23
  const f = g.frame(x, 0, z, theta),
    center = placement(x, 0, z, theta)
  const top = big ? 17.78 : 13.32,
    soffit = big ? 9.13 : top - 0.04
  f(0, -1.19, 0, w - 3, 5.17, d - 3.1, '#756f63')
  f(0, 3.27, 0, w - 2.27, 4.76, d - 2.18, '#2b4c5f', GLASS, big ? 24 : 18, 1)
  f(0, 5.175, 0, w + 1.55, 0.26, d + 1.86, shade)
  decking(g, [x, balcony, z], theta, bw, bd)
  // The upper galleries are reached directly from the shared open plaza.
  f(
    0,
    (soffit + balcony) * 0.5,
    0,
    w - 2.77,
    soffit - balcony,
    d - 2.71,
    glass,
    GLASS,
    big ? 34 : 24,
    big ? 1 : 3
  )
  if (big) {
    f(0, (soffit + top) * 0.5, 0, w - 1.68, top - soffit, d - 1.67, '#e9dfcc')
    f(0, soffit + 0.1, 0, w + 0.06, 0.24, d + 0.06, cream)
    f(0, top - 0.09, 0, w + 0.18, 0.291, d + 0.18, edge)
    f(0, top + 0.13, 0, w - 0.12, 0.18, d - 0.12, '#a38f7d', TILES)
    f(0, top + 1.65, 0, w - 7.5, 2.91, d - 7.32, '#6b7370', GLASS, 30)
    f(0, 20.69, 0, w - 5.43, 0.29, d - 5.21, cream)
    hip(g, center, 20.82, w - 5.38, d - 5.24)
    for (const [u, v] of [
      [-13, 3],
      [8, -11],
      [19, 7],
    ])
      f(u, 22.53, v, 1.61, 0.33, 1.19, '#dbd5c9')
  } else {
    f(0, 13.36, 0, w + 0.38, 0.34, d + 0.41, cream)
    f(0, 13.72, 0, w - 3.81, 0.641, d - 3.86, '#bdb7af')
  }
  for (let side = 0; side < 4; side++) {
    const long = side % 2 === 0
    const length = long ? w : d,
      depth = (long ? d : w) * 0.5
    const dw = long ? bw : bd,
      dd = (long ? bd : bw) * 0.5
    const heading = theta + (side * Math.PI) / 2
    const at = placement(x, 0, z, heading),
      b = g.frame(x, 0, z, heading)
    const n = long ? (big ? 34 : 23) : big ? 22 : 14
    const step = (length - 0.49) / n
    const plaza = (side === 2 && big) || (side === 0 && !big)
    // Openings align to the measured access stairs.
    const openings = plaza
      ? entries
          .filter((e) => e.sign === (big ? 1 : -1))
          .map((e) => ({ u: (e.u - u) * (big ? -1 : 1), half: e.width * 0.5 }))
          .sort((a, b) => a.u - b.u)
      : []
    let from = -dw * 0.5
    for (const { u, half } of openings) {
      parapet(g, at, heading, from, u - half, balcony, dd - 0.137)
      from = u + half
    }
    parapet(g, at, heading, from, dw * 0.5, balcony, dd - 0.137)
    if (big) parapet(g, at, heading, -length / 2, length / 2, top + 0.12, depth - 0.16, 1.02)
    for (let i = 0; i <= n; i++) {
      const q = step * (i - n * 0.5)
      if (i % 3 === 1) {
        // Pilotis below the balcony slab flare into the dark soffit.
        pier(
          g,
          at,
          q,
          [
            [0.28, 0.49, depth - 1.26, depth - 0.68],
            [4.68, 0.47, depth - 1.26, depth - 0.68],
            [5.33, 0.86, depth - 1.32, depth - 0.39],
          ],
          warm
        )
      }
      arcade(g, at, q, balcony, soffit, depth - 1.41, 1.44, step, cream)
      b(q, (balcony + soffit) * 0.5, depth - 1.225, 0.05, soffit - balcony, 0.083, frame)
      if (big) {
        const shape: Parameters<typeof pier>[3] = []
        for (let j = 0; j < 6; j++) {
          const t = (j * Math.PI) / 10
          shape.push([
            soffit + 0.163 + Math.sin(t) * 1.18,
            0.24 + 1.24 * (1 - Math.sin(t)),
            depth - 0.886,
            depth + 0.06 - Math.sin(t) * 0.153,
          ])
        }
        shape.push(
          [top - 0.3, 0.238, depth - 0.885, depth - 0.093],
          [top - 0.16, 0.254, depth - 0.886, depth - 0.023]
        )
        pier(g, at, q, shape, edge)
        if (i < n) {
          const bay = q + step * 0.5
          if (long && [5, 15, 24, 29].includes(i)) {
            b(
              bay,
              (soffit + top) * 0.5,
              depth - 0.821,
              step - 0.436,
              top - soffit - 0.44,
              0.162,
              '#36516a',
              GLASS,
              1,
              3
            )
            for (let j = 1; j <= 2; j++)
              b(bay, soffit + (j * (top - soffit)) / 3, depth - 0.46, step - 0.24, 0.215, 0.83, cream)
          } else {
            slot(g, at, bay, depth - 0.831, soffit + 1.45, top - 0.94, 0.695)
          }
        }
      }
      if (i < n && !big) {
        const bay = q + step * 0.5
        for (const h of [8.39, 10.81]) b(bay, h, depth - 1.316, step, 0.075, 0.114, frame)
        b(bay, 13.09, depth - 0.52, step, 0.195, 1.27, '#e5dac4')
      }
      if (i % 4 === 2) b(q, balcony + 0.06, dd - 0.504, 0.134, 0.078, 0.112, '#ffdfaa', LIGHT)
    }
    if (big) {
      const size = length - 5.9,
        count = Math.floor(size / 1.85)
      for (let i = 0; i <= count; i++)
        arcade(
          g,
          at,
          ((i - count * 0.5) * size) / count,
          top + 0.16,
          20.64,
          depth - 3.79,
          1.26,
          size / count,
          cream
        )
    }
    for (const e of openings) {
      const width = big ? 4.67 : 5.26
      lobby(g, at, heading, e.u, balcony, depth - 1.136, width, 2.38, 4)
      // A visitor looks past the flared arch, so the name board sits on
      // a shallow projecting lintel fixed into the wall at both ends.
      b(e.u, balcony + 2.924, depth - 0.528, width + 0.21, 0.072, 1.34, cream)
      for (const s of [-1, 1])
        b(e.u + s * (width * 0.5 - 0.15), balcony + 2.69, depth - 0.56, 0.059, 0.398, 1.21, frame)
      b(e.u, balcony + 2.665, depth + 0.045, width + 0.13, 0.462, 0.171, '#273c47')
      lettering.put(
        at(e.u, balcony + 2.668, depth + 0.145),
        heading,
        big ? 'LANGSON LIBRARY' : 'GATEWAY STUDY CENTER',
        width * 0.848,
        0.31,
        '#fffcf0'
      )
    }
  }
}
