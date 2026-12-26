import * as T from 'three'
import { type Building, type Campus, inside, nearestOnLine, random, pick, clamp } from './campus'
import { Batch, GLASS, WINDOWS, WALL, CLAD, LOUVER, SOLAR, SLITS, RIBS, shade, local, type XYZ } from './mesh'
import { canvas } from './paint'

const bone = '#ede3cf',
  limestone = '#e2d4b8',
  glass = '#49839c',
  metal = '#596876',
  zinc = '#aba9a1',
  dark = '#263849'
const navy = '#174268',
  peach = '#dfad86'
const palettes = {
  academic: ['#e3cfad', '#d8c4a9', '#e9dac1', '#e6bb93', '#dccbae', '#c9bfb4', '#d3ad91'],
  residence: ['#dbc1a0', '#dec9a7', '#ddae86', '#e5d1ad', '#d9af97', '#bba38e'],
  parking: ['#bcb4a1', '#b3aba1'],
  store: ['#d1ad88', '#d9c3a5', '#caab8d'],
  utility: ['#adaaa0', '#c0b5a1'],
}
const facade: Record<string, [string, number, number?]> = {
  '1': ['#e9b188', WALL],
  '103': ['#bd966e', WINDOWS],
  '105': [limestone, RIBS],
  '113': ['#cf9864', WINDOWS, 3.7],
  '200': ['#d5c9b3', RIBS],
  '201': [bone, RIBS, 2.05],
  '202': [limestone, WINDOWS],
  '210': ['#cea083', WINDOWS],
  '211': ['#daa780', WINDOWS],
  '212': ['#dcb48b', WALL],
  '213': ['#dcad84', WINDOWS],
  '214': ['#e2b592', CLAD],
  '215': ['#dcad84', WINDOWS],
  '221': ['#d9a883', WINDOWS],
  '222': ['#b7c5bf', CLAD],
  '302': ['#dcd3c5', RIBS],
  '304': ['#c28d6e', WINDOWS],
  '305': ['#d6c5a4', WALL],
  '308': ['#d9ac88', CLAD],
  '311': ['#cfae8f', RIBS],
  '314': ['#c58359', WINDOWS, 2.8],
  '321': ['#d7a97f', CLAD],
  '323': ['#d8cbb4', WINDOWS],
  '325': ['#c59064', CLAD],
  '400': [bone, RIBS, 2.4],
  '401': ['#debf9d', RIBS],
  '402': ['#d6ae88', CLAD],
  '403': ['#b2cdca', CLAD],
  '411': ['#d4b394', WALL],
  '417': ['#d3aa83', WINDOWS],
  '419': ['#78adb7', GLASS, 2.1],
  '501': ['#d3beb2', WALL],
  '502': ['#ddceae', RIBS, 2.15],
  '503': ['#e2b483', RIBS],
  '517': ['#cea07d', WINDOWS],
  '519': ['#e8cba8', CLAD],
  '520': [peach, SLITS, 3.55],
  '600': [bone, RIBS],
  '601': ['#e8d9bb', RIBS],
  '605': ['#e8d5b8', CLAD],
  '610': ['#daa984', WINDOWS],
  '611': ['#c3d9c9', CLAD, 2.3],
  '680': ['#d5ac89', WINDOWS],
  '711': ['#dcc8aa', WALL],
  '721': ['#81afbc', GLASS],
  '847': ['#a9c2cb', CLAD],
  '854': ['#bb9d88', CLAD],
  '856': ['#bec3bc', CLAD],
  '900': ['#abb8b9', WALL],
  '901': ['#e9d8b3', WALL],
}

