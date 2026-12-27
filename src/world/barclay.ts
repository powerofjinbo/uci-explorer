import { Batch, GLASS, LIGHT, LOUVER, WOOD, ROOF, shade, FOYER, UPLIT } from './mesh'
import { type Inscriptions, placement } from './craft'
import { theatre, barAngle, barVia, barGrade, barColumns, gateway, via } from './terraces'

const bone = '#dac2a9',
  rose = '#ba9186',
  umber = '#866052',
  cap = '#d5b298',
  brick = '#b8806c'
const bronze = '#584437',
  slate = '#3d4149',
  black = '#24272c',
  steel = '#939a98',
  silver = '#c4c1b4',
  copper = '#937352'
const welcome = '#e9d7b6',
  gold = '#ebd595',
  chair = '#7c5946',
  paint = '#e1d6c1'
const house = Math.atan2(gateway.s, gateway.c)
const f = placement(theatre.x, 0, theatre.z, barAngle)
const h = placement(gateway.x, 0, gateway.z, house)
const base = barGrade[2]

const auditorium = [
  [385.766, -74.554],
  [413.472, -74.428],
  [413.366, -50.19],
  [411.294, -47.779],
  [406.422, -47.773],
  [404.817, -46.339],
  [394.052, -46.389],
  [392.406, -47.944],
  [387.982, -47.966],
  [385.721, -50.232],
]
const pit = [
  [376.16, -94.67],
  [384.452, -94.67],
  [384.452, -110.491],
  [414.78, -110.491],
  [414.78, -99.967],
  [426.295, -99.901],
  [426.192, -46.882],
  [419.244, -46.822],
  [399.159, -46.838],
  [379.428, -46.988],
  [370.944, -47.077],
  [370.812, -62.513],
  [376.129, -62.625],
]
const baseWing = [
  [376.16, -94.67],
  [384.452, -94.67],
  [384.452, -110.491],
  [414.78, -110.491],
  [414.78, -99.967],
  [426.295, -99.901],
  [426.192, -46.882],
  [419.244, -46.822],
  [399.159, -51.288],
  [379.428, -46.988],
  [370.944, -47.077],
  [370.812, -62.513],
  [376.129, -62.625],
]

