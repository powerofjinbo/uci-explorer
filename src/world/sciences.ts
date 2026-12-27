import { Batch, GLASS, LIGHT, LOUVER, ROOF, WINDOWS, RIBS, shade, type XYZ } from './mesh'
import { physical, onAxis } from './terraces'
import { type Inscriptions, placement, pier, lobby } from './craft'
import { TAU } from './campus'

const theta = Math.atan2(physical.s, physical.c)
const at = placement(physical.x, 0, physical.z, theta)
const cream = '#eee5d3',
  bone = '#ded2bc',
  buff = '#d0b698',
  limestone = '#c4a685'
const windowTint = '#2b5968',
  coolBlue = '#3c717b'

// Each precast bay contains a shaded recess with a sloping bottom reveal.
// It is visible in profile at the head of the Physical Sciences stairs.
function rowlandFront(g: Batch, anchor: XYZ, width: number, angle: number, count: number) {
  const origin = placement(...anchor, angle),
    b = g.frame(...anchor, angle)
  const limit = width - 0.17,
    unit = limit / count
  const step = 4.19,
    y0 = 18.69
  const color = '#e4ccb1'
  const outer = width * 0.5
  b(0, y0 + step * 2, -0.61, width, step * 4, 0.282, '#775f50')
  for (let floor = 0; floor < 4; floor++) {
    const y = y0 + floor * step
    const shelf = floor === 0 ? 0.247 : 0.078
    b(0, y + 0.202, -0.235, width, 0.405, 0.592, color)
    b(0, y + step - 0.461, -0.205, width, 0.933, 0.764, color)
    b(0, y + step - 0.038, 0.158, width, 0.05, 0.066, '#a5907f')
    b(0, y + 0.273, 0.046, width, 0.125, 0.319, shade(color, 0.945))
    b(0, y + 1.85, -0.392, limit, 2.88, 0.142, windowTint, GLASS, count, 1)
    for (let i = 0; i <= count; i++) {
      const x = (i - count / 2) * unit
      const w = 0.321
      const h = y + 0.252
      const one: Parameters<typeof pier>[3] = [
        [h, w + 0.017, -0.419, 0.211],
        [h + 0.192, w, -0.419, 0.152],
        [y + 2.49, w, -0.419, 0.14],
        [y + 2.854, w + 0.038, -0.419, 0.197],
        [y + 3.197, w + 0.122, -0.419, 0.225],
        [y + 3.49, w + 0.966, -0.419, 0.205],
      ]
      pier(g, origin, x, one, color)
      if (i === count) continue
      const l = x + w * 0.5,
        r = x + unit - w * 0.5
      const a = origin(l, h + 0.061, 0.154),
        d = origin(r, h + 0.061, 0.154)
      g.quad(a, d, origin(r, y + 0.613 + shelf, -0.318), origin(l, y + 0.613 + shelf, -0.318), '#deceb7')
      g.tri(
        origin(l, h + 0.061, 0.154),
        origin(l, y + 0.613 + shelf, -0.318),
        origin(l, h + 0.067, -0.32),
        '#c6ae93'
      )
      g.tri(
        origin(r, y + 0.613 + shelf, -0.318),
        origin(r, h + 0.061, 0.154),
        origin(r, h + 0.067, -0.32),
        '#bba58d'
      )
    }
  }
  b(0, 18.565, -0.248, width + 0.311, 0.271, 0.81, '#d8bfa2')
  b(0, 35.665, -0.34, width + 0.25, 0.427, 1.25, cream)
  for (const s of [-1, 1]) b(s * outer, 27.131, -0.14, 0.337, 17.081, 0.755, '#d9bfa4')
}

function rowlandGlass(g: Batch, anchor: XYZ, width: number, angle: number, count: number) {
  const b = g.frame(...anchor, angle)
  b(0, 26.955, -0.302, width, 16.953, 0.419, coolBlue, GLASS, count, 4)
  for (let i = 0; i <= count; i++) {
    const u = (i / count - 0.5) * width
    b(u, 26.955, -0.018, i % 4 === 0 ? 0.119 : 0.057, 16.954, 0.175, i % 4 == 0 ? '#c4c4b6' : '#939a99')
  }
  for (let j = 0; j <= 4; j++) {
    const y = 18.482 + j * 4.198
    b(0, y, -0.003, width, 0.095, 0.142, '#aaafa9')
    if (j < 4) {
      b(0, y + 0.991, -0.083, width, 1.749, 0.03, '#426377')
      b(0, y + 1.862, -0.008, width, 0.072, 0.104, '#a2a7a0')
    }
  }
  b(0, 35.636, -0.22, width + 0.291, 0.584, 0.674, cream)
  for (const s of [-1, 1]) b(s * (width / 2 + 0.086), 27, -0.215, 0.272, 17.42, 0.794, '#e2ceb5')
}

