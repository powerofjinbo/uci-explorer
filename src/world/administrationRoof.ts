import type { Section } from './construction'
import { ALUMINUM, GLASS, LOUVER, MEMBRANE, SANDED, type XYZ } from './mesh'
import { adminClock as clock, adminNeck as neck, adminPenthouse as house, adminSkylights as domes, adminTower as tower, type Rect } from './administrationPlan'
import { adminEdges, adminRing, adminTint as tint, rectangle, trayWall, type Tray } from './administrationPrecast'

const frame = '#e4dccb',
  infill = '#d8c9ac',
  tile = '#6e483e',
  butt = '#5b352e',
  dome = '#eef0ec',
  duct = '#c9cac5',
  unit = '#b4b0a4'

function flat(s: Section, [a, b, c, d]: Rect, y: number, c0: string, m = MEMBRANE) {
  s.lid(a, b, c, d, y, c0, m)
}
const shrink = ([a, b, c, d]: Rect, k: number): Rect => [a + k, b - k, c + k, d - k]

export function adminTowerBody(s: Section, detail: boolean) {
  const outline = rectangle(tower.plan)
  const tray: Tray = {
    foot: tower.foot,
    trayFoot: tower.trayFoot,
    sills: tower.sills,
    heads: tower.sills.map((y) => y + tower.glass),
    joints: tower.joints,
    trayHead: tower.trayHead,
    top: tower.band,
    recess: tower.recess,
    corner: tower.corner,
    arch: tower.arch,
  }
  adminEdges(s, outline, (side, width, i) => {
    const count = tower.bays[i % 2]
    trayWall(side, width, count, tray, detail)
    if (detail) plates(side, width, count, i)
  })
  // Underside, lower lip, coping with a chamfer and the fall to the roof.
  const [a, b, c, d] = shrink(tower.plan, 0.32)
  const p = s.at
  s.g.quad(p(b, tower.soffit, c), p(b, tower.soffit, d), p(a, tower.soffit, d), p(a, tower.soffit, c), '#d6cebe', SANDED)
  adminRing(
    s,
    outline,
    [
      [0.32, tower.soffit],
      [0.13, tower.soffit],
      [0.09, tower.foot],
      [0, tower.foot],
    ],
    tint.cheek
  )
  adminRing(
    s,
    outline,
    [
      [0.33, tower.band - 0.002],
      [0, tower.band - 0.002],
    ],
    tint.under
  )
  adminRing(
    s,
    outline,
    [
      [0, tower.band],
      [0.03, tower.band],
      [0.03, 23.26],
      [0.46, tower.crest],
      [0.56, tower.crest],
      [1.1, tower.roof],
    ],
    tint.slope
  )
  flat(s, shrink(tower.plan, 1.1), tower.roof, tint.roof)
  recess(s, detail)
}
// Steel ties bolted over alternate joints, under each panel head.
function plates(side: Section, width: number, count: number, i: number) {
  const pitch = (width - 2 * tower.corner) / count
  const odd = i % 2 === 0
  for (let k = 1; k < count; k++) {
    const tied = odd ? k % 2 === 1 : k === 1 || k === count - 1 || (k % 2 === 0 && k > 2 && k < count - 2)
    if (!tied) continue
    const u = -width / 2 + tower.corner + k * pitch
    for (const top of [...tower.joints, tower.band]) {
      side.box(u, top - 0.43, -0.03, 0.088, 0.78, 0.05, tint.steel, ALUMINUM)
      for (const y of [-0.74, -0.43, -0.12]) side.box(u, top + y, 0.004, 0.036, 0.036, 0.022, '#57544f')
    }
  }
  // Short faces carry a notched plate on four bolts in the third bay from
  // each end, one on every panel.
  if (odd) return
  for (const bay of [2, count - 3])
    for (const top of [...tower.joints, tower.band]) {
      const u = -width / 2 + tower.corner + (bay + 0.5) * pitch,
        face = top === tower.band
      const y = top - (face ? 0.21 : 0.32),
        v = face ? 0 : -0.32
      side.box(u, y + 0.08, v + 0.008, 0.41, 0.19, 0.016, tint.cast, SANDED)
      for (const e of [-1, 1]) {
        side.box(u + e * 0.115, y - 0.095, v + 0.008, 0.18, 0.16, 0.016, tint.cast, SANDED)
        for (const h of [-0.11, 0.13]) side.box(u + e * 0.15, y + h, v + 0.024, 0.035, 0.035, 0.018, '#57544f')
      }
    }
}
// Open storey between the podium and the slab. Cantilevers with pale ends
// carry the tower beyond the glass.
function recess(s: Section, detail: boolean) {
  const line: Rect = [neck.u[0], neck.u[6], neck.v[0], neck.v[3]],
    half = neck.size / 2,
    low = 7.68
  adminEdges(s, rectangle(line), (side, width, i) => {
    const across = i % 2 ? neck.v : neck.u,
      middle = (across[0] + across[across.length - 1]) / 2,
      flip = i === 0 || i === 3 ? 1 : -1
    side.face(-width / 2, width / 2, neck.head, tower.soffit, 0, '#d2c9b8', SANDED)
    side.face(-width / 2, width / 2, low, neck.sill, 0, '#6b635a')
    if (!detail) {
      side.face(-width / 2, width / 2, neck.sill, neck.head, 0, tint.glass, GLASS, (across.length - 1) * 3)
      return
    }
    for (let k = 1; k < across.length; k++) {
      const p = flip * (across[k - 1] - middle),
        q = flip * (across[k] - middle)
      const a = Math.min(p, q) + half,
        b = Math.max(p, q) - half
      side.ribbon(a, b, neck.sill, neck.head, 0, 3, tint.glass, tint.frame, 0.055)
    }
  })
  const [a, b, c, d] = tower.plan
  for (const u of neck.u) {
    for (const v of [neck.v[0], neck.v[3]]) s.block(u - half, u + half, low, tower.soffit, v - half, v + half, '#d7d0c0', SANDED)
    for (const e of [-1, 1]) {
      const v = e < 0 ? c + 0.22 : d - 0.22,
        w = e < 0 ? neck.v[0] : neck.v[3]
      s.block(u - half, u + half, 9.84, tower.soffit, Math.min(v, w), Math.max(v, w), '#d7d0c0', SANDED)
      if (detail) s.turn(u, v, e < 0 ? Math.PI : 0).face(-half, half, 9.84, tower.soffit, 0.004, '#f4f0e6', SANDED)
    }
  }
  for (const v of neck.v)
    for (const e of [-1, 1]) {
      const u = e < 0 ? a + 0.22 : b - 0.22,
        w = e < 0 ? neck.u[0] : neck.u[6]
      if (v !== neck.v[0] && v !== neck.v[3]) s.block(w - half, w + half, low, tower.soffit, v - half, v + half, '#d7d0c0', SANDED)
      s.block(Math.min(u, w), Math.max(u, w), 9.84, tower.soffit, v - half, v + half, '#d7d0c0', SANDED)
      if (detail) s.turn(u, v, e < 0 ? Math.PI / 2 : -Math.PI / 2).face(-half, half, 9.84, tower.soffit, 0.004, '#f4f0e6', SANDED)
    }
}

