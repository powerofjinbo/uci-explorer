import { Batch, type XYZ, GLASS, LOUVER, LIGHT, PANTILES, ROOF, shade } from './mesh'
import type { Building } from './campus'
import { type Inscriptions, placement } from './craft'
import { gateway, via } from './terraces'
import { flax } from './arrival'

// 4255 and the two smaller footprints on the walk into the centre.
export const retailID = 35598840,
  cornerID = 171550871,
  parcelID = 35598847
export const shop = (id: number) => id === retailID || id === cornerID || id === parcelID
const stucco = '#f3ecdf',
  chalk = '#fffcf2',
  plinth = '#b8a99a',
  putty = '#c8bdb0'
const iron = '#343435',
  ebony = '#1b2325',
  inside = '#343f42',
  bronze = '#59463b',
  riser = '#855f52',
  clay = '#815548'
const axis = Math.atan2(gateway.s, gateway.c)
type XY = [number, number]
const toWorld = (p: XY) => via(...p)
const footprint = (a: XY[]) => a.flatMap(toWorld)
const front: XY[] = [
  [499.5, 14.348],
  [508.632, 5.526],
  [522.23, 5.659],
  [543.848, 3.621],
  [553.054, 12.998],
  [552.827, 30.687],
  [555.644, 30.734],
  [555.531, 38.248],
  [560.48, 42.945],
  [560.065, 54.957],
  [548.516, 66.646],
  [525.49, 67.326],
  [525.411, 53.242],
  [506.891, 54.529],
  [501.889, 59.439],
  [492.09, 59.346],
  [482.618, 49.37],
  [482.734, 34.696],
  [492.19, 25.34],
  [498.754, 25.292],
]
const slope = (a: XY, b: XY) => Math.atan2(b[1] - a[1], b[0] - a[0])
function offset(p: XY[], d: number): XY[] {
  return p.map((a, i) => {
    const m = slope(p[(i + p.length - 1) % p.length], a),
      n = slope(a, p[(i + 1) % p.length])
    const h = d / (1 + Math.cos(m - n))
    return [a[0] - h * (Math.sin(m) + Math.sin(n)), a[1] + h * (Math.cos(m) + Math.cos(n))]
  })
}
const dist = (a: XY, b: XY) => Math.hypot(b[0] - a[0], b[1] - a[1])
const at = (a: XY, y: number): XYZ => {
  const [x, z] = toWorld(a)
  return [x, y, z]
}

// A flared eave cut at every change of direction. Preserve the slope of
// the clay rows on the recessed hips and the diagonally cut street corner.
function hip(g: Batch, out: XY[], inner: XY[], y: number, h: number, detail: boolean, warm: boolean) {
  for (let i = 0; i < out.length; i++) {
    const j = (i + 1) % out.length
    const a = out[i],
      b = out[j],
      c = inner[j],
      d = inner[i]
    const m = slope(a, b)
    const toward = (c: XY) => (c[0] - a[0]) * Math.cos(m) + (c[1] - a[1]) * Math.sin(m)
    const deep = Math.hypot((d[1] - a[1]) * Math.cos(m) - (d[0] - a[0]) * Math.sin(m), h - y)
    const k = g.uv.length
    g.quad(at(a, y), at(d, h), at(c, h), at(b, y), warm ? riser : clay, PANTILES)
    g.uv.splice(k, 8, 0, 0, toward(d), deep, toward(c), deep, dist(a, b), 0)
    g.rod(at(a, y + 0.018), at(d, h + 0.023), 0.066, '#874838', detail ? 9 : 5)
    if (detail) g.rod(at(a, y - 0.023), at(b, y - 0.023), 0.038, '#703932', 7)
  }
}