export function rowland(g: Batch, text: Inscriptions) {
  const b = g.frame(physical.x, 0, physical.z, theta)
  b(-38.87, 21.27, -40.492, 53.32, 28.98, 44.036, '#cfb99e')
  b(-41.738, 21.27, -15.727, 47.584, 28.98, 5.532, '#cfb99e')
  b(-15.115, 27.038, -15.727, 5.792, 17.444, 5.532, '#cfb99e')
  for (const [u, dir] of [
    [-6.92, 1],
    [-70.61, -1],
  ]) {
    b(u, 11.05, -37.71, 9.14, 7.02, 39.98, '#c1a991', WINDOWS, 4, 2)
    b(u, 16.56, -37.71, 7.68, 4.3, 38.21, '#3e5159', GLASS, 4)
    b(u, 27.115, -37.71, 8.863, 16.92, 39.095, limestone)
    const long = u + dir * 5.041,
      angle = theta - (dir * Math.PI) / 2
    rowlandFront(g, at(long, 0, -37.71), 40.535, angle, 24)
    for (const sign of [-1, 1]) {
      const side = theta + (sign === 1 ? 0 : Math.PI)
      rowlandFront(g, at(u, 0, -37.71 + sign * 20.35), 9.955, side, 6)
      b(u, 16.461, -37.71 + sign * 19.68, 0.811, 4.254, 0.768, bone)
    }
    for (let j = -3; j <= 3; j++) b(u + dir * 4.245, 16.565, -37.71 + j * 6.403, 0.803, 4.337, 0.668, bone)
    b(u, 35.675, -37.71, 10.071, 0.229, 40.741, '#bdb9b0', ROOF)
    b(u, 18.535, -37.71, 10.48, 0.285, 41.03, bone)
  }
  for (const k of [-1, 1]) {
    const v = -37.816 + k * 27.788
    const side = k === 1 ? theta : theta + Math.PI
    const center = -38.79
    b(center, 13.926, v, 41.341, 9.522, 5.222, '#968976', WINDOWS, 14, 2)
    b(center, 26.977, v, 41.365, 17.554, 5.112, '#b9b0a1')
    rowlandGlass(g, at(center, 0, v + 3.102 * k), 41.64, side, 28)
    for (const d of [-1, 1]) {
      const u = center + 20.81 * d
      rowlandGlass(g, at(u, 0, v), 6.061, theta - d * Math.PI * 0.5, 4)
      for (let j = 0; j < 3; j++)
        b(u - d * (0.6 + j * 6.47), 16.403, v + k * 2.657, 0.709, 4.102, 0.707, '#dbceb2')
      if (k === 1 && d === 1) {
        // The exposed stair turns east under this knee of the upper block.
        b(u + 2.8 * d, 27.121, v - 5.388 * k, 5.55, 17.284, 5.277, '#dac5a6')
        b(u + 2.8 * d, 13.781, -18.636, 5.55, 9.477, 0.767, '#bcac8e')
        b(u + 2.8 * d, 18.54, -15.351, 5.641, 0.28, 5.814, '#e9d9b7')
        b(u + 2.8 * d, 18.349, -16.263, 0.295, 0.162, 0.295, '#fff1c4', LIGHT)
        lobby(g, at, theta, u + 2.8 * d, 14.649, -18.09, 2.132, 2.58, 2)
      } else b(u + 2.8 * d, 22.481, v - 5.388 * k, 5.55, 26.568, 5.277, '#dac5a6')
      b(u + 2.8 * d, 35.8, v - 5.388 * k, 5.63, 0.328, 5.349, '#dbc7ad')
      for (let j = d === 1 && k === 1 ? 1 : 0; j < 5; j++)
        b(u + d * 2.809, 16.431 + j * 4.164, v - 2.738 * k, 5.626, 0.042, 0.051, '#bea788')
    }
    b(center, 18.416, v, 42.358, 0.307, 6.521, '#d9c3a6')
    b(center, 35.735, v, 41.553, 0.227, 6.148, '#aba9a4', ROOF)
  }
  // High mechanical spine, rows of exhaust flues and two parallel catwalks.
  b(-39.034, 35.839, -37.68, 52.68, 0.284, 46.78, '#b4afa0', ROOF)
  b(-39.038, 38.116, -37.68, 57.45, 4.214, 13.64, '#81796d', LOUVER)
  b(-39.038, 40.297, -37.68, 57.75, 0.242, 13.924, '#aca797')
  for (let i = -2; i <= 2; i++) {
    const u = -39.041 + 8.29 * i
    b(u, 37.392, -47.822, 7.43, 2.502, 3.9, '#b8aea0', LOUVER)
    b(u, 37.131, -26.2, 7.42, 1.672, 3.42, '#bdb9b1', LOUVER)
    for (const s of [-1, 1]) {
      const [x, z] = onAxis(physical, u + s * 1.512, -47.909)
      g.cylinder(x, 38.62, z, 0.402, 2.011, '#827c6f', 10, 0.275)
      g.cylinder(x, 40.554, z, 0.297, 0.247, '#abaaa2', 12, 0.353)
      g.cylinder(x, 40.799, z, 0.267, 0.022, '#343930', 12)
    }
  }
  // Entry podium projects out beyond the upper block at the fountain.
  b(-6.57, 14.233, -17.229, 13.261, 0.794, 4.765, cream)
  b(-6.57, 14.694, -14.82, 13.399, 0.331, 0.394, '#ede0ce')
  b(-6.57, 14.964, -14.83, 13.339, 0.178, 0.37, '#a59c89')
  b(-6.57, 15.556, -14.865, 13.407, 0.157, 0.381, cream)
  for (let i = 0; i <= 8; i++) b(-13.01 + 1.624 * i, 15.273, -14.865, 0.141, 0.69, 0.251, bone)
  b(-7.296, 14.57, -14.554, 7.982, 0.568, 0.093, cream)
  text.put(at(-7.296, 14.57, -14.496), theta, 'ROWLAND HALL', 4.283, 0.369, '#3f3c32')
  for (const u of [-11.85, -4.279]) {
    pier(
      g,
      at,
      u,
      [
        [8.08, 0.838, -18.073, -17.259],
        [12.819, 0.813, -18.073, -17.259],
        [13.887, 1.289, -18.073, -16.606],
      ],
      bone
    )
    b(u, 13.748, -16.017, 0.56, 0.074, 0.256, '#ffeed3', LIGHT)
  }
  lobby(g, at, theta, -7.336, 14.651, -18.244, 4.816, 2.747, 4)
  b(-6.971, 11.547, -18.157, 9.525, 4.546, 0.265, '#403d34', LOUVER)
  // Screened lower lobby beneath the glass addition.
  b(-39.16, 16.451, -7.536, 39.803, 3.853, 0.367, '#324c53', GLASS, 21)
  lobby(g, at, theta, -33.224, 14.655, -7.228, 4.784, 2.712, 4)
  for (const u of [-23.93, -40.72, -53.392]) {
    b(u, 17.625, -6.676, 5.888, 0.142, 1.096, '#806a57')
    for (let i = -3; i <= 3; i++) b(u + i * 0.75, 17.402, -6.85, 0.066, 0.409, 0.854, '#68655b')
  }
}