// Pereira's fluted façades overlooking Gateway Plaza.
function library(g: Batch, b: Building) {
  const big = b.c === '102',
    theta = -0.925
  const w = big ? 67.9 : 47.8,
    d = big ? 45.8 : 28
  const h = big ? Math.max(17, b.h) : Math.max(10, b.h)
  const f = g.frame(b.x, b.base, b.z, theta)
  const low = big ? 4.5 : 2.1,
    high = h - (big ? 3.6 : 0.8)
  f(0, -1.9, 0, w - 5, 4.4, d - 5, '#a69b8a')
  f(0, low / 2, 0, w - 4, low + 0.09, d - 4, '#38647a', GLASS, Math.round(w / 2.3), 1)
  f(0, low - 0.24, 0, w + 0.3, 0.7, d + 0.25, limestone)
  f(0, low + 0.14, 0, w, 0.1, d, '#b46a4c')
  f(0, (low + high) / 2, 0, w - 2.6, high - low, d - 2.6, '#395873', GLASS, Math.round(w / 1.8), big ? 2 : 1)
  for (let side = 0; side < 4; side++) {
    const width = side % 2 ? d : w,
      depth = side % 2 ? w : d
    const frame = g.frame(b.x, b.base, b.z, theta + side * Math.PI * 0.5)
    const n = Math.round(width / 1.93),
      step = width / n
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * (width - 0.7)
      frame(u, (high + low) / 2, depth / 2 - 0.72, 0.48, high - low, 1.43, bone)
      frame(u, low + 0.57, depth / 2 - 0.65, 0.76, 0.96, 1.36, bone)
      frame(u, high - 0.36, depth / 2 - 0.65, 0.73, 0.73, 1.36, bone)
      if (i < n) {
        frame(u + 0.5 * step, high - 0.1, depth / 2 - 0.65, step, 0.32, 1.34, bone)
        frame(u + 0.5 * step, low + 0.22, depth / 2 - 0.65, step, 0.26, 1.34, bone)
      }
      if (big && i % 3 === 0) frame(u, 1.85, depth / 2 - 1.1, 0.42, 4.4, 0.56, limestone)
    }
    if (big) {
      frame(0, low + 0.88, depth / 2 + 0.12, width, 0.16, 0.21, bone)
      frame(0, low + 0.45, depth / 2 + 0.11, width, 0.18, 0.18, bone)
    }
    if (side === 2 || side === 0) {
      frame(0, -0.31, depth / 2 + 0.25, 14, 1.77, 2.6, limestone)
      frame(0, -0.58, depth / 2 + 0.86, 15, 1.69, 3.1, bone)
      frame(0, -1.12, depth / 2 + 1.55, 16, 2, 3.9, limestone)
      frame(0, low - 0.17, depth / 2 + 0.35, 14, 0.35, 3, '#c1ad92')
    }
  }
  f(0, high + 0.09, 0, w + 0.34, 0.58, d + 0.38, bone)
  if (big) {
    f(0, high + 1.7, 0, w - 6.1, 2.95, d - 6.1, metal, GLASS, 32)
    f(0, h - 0.42, 0, w - 5.8, 0.56, d - 5.8, bone)
  }
  f(0, h - 0.03, 0, w - 4, 0.28, d - 4, '#b8a492')
  f(0, h + 0.16, 0, w - 12, 0.18, d - 12, '#b2a092')
}

