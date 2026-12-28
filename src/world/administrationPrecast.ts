import type { Section } from './construction'
import { GLASS, RIBS, SANDED, type Tint } from './mesh'
import type { Rect } from './administrationPlan'
import type { XY } from './surveySites'

export const adminTint = {
  cast: '#e6dfcf',
  cheek: '#ddd5c4',
  slope: '#eee8da',
  under: '#a89f90',
  groove: '#6d665c',
  glass: '#22323a',
  frame: '#2b2a2a',
  steel: '#8d8a83',
  roof: '#4b3f39',
  dark: '#26282a',
}
export const rectangle = ([a, b, c, d]: Rect): XY[] => [
  [a, d],
  [b, d],
  [b, c],
  [a, c],
]
// Every outline runs clockwise with v up, so (dv, -du) points indoors.
export function adminInset(points: XY[], d: number): XY[] {
  const n = points.length
  const inward = (i: number): XY => {
    const [a, b] = points[i % n],
      [u, v] = points[(i + 1) % n],
      l = Math.hypot(u - a, v - b)
    return [(v - b) / l, (a - u) / l]
  }
  return points.map(([u, v], i) => {
    const p = inward(i + n - 1),
      q = inward(i)
    return [u + d * (p[0] + q[0]), v + d * (p[1] + q[1])]
  })
}
// One frame per side, centred on the finished face with +v outdoors.
export function adminEdges(s: Section, points: XY[], draw: (side: Section, width: number, i: number) => void) {
  points.forEach(([a, b], i) => {
    const [u, v] = points[(i + 1) % points.length]
    draw(s.turn((a + u) / 2, (b + v) / 2, Math.atan2(v - b, u - a)), Math.hypot(u - a, v - b), i)
  })
}
// Mitred mouldings: each pair is a distance indoors from the face and a height.
export function adminRing(s: Section, points: XY[], profile: [inset: number, y: number][], tint: Tint, m = SANDED) {
  const rings = profile.map(([d, y]) => adminInset(points, d).map(([u, v]) => s.at(u, y, v)))
  for (let k = 1; k < rings.length; k++) {
    const low = rings[k - 1],
      high = rings[k]
    points.forEach((_, i) => {
      const j = (i + 1) % points.length
      s.g.quad(low[j], high[j], high[i], low[i], tint, m)
    })
  }
}

// A precast tray: narrow lips beside an open joint, splayed cheeks, glass at
// the back and sills that lean out to the horizontal joint underneath.
export type Tray = {
  foot: number
  trayFoot: number
  sills: number[]
  heads: number[]
  joints: number[]
  trayHead: number
  top: number
  recess: number
  corner: number
  arch: number
}
const grooveHalf = 0.0575,
  lip = 0.1325,
  splay = 0.1125,
  panel = 0.32,
  nose = 0.22

const stations = [-1, -0.94, -0.82, -0.42, 0, 0.42, 0.82, 0.94, 1]

