import type { Building } from './campus'
import { Batch, GLASS, LOUVER, ROOF, shade } from './mesh'
import { placement, type Inscriptions } from './craft'

export const towerID = 35598814
const white = '#f1ebdd',
  sill = '#cfc8bb',
  basalt = '#383d3e',
  cap = '#e0ded4'
const panel = '#555961',
  glazing = '#566771'

// 4199 Campus Drive. The 3DEP returns separate the roof at +35.44 from
// a perimeter at +39.40. The eleventh row is open screening, with a
// small mechanical core inside it. Both LODs preserve all sixteen bays
// seen from the bridge, including the wider middle three on the end wall.
export function universityTower(g: Batch, b: Building, text?: Inscriptions) {
  const theta = Math.atan2(b.p[3] - b.p[1], b.p[2] - b.p[0])
  const level = 3.969,
    height = b.h,
    screen = height - level,
    datum = height - level * 11
  const width = 30.89,
    length = 52.21
  const frame = g.frame(b.x, b.base, b.z, theta)
  frame(0, screen * 0.5 - 2, 0, width - 0.482, screen + 4, length - 0.482, sill)
  frame(0, screen - 0.091, 0, width - 0.351, 0.234, length - 0.351, '#bdbbb6', ROOF)
  frame(-0.31, screen + 1.931, 3.56, 9.55, 3.94, 15.95, '#cdc9bd')
  frame(6.3, screen + 1.47, -1.8, 3.9, 2.87, 11.67, '#b7b2ac', LOUVER)
  if (text) {
    frame(-0.31, screen + 3.916, 3.56, 9.67, 0.103, 16.04, cap)
    for (const y of [1.81, 3.35]) frame(-0.31, screen + y, 3.56, 9.62, 0.091, 16.03, '#92887f')
    for (const v of [-5.61, -1.8, 2.01]) {
      const [x, y, z] = placement(b.x, b.base, b.z, theta)(6.3, screen + 2.901, v)
      g.cylinder(x, y, z, 1.47, 0.26, basalt, 17, 1.34)
      for (let k = 0; k < 9; k++)
        frame(6.3, screen + 3.147, v, 2.6, 0.062, 0.055, '#959290', 0, 1, 1, (k * Math.PI) / 9)
    }
  }

  for (let j = 0; j < 4; j++) {
    const yaw = theta + j * Math.PI * 0.5,
      side = j % 2 === 1
    const depth = (side ? width : length) * 0.5,
      span = side ? length : width
    const bays = side ? (Array(11).fill(3.05) as number[]) : [3.05, 4.58, 6.13, 4.58, 3.05]
    const pier = (span - bays.reduce((a, b) => a + b, 0)) / (bays.length + 1)
    const p = placement(b.x, b.base, b.z, yaw)
    const wall = g.frame(b.x, b.base, b.z, yaw)
    const edge = side ? 0 : 0.277
    const face = (a: number, d: number, y: number, h: number, z: number, tint: string, mat = 0, n = 1) => {
      g.quad(p(d, y, z), p(d, y + h, z), p(a, y + h, z), p(a, y, z), tint, mat, n, 1, 0.94)
    }
    wall(0, datum * 0.5 - 1.84, depth - 0.156, span - 2 * edge, 3.68 + datum, 0.299, basalt)
    let x = -span * 0.5
    for (let i = 0; i <= bays.length; i++) {
      const a = x + (i === 0 ? edge : 0),
        d = x + pier - (i === bays.length ? edge : 0)
      wall((a + d) * 0.5, (height + datum) * 0.5, depth - 0.14, d - a, height - datum, 0.28, white)
      if (text) {
        // Fine vertical seals either side of the cast pier.
        for (const u of [a + 0.063, d - 0.063])
          wall(u, (height + datum) * 0.5, depth - 0.002, 0.017, height - datum, 0.012, '#b6b1a8')
      }
      x += pier
      if (i === bays.length) break
      const w = bays[i],
        mid = x + w * 0.5,
        z = depth - 0.169
      const panes = Math.round(w / 1.52)
      for (let k = 0; k < 11; k++) {
        const start = datum + k * level
        const h = k === 0 ? level - 0.885 : 2.61
        const gap = level - h,
          y = start + h
        if (text)
          wall(
            mid,
            y + gap * 0.5,
            depth - 0.141,
            w,
            gap - 0.012,
            0.279,
            shade(white, 0.96 + 0.027 * Math.cos(k * 1.33 + i * 0.17))
          )
        else face(x, x + w, y, gap, depth, white)
        if (k === 10) {
          face(x, x + w, start, h, depth - 0.217, panel, LOUVER)
          if (text) {
            for (let l = 0; l < 8; l++)
              wall(mid, start + 0.16 + 0.322 * l, depth - 0.182, w, 0.118, 0.174, '#8a8880')
            for (let l = 1; l < panes; l++)
              wall(x + (w * l) / panes, start + h * 0.5, depth - 0.15, 0.046, h, 0.14, basalt)
          }
        } else {
          const entrance = !side && i === 2 && k === 0
          face(x, x + w, start, h, z, k === 0 ? '#323635' : glazing, GLASS, panes)
          if (text) {
            wall(mid, start + 0.034, depth - 0.067, w, 0.074, 0.148, sill)
            wall(mid, y - 0.03, depth - 0.171, w, 0.061, 0.083, basalt)
            if (entrance) {
              wall(mid, y + 0.343, depth + 0.34, w + 1.1, 0.31, 1.62, basalt)
              wall(mid, y + 0.399, depth + 0.432, w + 1.156, 0.234, 1.47, '#b49c7b')
              text.put(p(mid, y + 0.404, depth + 1.18), yaw, 'UNIVERSITY  TOWER', 3.88, 0.171, '#402e20')
              for (const u of [-0.125, 0.125])
                wall(mid + u, start + 1.26, depth - 0.048, 0.038, 0.78, 0.041, '#a9916f')
            }
          }
        }
      }
      x += w
    }
    if (text)
      for (let i = 0; i < 11; i++) {
        const h = height - i * level
        wall(0, h - 0.102, depth + 0.003, span - 2 * edge, 0.026, 0.008, '#a09b93')
      }
  }
}