function side(g: Batch, a: XY, b: XY, y: number) {
  const [x, z] = via((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5)
  const theta = slope(a, b) + axis + Math.PI
  return { b: g.frame(x, y, z, theta), p: placement(x, y, z, theta), yaw: theta, w: dist(a, b) }
}
type Side = ReturnType<typeof side>
type Entry = [name: string, color: string, size: number]
const doors: Record<number, Entry> = {
  0: ['UNIVERSITY   OPTOMETRIC   CENTER', '#335f60', 0.259],
  1: ['CHIPOTLE', '#77312c', 0.415],
  2: ['BLAZE  PIZZA', '#b75020', 0.367],
  3: ['PINK  PIG', '#aa5e68', 0.267],
  7: ['TARGET', '#be2a2d', 0.517],
  9: ['UNIVERSITY   CENTER', '#494b46', 0.28],
  15: ['UNITED  STATES  POSTAL  SERVICE', '#1c406c', 0.259],
  17: ['BLUE  BOWL', '#156794', 0.343],
  18: ['ENGWE', '#303840', 0.287],
}
function canopy(g: Batch, frame: Side, h: number, w: number, d: number, detail: boolean) {
  const { b, p } = frame
  b(0, h, d * 0.5, w, 0.095, d, iron)
  b(0, h - 0.041, d, w + 0.016, 0.141, 0.057, '#48413b')
  if (!detail) return
  const num = Math.ceil(w / 0.423)
  for (let i = 0; i < num; i++) b(((i + 0.5) * w) / num - w * 0.5, h - 0.066, d * 0.5, 0.053, 0.081, d, ebony)
  for (const k of [-1, 1]) {
    const x = w * 0.401 * k
    g.rod(p(x, h + 0.054, d * 0.886), p(x, h + 0.86, 0.121), 0.016, iron, 6)
    b(x, h + 0.837, 0.073, 0.122, 0.184, 0.08, ebony)
    b(x, h - 0.122, d * 0.549, 0.337, 0.032, 0.186, '#f7dda0', LIGHT)
  }
}

function doorway(s: Side, h: number) {
  const { b } = s
  const w = 1.77
  for (const k of [-1, 1]) {
    b(k * (w * 0.5 + 0.02), h * 0.5, 0.102, 0.065, h, 0.078, iron)
    b(k * 0.036, 1.16, 0.096, 0.048, 2.312, 0.064, iron)
    b(k * 0.453, 0.135, 0.088, 0.897, 0.22, 0.049, iron)
    b(k * 0.441, 1.957, 0.103, 0.118, 0.126, 0.023, '#ded7c7')
    b(k * 0.119, 1.15, 0.19, 0.027, 0.622, 0.036, '#cca877')
    for (const y of [1.111, 1.497]) b(k * 0.119, y, 0.155, 0.029, 0.028, 0.102, iron)
  }
  b(0, 2.326, 0.093, w, 0.083, 0.079, iron)
  b(0, 0.041, 0.09, w, 0.07, 0.145, grey)
}
const grey = '#92887d'
function store(g: Batch, s: Side, h: number, entry?: Entry, text?: Inscriptions, style = 0) {
  const { b, p, yaw, w } = s
  const tint = style === 1 ? '#ede5d8' : stucco
  const bay = style === 2 ? 0.884 : 0.643
  const bays = Math.max(1, Math.round((w - bay * 0.66) / (style === 2 ? 6.87 : 5.203)))
  const span = (w - bay * 0.62) / bays
  const pi = style === 1 ? 0.581 : 0.563
  const glassTop = h - 0.753
  const bottom = style === 2 ? 0.168 : 0.337
  const detail = !!text
  // The approach remains unobstructed. Jambs, handles and the header sit
  // proud of the glass, below the projecting fascia and shadow line.
  b(0, h - 0.361, 0.066, w + 0.013, 0.743, 0.241, tint)
  b(0, 0.042, 0.036, w, 0.091, 0.142, plinth)
  b(0, bottom * 0.46, 0.043, w, bottom - 0.012, 0.149, putty)
  if (detail) {
    b(0, h - 0.055, 0.169, w + 0.074, 0.09, 0.137, chalk)
    b(0, h - 0.821, 0.109, w, 0.077, 0.151, shade(ebony, 0.79))
    b(0, h - 0.786, 0.182, w, 0.062, 0.031, plinth)
  }
  for (let i = 0; i < bays; i++) {
    const x = span * (i + 0.5 - bays * 0.5)
    const clear = span - pi + 0.036
    const panes = Math.max(1, Math.round(clear / 1.416))
    const door = entry !== undefined && i === Math.floor(bays / 2)
    const start = door ? 0.034 : bottom
    const push = style === 2 ? 0.039 : 0.047
    g.quad(
      p(x + clear / 2, start, push),
      p(x + clear / 2, glassTop, push),
      p(x - clear / 2, glassTop, push),
      p(x - clear / 2, start, push),
      style === 1 ? '#51473f' : inside,
      GLASS,
      panes
    )
    if (!detail) continue
    if (!door)
      for (let k = 1; k < panes; k++)
        b(
          x - clear / 2 + (k * clear) / panes,
          (start + glassTop) / 2,
          0.068,
          0.048,
          glassTop - start,
          0.058,
          ebony
        )
    b(x, glassTop - 0.475, 0.075, clear, 0.046, 0.039, iron)
    b(x, glassTop - 0.048, 0.083, clear, 0.089, 0.099, ebony)
    if (door) doorway(sideFrom(g, s, x), glassTop)
    if (!door && i % 2 === 0) {
      b(x, 0.882, 0.118, clear, 0.047, 0.056, iron)
    }
  }
  for (let i = 0; i <= bays; i++) {
    const x = (i - bays * 0.5) * span
    const w = i === 0 || i === bays ? bay * 0.708 : pi
    b(x, (h - 0.725) * 0.5, 0.086, w, h - 0.724, 0.251, tint)
    if (!detail) continue
    b(x, 0.158, 0.108, w + 0.083, 0.42, 0.259, plinth)
    b(x, h - 0.81, 0.147, w + 0.151, 0.179, 0.236, putty)
    if (i > 0 && i < bays && i % 2 === 1) {
      b(x, 1.873, 0.227, 0.124, 0.561, 0.063, iron)
      b(x, 1.873, 0.264, 0.083, 0.475, 0.039, '#f3e7c6', LIGHT)
      for (let j = 0; j < 5; j++) b(x, 1.667 + j * 0.105, 0.283, 0.131, 0.015, 0.039, iron)
    }
  }
  if (entry && text) {
    const [name, color, sz] = entry
    const width = Math.min(w - 0.641, sz * name.length * 0.892)
    text.put(p(0, h - 0.403, 0.201), yaw, name, width, sz, color)
  }
}
function sideFrom(g: Batch, s: Side, u: number): Side {
  const [x, y, z] = s.p(u, 0, 0)
  return { yaw: s.yaw, b: g.frame(x, y, z, s.yaw), p: placement(x, y, z, s.yaw), w: s.w }
}

function retail(g: Batch, text?: Inscriptions) {
  const detail = !!text
  const y = -4.283,
    eave = -0.985
  const lower = offset(front, -0.613),
    upper = offset(front, 4.693)
  const top = offset(front, 4.155),
    inside = offset(front, 8.133)
  g.shell(footprint(front), [], -9, eave - 0.092, putty, putty)
  const brow = footprint(lower)
  g.shell(brow, [], eave - 0.174, eave, stucco, chalk)
  hip(g, lower, upper, eave, 0.872, detail, false)
  g.shell(footprint(upper), [], -0.961, 2.764, stucco, stucco)
  const cornice = footprint(top)
  g.shell(cornice, [], 2.763, 2.965, putty, stucco)
  hip(g, top, inside, 2.969, 4.377, detail, true)
  g.cap(footprint(inside), [], 4.355, '#c9bfab', ROOF)
  const second = offset(front, 4.714)
  for (let i = 0; i < front.length; i++) {
    const j = (i + 1) % front.length
    const s = side(g, front[i], front[j], y)
    if (s.w < 4.1) continue
    if (i >= 4 && i <= 9) {
      // The high north frontage has a newer, flat white entrance.
      const { b, p, w, yaw } = s
      b(0, 4.061, -0.431, w, 8.125, 1.087, '#efece6')
      b(0, 8.093, -0.446, w + 0.142, 0.16, 1.379, chalk)
      const h = i === 7 ? 5.311 : 4.425
      const w0 = i === 7 ? w - 0.545 : Math.min(w - 0.951, 12.613)
      const front = sideFrom(g, s, 0)
      const [x, y0, z] = p(0, 0, 0.129)
      store(
        g,
        { ...front, p: placement(x, y0, z, yaw), b: g.frame(x, y0, z, yaw), w: w0 },
        h,
        undefined,
        text,
        2
      )
      if (i === 7) {
        const red = '#bc132c'
        for (const k of [-1, 1]) b(k * w0 * 0.5, h * 0.5, 0.479, 0.193, h, 0.823, red)
        b(0, h, 0.466, w0 + 0.202, 0.229, 0.871, red)
        if (text) {
          text.put(p(0, 6.497, 0.144), yaw, 'TARGET', 3.257, 0.726, red)
          doorway({ ...s, b: g.frame(...p(0, 0, 0.192), yaw) }, h - 0.8)
        }
      } else if (i === 9 && text)
        text.put(p(0, 5.61, 0.126), yaw, 'UNIVERSITY   CENTER', 6.677, 0.44, '#45403a')
      continue
    }
    store(g, s, eave - y - 0.174, doors[i], text)
    if ((i === 2 || i === 1 || i === 15) && s.w > 6.28) {
      canopy(g, s, 2.337, Math.min(s.w - 1.216, 7.992), 1.572, detail)
    }
    const roof = side(g, second[i], second[j], 0.94)
    if (roof.w < 3.1) continue
    const n = Math.max(1, Math.round(roof.w / 3.39))
    const w = (roof.w - 0.73) / n
    const { b, p } = roof
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5 - n * 0.5),
        r = (w - 0.376) * 0.5
      g.quad(
        p(u + r, 0.025, 0.053),
        p(u + r, 1.423, 0.053),
        p(u - r, 1.423, 0.053),
        p(u - r, 0.025, 0.053),
        '#564c42',
        GLASS,
        2
      )
      if (detail) {
        b(u, 1.44, 0.073, w - 0.331, 0.085, 0.103, bronze)
        b(u, 0.026, 0.089, w - 0.266, 0.107, 0.136, plinth)
        b(u, 0.748, 0.072, 0.048, 1.385, 0.036, iron)
      }
    }
    b(0, 1.724, 0.348, roof.w + 0.277, 0.102, 0.625, chalk)
  }
  const b = g.frame(gateway.x, 0, gateway.z, axis)
  // The four raised service enclosures and the glass daylight strip are
  // resolved as distinct rectangles in the roof returns.
  for (const [u, v, w, d] of [
    [514.314, 21.184, 9.314, 10.417],
    [537.961, 21.119, 8.517, 10.088],
    [530.211, 20.149, 5.761, 7.871],
    [504.462, 45.36, 9.886, 11.748],
    [516.488, 46.019, 15, 7.161],
    [540.452, 46.487, 12.611, 13.668],
  ]) {
    b(u, 4.664, v, w, 1.649, d, '#ddd1ba', ROOF)
    for (const k of [-1, 1]) {
      b(u + k * (w * 0.5 - 0.123), 6.001, v, 0.255, 2.278, d, stucco)
      b(u, 6.001, v + k * (d * 0.5 - 0.131), w, 2.278, 0.248, stucco)
    }
    if (!detail) continue
    for (let j = 0; j < 3; j++) {
      const x = u - 0.541 + (j % 2) * 1.447,
        z = v + (j - 1) * 2.176
      b(x, 5.872, z, 1.994, 0.757, 1.822, '#938d7c', LOUVER)
      g.cylinder(...at([x, z], 6.267), 0.586, 0.137, iron, 13)
    }
  }
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const u = 522.06 + i * 1.749,
        v = 28.835 + j * 1.67
      b(u, 4.643, v, 1.731, 0.513, 1.665, '#968f81')
      b(u, 4.929, v, 1.574, 0.169, 1.526, '#c7d2ce')
    }
}