export function trayWall(s: Section, width: number, count: number, t: Tray, detail: boolean) {
  if (detail) nearTray(s, width, count, t)
  else farTray(s, width, count, t)
}
function nearTray(s: Section, width: number, count: number, t: Tray) {
  const p = s.at,
    g = s.g,
    start = -width / 2 + t.corner,
    pitch = (width - 2 * t.corner) / count,
    set = Math.min(panel, t.recess - 0.1),
    open = pitch / 2 - lip - splay
  const half = (d: number) => open + (splay * (t.recess - d)) / t.recess
  // A wing has no room for an open joint at its ends, so the arris is solid.
  const open0 = t.corner > 0.1
  for (const e of [-1, 1]) {
    const a = (e * width) / 2,
      b = e * (width / 2 - t.corner + (open0 ? grooveHalf : -grooveHalf))
    s.face(Math.min(a, b), Math.max(a, b), t.foot, t.top, 0, adminTint.cast, SANDED)
  }
  for (let i = open0 ? 0 : 1; i <= (open0 ? count : count - 1); i++) {
    const u = start + pitch * i
    s.lid(u - grooveHalf, u + grooveHalf, -0.29, 0, t.foot + 0.002, adminTint.under)
    s.face(u - grooveHalf, u + grooveHalf, t.foot, t.top, -0.29, adminTint.groove)
    for (const e of [-1, 1]) {
      const x = u + e * grooveHalf,
        a = p(x, t.foot, e > 0 ? 0 : -0.29),
        b = p(x, t.top, e > 0 ? 0 : -0.29)
      g.quad(a, b, p(x, t.top, e > 0 ? -0.29 : 0), p(x, t.foot, e > 0 ? -0.29 : 0), adminTint.under, SANDED)
    }
  }
  for (let i = 0; i < count; i++) {
    const c = start + pitch * (i + 0.5),
      wide = pitch / 2 - lip
    for (const e of [-1, 1]) {
      const a = c + e * wide,
        b = c + e * (pitch / 2 - grooveHalf)
      s.face(Math.min(a, b), Math.max(a, b), t.foot, t.top, 0, adminTint.cast, SANDED)
      const outer = [p(a, t.trayFoot, 0), p(a, t.trayHead, 0)],
        inner = [p(c + e * open, t.trayFoot, -t.recess), p(c + e * open, t.trayHead, -t.recess)]
      if (e > 0) g.quad(outer[0], outer[1], inner[1], inner[0], adminTint.cheek, SANDED)
      else g.quad(inner[0], inner[1], outer[1], outer[0], adminTint.cheek, SANDED)
    }
    s.face(c - wide, c + wide, t.foot, t.trayFoot, 0, adminTint.cast, SANDED)
    // A sheet between two depths, narrowing as it goes back between the cheeks.
    const sheet = (y: number, d: number, top: number, e: number, tint: Tint) => {
      const a = half(d) + 0.004,
        b = half(e) + 0.004
      g.quad(p(c + a, y, -d), p(c + b, top, -e), p(c - b, top, -e), p(c - a, y, -d), tint, SANDED)
    }
    t.sills.forEach((sill, j) => {
      const low = j ? t.joints[j - 1] : t.trayFoot,
        out = j ? nose : 0
      sheet(low, out, sill, t.recess, adminTint.slope)
      if (j) {
        sheet(low, set, low + 0.001, out, adminTint.under)
        s.face(c - half(set), c + half(set), low - 0.026, low, -set + 0.003, adminTint.groove)
      }
      const head = t.heads[j],
        top = j < t.joints.length ? t.joints[j] : t.trayHead - 0.05
      // Glass in a slim bronze frame that stands clear of the pane.
      s.face(c - open - 0.004, c + open + 0.004, sill, head + 0.004, -t.recess + 0.002, adminTint.glass, GLASS)
      for (const e of [-1, 1]) s.box(c + e * (open - 0.019), (sill + head) / 2, -t.recess + 0.022, 0.038, head - sill, 0.044, adminTint.frame)
      s.box(c, sill + 0.022, -t.recess + 0.026, 2 * open - 0.076, 0.044, 0.052, adminTint.frame)
      // The segmental head is cast in the panel above.
      const steps = 6,
        curve = (x: number) => head - t.arch * x * x
      for (let k = 0; k < steps; k++) {
        const a = (2 * k) / steps - 1,
          b = (2 * (k + 1)) / steps - 1,
          w = half(set) + 0.004,
          r = open + 0.004
        g.quad(p(c + b * w, curve(b), -set), p(c + b * w, top, -set), p(c + a * w, top, -set), p(c + a * w, curve(a), -set), adminTint.cheek, SANDED)
        g.quad(p(c + b * r, curve(b), -t.recess), p(c + b * w, curve(b), -set), p(c + a * w, curve(a), -set), p(c + a * r, curve(a), -t.recess), adminTint.under, SANDED)
      }
    })
    // Rounded shoulders and a soffit close the head of the tray.
    const shoulder = (x: number) => t.trayHead - 0.045 * x * x - 0.075 * Math.max(0, Math.abs(x) * 5 - 4) ** 2
    for (let k = 1; k < stations.length; k++) {
      const a = stations[k - 1],
        b = stations[k],
        w = half(set)
      g.quad(p(c + b * wide, shoulder(b), 0), p(c + b * wide, t.top, 0), p(c + a * wide, t.top, 0), p(c + a * wide, shoulder(a), 0), adminTint.cast, SANDED)
      g.quad(p(c + b * w, shoulder(b) - 0.1, -set), p(c + b * wide, shoulder(b), 0), p(c + a * wide, shoulder(a), 0), p(c + a * w, shoulder(a) - 0.1, -set), adminTint.under, SANDED)
    }
    // Horizontal joints run through the lips between storeys.
    for (const y of t.joints)
      for (const e of [-1, 1]) {
        const a = c + e * wide,
          b = c + e * (pitch / 2 - grooveHalf)
        s.face(Math.min(a, b), Math.max(a, b), y - 0.013, y + 0.013, 0.003, adminTint.groove)
      }
  }
}
function farTray(s: Section, width: number, count: number, t: Tray) {
  const end = width / 2,
    u = end - t.corner,
    p = s.at,
    back = -0.2
  for (const e of [-1, 1]) {
    if (t.corner > 0.02) s.face(e < 0 ? -end : u, e < 0 ? -u : end, t.foot, t.top, 0, adminTint.cast, SANDED)
    const [a, b] = e < 0 ? [back, 0] : [0, back]
    s.g.quad(p(e * u, t.trayFoot, a), p(e * u, t.trayHead, a), p(e * u, t.trayHead, b), p(e * u, t.trayFoot, b), adminTint.cheek, SANDED)
  }
  const strip = (y: number, d: number, top: number, e: number, tint: Tint) =>
    s.g.quad(p(u, y, d), p(u, top, e), p(-u, top, e), p(-u, y, d), tint, SANDED)
  strip(t.foot, 0, t.trayFoot, 0, adminTint.cast)
  t.sills.forEach((sill, j) => {
    // The finish draws a pane over the middle 81 per cent of each cell.
    const margin = (t.heads[j] - sill) * 0.114,
      low = j ? t.joints[j - 1] : t.trayFoot
    strip(low, 0, sill - margin, back, adminTint.slope)
    s.face(-u, u, sill - margin, t.heads[j] + margin, back, adminTint.cast, RIBS, count)
    strip(t.heads[j] + margin, back, j < t.joints.length ? t.joints[j] : t.trayHead, 0, adminTint.cheek)
  })
  strip(t.trayHead, 0, t.top, 0, adminTint.cast)
  // The fins and open joints read as vertical lines from across the campus.
  const pitch = (2 * u) / count
  for (let i = 1; i < count; i++) {
    const x = -u + pitch * i
    s.face(x - lip, x + lip, t.trayFoot, t.trayHead, 0, adminTint.cast, SANDED)
    s.face(x - grooveHalf, x + grooveHalf, t.foot, t.top, 0.03, adminTint.groove)
  }
}