function frieze(
  g: Batch,
  anchor: XYZ,
  side: number,
  width: number,
  start: number,
  top: number,
  count: number,
  pitch: number
) {
  const b = g.frame(...anchor, side),
    span = width / count
  const height = (top - start) / pitch
  const brick = '#b59677'
  b(0, (top + start) * 0.5, -0.319, width, top - start, 0.841, brick)
  for (let j = 0; j < pitch; j++) {
    const y = start + j * height
    b(0, y + 0.155, 0.074, width + 0.332, 0.897, 0.376, '#e6d5b6')
    b(0, y + 0.666, 0.213, width + 0.157, 0.049, 0.087, '#937656')
    for (let i = 0; i < count; i++) {
      const u = span * (i + 0.5) - width / 2
      b(u, y + height * 0.553, 0.075, span * 0.649, 1.891, 0.208, '#795f4d')
      b(u, y + height * 0.553, 0.183, span * 0.586, 1.574, 0.109, '#326573', GLASS, 2)
      for (const s of [-1, 1]) {
        b(u + s * span * 0.309, y + height * 0.551, 0.251, 0.118, 1.878, 0.271, limestone)
        b(u, y + height * 0.553 + s * 0.893, 0.239, span * 0.655, 0.157, 0.342, bone)
      }
      b(u - span / 2, y + height * 0.5, 0.113, 0.047, height, 0.053, '#8e735c')
    }
  }
  b(0, top - 0.433, 0.115, width + 0.586, 1.08, 0.469, cream)
  b(0, top + 0.126, 0.176, width + 0.676, 0.123, 0.515, '#b6a99a')
}