function aldrich(g: Batch, b: Building, scene: T.Group) {
  const theta = -0.925,
    frame = g.frame(b.x, b.base, b.z, theta)
  const top = Math.max(18.5, b.h),
    w = 75,
    d = 28.5,
    base = top - 12.2
  g.shell(b.p, [], b.base - 5, b.base + 3.8, '#a9a08d', limestone, WINDOWS, 1, 2.8)
  frame(0, 4.28, 0, 56, 1, 49, bone)
  frame(0, (base + 4) / 2, 0, 61, base - 4, 23, dark, GLASS, 28)
  frame(0, (base + top) / 2, 0, w - 1, top - base, d - 1, '#416579', GLASS, 42, 3)
  for (let s = 0; s < 4; s++) {
    const f = g.frame(b.x, b.base, b.z, theta + (s * Math.PI) / 2)
    const width = s % 2 ? d : w,
      depth = s % 2 ? w : d,
      n = s % 2 ? 16 : 42
    for (let i = 0; i <= n; i++) {
      const u = (width - 0.45) * (i / n - 0.5)
      f(u, (base + top) / 2, depth / 2 - 0.25, 0.38, top - base, 0.89, bone)
      if (i % 3 === 1) f(u, (4 + base) / 2, depth / 2 - 1.1, 0.62, base - 3.8, 0.62, limestone)
    }
    for (let row = 0; row <= 3; row++)
      f(0, base + ((top - base) * row) / 3, depth / 2 - 0.25, width, 0.55, 1, bone)
  }
  frame(0, top + 0.14, 0, w + 0.1, 0.31, d + 0.1, bone)
  frame(0, top + 0.32, 0, w - 0.7, 0.15, d - 0.7, '#bdb7ad')
  frame(2.5, top + 1.76, 0.8, 52, 2.8, 15, '#7d6656', LOUVER)
  frame(2.5, top + 3.24, 0.8, 52.5, 0.26, 15.4, '#a69989')
  frame(-19, top + 2.83, 11.4, 6.3, 5.1, 4.1, bone)
  const clock = canvas(256)
  clock.fillStyle = bone
  clock.fillRect(0, 0, 256, 256)
  clock.translate(128, 128)
  clock.fillStyle = '#2b3f47'
  for (let i = 0; i < 12; i++) {
    clock.fillRect(-3, -113, 6, 20)
    clock.rotate(Math.PI / 6)
  }
  clock.rotate(-0.9)
  clock.fillRect(-6, -74, 12, 83)
  clock.rotate(2.07)
  clock.fillRect(-4, -100, 8, 105)
  const map = new T.CanvasTexture(clock.canvas)
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshLambertMaterial({ map }))
  const [x, z] = local(b.x, b.z, theta)(-19, 13.49)
  mesh.rotation.y = -theta
  mesh.position.set(x, b.base + top + 2.83, z)
  scene.add(mesh)
}

function engineering(g: Batch, b: Building) {
  const theta = -0.66,
    h = clamp(b.h, 35, 42),
    f = g.frame(b.x, b.base, b.z, theta)
  f(0, -0.4, 0, 38, 7.5, 21, '#bcb5a6')
  f(0, 5, 0, 32, 7, 17, '#416578', GLASS, 15, 2)
  f(0, 4, 0, 41, 0.9, 24, bone)
  f(0, 6.6, 0, 36, 2, 20, '#bdb3a5')
  f(0, (h + 9) / 2, 0, 38, h - 9, 21, '#314c60', GLASS, 16, 6)
  for (const sign of [-1, 1]) {
    f(0, 13.6, sign * 16, 21, 30, 11, '#d2c2af')
    f(0, 28.75, sign * 16, 21.6, 0.48, 11.3, '#ded2c0')
    f(0, 29.1, sign * 16, 20, 0.27, 9.6, '#a99f93')
    const rot = theta + sign * Math.PI * 0.5
    const side = g.frame(b.x, b.base, b.z, rot)
    side(0, 19, 19, 4.4, 37.6, 0.4, '#415768', GLASS, 3, 8)
    for (const wing of [-1, 1]) {
      side(wing * 6.6, 8.82, 19, 8.8, 1, 0.9, bone)
      for (let i = 0; i <= 6; i++) side(wing * (2.1 + i * 1.42), (h + 9) / 2, 19, 0.34, h - 8, 1.64, bone)
      for (let row = 0; row < 6; row++) {
        const y = 9 + (row * (h - 9)) / 6
        side(wing * 6.34, y + 0.53, 19, 8.82, 1.24, 1.63, bone)
        side(wing * 6.34, y + 1.29, 18.79, 8.82, 0.26, 1.14, '#e2d6be')
      }
      const tr = local(b.x, b.z, rot)
      const [x1, z1] = tr(wing * 5.4, 14),
        [x2, z2] = tr(wing * 8.9, 18)
      g.rod([x1, b.base + 3, z1], [x2, b.base + 9, z2], 1.3, limestone, 4, 2.2)
    }
    const tr = local(b.x, b.z, rot)
    for (let k = 0; k < 3; k++)
      for (const dir of [-1, 1]) {
        const [x1, z1] = tr(dir * 2.05, 19.38),
          [x2, z2] = tr(-dir * 2.05, 19.38)
        g.rod([x1, b.base + h - 4.5 * k, z1], [x2, b.base + h - 4.5 * k - 4.5, z2], 0.17, '#b7b5b0', 5)
      }
  }
  f(0, h - 0.34, 0, 40, 1, 22.6, bone)
  f(0, h + 0.22, 0, 39.2, 0.2, 21.7, '#a9a6a1')
  f(-5, h + 1.25, 2, 12, 2, 8, '#868881', LOUVER)
  f(10, h + 3, 2, 0.23, 6, 0.23, metal)
}

