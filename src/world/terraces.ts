// Shared walking grades and geometry. The bare-earth grid underneath the
// pedestrian decks cannot resolve these stair treads or elevated landings.
export type Grade = [
  from: number,
  to: number,
  startY: number,
  endY: number,
  risers: number,
  halfWidth: number,
]
export type Terrace = { x: number; z: number; c: number; s: number; segments: Grade[] }
const angle = Math.atan2(-0.8009, 0.5988)
export const gateway: Terrace = {
  x: -Math.sin(angle) * 1.5,
  z: Math.cos(angle) * 1.5,
  c: Math.cos(angle),
  s: Math.sin(angle),
  segments: [
    [151.35, 175.8, 1.76, 1.76, 0, 16.8],
    [175.8, 179.45, 1.76, 3.04, 8, 16.8],
    [179.45, 181.85, 3.04, 3.04, 0, 16.8],
    [181.85, 185.7, 3.04, 4.36, 9, 16.8],
    [185.7, 227.5, 4.36, 4.3, 0, 17.7],
    [227.5, 229.5, 4.3, 3.6, 5, 17.7],
    [229.5, 232.3, 3.6, 3.6, 0, 17.7],
    [232.3, 234.5, 3.6, 2.8, 5, 17.7],
    [234.5, 273.9, 2.8, 3.02, 0, 24.5],
    [273.9, 280.5, 3.02, 0.75, 16, 24.5],
    [280.5, 297, 0.75, 0.56, 0, 18.8],
  ],
}
export const rowlandStairs: Grade = [6.77, 15.88, 10.091, 14.65, 30, 1.562]
const angleF = Math.atan2(-0.873, 0.487)
export const physical: Terrace = {
  x: -77.88,
  z: 142.32,
  c: Math.cos(angleF),
  s: Math.sin(angleF),
  segments: [
    [-72, -30.15, 14.64, 14.65, 0, 11.7],
    [-30.15, -25, 14.65, 12.4, 15, 6.2],
    [-25, -20.95, 12.4, 12.39, 0, 6.2],
    [-20.95, -15.6, 12.39, 10.1, 15, 6.2],
    [-15.6, 12.3, 10.1, 9.82, 0, 12.0],
  ],
}

export function onAxis(t: Terrace, u: number, v: number): [number, number] {
  return [t.x + u * t.c - v * t.s, t.z + u * t.s + v * t.c]
}
export function toAxis(t: Terrace, x: number, z: number): [number, number] {
  return [(x - t.x) * t.c + (z - t.z) * t.s, (z - t.z) * t.c - (x - t.x) * t.s]
}
export const via = (u: number, v: number) => onAxis(gateway, u, v)
export function heightOn(grade: Grade, u: number) {
  const [a, b, y, h, n] = grade
  let f = Math.min(1, Math.max(0, (u - a) / (b - a)))
  if (n > 0) f = Math.min(1, Math.max(0, (h > y ? Math.ceil(f * n) : Math.floor(f * n)) / n))
  return y + (h - y) * f
}
export function heightAt(t: Terrace, u: number) {
  for (const grade of t.segments) if (u <= grade[1]) return heightOn(grade, u)
  return t.segments[t.segments.length - 1][3]
}

export const entries = [
  { u: 192, sign: 1, width: 5.14, start: 13.56, end: 17.65 },
  { u: 206, sign: 1, width: 5.72, start: 13.56, end: 17.65 },
  { u: 193, sign: -1, width: 6.48, start: 11.84, end: 15.69 },
]
export const balcony = 5.86
export const approachGrade = (entry: (typeof entries)[number]): Grade => [
  entry.start,
  entry.end,
  heightAt(gateway, entry.u),
  balcony,
  10,
  entry.width * 0.5,
]

function site(x: number, z: number) {
  if (x > 66 && x < 206 && z < -92 && z > -258) return gateway
  if (x > -136 && x < -43 && z > 115 && z < 235) return physical
}
export function paved(x: number, z: number) {
  const t = site(x, z)
  if (!t) return undefined
  const [u, v] = toAxis(t, x, z)
  if (t === physical) {
    if (u >= -16.93 && u <= -13.56 && v <= -6.77 && v >= -16.04) return heightOn(rowlandStairs, -v)
    if (u <= -0.05 && u >= -17.77 && v <= -15.01 && v >= -18.13) return 14.65
    if (u <= -38.8 && u >= -72 && v >= 11.6 && v < 53.1) return 14.65
  }
  if (t === gateway) {
    if (u > 164.88 && u < 232.84 && v > 17.49 && v < 20.66) return balcony
    if (u > 164.88 && u < 213.52 && v < -15.61 && v > -19.8) return balcony
    for (const e of entries) {
      const a = e.sign * v
      if (Math.abs(u - e.u) < e.width * 0.5 + 0.2 && a >= e.start && a < e.end)
        return heightOn(approachGrade(e), a)
    }
  }
  for (const grade of t.segments) {
    if (u >= grade[0] && u <= grade[1] && Math.abs(v) <= grade[5]) return heightOn(grade, u)
  }
  return undefined
}
// Undercut the terrain grid beneath the risers, so even the sloping
// diagonal of a terrain triangle cannot break through the tread.
export function underDeck(x: number, z: number, raw: number) {
  const t = site(x, z)
  if (!t) return raw
  const [u, v] = toAxis(t, x, z)
  let y = raw
  if (t === physical) {
    if (u <= -36 && u >= -74 && v >= 10 && v <= 55) y = Math.min(y, 14.515)
    if (u >= -18.4 && u <= -12.08 && v <= -5.5 && v >= -16.92)
      y = Math.min(y, heightOn(rowlandStairs, -v - 2.7) - 0.16)
  }
  for (const g of t.segments) {
    if (u < g[0] - 3.8 || u > g[1] + 3.8 || Math.abs(v) > g[5] + 3.8) continue
    const edge = Math.max(0, g[0] - u, u - g[1], Math.abs(v) - g[5])
    const tread = Math.min(heightOn(g, u - 2.65), heightOn(g, u + 2.65))
    y = Math.min(y, tread - 0.086 + 0.05 * edge)
  }
  return y
}