function reinesRotunda(g: Batch, text: Inscriptions) {
  const center = at(-43.612, 0, 42.969)
  const [x, , z] = center
  const radius = 13.038
  const from = placement(x, 0, z, theta)
  const point = (angle: number, r: number, y: number) => from(Math.cos(angle) * r, y, Math.sin(angle) * r)
  const cells = 56
  // Radiating piers turn with each glass panel. At the base they disappear
  // into the much larger circular entrance portico.
  g.cylinder(x, 10.116, z, 11.78, 10.346, '#20343b', 48)
  for (let i = 0; i < cells; i++) {
    const a = (i * TAU) / cells,
      h = TAU / (cells * 2)
    if (a < 2.426 || a > 5.227) continue
    const chord = 2 * radius * Math.sin(h)
    const yaw = theta + a - Math.PI * 0.5
    const b = g.frame(...point(a, radius, 0), yaw)
    b(0, 28.559, -0.501, chord + 0.086, 15.174, 0.487, '#467080', GLASS, 1, 3)
    b(0, 17.373, -1.159, chord + 0.068, 5.651, 0.525, '#436472', GLASS, 1, 2)
    for (let j = 0; j < 3; j++) {
      const y = 21.081 + 4.955 * j
      b(0, y + 0.282, -0.08, chord + 0.114, 1.37, 0.98, j === 0 ? limestone : cream)
      b(0, y + 3.831, -0.194, chord + 0.067, 0.103, 0.207, '#837e6b')
      b(-chord * 0.5, y + 2.69, 0.013, 0.302, 3.642, 1.001, '#e7d8ba')
      b(-chord * 0.5, y + 4.572, -0.081, 0.354, 0.322, 1.044, cream)
    }
    b(0, 35.604, -0.071, chord + 0.199, 1.331, 1.146, '#f3e7d1')
    b(0, 36.303, 0.018, chord + 0.156, 0.164, 1.198, '#c9c0b2')
    if (i % 5 === 1) b(0, 17.286, -1, 0.282, 5.42, 0.434, '#373c37')
  }
  g.cylinder(x, 19.552, z, 12.319, 16.539, buff, 56)
  g.cylinder(x, 35.994, z, 13.1, 0.342, '#beb3a0', 56)
  g.cylinder(x, 36.248, z, 5.725, 3.287, '#8d8679', 36, 5.703, LOUVER)
  g.cylinder(x, 39.485, z, 5.83, 0.331, '#bdad99', 48)
  for (let i = 0; i < 30; i++) {
    const a = 2.695 + i * 0.068,
      b = a + 0.068
    const q = (angle: number, y: number) => point(angle, 21.224, y)
    g.quad(q(a, 19.162), q(a, 20.294), q(b, 20.294), q(b, 19.162), cream)
    g.quad(q(a, 20.283), point(a, 12.31, 21.949), point(b, 12.31, 21.949), q(b, 20.283), '#7f4840')
    g.quad(q(b, 19.165), point(b, 11.311, 19.622), point(a, 11.311, 19.622), q(a, 19.165), '#b5a182')
    const yaw = theta + (a + b) * 0.5 - Math.PI * 0.5
    if (i % 5 === 0) {
      const post = g.frame(...point(a, 20.666, 0), theta + a - Math.PI * 0.5)
      post(0, 16.545, 0, 0.759, 5.443, 0.794, '#ebe0c9')
      post(0, 14.686, 0, 0.848, 0.272, 0.842, limestone)
    }
    if (i % 2 === 0) g.frame(...point(a, 16.884, 0), yaw)(0, 19.369, 0, 0.284, 0.058, 0.284, '#fff5cb', LIGHT)
    g.rod(q(a, 20.31), point(a, 12.31, 21.974), 0.029, '#9a5c4b', 5)
  }
  const front = 3.855
  const pos = point(front, 21.352, 0)
  const angle = theta + front - Math.PI * 0.5
  const sign = g.frame(...pos, angle)
  sign(0, 19.728, -0.174, 8.257, 1.107, 0.521, cream)
  text.put(
    placement(...pos, angle)(0, 19.731, 0.101),
    angle,
    'FREDERICK REINES HALL',
    6.406,
    0.453,
    '#4b4135'
  )
  const p = point(front, 12.194, 0)
  lobby(g, placement(...p, angle), angle, 0, 14.651, 0.146, 5.84, 2.782, 4)
}

