import { gateway, via } from './terraces'
import { round, runs } from './watsonSite'
import { plantings, roseU, roseV } from './roseLayout'

// Local plan at the Watson Bridge landings. The apron follows Campus
// Drive on its west side and bends around the shops on the east.
export const waiting = [-4.201, 12.643]
export const curb = (v: number) => 470.177 - 0.017 * v
export const bay = (v: number) => 473.917 - 0.017 * v
export const hedged: [number, number, number, number, number, number][] = [
  [478.462, -18.33, 478.414, -12.72, 1.31, 0.84],
  [478.484, -12.752, 480.28, -10.334, 1.27, 0.84],
  [480.268, -10.349, 484.186, -9.592, 1.32, 0.83],
  [484.226, -9.549, 496.861, -9.274, 1.231, 0.83],
  [499.212, -9.28, 510.292, -9.087, 1.167, 0.821],
  [475.743, 23.616, 475.674, 28.413, 1.142, 0.751],
  [475.686, 28.442, 480.02, 33.12, 1.199, 0.739],
  [482.731, 33.927, 482.669, 47.85, 0.723, 0.813],
  [494.183, 24.987, 495.667, 24.981, 0.662, 0.708],
  [492.278, 5.911, 494.77, 10.019, 0.984, 0.656],
  [494.77, 10.019, 494.682, 17.182, 0.975, 0.679],
  [494.68, 17.182, 492.208, 20.209, 0.942, 0.658],
  [477.084, 18.02, 476.502, 11.888, 1.062, 0.642],
  [476.525, 11.888, 478.984, 6.94, 1.029, 0.636],
  [403.138, -1.614, 414.862, -1.556, 1.563, 0.84],
  [403.138, 4.513, 414.857, 4.56, 1.558, 0.844],
]
export const pots = [
  [492.3, 4.796],
  [492.322, 0.139],
  [493.57, 19.562],
  [481.427, 26.231],
  [488.452, -2.682],
]
export const streetTrees = [
  [495.413, -5.676],
  [493.13, -6.918],
  [489.833, -6.819],
  [495.94, 16.783],
  [489.087, 23.111],
]
export const lanterns = [
  [476.025, 5.076],
  [494.931, -1.089],
  [495.643, 11.731],
  [481.749, 28.269],
  [476.082, -8.771],
]
export const cafe = [
  [485.921, 28.721],
  [483.714, 30.961],
  [488.175, 26.47],
  [490.442, 24.181],
]
export const stopSigns = [
  [471.156, -1.134],
  [470.916, 16.227],
]
export const recycling = [
  [473.38, -8.232],
  [473.331, 17.073],
]
export function centreBlocks(block: (x: number, z: number, r: number, a?: number, b?: number) => void) {
  for (const [u, v] of streetTrees) block(...via(u, v), 0.14)
  for (const [u, v] of pots) block(...via(u, v), 0.371)
  for (const [u, v] of cafe) block(...via(u, v), 0.854)
  for (const [u, v] of stopSigns) block(...via(u, v), 0.086)
  for (const [u, v] of recycling) block(...via(u, v - 0.336), 0.331, ...via(u, v + 0.336))
  for (const v of waiting) block(...via(bay(v) + 0.521, v - 2.504), 0.14, ...via(bay(v) + 0.477, v + 2.504))
  // Rails on the spiral and the hedges beneath it have independent heights.
  for (const [u, v, x, z, r] of hedged) {
    if (u > 476 && u < 496 && v > 0 && v < 20.5) continue
    block(...via(u, v), r * 0.445, ...via(x, z))
  }
}