export function adminCrown(s: Section, detail: boolean) {
  penthouse(s, detail)
  mansard(s, detail)
  clockHousing(s, detail)
  for (const u of domes.u)
    for (const v of domes.v) {
      const r: Rect = [u - domes.size / 2, u + domes.size / 2, v - domes.size / 2, v + domes.size / 2]
      adminRing(
        s,
        rectangle(r),
        detail
          ? [
              [0, house.roof],
              [0, 26.58],
              [0.05, 26.63],
              [0.36, domes.top],
            ]
          : [
              [0, house.roof],
              [0.2, domes.top],
            ],
        dome
      )
      flat(s, shrink(r, detail ? 0.36 : 0.2), domes.top, dome, SANDED)
      if (detail) cage(s, u, v)
    }
  plant(s, detail)
}
// Light fall-protection frames stand over the domes. Lidar passes through
// them to the acrylic, but they show above the curb from the flag court.
function cage(s: Section, u: number, v: number) {
  const r = 0.8,
    y = domes.guard,
    wire = '#a9aaa5'
  const at = [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ].map(([a, b]) => [u + a, v + b])
  at.forEach(([a, b], i) => {
    const [c, d] = at[(i + 1) % 4]
    s.pipe([a, house.roof, b], [a, y, b], 0.014, wire, 3)
    s.pipe([a, y, b], [c, y, d], 0.014, wire, 3)
  })
  for (const k of [-0.27, 0.27]) s.pipe([u + k, y, v - r], [u + k, y, v + r], 0.009, wire, 3)
}
function penthouse(s: Section, detail: boolean) {
  const outer = shrink(house.eave, 0.1),
    outline = rectangle(outer),
    depth = 0.5
  adminRing(
    s,
    outline,
    [
      [depth + 0.1, house.fascia],
      [0, house.fascia],
      [0, 25.35],
      [-0.1, 25.355],
      [-0.1, house.edge],
    ],
    frame
  )
  adminEdges(s, outline, (side, width, i) => {
    const n = house.bays[i % 2],
      w = house.column,
      pitch = (width - w) / n
    const base = tower.roof
    if (!detail) {
      side.face(-width / 2 + depth, width / 2 - depth, base, house.fascia, -depth, tint.glass, GLASS, n * 3)
      for (let k = 0; k <= n; k++) side.face(-width / 2 + k * pitch, -width / 2 + k * pitch + w, base, house.fascia, 0, frame, SANDED)
      if (i % 2 === 0)
        for (const k of [1, 9]) side.face(-width / 2 + k * pitch + w, -width / 2 + (k + 2) * pitch, base, house.fascia, -depth + 0.04, infill, SANDED)
      return
    }
    for (let k = 0; k <= n; k++) {
      const u = -width / 2 + w / 2 + k * pitch
      // Neighbouring sides share the corner column.
      if (k < n) side.block(u - w / 2, k ? u + w / 2 : -width / 2 + depth, base, house.fascia, -depth, 0, frame, SANDED)
      if (k === n) continue
      const a = k ? u + w / 2 : -width / 2 + depth,
        b = k === n - 1 ? width / 2 - depth : u + pitch - w / 2
      if (i % 2 === 0 && house.solid.includes(k)) {
        side.face(a, b, base, house.fascia, -depth + 0.02, infill, SANDED)
        for (const t of [1 / 3, 2 / 3]) side.face(a + (b - a) * t - 0.008, a + (b - a) * t + 0.008, base, house.fascia, -depth + 0.024, '#a4977e')
        if (i === 0 && k === 1) {
          // The vent fills the upper part of the last of three panels.
          const w = (b - a) / 3
          side.box(b - w / 2, 24.53, -depth + 0.05, w - 0.03, 0.94, 0.07, '#a79f8f', LOUVER)
          for (let j = 0; j < 7; j++) side.box(b - w / 2, 24.12 + j * 0.135, -depth + 0.1, w - 0.05, 0.03, 0.06, '#c6bba4')
        }
      } else side.ribbon(a, b, base + 0.14, house.fascia - 0.02, -depth, 3, tint.glass, '#453830', 0.042)
    }
    side.box(0, base + 0.07, -depth + 0.05, width - 2 * depth, 0.14, 0.14, frame)
  })
}
function mansard(s: Section, detail: boolean) {
  const low = house.eave,
    high = house.curb,
    g = s.g,
    n = detail ? 9 : 1
  const row = (t: number, lift: number): XYZ[] => {
    const r = low.map((v, i) => v + (high[i] - v) * t) as Rect
    return rectangle(r).map(([u, v]) => s.at(u, house.edge + (house.slope - house.edge) * t + lift, v))
  }
  // Nine courses of flat clay tile, each lapping the one below.
  for (let k = 0; k < n; k++) {
    const lift = detail ? 0.038 : 0
    const a = row(k / n, lift),
      b = row((k + 1) / n, 0),
      c = row(k / n, 0)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      g.quad(a[j], b[j], b[i], a[i], tile, SANDED)
      if (detail) g.quad(c[j], a[j], a[i], c[i], butt)
    }
  }
  if (detail) {
    const a = row(0, 0.05),
      b = row(1, 0.04)
    for (let i = 0; i < 4; i++) g.rod(a[i], b[i], 0.075, '#6b3f36', 6)
  }
  adminRing(
    s,
    rectangle(high),
    [
      [0, house.slope - 0.06],
      [0, house.crest],
      [0.47, house.crest],
      [0.47, house.roof],
    ],
    '#efece3'
  )
  flat(s, shrink(high, 0.47), house.roof, tint.roof)
}
function clockHousing(s: Section, detail: boolean) {
  const outline = rectangle(clock.plan),
    base = 25.42
  adminEdges(s, outline, (side, width, i) => {
    side.face(-width / 2, width / 2, base, clock.top, 0, i % 2 ? '#ddd6c6' : '#e3ddcf', SANDED)
    if (!detail) return
    // Six cast panels on the long faces; the dial is centred on a joint.
    const pitch = (clock.plan[1] - clock.plan[0]) / clock.panels,
      joints = i % 2 ? [-pitch / 2, pitch / 2] : [-2, -1, 0, 1, 2].map((k) => k * pitch)
    for (const u of joints) side.face(u - 0.009, u + 0.009, base, clock.top, 0.003, '#a99e8c')
    if (i !== 2) return
    const middle = (clock.plan[0] + clock.plan[1]) / 2,
      [a, b, c, d] = clock.louvre
    side.box(middle - (a + b) / 2, (c + d) / 2, 0.03, b - a, d - c, 0.06, '#98938a', LOUVER)
    for (const e of [-1, 1]) side.box(middle - (a + b) / 2 + (e * (b - a)) / 2, (c + d) / 2, 0.04, 0.05, d - c + 0.05, 0.08, frame)
    for (const u of [-9.5, -9.75]) side.pipe([middle - u, house.crest, 0.09], [middle - u, 28.9, 0.09], 0.045, duct, 6)
  })
  adminRing(
    s,
    outline,
    [
      [0, clock.top],
      [0.26, clock.top],
      [0.26, clock.roof],
    ],
    '#efece3'
  )
  flat(s, shrink(clock.plan, 0.26), clock.roof, tint.roof)
  if (detail) {
    s.post(-10.7, clock.roof, 6.9, 0.07, 0.35, duct, 8)
    s.post(-9.7, clock.roof, 7.4, 0.05, 0.28, duct, 8)
  }
}
// Mechanical units on both roofs, from two aerial photographs and lidar.
function plant(s: Section, detail: boolean) {
  const box = (u: number, v: number, w: number, d: number, y: number, top: number, c = unit, m = ALUMINUM) => s.box(u, (y + top) / 2, v, w, top - y, d, c, m)
  const upper = house.roof,
    lower = tower.roof
  for (const [v, depth, top] of [
    [-0.4, 0.9, 27.5],
    [2.78, 1.15, 27.45],
  ])
    for (const u of [-13.42, -12.24]) box(u, v, 0.78, depth, upper + 0.12, top)
  box(-15.35, 1.38, 3.3, 0.55, upper + 0.1, upper + 0.55, '#ecebe5')
  box(16.6, 3.1, 0.85, 1.15, upper, upper + 0.55)
  // Evaporative coolers on the north walk, each ducted into the wall.
  const wall = house.glass[2]
  for (const [u, v, top] of [
    [-14.95, -7.35, 24.42],
    [-11.55, -7.3, 24.55],
    [-10.1, -7.75, 24.4],
    [13.35, -7.45, 25],
    [14.75, -7.45, 24.75],
  ]) {
    box(u, v, 0.98, 1, lower + 0.12, top - 0.28, '#a99f8c')
    if (!detail) continue
    for (const y of [0.32, 0.54, 0.76]) s.turn(u, v - 0.503, Math.PI).face(-0.42, 0.42, lower + y - 0.07, lower + y + 0.07, 0, '#5d5a54', LOUVER)
    // A hooded elbow in five facets.
    let last: XYZ[] | undefined
    for (let k = 0; k <= 5; k++) {
      const a = (k / 5) * (Math.PI / 2),
        y = top - 0.62 + 0.62 * Math.sin(a),
        z = v - 0.42 * Math.cos(a) + 0.1
      const now = [s.at(u - 0.4, y, z), s.at(u + 0.4, y, z)]
      if (last) s.g.quad(last[0], now[0], now[1], last[1], duct, ALUMINUM)
      last = now
    }
    box(u, (v + 0.1 + wall) / 2, 0.8, wall - v - 0.1, top - 0.6, top, duct)
  }
  for (const u of [-11.05, -10.15]) box(u, 10.3, 0.72, 0.95, lower + 0.15, 24.22)
  box(-18.1, -0.9, 0.5, 0.6, 26, 26.5, '#8b6a5e')
  if (!detail) return
  box(-10.6, 10.3, 2, 1.5, lower + 0.05, lower + 0.15, '#6f6b63')
  for (const u of [-11.05, -10.15]) s.post(u, 24.22, 10.3, 0.3, 0.2, duct, 12, 0.16)
  // A cable lifeline and a short mast stand beside them.
  const posts = [-13.34, -11.77, -9.9, -7.12]
  for (const u of posts) s.pipe([u, lower, 11.5], [u, 24.36, 11.5], 0.028, '#77736a', 5)
  for (const y of [23.75, 24.32]) s.pipe([posts[0], y, 11.5], [posts[3], y, 11.5], 0.009, '#77736a', 4)
  s.pipe([-11.95, lower, 11.3], [-11.95, 25.15, 11.3], 0.022, '#55524c', 5)
  s.pipe([-10.2, lower + 0.3, 9.5], [-10.2, lower + 0.3, 8.6], 0.09, duct, 8)
  // Paving slabs around the coolers and the small roof drains and vents.
  for (const [a, b, c, d] of [
    [-16.55, -13.3, -8.1, -6.9],
    [-13.1, -8.6, -8.3, -6.9],
    [11.9, 16.3, -8.6, -6.6],
  ])
    s.block(a, b, lower, lower + 0.07, c, d, '#a8a296', SANDED)
  for (const [u, v] of [
    [-22, -8.4],
    [1.24, -8.4],
    [19.6, -8.4],
    [-17, 11.4],
    [1.24, 11.4],
    [19.7, 11.4],
    [-22.8, 1.6],
    [26.65, 1.5],
  ])
    s.post(u, lower, v, 0.13, 0.22, '#8d877d', 8, 0.09)
  s.post(-17.1, lower, -8.7, 0.36, 0.3, '#d7d6d0', 12)
  for (const [u, v] of [
    [-11, -2],
    [13.2, -2.3],
    [12.9, 5.1],
    [18.8, -0.9],
  ])
    s.post(u, upper, v, 0.09, 0.35, '#8d877d', 8)
}