function towers(g: Batch, b: Building) {
  const middle = b.id === 781126068
  const h = middle ? 25.7 : 26.1
  const blocks = middle
    ? [
        [329, 22.5, 49, 16.4, 0.215],
        [331, 55.2, 53, 15.8, -0.127],
        [361, 26, 20, 15, -0.13],
        [357, 56, 19, 16, 0.22],
      ]
    : [
        [-244, -604, 74, 16, -0.455],
        [-244, -575, 78, 15, -0.35],
        [-281, -595, 50, 15, 1.18],
      ]
  for (const [x, z, w, d, a] of blocks) {
    const f = g.frame(x, b.base, z, a)
    f(
      0,
      (b.h + h) * 0.5,
      0,
      w,
      h - b.h,
      d,
      middle ? '#386584' : '#6693a1',
      GLASS,
      Math.round(w / 1.9),
      middle ? 6 : 5
    )
    f(0, h + 0.16, 0, w + 1.3, 0.5, d + 1.2, bone)
    f(0, h + 0.58, 0, w - 1, 0.32, d - 1, zinc)
    for (const sign of [-1, 1]) {
      f(
        w * 0.39 * sign,
        (h + b.h) / 2,
        0,
        w * 0.19,
        h - b.h + 0.5,
        d + 0.9,
        middle ? peach : limestone,
        WINDOWS,
        Math.round(w * 0.053),
        5
      )
      for (let i = 0; i < 5; i++) {
        f(0, b.h + (i * (h - b.h)) / 5, sign * d * 0.5, w - 0.2, 0.3, 0.9, middle ? dark : bone)
      }
      for (let i = -w * 0.25; i < w * 0.3; i += 6.4)
        f(i, (h + b.h) / 2, sign * (d / 2 + 0.09), 0.36, h - b.h, 0.35, middle ? '#a9b757' : bone)
    }
  }
  if (middle) {
    const q = g.frame(344, b.base, 39, 0.05)
    q(0, 16, 0, 10, 19, 19, glass, GLASS, 5, 6)
    q(0, 25.7, 0, 11, 0.4, 20, bone)
    q(-32, 5.2, 33, 29, 0.55, 8, dark, WALL, 1, 1, 0.17)
  }
}
function special(g: Batch, b: Building) {
  const y = b.base,
    h = b.h,
    roof = y + h
  if (b.id === 781126068 || b.id === 781125197) towers(g, b)
  if (b.c === '520') {
    const f = g.frame(-354.5, y, 7.2, -0.015)
    for (const sign of [-1, 1]) {
      f(34, h / 2, sign * 10, 25, h - 0.5, 10.8, '#e2af8d', SLITS, 7, 6)
      f(46.5, h * 0.51, sign * 10, 1, h * 0.87, 10.5, glass, GLASS, 1, 5)
      f(37, h + 0.2, sign * 10, 24, 0.65, 11.5, metal)
      f(44, h + 1, sign * 10, 10, 0.4, 12.4, bone)
      f(-40, h * 0.49, sign * 20, 13, h, 34, peach, WINDOWS, 4, 6)
    }
    f(38, 5.5, 0, 18, 0.64, 12, metal)
    f(33, 2.55, 0, 0.6, 5, 9, glass, GLASS, 1, 2)
    for (let j = 0; j < b.holes.length; j++) {
      const hole = b.holes[j]
      for (let i = 0; i < hole.length; i += 2) {
        const k = (i + 2) % hole.length
        const x = hole[i],
          z = hole[i + 1],
          dx = hole[k] - x,
          dz = hole[k + 1] - z
        const a = Math.atan2(dz, dx),
          l = Math.hypot(dx, dz)
        g.box(x + dx / 2, y + h / 2, z + dz / 2, l, h, 0.15, glass, a, GLASS, Math.round(l / 2.25), 6)
      }
    }
  }
  if (b.c === '201') {
    const t = g.frame(b.x, b.base, b.z, -0.15)
    for (const sign of [-1, 1]) t(sign * 33.8, h / 2, 0, 2.5, h + 1, 20.6, limestone)
    t(0, h + 0.22, 0, 70.7, 0.62, 21, bone)
    t(0, h + 1.96, 0, 47, 3.1, 9, '#937e6b', LOUVER)
  }
  if (b.c === '113' && b.id === 157979894) {
    const t = g.frame(52, b.base, -278, 0.125)
    t(0, 11, 0, 13, 23, 12, '#4a7381', GLASS, 6, 7)
    for (const s of [-1, 1]) for (const u of [-1, 1]) t(s * 6.1, 13, 5.8 * u, 0.7, 26, 0.7, '#ac7a4f')
    t(0, 23, 0, 13.8, 0.74, 12.6, metal)
    t(0, 26, 0, 18, 0.53, 17, dark)
    for (let j = -6; j <= 6; j += 2) t(j, 25.65, 0, 0.17, 0.36, 18.3, zinc)
    g.cylinder(52, b.base + 23.15, -278, 1.83, 1.9, '#a47541', 12, 0.72)
    for (let i = -2; i <= 2; i++) {
      t(i * 4, 5.6, 7, 3.95, 1.33, 0.3, i % 2 === 0 ? navy : '#dcad41')
      t(i * 4, 4.35, 7, 3.95, 1.2, 0.3, i % 2 !== 0 ? navy : '#dcad41')
    }
  }
  if (b.c === '314' || b.c === '419' || b.c === '605' || b.c === '325') {
    const a = b.c === '314' ? -0.21 : b.c === '419' ? 0.43 : b.c === '605' ? 0.53 : -0.62
    const o = g.frame(b.x, y, b.z, a)
    const w = b.c === '605' ? 34 : 43,
      d = b.c === '605' ? 19 : 23
    const shift = b.c === '314' ? -10 : 0
    for (let i = -w / 2; i <= w / 2; i += 7) {
      for (const r of [-1, 1]) o(i + shift, h + 1, r * (d / 2 - 2), 0.22, 2.4, 0.25, dark)
      o(i + shift, h + 2.4, 0, 0.23, 0.43, d + 4, dark)
    }
    o(shift, h + 2.73, 0, w + 4, 0.34, d + 3, '#d4d4c9')
    o(shift, h + 2.97, 0, w, 0.13, d - 1, '#4d5362', SOLAR)
    if (b.c === '314') {
      o(10, h / 2, 11, 18, h, 11, glass, GLASS, 9, 6)
      o(15, h + 1.6, 11, 24, 0.45, 15, zinc)
    }
  }
  if (b.c === '901') {
    const t = g.frame(b.x, y, b.z, 0.544)
    t(-4, h * 0.62, 1, 63, h * 0.94, 57, '#e5d8bb')
    t(-4, h * 1.1, 1, 64, 0.57, 58, bone)
    t(-4, h * 1.1 + 0.36, 1, 63, 0.2, 57, '#aaa89c')
    t(28, 3.5, 1, 11, 7, 50, '#37546a', GLASS, 6, 3)
    t(30, 7.2, 1, 13, 0.48, 51, bone)
    for (let z = -21; z < 24; z += 5) t(35, 3.3, z, 0.65, 7, 0.65, limestone)
  }
  if (b.c === '1') {
    const t = g.frame(183, y, -363, 0.65)
    t(-1, h - 0.6, -3, 27, 9, 28, '#d5a47c')
    t(-1, h + 4, -3, 27.4, 0.41, 28.4, limestone)
    t(9, 4.64, 19, 28, 10, 12, '#376072', GLASS, 15, 4)
    t(10, 10, 20, 34, 0.65, 17, metal)
    t(10, 5.2, 23, 35, 0.43, 18, zinc)
  }
  if (b.c === '222') g.cylinder(409, y - 0.44, -108, 11.3, 11.4, '#d3a480', 26, 12.2)
  if (b.c === '900') g.cylinder(b.x, roof, b.z, 13, 0.4, '#e8e8df', 30)
}

