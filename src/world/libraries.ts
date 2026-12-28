import { langsonLibrary } from './langson'
import { langson, studyHall } from './libraryPlan'
import { langsonRoof, studyRoof } from './libraryRoofs'
import { Batch, GLASS, LIGHT, TILES, READING_GLASS, PRECAST, type Tint, type XYZ } from './mesh'
import { Inscriptions, decking, parapet, pier, lobby, placement, type Placement } from './craft'
import { via, gateway, balcony, entries } from './terraces'

const cream = '#ebe5d8',
  edge = '#f4efe5',
  warm = '#d5c7b4',
  shade = '#958574',
  frame = '#3c4144',
  glass = '#5b6b71'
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

  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    g.quad(back[i], back[j], outer[j], outer[i], warm)
    g.quad(outer[i], outer[j], lip[j], lip[i], edge)
    g.quad(lip[i], lip[j], inner[j], inner[i], shade)
    if (i === 6 || i === 13) continue
    g.tri(at(u, i < 6 ? y1 : y0, d + 0.047), inner[i], inner[j], '#354448')
  }
  g.quad(inner[7], inner[13], inner[0], inner[6], '#46525b', GLASS, 1, 3)
}

// A return on the cast edge distinguishes the thin, swept ribs from
// the recessed web. The flared stems share a head with adjacent bays.
function arcade(
  g: Batch,
  f: Placement,
  u: number,
  base: number,
  top: number,
  inner: number,
  depth: number,
  step: number,
  finish: Tint,
  capOnly = false
) {
  const rise = Math.min(depth * 0.748, 1.069, (top - base) * 0.426)
  const thin = capOnly ? 0.158 : 0.205
  const baseEnd = inner + depth * (capOnly ? 0.477 : 0.54)
  const start = top - rise
  const layers: Parameters<typeof pier>[3] = [
    [base, thin + 0.025, inner, baseEnd - 0.012],
    [base + 0.106, thin, inner, baseEnd],
    [start, thin, inner, baseEnd],
  ]
  const count = capOnly ? 4 : 8
  for (let j = 1; j <= count; j++) {
    const a = (j * Math.PI * 0.5) / count
    const open = 1 - Math.cos(a)
    const span = thin + (step - thin + 0.007) * open
    layers.push([start + rise * Math.sin(a), span, inner, baseEnd + open * (inner + depth - baseEnd)])
  }
  pier(g, f, u, layers, finish)
  if (capOnly) return
  // A narrow arris on either side of the pier catches glancing light.
  for (const sign of [-1, 1]) {
    for (let j = 1; j < layers.length; j++) {
      const edge = (k: number, s: number, reveal = 0) => {
        const [y, w, , z] = layers[k]
        return f(u + sign * (0.5 * w - s), y, z + 0.032 - reveal)
      }
      const face = (a: XYZ, b: XYZ, c: XYZ, d: XYZ, c0: string) => {
        if (sign > 0) g.quad(a, b, c, d, c0)
        else g.quad(d, c, b, a, c0)
      }
      face(edge(j - 1, 0), edge(j, 0), edge(j, 0.055), edge(j - 1, 0.055), '#ece4d7')
      face(edge(j - 1, 0.055), edge(j, 0.055), edge(j, 0.055, 0.037), edge(j - 1, 0.055, 0.037), '#beb3a1')
    }
  }
}

function brow(g: Batch, f: Placement, u: number, step: number, d: number, top: number) {
  const radius = step * 0.495
  for (let i = 0; i < 9; i++) {
    const edge = (j: number, drop: number) => {
      const angle = (j * Math.PI) / 9
      return f(u - radius * Math.cos(angle), top - drop, d + 0.016 + 0.694 * Math.sin(angle))
    }
    const under = (j: number) => f(u - radius * Math.cos((j * Math.PI) / 9), top - 0.139, d - 0.089)
    g.quad(edge(i, 0.139), edge(i + 1, 0.139), edge(i + 1, 0), edge(i, 0), '#ece5d8')
    g.quad(edge(i, 0), edge(i + 1, 0), under(i + 1), under(i), '#c7b6a3')
    g.quad(under(i), under(i + 1), edge(i + 1, 0.139), edge(i, 0.139), '#bfae98')
  }
}

export function library(g: Batch, big: boolean, lettering?: Inscriptions, film?:Batch) {
  if(big)return langsonLibrary(g,lettering,film)
  return studyGallery(g,big,lettering)
}

