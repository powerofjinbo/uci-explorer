import { gateway, via } from './terraces'

// The curb is read from the change in intensity between asphalt and grass.
// It is almost a stadium shape, with the long edges parallel to the bridges.
export const roadBox = { left: 297.46, right: 354.29, top: -13.35, bottom: 15.26 }
export const median = { left: 314.03, right: 337.57, v: 0.945, r: 7.398 }
export const courtPots = [302.28, 309.79, 314.51, 319.34, 324.28, 329.1, 333.97].map((u, i) => [
  u,
  -12.67 + Math.sin(i * 1.62) * 0.054,
])
export const plantedEnds = [
  [273.931, 15.816, 24.89],
  [273.931, -24.71, -15.817],
]
export const deliveries = Array.from({ length: 8 }, (_, i) => ({
  u: 272.413 + 0.052 * Math.cos(i * 1.872),
  v: 16.271 + 0.921 * i,
  yaw: Math.atan2(gateway.s, gateway.c) + 0.037 * Math.sin(i * 3.681) - 0.052,
}))

export function courtBounds(block: (x: number, z: number, r: number, a?: number, b?: number) => void) {
  for (const [u, v] of courtPots) block(...via(u, v), 0.468)
  for (const [u, a, b] of plantedEnds) block(...via(u + 0.63, a), 0.729, ...via(u + 0.63, b))
  for (const item of deliveries) block(...via(item.u, item.v), 0.388)
}

// Fill signed distances in the same local texture used by the walk and the
// road shaders, so curb paint and geometry stay registered at oblique angles.
export function drawCourtDistances(field: Uint8Array, left: number, top: number, scale: number, n: number) {
  const x0 = Math.max(0, Math.floor((155 - left) * scale)),
    x1 = Math.min(n, Math.ceil((242 - left) * scale))
  const z0 = Math.max(0, Math.floor((-304 - top) * scale)),
    z1 = Math.min(n, Math.ceil((-217 - top) * scale))
  if (x0 >= x1 || z0 >= z1) return
  const { c, s, x, z } = gateway
  for (let j = z0; j < z1; j++)
    for (let i = x0; i < x1; i++) {
      const dx = (i + 0.5) / scale + left - x,
        dz = (j + 0.5) / scale + top - z
      const u = c * dx + s * dz,
        v = c * dz - s * dx
      if (u < 296.029 || u > 355.64 || v < -20.21 || v > 20.274) continue
      const ring = Math.hypot(Math.max(median.left - u, 0, u - median.right), v - median.v) - median.r
      const r = Math.max(roadBox.left - u, u - roadBox.right, roadBox.top - v, v - roadBox.bottom, -ring)
      const k = (j * n + i) * 4
      const encoding = (d: number) => Math.max(0, Math.min(255, Math.round(d * 100 + 128)))
      if (u < 347.14 && v > -19.89 && v < 20.126) {
        field[k] = 255
        field[k + 1] = encoding(-r + 0.003)
        field[k + 2] = encoding(r)
        field[k + 3] = 255
        if (ring < -0.646) {
          field[k + 1] = 255
          field[k + 2] = 255
        } else if (ring < 0.01) field[k + 1] = 255
      } else field[k + 2] = Math.min(field[k + 2], encoding(r))
    }
}

export function drawCourt(c: CanvasRenderingContext2D, chart: boolean) {
  const r = roadBox,
    t = median
  c.save()
  c.translate(gateway.x, gateway.z)
  c.rotate(Math.atan2(gateway.s, gateway.c))
  c.fillStyle = chart ? '#fffaf1' : '#d6c7b0'
  c.fillRect(296.683, -19.88, 50.28, 39.937)
  c.fillStyle = chart ? '#f8f6f5' : '#595c62'
  c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top)
  c.fillStyle = chart ? '#acd382' : '#95b753'
  c.beginPath()
  c.roundRect(t.left - t.r, t.v - t.r, t.right - t.left + 2 * t.r, t.r * 2, t.r)
  c.fill()
  c.lineWidth = 0.238
  c.strokeStyle = chart ? '#84916e' : '#c3b5a1'
  c.stroke()
  c.restore()
}
