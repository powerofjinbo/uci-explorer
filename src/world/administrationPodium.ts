import type { Section } from './construction'
import { ALUMINUM, EXPOSED, GLASS, LIGHT, MEMBRANE, SANDED, WOOD, type Batch } from './mesh'
import { adminLobby, queueRail } from './administrationLobby'
import { officeDeck as level } from './terraces'
import { plan, type XY } from './surveySites'
import { adminOutline, adminPodium as podium, adminPortal as portal, adminPortico as portico, adminUndercroft as under } from './administrationPlan'
import { adminEdges, adminInset, adminTint as tint, trayWall, type Tray } from './administrationPrecast'

const rough = '#c9bfa6',
  cheek = '#bcb199',
  soffit = '#a59b86',
  bronze = '#403837',
  pane = '#2b3d45',
  timber = '#8a6242'

const tray = (width: number, count: number): Tray => ({
  foot: level,
  trayFoot: podium.foot + 0.13,
  sills: [podium.sill],
  heads: [podium.glass],
  joints: [],
  trayHead: podium.trayHead,
  top: podium.face,
  recess: podium.recess,
  corner: (width - count * podium.module) / 2,
  arch: 0.07,
})

export function adminPodiumBody(s: Section, detail: boolean, film?: Batch) {
  adminEdges(s, adminOutline, (side, width, i) => {
    if (i === 0) {
      // Fifteen bays on either hand of the flag court portal.
      const middle = (podium.wing[0] + podium.wing[1]) / 2
      for (const [a, b] of [
        [podium.wing[0], portal.outer[0]],
        [portal.outer[1], podium.wing[1]],
      ])
        trayWall(side.turn((a + b) / 2 - middle), b - a, 15, tray(b - a, 15), detail)
    } else if (i === 3) trayWall(side, width, 18, tray(width, 18), detail)
    else if (i === 6) trayWall(side, width, 36, tray(width, 36), detail)
    // The returns are blank; the ninth side is the open portico.
    else if (i !== 9) {
      side.face(-width / 2, width / 2, level, podium.face, 0, tint.cast, SANDED)
      // Beside a front, the top of the return shows the cut of its chamfer.
      const a = -width / 2 + (i % 3 === 1 ? podium.chamfer : 0),
        b = width / 2 - (i % 3 === 2 ? podium.chamfer : 0),
        p = side.at
      s.g.quad(p(width / 2, podium.face, 0), p(b, podium.crest, 0), p(a, podium.crest, 0), p(-width / 2, podium.face, 0), tint.cast, SANDED)
    }
  })
  parapet(s)
  const flat = adminInset(adminOutline, 1.2).flatMap(([u, v]) => plan(s.grid, u, v))
  s.g.cap(flat, [], podium.roof, tint.roof, MEMBRANE)
  westPortico(s, detail, film)
  southPortal(s, detail, film)
  if (!detail) return
  // Metal-capped upstands beside the four inner corners of the cross.
  for (const v of [-11.8, 14.2])
    for (const [a, b] of [
      [-20, -18.2],
      [22.3, 23.85],
    ]) {
      s.block(a, b, podium.roof, 7.91, v - 0.22, v + 0.22, tint.cast, SANDED)
      s.block(a - 0.03, b + 0.03, 7.91, 7.95, v - 0.25, v + 0.25, '#d9d8d2', ALUMINUM)
    }
}

// Every third side is a front. Their chamfer passes in front of the square
// returns, and both share the same crest and fall to the roof membrane.
function parapet(s: Section) {
  const n = adminOutline.length,
    front = (i: number) => (i + n) % 3 === 0
  const ring = (outer: number, side: number, y: number) =>
    adminOutline.map(([u, v], i) => {
      const inward = (k: number): XY => {
        const [a, b] = adminOutline[(k + n) % n],
          [c, d] = adminOutline[(k + 1) % n],
          l = Math.hypot(c - a, d - b),
          r = front(k) ? outer : side
        return [((d - b) / l) * r, ((a - c) / l) * r]
      }
      const p = inward(i - 1),
        q = inward(i)
      return s.at(u + p[0] + q[0], y, v + p[1] + q[1])
    })
  const face = ring(0, 0, podium.face),
    shelf = ring(0.34, 0, podium.face - 0.002),
    rows = [
      ring(podium.chamfer, 0, podium.crest),
      ring(0.5, 0.35, podium.crest + 0.01),
      ring(0.78, 0.7, podium.crest - 0.02),
      ring(1.3, 1.2, podium.roof),
    ]
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    if (front(i)) {
      s.g.quad(face[j], rows[0][j], rows[0][i], face[i], tint.slope, SANDED)
      s.g.quad(shelf[j], face[j], face[i], shelf[i], tint.under, SANDED)
    }
    for (let k = 1; k < rows.length; k++) s.g.quad(rows[k - 1][j], rows[k][j], rows[k][i], rows[k - 1][i], tint.cast, SANDED)
  }
}