function studyGallery(g:Batch,big:boolean,lettering?:Inscriptions){
  const site = big ? langson : studyHall
  const { u, v, w, d, bw, bd, soffit, top, glassOffset } = site
  const [x, z] = via(u, v),
    theta = direction
  const f = g.frame(x, 0, z, theta),
    center = placement(x, 0, z, theta)
  f(0, -1.19, 0, w - 3, 5.17, d - 3.1, '#756f63')
  f(0, 3.27, 0, w - 2.27, 4.76, d - 2.18, '#2b4c5f', GLASS, big ? 24 : 18, 1)
  f(0, 5.175, 0, w + 1.55, 0.26, d + 1.86, shade)
  decking(g, [x, balcony, z], theta, bw, bd)
  // The upper galleries are reached directly from the shared open plaza.
  f(
    0,
    (soffit + balcony) * 0.5,
    0,
    w - glassOffset * 2,
    soffit - balcony,
    d - glassOffset * 2,
    glass,
    READING_GLASS,
    site.along,
    1
  )
  if (big) {
    f(0, (soffit + top) * 0.5, 0, w - 1.68, top - soffit, d - 1.67, '#e9dfcc')
    f(0, soffit + 0.1, 0, w + 0.06, 0.24, d + 0.06, cream)
    f(0, top - 0.09, 0, w + 0.18, 0.291, d + 0.18, edge)
    f(0, top + 0.13, 0, w - 0.12, 0.18, d - 0.12, '#a38f7d', TILES)
    langsonRoof(g, center, f)
  } else {
    f(0, 13.183, 0, w + 0.116, 0.215, d + 0.105, cream)
    studyRoof(g, center, f, w, d)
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
    const n = long ? site.along : site.across,
      step = site.pitch
    const plaza = (side === 2 && big) || (side === 0 && !big)
    // Openings align to the measured access stairs.
    const openings = plaza
      ? entries
          .filter((e) => e.sign === (big ? 1 : -1))
          .map((e) => ({ u: (e.u - u) * (big ? -1 : 1), half: e.width * 0.5 }))
          .sort((a, b) => a.u - b.u)
      : []
    // The study hall has a solid central wall on the service side.
    if (!big && side === 2)
      b(
        0,
        (balcony + soffit) / 2,
        depth - glassOffset + 0.016,
        step * 20,
        soffit - balcony,
        0.083,
        '#d3c8b6',
        PRECAST
      )
    let from = -dw * 0.5
    for (const { u, half } of openings) {
      parapet(g, at, heading, from, u - half, balcony, dd - 0.137)
      from = u + half
    }
    parapet(g, at, heading, from, dw * 0.5, balcony, dd - 0.137)
    if (big) {
      const run = n * step
      b(0, top + 0.931, depth - 0.296, length - 0.018, 0.682, 0.336, cream)
      b(0, top + 0.164, depth - 0.296, length, 0.273, 0.373, '#c3b29e')
      for (let i = 0; i <= n; i++) {
        const q = step * (i - n * 0.5)
        b(q, top + 0.765, depth - 0.233, 0.226, 1.292, 0.593, edge)
        if (i < n) b(q + step * 0.5, top + 0.399, depth - 0.241, step, 0.089, 0.152, '#a69986')
      }
      for (const sign of [-1, 1])
        b(sign * (length + run) * 0.25, top + 0.683, depth - 0.259, (length - run) * 0.5, 0.957, 0.407, cream)
    }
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
      arcade(g, at, q, balcony, soffit, depth - glassOffset - 0.04, glassOffset + 0.038, step, cream)
      if (!big && i < n) brow(g, at, q + 0.5 * step, step, depth, soffit + 0.042)
      b(q, (balcony + soffit) * 0.5, depth - glassOffset + 0.039, 0.053, soffit - balcony, 0.094, frame)
      if (big) {
        const shape: Parameters<typeof pier>[3] = []
        for (let j = 0; j < 6; j++) {
          const t = (j * Math.PI) / 10
          shape.push([
            soffit + 0.163 + Math.sin(t) * 1.18,
            0.228 + 0.134 * (1 - Math.sin(t)),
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
          if (long && [7, 12, 23, 28].includes(i)) {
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
            b(
              bay,
              (top + soffit) * 0.5,
              depth - 0.863,
              step - 0.129,
              top - soffit - 0.376,
              0.104,
              long ? '#ded8cc' : '#a49883',
              PRECAST
            )
            if (!long) slot(g, at, bay, depth - 0.802, soffit + 1.247, top - 0.968, 0.536)
          }
        }
      }
      if (i < n && !big && (side !== 2 || i < 5 || i >= n - 5)) {
        const bay = q + step * 0.5
        for (const h of [8.219, 11.326]) b(bay, h, depth - glassOffset + 0.052, step, 0.059, 0.117, frame)
        b(bay, 13.09, depth - 0.52, step, 0.195, 1.27, '#e5dac4')
      }
      if (i % 4 === 2) b(q, balcony + 0.06, dd - 0.504, 0.134, 0.078, 0.112, '#ffdfaa', LIGHT)
    }
    if (big) {
      // Top reading room has a different setback along the short ends.
      const count = long ? 28 : 20
      const size = count * step
      const front = long ? 18.953 : 25.971
      b(0, 19.456, front - 1.247, size + 0.05, 2.356, 0.123, glass, READING_GLASS, count, 1)
      for (let i = 0; i <= count; i++) {
        const q = (i - count * 0.5) * step
        arcade(g, at, q, top + 0.173, 20.592, front - 1.307, 1.325, step, cream, true)
        b(q, 20.799, front - 0.351, 0.308, 0.466, 0.843, edge)
        if (i < count) brow(g, at, q + step * 0.5, step, front, 20.799)
      }
    }
    for (const e of openings) {
      const width = big ? 4.67 : 5.26
      lobby(g, at, heading, e.u, balcony, depth - glassOffset + 0.184, width, 2.38, 4)
      // A visitor looks past the flared arch, so the name board sits on
      // a shallow projecting lintel fixed into the wall at both ends.
      b(e.u, balcony + 2.924, depth - 0.528, width + 0.21, 0.072, 1.34, cream)
      for (const s of [-1, 1])
        b(e.u + s * (width * 0.5 - 0.15), balcony + 2.69, depth - 0.56, 0.059, 0.398, 1.21, frame)
      b(e.u, balcony + 2.665, depth + 0.045, width + 0.13, 0.462, 0.171, '#273c47')
      lettering?.put(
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