function theatreHouse(g: Batch, detail: boolean) {
  const b = g.frame(gateway.x, 0, gateway.z, house)
  const body = auditorium.flatMap(([u, v]) => via(u, v))
  const side = baseWing.flatMap(([u, v]) => via(u, v))
  g.shell(side, [], -8.5, 1.863, rose, cap)
  g.shell(body, [], -1.453, 16.832, bone, cap, UPLIT)
  b(399.588, 10.677, -81.804, 29.838, 19.534, 15.435, rose)
  b(399.588, 20.379, -81.804, 29.799, 0.176, 15.433, putty, ROOF)
  b(407.689, 3.642, -99.697, 14.117, 4.027, 20.792, brick)
  b(416.602, 2.667, -78.509, 3.102, 2.161, 19.652, rose)
  b(390.529, 3.508, -91.963, 20.809, 4.393, 5.36, rose)
  b(384.879, 3.686, -84.755, 1.728, 4.044, 19.384, cap)
  b(416.897, 2.78, -70.723, 5.316, 2.477, 9.991, brick)
  b(378.989, 2.85, -68.492, 6.02, 2.659, 11.254, brick)
  for (let i = 0; i < auditorium.length; i++) {
    const [u, v] = auditorium[i],
      [x, z] = auditorium[(i + 1) % auditorium.length]
    const rot = Math.atan2(z - v, x - u),
      l = Math.hypot(z - v, x - u)
    const frame = g.frame(...h((u + x) * 0.5, 0, (v + z) * 0.5), house + rot)
    frame(0, 17.181, 0, l + 0.148, 0.713, 0.217, cap)
    if (!detail) continue
    frame(0, 17.544, 0, l + 0.276, 0.087, 0.304, putty)
    for (let j = 0; j < 5; j++) {
      const y = 3.421 + 3.197 * j
      frame(0, y, -0.023, l + 0.042, 0.071, 0.086, shade(bone, 0.573))
      frame(0, y + 0.049, -0.031, l + 0.048, 0.046, 0.095, '#eed5b2')
    }
    const count = Math.ceil(l / 3.155)
    for (let j = 1; j < count; j++)
      frame(l * (j / count - 0.5), 10.017, -0.008, 0.028, 13.568, 0.025, '#a67e67')
  }
  for (const s of [-1, 1]) {
    b(399.588 + s * 14.817, 20.703, -81.804, 0.239, 0.721, 15.458, rose)
    b(399.588, 20.703, -81.804 + s * 7.622, 29.769, 0.728, 0.197, rose)
  }
  if (!detail) return
  for (const [i, [u, v]] of pit.entries()) {
    const [x, z] = pit[(i + 1) % pit.length]
    const frame = g.frame(...h((u + x) * 0.5, 0, (v + z) * 0.5), house + Math.atan2(z - v, x - u))
    const l = Math.hypot(z - v, x - u)
    frame(0, 1.923, 0, l + 0.073, 0.372, 0.143, cap)
    frame(0, 2.126, 0, l + 0.119, 0.044, 0.184, putty)
  }
  for (let i = 0; i < 7; i++) {
    const v = -92.812 + i * 3.167
    b(426.307, 0.536, v, 0.171, 1.86, 2.528, shade(brick, 0.766), LOUVER)
  }
  for (const u of [406.298, 411.614]) {
    b(u, 6.796, -103.1, 3.924, 2.385, 4.109, '#9b9080', LOUVER)
    b(u, 8.021, -103.1, 4.052, 0.143, 4.312, steel)
  }
  b(399.588, 20.802, -87.55, 13.236, 0.578, 1.066, '#a8a296')
  for (const i of [-1, 1]) {
    b(399.588 + i * 14.93, 10.101, -81.804, 0.078, 19.671, 0.07, umber)
  }
}
const putty = '#bfad9c'
// A second-storey walkway, timber-lined walls, a switchback stair and
// counters are visible through both faces of the glass lobby. They are
// stage scenery inferred from exterior views, not a navigable floor plan.
function foyer(g: Batch) {
  const b = g.frame(theatre.x, 0, theatre.z, barAngle)
  b(0.24, base - 0.11, -7.61, 25.382, 0.222, 9.723, '#c7b99e', FOYER)
  b(8.166, base - 0.119, -16.631, 9.462, 0.233, 22.891, '#c7b99e', FOYER)
  b(0.235, 2.022, -5.769, 25.402, 0.343, 6.068, paint, FOYER)
  b(9.832, 2.019, -17.216, 6.173, 0.337, 20.981, paint, FOYER)
  b(0.235, 6.083, -5.762, 25.402, 0.221, 6.061, paint, FOYER)
  b(9.832, 6.072, -17.216, 6.173, 0.228, 20.981, paint, FOYER)
  // Timber back wall, service desk and framed prints.
  b(-2.096, 1.954, -8.938, 20.633, 8.262, 0.253, '#be9f7d', FOYER)
  b(6.807, 1.951, -17.808, 0.183, 8.328, 18.756, '#c3a886', FOYER)
  for (let j = 0; j < 36; j++) b(-11.579 + j * 0.484, 2.226, -8.781, 0.114, 7.818, 0.086, '#9e7753', WOOD)
  for (let j = 0; j < 3; j++) {
    const x = 1.223 + j * 2.257
    b(x, -0.967, -8.667, 1.995, 2.238, 0.134, '#493931')
    b(x, -0.96, -8.596, 1.808, 2.174, 0.064, black)
    b(x, 4.128, -8.582, 1.267, 1.923, 0.136, black)
    b(x, 4.128, -8.502, 1.176, 1.826, 0.038, ['#527982', '#c28d58', '#905843'][j], FOYER)
    b(x + 0.053, 4.334, -8.476, 0.674, 0.928, 0.012, '#efe3be', FOYER)
  }
  b(-6.561, base + 0.578, -5.363, 6.528, 1.115, 1.069, '#966d53', WOOD)
  b(-6.561, base + 1.146, -5.363, 6.686, 0.108, 1.218, '#c0af9f', FOYER)
  for (let i = 0; i < 3; i++) {
    b(-8.513 + i * 1.86, base + 1.399, -5.242, 0.432, 0.29, 0.097, slate)
    b(-8.513 + i * 1.86, base + 1.232, -5.242, 0.079, 0.166, 0.079, black)
  }
  for (const [x, z] of [
    [4.52, -4.69],
    [10.77, -7.615],
    [10.77, -18.317],
    [10.77, -22.309],
  ]) {
    b(x, base + 0.253, z, 1.914, 0.476, 0.832, chair, FOYER)
    b(x, base + 0.661, z - 0.313, 1.914, 0.45, 0.218, chair)
    for (const k of [-1, 1]) b(x + 0.901 * k, base + 0.618, z, 0.132, 0.282, 0.819, chair)
  }
  for (const y of [1.836, 5.912]) {
    for (let x = -10.99; x < 12.38; x += 3.128)
      for (const z of [-3.818, -6.798]) {
        g.cylinder(...f(x, y - 0.018, z), 0.153, 0.033, '#d4ccba', 10, 0.17)
        b(x, y - 0.045, z, 0.194, 0.028, 0.194, '#fff4c9', LIGHT)
      }
    for (let z = -10.1; z >= -26; z -= 3.02) b(10.331, y - 0.043, z, 0.988, 0.039, 0.148, gold, LIGHT)
  }
  // Further stairs are glimpsed above the mezzanine.
  for (let i = 0; i < 14; i++) {
    b(-9.849 + i * 0.397, 2.212 + 0.171 * i, -5.777, 0.406, 0.158, 1.749, '#c5b89f', FOYER)
    b(8.53, 2.205 + 0.171 * i, -17.504 + i * 0.418, 1.73, 0.181, 0.432, '#b1a89b', FOYER)
    if (i % 2 === 1) continue
    b(-9.812 + i * 0.397, 2.746 + 0.171 * i, -4.897, 0.037, 1.053, 0.037, steel)
    b(9.391, 2.741 + 0.171 * i, -17.504 + i * 0.418, 0.035, 1.073, 0.035, steel)
  }
  g.rod(f(-9.879, 3.246, -4.891), f(-4.416, 5.61, -4.891), 0.036, black, 6)
  g.rod(f(9.398, 3.246, -17.515), f(9.398, 5.59, -11.797), 0.036, black, 6)
}