type Mouth = { outer: [number, number]; open: [number, number]; inner: [number, number]; lintel: number; soffit: number; slope: number; back: number }
// A deep concrete throat: jambs and beam on the face, then a soffit and two
// cheeks that lean in to the smaller opening of the lobby.
function throat(t: Section, m: Mouth) {
  const p = t.at,
    g = t.g,
    d = -portico.depth,
    [a, b] = m.open,
    [c, e] = m.inner
  t.face(m.outer[0], a, level, podium.face, 0, rough, EXPOSED)
  t.face(b, m.outer[1], level, podium.face, 0, rough, EXPOSED)
  t.face(a, b, m.lintel, podium.face, 0, rough, EXPOSED)
  g.quad(p(a, level, d), p(a, m.lintel, d), p(a, m.lintel, 0), p(a, level, 0), cheek, EXPOSED)
  g.quad(p(b, level, 0), p(b, m.lintel, 0), p(b, m.lintel, d), p(b, level, d), cheek, EXPOSED)
  g.quad(p(b, m.lintel, d), p(b, m.lintel, 0), p(a, m.lintel, 0), p(a, m.lintel, d), soffit, EXPOSED)
  g.quad(p(c, level, m.slope), p(c, m.soffit, m.slope), p(a, m.lintel, d), p(a, level, d), cheek, EXPOSED)
  g.quad(p(b, level, d), p(b, m.lintel, d), p(e, m.soffit, m.slope), p(e, level, m.slope), cheek, EXPOSED)
  g.quad(p(e, m.soffit, m.slope), p(b, m.lintel, d), p(a, m.lintel, d), p(c, m.soffit, m.slope), soffit, EXPOSED)
  g.quad(p(c, level, m.back), p(c, m.soffit, m.back), p(c, m.soffit, m.slope), p(c, level, m.slope), cheek, EXPOSED)
  g.quad(p(e, level, m.slope), p(e, m.soffit, m.slope), p(e, m.soffit, m.back), p(e, level, m.back), cheek, EXPOSED)
  g.quad(p(e, m.soffit, m.back), p(e, m.soffit, m.slope), p(c, m.soffit, m.slope), p(c, m.soffit, m.back), soffit, EXPOSED)
}
function downlight(t: Section, u: number, v: number) {
  t.post(u, portico.soffit - 0.03, v, 0.12, 0.035, bronze, 10)
  t.box(u, portico.soffit - 0.035, v, 0.15, 0.012, 0.15, '#ffebc1', LIGHT)
}
function westPortico(s: Section, detail: boolean, film?: Batch) {
  const t = s.turn(podium.west, 1.3, Math.PI / 2),
    [a, b] = [podium.arm[0] - 1.3, podium.arm[1] - 1.3],
    back = podium.west - portico.glass,
    slope = podium.west - portico.slope
  const inner: [number, number] = [a + 1.1, b - 1.1]
  throat(t, { outer: [a, b], open: [a + 0.5, b - 0.5], inner, lintel: portico.beam, soffit: portico.soffit, slope, back })
  for (const v of portico.columns) {
    const w = portico.width / 2,
      u = v - 1.3
    t.block(u - w, u + w, level, portico.beam, -portico.depth, 0, rough, EXPOSED)
  }
  if (!detail) {
    t.face(inner[0], inner[1], level, portico.soffit, back, pane, GLASS, 16)
    return
  }
  adminLobby(t.turn(0, back), film, {
    left: inner[0], right: inner[1], foot: level, ceiling: portico.soffit, depth: 4.61,
    doors: portico.doors, door: portico.door[0],
  })
  for (const x of [0.518, 3.112]) queueRail(t, x, level, back)
  // A suspended dome at the centre pier and its conduit.
  t.box(0.059, 6.507, 0.049, 0.125, 0.206, 0.101, '#867a67')
  t.post(0.059, 6.573, 0.181, 0.107, 0.117, '#beb4a2', 12, 0.065)
  t.post(0.059, 6.519, 0.181, 0.056, 0.058, '#282623', 12, 0.091)
  t.pipe([0.07, 6.425, 0.097], [0.228, 6.425, 0.097], 0.008, bronze)
  t.pipe([0.228, 6.425, 0.097], [0.228, 7.566, 0.097], 0.009, bronze)
  t.box(3.419, 4.841, back + 0.068, 0.33, 0.447, 0.025, bronze)
  t.face(3.271, 3.562, 4.646, 5.044, back + 0.084, '#dfd6c3')
  for (let j = 0; j < 6; j++)
    t.face(3.282, 3.536, 4.744 + j * 0.038, 4.756 + j * 0.038, back + 0.086, '#7f7b6e')
  for (const e of [-1, 1]) {
    const far = e < 0 ? inner[0] : inner[1]
    counter(t, Math.min(e * 3.7, far), Math.max(e * 3.7, far), podium.west - portico.counter)
  }
  for (let k = -2.5; k <= 2.5; k++) downlight(t, k * 3.66, (slope + back) / 2)
}
// The timber counter behind the outer columns: a deep board under a cap, on
// paired posts and a bottom rail, open below to the glass.
function counter(t: Section, a: number, b: number, v: number) {
  const mid = (a + b) / 2,
    w = b - a
  t.box(mid, 4.25, v, w, 0.42, 0.05, timber, WOOD)
  t.box(mid, 4.475, v, w, 0.03, 0.17, '#6f4d33', WOOD)
  t.box(mid, level + 0.09, v, w, 0.12, 0.06, '#6f4d33', WOOD)
  const n = Math.max(1, Math.round(w / 1.83))
  for (let i = 0; i <= n; i++)
    for (const e of [-1, 1]) t.box(a + 0.1 + ((w - 0.2) * i) / n + e * 0.055, (level + 4.46) / 2, v - 0.045, 0.05, 4.46 - level, 0.05, '#5a3f2b', WOOD)
}
function southPortal(s: Section, detail: boolean, film?: Batch) {
  const t = s.turn(portal.middle, podium.south),
    back = portal.back - podium.south,
    shift = (r: [number, number]): [number, number] => [r[0] - portal.middle, r[1] - portal.middle],
    inner = shift(portal.inner)
  throat(t, {
    outer: shift(portal.outer),
    open: shift(portal.opening),
    inner,
    lintel: portal.lintel,
    soffit: portal.soffit,
    slope: portal.slope - podium.south,
    back,
  })
  const split = 0.35,
    w = portico.door[0]
  t.face(split, inner[1], level, portal.soffit, back, rough, EXPOSED)
  if (!detail) {
    t.face(inner[0], split, level, portal.soffit, back, pane, GLASS, 3)
    return
  }
  // Doors on the left with a sidelight, a notice case on the wall opposite.
  const u = inner[0] + 0.03 + w / 2
  adminLobby(t.turn(0, back), film, {
    left: inner[0], right: split, foot: level, ceiling: portal.soffit, depth: 3.826, doors: [u], door: w,
  })
  t.box(1.33, 4.92, back + 0.05, 1.55, 0.82, 0.1, bronze)
  t.face(0.62, 2.04, 4.57, 5.27, back + 0.104, '#3a4348', GLASS)
  for (let i = 0; i < 3; i++) {
    const x = 0.704 + i * 0.452
    t.face(x, x + 0.338, 4.722, 5.141, back + 0.106, i === 1 ? '#9c8554' : '#c5bb9e')
    for (let j = 0; j < 4; j++) t.face(x + 0.031, x + 0.294, 4.85 + 0.048 * j, 4.869 + 0.048 * j, back + 0.109, '#716452')
  }
  // A small dark plate on the left cheek, square to the slanted concrete.
  const a = shift(portal.opening)[0],
    d = -portico.depth,
    e = portal.slope - podium.south,
    plate = t.turn(a + 0.74 * (inner[0] - a), d + 0.74 * (e - d), Math.atan2(d - e, a - inner[0]) + Math.PI)
  plate.box(0, 4.78, 0.016, 0.34, 0.46, 0.032, bronze)
  for (const u of [-1.3, 1.3]) downlight(t, u, (e + back) / 2)
}

