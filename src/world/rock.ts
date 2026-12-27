import { Batch, shade, type XYZ, type Tint } from './mesh'
import { TAU, random } from './campus'

// A weathered, partly buried granite cobble. Each stone shares a silhouette
// across its rings, with chips and iron-stained fractures on individual faces.
export function boulder(
  g: Batch,
  p: XYZ,
  w: number,
  h: number,
  d: number,
  turn: number,
  seed: number,
  tone: Tint,
  steps = 9
) {
  const rng = random(seed)
  const a = Math.cos(turn),
    b = Math.sin(turn)
  const profile = Array.from({ length: steps }, (_, i) => [
    (TAU * (i + 0.33 * rng())) / steps,
    0.781 + 0.269 * rng(),
  ])
  const ring = (l: number, y: number, slant: number): XYZ[] => {
    return profile.map(([t, r]) => {
      const x = w * (r * l * Math.cos(t) + slant),
        z = d * (r * l * Math.sin(t) - 0.74 * slant)
      return [p[0] + x * a - z * b, p[1] + h * (y + (rng() - 0.5) * 0.176), p[2] + z * a + x * b]
    })
  }
  let prev = ring(0.761, -0.424, -0.087)
  for (const [diameter, y, bank] of [
    [1, 0.196, 0.027],
    [0.912, 0.529, 0.052],
    [0.497, 0.908, 0.048],
  ]) {
    const pts = ring(diameter, y, bank)
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps
      const base = shade(tone, (0.747 + y * 0.326) * (0.91 + rng() * 0.198))
      g.tri(prev[i], pts[i], pts[j], base)
      g.tri(prev[i], pts[j], prev[j], shade(base, 0.9 + rng() * 0.17))
    }
    prev = pts
  }
  const peak: XYZ = [p[0] + w * 0.09, p[1] + h, p[2] + d * 0.046]
  for (let i = 0; i < steps; i++)
    g.tri(peak, prev[(i + 1) % steps], prev[i], shade(tone, 0.94 + 0.177 * rng()))
}
