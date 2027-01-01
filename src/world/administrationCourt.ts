import type { Section } from './construction'
import { ALUMINUM, EXPOSED, LIGHT, SANDED } from './mesh'
import { bedHeight, flagCourt, lobbyHeight, rampHeight } from './administrationGrade'
import { courtPaving } from './highBayPaving'

const concrete = '#b3a58e'
const coping = '#cec5ad'
const bronze = '#443832'

// Long divider between the two legs of the return walk. Reuse the
// survey stations so the rails follow the cross-fall at both ends.
export function lowerCourt(s: Section, detail: boolean) {
  const seam = courtPaving(s, flagCourt)
  const points = [-20.56, -18, -15, -11.5, -8.5, -6.664, -4.72, -2, -1.634]
  const z0 = 27.46, z1 = 27.899
  const divider = (u: number) => 0.612 + (u + 20.56) * 0.0157
  const wall = (a: number, b: number, v: number, z: number, h: number, y: number) => {
    const p = s.at
    s.g.quad(p(a, -1.41, z), p(b, -1.41, z), p(b, y, z), p(a, h, z), concrete, EXPOSED)
    s.g.quad(p(b, -1.41, v), p(a, -1.41, v), p(a, h, v), p(b, y, v), concrete, EXPOSED)
    s.g.quad(p(a, h, v), p(a, h, z), p(b, y, z), p(b, y, v), coping, SANDED)
    for (const e of [-1, 1]) {
      const u = e < 0 ? a : b, t = e < 0 ? h : y
      const l = e < 0 ? v : z, r = e < 0 ? z : v
      s.g.quad(p(u, -1.41, r), p(u, -1.41, l), p(u, t, l), p(u, t, r), concrete, EXPOSED)
    }
  }
  wall(-20.56, -1.634, z0, z1, divider(-20.56), divider(-1.634))
  s.block(-23.37, -23.1, -1.38, 1.02, 22.64, 30.35, concrete, EXPOSED)
  s.block(-23.39, -23.08, 1.02, 1.075, 22.64, 30.35, coping, SANDED)
  s.block(-7.49, -7.26, -0.52, 0.596, 30.35, 35.39, concrete, EXPOSED)
  s.block(-7.51, -7.24, 0.596, 0.632, 30.35, 35.39, coping, SANDED)
  for (const [a, b] of [[-23.37, -20.56], [-20.56, -14], [-14, -9.1], [-9.1, -7.26]])
    wall(a, b, 30.1, 30.35, bedHeight(a) + 0.177, bedHeight(b) + 0.177)
  if (!detail) return
  for (const [u, v] of [[-21.5, 27.6], [-18, 27.6], [-15, 27.6], [-11.5, 27.6], [-8.5, 27.6], [-6.664, 27.6], [-4.72, 27.6]]) {
    seam([u, 22.89], [u, v - 0.16], 0.011)
    seam([u, v + 0.31], [u, 30.095], 0.011)
  }
  seam([-23.09, 25.13], [-1.68, 25.13], 0.012)
  for (const v of [31.98, 34.52]) seam([-7.22, v], [v > 33 ? -2.75 : -1.66, v], 0.012)
  for (const e of [-1, 1]) {
    const edge = e > 0 ? z1 : z0
    const grade = e > 0 ? rampHeight : lobbyHeight
    const h = (u: number) => grade(u, edge) + 0.884
    const rail = edge + e * 0.112
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i]
      s.pipe([a, h(a), rail], [b, h(b), rail], 0.025, bronze, 8)
      const n = Math.ceil((b - a) / 1.73)
      for (let j = 0; j < n; j++) {
        const u = a + (b - a) * (j + 0.5) / n, y = h(u)
        s.pipe([u, y, rail], [u, y - 0.07, rail], 0.014, bronze)
        s.pipe([u, y - 0.07, rail], [u, y - 0.07, edge], 0.015, bronze)
      }
    }
    for (const u of [-20.56, -1.634]) s.pipe([u, h(u), rail], [u, h(u), edge], 0.025, bronze, 8)
    for (const u of [-19.56, -13.82, -8.86, -3.3]) {
      const top = divider(u)
      s.box(u, (top - 1) / 2, edge + e * 0.002, 0.011, top + 1, 0.008, '#897e68')
      const y = grade(u, edge) + 0.35
      s.box(u - 0.22, y, edge, 0.244, 0.14, 0.072, bronze)
      s.box(u - 0.22, y - 0.012, edge + e * 0.038, 0.196, 0.07, 0.014, '#ffdfa7', LIGHT)
    }
  }
  // Grated channel at the foot of the insulated glass and a service drain.
  const u = -9.02, v = 24.072, y = lobbyHeight(u, v)
  s.box(u, y - 0.014, v, 0.46, 0.052, 0.279, '#544d44')
  for (let i = -5; i <= 5; i++) s.box(u + i * 0.04, y + 0.013, v, 0.017, 0.009, 0.253, '#897c68', ALUMINUM)
  accessMarker(s.turn(-6.99, 30.63), rampHeight(-6.99, 30.1))
  stations(s)
}

function accessMarker(s: Section, base: number) {
  const h = base + 1.731, white = '#eef2f2'
  s.post(0, base - 0.21, 0, 0.034, 2.14, '#655f50', 7)
  s.box(0, h, 0, 0.498, 0.566, 0.041, '#d9d5c6')
  s.face(-0.234, 0.234, h - 0.268, h + 0.268, 0.023, '#194578')
  // Enamel wheelchair pictogram, separate from the facade lettering.
  const line = (a: number, b: number, x: number, y: number, r = 0.015) =>
    s.pipe([a, h + b, 0.027], [x, h + y, 0.027], r, white, 6)
  const arc = (t: number) => [-0.06 + 0.112 * Math.cos(t), -0.058 + 0.112 * Math.sin(t)]
  let p = arc(1.941)
  for (let j = 1; j <= 15; j++) {
    const q = arc(1.941 + j * 0.27)
    line(p[0], p[1], q[0], q[1], 0.013)
    p = q
  }
  line(-0.077, 0.133, -0.048, -0.015)
  line(-0.064, 0.063, 0.038, 0.063)
  line(-0.048, -0.015, 0.068, -0.015)
  line(0.068, -0.015, 0.129, -0.129)
  line(0.129, -0.129, 0.173, -0.11)
  s.pipe([-0.084, h + 0.172, 0.021], [-0.084, h + 0.172, 0.039], 0.041, white, 12)
}

// Paired square zero-waste receptacles, yellow and blue, beside the bed.
function stations(s: Section) {
  for (const e of [-1, 1]) {
    const u = -8.163 + e * 0.293, v = 34.923, y = bedHeight(u)
    const accent = e > 0 ? '#187794' : '#dfac33'
    s.box(u, y + 0.458, v, 0.564, 1.024, 0.538, '#313535')
    s.box(u, y + 0.98, v, 0.578, 0.064, 0.56, '#424645')
    for (const a of [s.turn(u, v), s.turn(u, v, -Math.PI / 2)]) {
      a.face(-0.245, 0.245, y + 0.087, y + 0.927, 0.284, accent)
      a.face(-0.171, 0.171, y + 0.315, y + 0.677, 0.286, '#ecdfc8')
      a.face(-0.19, 0.19, y + 0.726, y + 0.851, 0.289, '#1c2424')
      for (const q of [-1, 1]) a.face(q * 0.081 - 0.054, q * 0.081 + 0.054, y + 0.412, y + 0.531, 0.288, accent)
    }
  }
}
