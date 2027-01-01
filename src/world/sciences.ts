import { Batch, GLASS, LIGHT, LOUVER, ROOF, WINDOWS, RIBS, type XYZ } from './mesh'
import { physical } from './terraces'
import { type Inscriptions, placement, lobby } from './craft'
import { TAU } from './campus'

const theta = Math.atan2(physical.s, physical.c)
const at = placement(physical.x, 0, physical.z, theta)
const cream = '#eee5d3',
  bone = '#ded2bc',
  buff = '#d0b698',
  limestone = '#c4a685'
export {rowland} from './rowland'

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