function roofscape(g: Batch, b: Building, rng: () => number, angle: number) {
  const p = b.p,
    h = b.base + b.h
  const min = [Infinity, Infinity],
    max = [-Infinity, -Infinity]
  for (let i = 0; i < p.length; i++) {
    const j = i % 2
    min[j] = Math.min(min[j], p[i])
    max[j] = Math.max(max[j], p[i])
  }
  const area = (max[0] - min[0]) * (max[1] - min[1])
  if (area < 135) return
  const solar = (b.style === 'parking' || rng() < 0.31) && b.style !== 'residence'
  const anchors: XYZ[] = []
  for (let i = 0; i < Math.min(100, area / 40); i++) {
    const x = min[0] + rng() * (max[0] - min[0]),
      z = min[1] + rng() * (max[1] - min[1])
    if (!inside(x, z, p) || b.holes.some((a) => inside(x, z, a))) continue
    const r = Math.min(
      nearestOnLine(x, z, p, true).distance,
      ...b.holes.map((q) => nearestOnLine(x, z, q, true).distance)
    )
    const panel = solar && r > 6.4
    const w = panel ? Math.min(r * 1.45, 17) : 1.3 + rng() * Math.min(4.6, r)
    const d = panel ? Math.min(r * 0.9, 7.3) : 0.62 * w
    if (r < w * 0.7 + 0.3 || anchors.some((a) => Math.hypot(x - a[0], z - a[1]) < w * 0.6 + a[2])) continue
    anchors.push([x, z, 0.6 * w])
    const o = g.frame(x, h, z, angle)
    o(0.12, 0.042, 0.2, w + 0.8, 0.06, d + 0.8, '#848178')
    if (panel) {
      o(0, 0.54, 0, w, 0.26, d, '#193055', SOLAR)
      o(0, 0.18, 0, w * 0.87, 0.24, d * 0.78, metal)
    } else {
      const height = w * 0.27 + 0.12
      o(0, 0.16, 0, w + 0.1, 0.28, d + 0.1, metal)
      o(0, height * 0.5 + 0.3, 0, w, height, d, pick(rng, ['#b6b5a9', '#c0bfb7', '#acaea8']), LOUVER)
      o(0, height + 0.32, 0, w + 0.04, 0.105, d + 0.04, '#d2d4d2')
      if (w > 2.5) {
        for (const s of [-1, 1])
          g.cylinder(
            x + Math.cos(angle) * s * w * 0.24,
            h + height + 0.39,
            z + Math.sin(angle) * s * w * 0.24,
            w * 0.174,
            0.08,
            dark,
            8
          )
      }
    }
    if (anchors.length >= Math.min(16, 1 + area / 430)) break
  }
}
function ordinary(g: Batch, b: Building, detail: boolean) {
  const rng = random(b.id)
  const res = b.style === 'residence',
    parking = b.style === 'parking'
  const [wall, mat, bay = 3.4] = facade[b.c] || [
    pick(rng, palettes[b.style]),
    parking ? RIBS : b.style === 'utility' ? WALL : WINDOWS,
    res ? 3.45 : 2.95,
  ]
  const rooftop = res
    ? pick(rng, ['#9b6553', '#a06e58', '#b57d5e', '#857267', '#9f755c', '#918476'])
    : pick(rng, ['#c5bbae', '#c4bfb4', '#c2baac', '#b2afa4', '#c9c4b8', '#b7b3b0'])
  const bot = b.base - 0.26,
    top = b.base + b.h
  const level = b.h / b.levels
  const slab = detail && b.h > 10 && !res && b.style !== 'utility'
  const ground = slab && b.c !== '900' && b.c !== '901'
  g.shell(b.p, b.holes, b.base - 10, bot, shade(wall, 0.74), wall)
  g.shell(b.p, b.holes, bot, top, wall, rooftop, mat, b.levels, bay)
  let longest = 0,
    angle = 0
  const p = b.p
  if (!detail) return
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length
    const dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1],
      w = Math.hypot(dx, dz)
    if (w < 0.7) continue
    const a = Math.atan2(dz, dx),
      x = p[i] + 0.5 * dx,
      z = p[i + 1] + 0.5 * dz
    if (w > longest) {
      longest = w
      angle = a
    }
    // Local -z is the outside of a positively wound footprint.
    const f = g.frame(x, b.base, z, a)
    if (w >= 1.8) f(0, b.h + 0.11, 0, w + 0.22, 0.31, 0.43, res ? '#885844' : limestone)
    if (w < 4 || b.c === '900') continue
    if (ground && w >= 6 && b.c !== '520') {
      f(
        0,
        level * 0.47,
        -0.07,
        w - 0.18,
        level * 0.98,
        0.17,
        parking ? dark : glass,
        GLASS,
        Math.round(w / 2.7)
      )
      f(0, level, -0.3, w, 0.42, 1.11, bone)
      if (w > 11) {
        const spacing = w / Math.ceil(w / 5.6)
        for (let u = -w / 2 + 0.24; u < w / 2; u += spacing)
          f(u, level / 2 - 0.38, -0.48, 0.48, level + 0.8, 0.56, wall)
      }
    }
    if (
      parking ||
      b.c === '314' ||
      b.c === '201' ||
      b.c === '419' ||
      b.c === '605' ||
      b.c === '503' ||
      b.c === '400' ||
      b.c === '113' ||
      b.c === '520'
    ) {
      for (let j = ground ? 2 : 1; j <= b.levels; j++) {
        if (b.c === '520' && j < b.levels) continue
        f(
          0,
          j * level - 0.2,
          -0.18,
          w + 0.15,
          0.32,
          0.48,
          b.c === '520' ? metal : b.c === '113' ? dark : parking ? zinc : bone
        )
      }
    }
    if (res && b.h > 6 && w > 6 && w < 34) {
      f(0, b.h - 0.4, 0, w + 0.5, 0.22, 1, '#664e42')
    }
    if ([RIBS, CLAD].includes(mat) && !parking && w > 8) {
      const count = Math.round(w / bay)
      for (let k = 0; k <= count; k++) {
        const u = w * (k / count - 0.5)
        f(
          u,
          (b.h + level) / 2,
          -0.17,
          mat === CLAD ? 0.32 : 0.235,
          b.h - level,
          0.55,
          b.c === '611' ? pick(rng, ['#7da6a0', '#6ba5a0', '#becbb2', bone]) : bone
        )
      }
    }
    if (b.c === '113' && w >= 7)
      for (let k = 0; k < w - 1; k += 2.25)
        f(-w / 2 + k + 1, b.h * 0.71, -0.13, 2.2, 0.75, 0.24, k % 4.5 === 0 ? navy : '#e3b75b')
  }
  if (b.c !== '900' && b.c !== '901' && b.id !== 781126068 && b.id !== 781125197) roofscape(g, b, rng, angle)
}
export function createBuildings(world: Campus, material: T.Material) {
  const group = new T.Group()
  group.name = 'Architecture'
  const cells = new Map<string, Building[]>()
  for (const b of world.data.buildings) {
    const key = [Math.floor(b.x / 190), Math.floor(b.z / 190)].join(',')
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key)!.push(b)
  }
  for (const buildings of cells.values()) {
    const g = new Batch()
    for (const b of buildings) {
      if (b.c === '101' || b.c === '102') library(g, b)
      else if (b.c === '111') aldrich(g, b, group)
      else if (b.c === '303') engineering(g, b)
      else {
        ordinary(g, b, Math.hypot(b.x, b.z) < 490 || !!b.c || b.id === 781125197)
        special(g, b)
      }
    }
    const m = g.mesh(material)
    m.name = 'Buildings'
    const far = new Batch()
    for (const b of buildings) {
      const material = facade[b.c]
      const color = material?.[0] ?? palettes[b.style][0]
      far.shell(
        b.p,
        b.holes,
        b.base - 2.45,
        b.base + b.h,
        color,
        limestone,
        material?.[1] ?? WINDOWS,
        b.levels
      )
    }
    m.userData.full = m.geometry
    m.userData.far = far.geo()
    group.add(m)
  }
  return group
}