// Signed distances supersede the older map line which had the lower
// turn of the ramp painted as a footpath on the ground.
export function drawCentreDistances(field: Uint8Array, left: number, top: number, scale: number, n: number) {
  const x0 = Math.max(0, Math.floor((248 - left) * scale)),
    x1 = Math.min(n, Math.ceil((374 - left) * scale))
  const z0 = Math.max(0, Math.floor((-445 - top) * scale)),
    z1 = Math.min(n, Math.ceil((-292 - top) * scale))
  if (x0 >= x1 || z0 >= z1) return
  const { x, z, c, s } = gateway
  const encode = (d: number) => Math.max(0, Math.min(255, Math.round(d * 100 + 128)))
  for (let j = z0; j < z1; j++)
    for (let i = x0; i < x1; i++) {
      const dx = (i + 0.5) / scale + left - x,
        dz = (j + 0.5) / scale + top - z
      const u = c * dx + s * dz,
        v = c * dz - s * dx
      if (u < 459.7 || u > 513 || v < -36.1 || v > 53.27) continue
      const k = (j * n + i) * 4
      const r = curb(v) - Math.max(0, -v - 20.153, v - 33.434) * 0.212
      if (u < r + 4.61) {
        field[k + 2] = Math.min(field[k + 2], encode(Math.max(u - r, -v - 35.9, v - 52.92)))
      }
      if (u < r - 1.001 || v < -27 || v > 44) continue
      const d = Math.hypot(u - round.u, v - round.v)
      const lawn = Math.max(d - 10.344, 5.452 - v)
      const sidewalk = Math.max(u - r - 5.89, r + 0.287 - u)
      const main = Math.max(-v - 8.732, v - 24.251 + Math.max(0, 490 - u) * 0.122, -lawn, r + 0.283 - u)
      const food = Math.max(21.718 - v, v - 33.892, 481.384 - u - 0.101 * (v - 22), u + v - 517.747)
      const run = Math.max(Math.abs(v - 20.625) - 1.788, r + 0.273 - u, u - 481)
      const a = Math.min(sidewalk, main, run, food)
      if (u < 496 && v < 24.6 && v > -8.99) {
        field[k] = field[k + 3] = 255
        field[k + 1] = encode(a)
        if (u > r + 0.461) field[k + 2] = 255
      } else field[k + 1] = Math.min(field[k + 1], encode(a))
    }
}

export function drawCentre(c: CanvasRenderingContext2D, chart: boolean) {
  c.save()
  c.translate(gateway.x, gateway.z)
  c.rotate(Math.atan2(gateway.s, gateway.c))
  c.fillStyle = chart ? '#f8f6f5' : '#56595a'
  c.fillRect(464.05, -26.67, 6.031, 65.613)
  const path = chart ? '#fffaf1' : '#d5c7b0',
    green = chart ? '#a9ca84' : '#7f9744'
  c.fillStyle = path
  c.fillRect(470, -27, 5.89, 70)
  c.fillRect(474, -8.65, 38.8, 32.548)
  c.fillRect(481, 21.28, 28.11, 11.9)
  c.fillStyle = green
  c.beginPath()
  c.arc(round.u, round.v, 10.153, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = path
  c.fillRect(474, -1.436, 25.4, 7.012)
  c.fillRect(472, 18.994, 7.9, 3.691)
  if (chart) {
    c.fillStyle = '#f7ecda'
    c.fillRect(355.27, -19.31, 46.79, 39.711)
    c.fillStyle = '#92bc62'
    for (const outline of plantings) {
      c.beginPath()
      for (const [x, z] of outline) c.lineTo(x + roseU, z + roseV)
      c.closePath()
      c.fill()
    }
    c.fillStyle = '#6c7568'
    c.beginPath()
    c.arc(roseU, roseV, 1.39, 0, Math.PI * 2)
    c.fill()
    c.lineCap = c.lineJoin = 'round'
    for (const w of [1.23, 0]) {
      c.strokeStyle = w ? '#927969' : '#fffaf1'
      for (const run of runs) {
        c.lineWidth = run.rows[0].r * 2 + w
        c.beginPath()
        for (const p of run.rows) c.lineTo(p.u, p.v)
        c.stroke()
      }
    }
    for (const v of waiting) {
      c.fillStyle = '#8d9d9b'
      c.fillRect(bay(v) - 0.86, v - 2.71, 1.72, 5.42)
    }
  }
  c.restore()
}