export function reines(g: Batch, text: Inscriptions) {
  const b = g.frame(physical.x, 0, physical.z, theta)
  b(-19.65, 22.473, 32.495, 37.66, 27.293, 21.05, buff)
  b(3.08, 22.473, 35.782, 9.571, 27.33, 13.678, '#c3a384')
  b(3.378, 23.41, 29.281, 6.531, 25.478, 4.544, '#b69a74', RIBS, 3, 5)
  b(5.971, 22.713, 33.901, 4.142, 26.807, 5.348, '#ccb08c')
  b(-22.58, 22.671, 37.185, 40.019, 26.78, 11.719, '#c7a677')
  b(-19.72, 14.361, 21.857, 37.874, 9.547, 1.513, '#2f515a', GLASS, 23, 2)
  for (let i = 0; i < 7; i++) {
    const u = -37.211 + i * 5.723
    b(u, 14.637, 21.027, 0.72, 10.433, 1.192, '#e7d9bc')
    b(u, 10.666, 20.857, 0.778, 1.411, 1.554, buff)
    b(u, 18.959, 20.595, 1.81, 0.13, 0.34, '#fff0ba', LIGHT)
  }
  frieze(g, at(-38.72, 0, 26.631), theta + Math.PI * 0.5, 10.132, 19.564, 36.154, 3, 4)
  b(-38.722, 17.104, 26.718, 0.33, 4.892, 9.92, '#44616b', GLASS, 1, 1)
  frieze(g, at(-19.693, 0, 21.744), theta + Math.PI, 37.611, 19.522, 36.151, 10, 4)
  frieze(g, at(-20.638, 0, 43.068), theta, 36.109, 14.824, 36.185, 9, 5)
  frieze(g, at(7.727, 0, 36.478), theta - Math.PI / 2, 13.433, 14.669, 36.136, 4, 5)
  b(-19.65, 36.21, 32.418, 38.37, 0.268, 21.75, '#bcb39c', ROOF)
  b(3.124, 36.173, 35.714, 9.548, 0.311, 14.213, '#b8af9d', ROOF)
  b(-20.65, 38.039, 32.266, 20.623, 3.543, 15.121, '#978872', LOUVER)
  b(-20.65, 39.887, 32.266, 20.983, 0.178, 15.526, '#bab5a9')
  for (const i of [-1, 0, 1]) {
    const u = -20.65 + i * 5.7
    b(u, 40.149, 34.364, 2.647, 0.508, 5.402, '#ada999', LOUVER)
    b(u, 40.478, 34.364, 2.663, 0.185, 5.406, bone)
  }
  // Low return facing the park is below the roof of the main lab wing.
  b(-2.414, 13.081, 56.343, 21.153, 10.806, 26.513, '#b99872', WINDOWS, 6, 2)
  b(-2.414, 18.593, 56.343, 21.599, 0.276, 26.912, '#b5aca3', ROOF)
  b(-2.414, 18.724, 69.612, 21.709, 0.67, 0.308, bone)
  for (let i = 0; i < 6; i++) b(-12.721 + i * 4.105, 13.874, 69.666, 0.419, 9.312, 0.719, limestone)
  const wing = at(-53.809, 0, 68.084)
  const ang = theta - 0.1658
  const w = placement(...wing, ang),
    f = g.frame(...wing, ang)
  f(0, 20.222, 0, 31.5, 23.636, 36.158, '#bd9a72')
  f(11.208, 20.485, 0.973, 10.869, 22.97, 41.814, buff, WINDOWS, 3, 5)
  for (const r of [-1, 1]) {
    frieze(g, w(r * 15.918, 0, 0), ang - (r * Math.PI) / 2, 36.688, 14.361, 32.027, 10, 4)
    frieze(g, w(0, 0, 18.159 * r), ang + (r > 0 ? 0 : Math.PI), 31.904, 14.403, 32.041, 9, 4)
  }
  f(0, 32.17, 0, 32.24, 0.28, 36.397, '#bbb2a3', ROOF)
  f(-0.661, 33.928, -6.52, 15.731, 3.415, 12.57, '#9c8c76', LOUVER)
  f(-0.661, 35.723, -6.52, 15.979, 0.24, 12.823, '#b9afa0')
  reinesRotunda(g, text)
}