function windows(g: Batch, row: 0 | 1, panes?: Batch, text?: Inscriptions) {
  const loc = row ? f(12.849, 0, -2.834) : f(-12.435, 0, -2.834)
  const theta = barAngle - row * Math.PI * 0.5
  const b = g.frame(...loc, theta)
  const p = placement(...loc, theta)
  const width = row ? 25.285 : 25.284
  const q = width / 4
  // Exposed header and the lower edge of an overhanging canopy.
  b(width * 0.5, 6.743, -0.161, width + 0.318, 1.472, 0.805, slate)
  b(width * 0.5, 7.477, -0.127, width + 0.426, 0.079, 0.916, shade(black, 0.87))
  b(width * 0.5, 6.073, -0.128, width + 0.408, 0.138, 0.876, black)
  b(width * 0.5, 2.113, 0.814, width + 0.386, 0.689, 2.384, black)
  b(width * 0.5, 2.468, 1.437, width + 0.515, 0.094, 2.781, steel)
  b(width * 0.5, 1.679, 1.447, width + 0.451, 0.108, 2.786, '#736d65', FOYER)
  b(width * 0.5, 1.974, 2.826, width + 0.281, 0.572, 0.157, silver)
  b(width * 0.5, 2.335, 2.825, width + 0.276, 0.169, 0.154, slate)
  b(width * 0.5, 2.917, 0.115, width + 0.385, 0.982, 0.406, black)
  b(width * 0.5, 3.416, 0.122, width + 0.415, 0.093, 0.428, slate)
  b(width * 0.5, 2.652, 0.327, width + 0.361, 0.058, 0.203, slate)
  // Register a separate glass plane for each side of the lobby.
  for (const [bottom, top] of [
    [base + 0.061, 1.767],
    [3.457, 6.026],
  ]) {
    const plane = panes ?? g
    plane.quad(
      p(width, bottom, 0.014),
      p(width, top, 0.014),
      p(0, top, 0.014),
      p(0, bottom, 0.014),
      insideGlass,
      GLASS,
      4
    )
  }
  if (text) {
    text.put(p(width * 0.505, 2.976, 0.367), theta, 'IRVINE BARCLAY THEATRE', 8.386, 0.492, '#ead6a2')
    for (let i = 0; i <= 16; i++) {
      const x = i * q * 0.25
      b(x, 1.911, 0.025, 0.052, 8.008, 0.093, black)
      if (i % 4 === 0) {
        b(x, 2.146, 0.063, 0.383, 8.528, 0.376, black)
        b(x, 1.785, 1.405, 0.142, 0.091, 2.446, black)
        continue
      }
      b(x, 1.63, 1.375, 0.087, 0.109, 2.682, '#746c62')
      b(x, 1.589, 1.468, 0.148, 0.036, 0.142, welcome, LIGHT)
    }
    for (const y of [0.362, 0.93, 1.338, 5.799, 6.268, 6.917]) {
      b(width * 0.5, y, y > 6 ? 0.247 : 0.061, width, 0.056, 0.048, black)
    }
    for (let i = 0; i < 8; i++) {
      const x = ((i + 0.5) * width) / 8
      g.rod(p(x, 2.631, 0.292), p(x, 2.373, 2.789), 0.039, black, 8)
    }
    if (!row)
      for (const x of [q * 1.931, q * 2.285]) {
        for (const s of [-1, 1]) {
          b(x + s * 0.946, base + 1.199, 0.119, 0.081, 2.412, 0.144, bronze)
          b(x + s * 0.021, base + 1.199, 0.092, 0.031, 2.412, 0.109, copper)
          b(x + s * 0.456, base + 0.102, 0.094, 0.88, 0.154, 0.131, bronze)
          b(x + s * 0.456, base + 1.863, 0.114, 0.174, 0.296, 0.112, '#ede1bf')
          b(x + s * 0.155, base + 1.15, 0.272, 0.036, 0.772, 0.036, '#d6b36e')
          for (const j of [1, 1.364]) b(x + s * 0.155, base + j, 0.203, 0.032, 0.04, 0.133, copper)
        }
        b(x, base + 2.412, 0.117, 1.932, 0.134, 0.133, bronze)
      }
  }
}
const insideGlass = '#375054'
export function barclay(g: Batch, text?: Inscriptions, film?: Batch) {
  const detail = !!text
  theatreHouse(g, detail)
  const b = g.frame(theatre.x, 0, theatre.z, barAngle)
  // A triangular cast roof sits over the double-height glass wedge.
  const tri = [
    [-12.46, -2.84],
    [12.85, -28.12],
    [12.85, -2.84],
  ].flatMap(([u, v]) => barVia(u, v))
  g.shell(tri, [], 6.495, 7.048, slate, '#90887b')
  const rear = g.frame(gateway.x, 0, gateway.z, house)
  rear(399.563, 6.422, -51.272, 38.087, 1.229, 9.197, slate, ROOF)
  rear(380.852, 4.161, -51.619, 2.983, 4.492, 9.372, brick)
  rear(417.786, 4.178, -51.583, 2.706, 4.502, 9.356, brick)
  for (let i = 0; i <= 1; i++) windows(g, i as 0 | 1, film, text)
  b(14.207, 1.971, -1.481, 3.076, 0.597, 2.864, silver)
  b(14.207, 2.337, -1.481, 3.13, 0.169, 2.898, slate)
  b(14.207, 2.435, -1.421, 2.777, 0.043, 2.539, black)
  b(14.197, 1.679, -1.458, 3.045, 0.102, 2.877, paint, FOYER)
  b(12.819, 2.864, -2.723, 0.491, 1.157, 0.487, black)
  for (const u of barColumns) {
    g.cylinder(...f(u, base - 0.21, -0.249), 0.128, 3.952, steel, detail ? 12 : 5, 0.132)
    if (detail) {
      g.cylinder(...f(u, base - 0.076, -0.249), 0.156, 0.277, slate, 10)
      g.cylinder(...f(u, 1.375, -0.249), 0.159, 0.309, silver, 10, 0.196)
    }
  }
  for (const z of [-6.972, -13.724, -20.477, -27.21]) {
    g.cylinder(...f(15.061, base - 0.641, z), 0.139, 4.577, steel, detail ? 12 : 5)
  }
  if (!text) return
  foyer(g)
  // Box office and an original, abstract poster in the small street-side lightbox.
  const [x, , z] = h(375.693, 0, -46.844)
  const k = g.frame(x, 0, z, house),
    p = placement(x, 0, z, house)
  k(0, 0.189, 0.032, 6.66, 3.519, 0.172, umber)
  k(-0.341, 0.246, 0.123, 5.529, 3.026, 0.145, '#375952', FOYER)
  k(0.481, 0.139, 0.21, 3.977, 2.42, 0.046, '#bb7d51', FOYER)
  for (let i = 0; i < 10; i++) {
    const a = -2.435 + i * 0.465
    const color = ['#a8c3ad', '#edb55a', '#d48246', '#b66064', '#276b6d'][i % 5]
    g.quad(
      p(a, -0.929, 0.246),
      p(a + 0.321, 1.331, 0.246),
      p(a - 0.133, 1.219, 0.246),
      p(a - 0.418, -0.677, 0.246),
      color,
      FOYER
    )
  }
  text.put(p(-0.687, 0.371, 0.257), house, 'Barclay', 3.833, 0.743, '#fff6db')
  k(3.477, 0.067, 0.182, 1.295, 1.119, 0.091, slate)
  k(3.477, 0.067, 0.238, 1.145, 0.984, 0.021, gold, LIGHT)
  text.put(p(3.477, 0.095, 0.257), house, 'BOX OFFICE', 1.014, 0.137, '#3c4d5d')
}