// Small commercial units set back from the drop-off drive. Retain the
// surveyed outline so their corners still register with the path network.
function single(g: Batch, b: Building, text?: Inscriptions) {
  const pts: XY[] = []
  const fried = b.id === cornerID
  const { x, z, c, s } = gateway
  for (let j = 0; j < b.p.length; j += 2) {
    const dx = b.p[j] - x,
      dz = b.p[j + 1] - z
    pts.push([dx * c + dz * s, dz * c - dx * s])
  }
  const y = b.base - 0.258,
    wall = fried ? 2.875 : 2.441,
    floor = fried ? 1.089 : 0.134
  g.shell(b.p, [], y - 3, floor, stucco, putty)
  for (let i = 0; i < pts.length; i++) {
    const frame = side(g, pts[i], pts[(i + 1) % pts.length], y)
    const { b: b0, w, p, yaw } = frame
    b0(0, wall - y - 1.201, -0.12, w + 0.197, 2.423, 0.357, fried ? '#ece2cd' : stucco)
    b0(0, wall - y - 0.076, -0.089, w + 0.242, 0.152, 0.481, chalk)
    b0(0, wall - y - 0.288, 0.059, w + 0.127, 0.079, 0.131, plinth)
    if (w < 4.168) continue
    if (fried) {
      const sign = [2, 5, 10, 13].includes(i)
      if (i === 10 || i === 2 || i === 5 || i === 13 || i === 4) {
        const h = 3.974
        store(g, frame, h, undefined, text, 1)
        if (i === 10 || i === 2) {
          for (const k of [-1, 1]) {
            canopy(g, sideFrom(g, frame, k * w * 0.226), 3.266, w * 0.355, 1.362, !!text)
            b0(k * w * 0.226, 3.128, 1.366, w * 0.357, 0.211, 0.067, '#8f2524')
          }
        }
      }
      if (text && sign)
        text.put(p(0, 4.866, 0.132), yaw, 'Chick-fil-A', Math.min(w - 0.354, 4.498), 0.794, '#ba2630')
    } else {
      const h = 4.195
      const sign = i === 19 || i === 16
      store(g, frame, h, undefined, text, 2)
      if (sign) canopy(g, frame, h - 0.861, Math.min(5.821, w - 0.551), 1.53, !!text)
      if (text && sign)
        text.put(
          p(0, 5.014, 0.128),
          yaw,
          i === 19 ? 'amazon' : 'DUNKIN’',
          Math.min(w - 1.161, 4.351),
          0.686,
          i === 19 ? '#262423' : '#bc5934'
        )
      if (text && i === 19)
        for (const k of [-1, 1]) {
          const [x, y0, z] = p(k * (w * 0.5 - 0.372), 0, 0.636)
          g.cylinder(x, y0, z, 0.289, 0.952, '#a95d47', 15, 0.415)
          flax(g, x, y0 + 0.932, z, 0.63, 8472 + k)
        }
    }
  }
  if (fried) {
    const make = g.frame(gateway.x, 0, gateway.z, axis)
    make(489.721, 1.821, -35.314, 4.29, 1.556, 3.206, '#c0baab', LOUVER)
    make(494.247, 1.72, -29.76, 2.176, 1.378, 5.303, '#c0baab', LOUVER)
    make(489.794, 1.945, -23.612, 14.124, 2.071, 0.269, '#e0d6bd')
  }
}
export function shops(g: Batch, b: Building, text?: Inscriptions) {
  if (b.id === retailID) retail(g, text)
  else single(g, b, text)
}