// Bronze glazing set back between square columns under the deck.
export function adminLower(s: Section, detail: boolean, film?: Batch) {
  const foot = under.foot,
    top = 3,
    wall = adminInset(adminOutline, 0.62)
  adminEdges(s, wall, (side, width, i) => {
    const n = Math.max(1, Math.round(width / podium.module))
    const middle = (podium.wing[0] + podium.wing[1]) / 2
    const left = under.u[1] + 0.25 - middle, right = under.u[2] - 0.25 - middle
    if (i === 0 && detail) {
      // One full bay is a recessed lobby. The opaque wall above and
      // below the opening stops at the shared sill and soffit.
      side.face(-width / 2, left, foot, top, 0, '#4a3c34', GLASS, 6)
      side.face(right, width / 2, foot, top, 0, '#4a3c34', GLASS, 24)
      side.face(left, right, foot, -1.047, 0, '#776859', SANDED)
      side.face(left, right, 2.254, top, 0, '#4d4033', SANDED)
      adminLobby(side.turn((left + right) / 2), film, {
        left: (left - right) / 2, right: (right - left) / 2, foot: -1.047,
        ceiling: 2.254, depth: 4.629, doors: [0], door: 1.88,
      })
      side.box((left + right) / 2, 2.276, 0.028, right - left, 0.087, 0.148, bronze)
    } else side.face(-width / 2, width / 2, foot, top, 0, '#4a3c34', GLASS, n)
    if (!detail) return
    for (let j = 0; j <= n; j++) {
      const x = width * (j / n - 0.5)
      if (i !== 0 || x < left || x > right)
        side.box(x, (foot + top) / 2, 0.035, 0.06, top - foot, 0.09, '#2c2725')
    }
    side.box(0, top - 0.09, 0.05, width, 0.18, 0.1, '#2c2725')
  })
  const half = under.size / 2,
    spots: XY[] = []
  for (const u of under.u) spots.push([u, podium.south - half], [u, podium.north + half])
  for (const v of under.v) spots.push([podium.east - half, v], [podium.west + half, v])
  for (const [u, v] of spots) s.block(u - half, u + half, foot, top, v - half, v + half, '#b9ad98', EXPOSED)
}
