import { AGGREGATE, MULCH, Batch, type XYZ, shade } from './mesh'
import { random, TAU } from './campus'
import { canopies, roses, planters, planterV } from './gardenSites'
import { onAxis, physical } from './terraces'
import { placement } from './craft'

const metal = '#666b6a',
  rim = '#a9a99d',
  powder = '#b7b5ac'
function chair(g: Batch, x: number, y: number, z: number, angle: number) {
  const p = placement(x, y, z, angle)
  const b = g.frame(x, y, z, angle)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const d = p(s * 0.219, 0.009, 0.231 * t)
      g.rod(d, p(s * 0.204, 0.446, 0.169 * t), 0.016, powder, 6)
      g.rod(d, p(s * 0.218, 0.051, 0.227 * t), 0.018, metal, 5)
    }
    g.rod(p(s * 0.204, 0.433, -0.213), p(s * 0.215, 0.843, -0.292), 0.017, rim, 6)
    g.rod(p(s * 0.201, 0.404, 0.166), p(s * 0.221, 0.639, 0.144), 0.014, rim, 6)
    g.rod(p(s * 0.221, 0.639, 0.144), p(s * 0.21, 0.631, -0.252), 0.017, rim, 6)
    b(s * 0.208, 0.429, 0, 0.024, 0.036, 0.463, rim)
  }
  const back = (i: number, h: number) => {
    const u = i / 10 - 0.5
    return p(u * 0.43, 0.58 + h * 0.262, -0.272 - 0.053 * h + 0.143 * u * u)
  }
  for (let i = 0; i < 10; i++) {
    g.rod(back(i, 1), back(i + 1, 1), 0.018, powder, 5)
    g.rod(back(i, 0), back(i + 1, 0), 0.012, rim, 4)
    if (i > 0) g.rod(back(i, 0), back(i, 1), 0.0089, '#99988e', 4)
  }
  for (let i = 0; i < 9; i++) b(0, 0.448, 0.197 - i * 0.049, 0.399, 0.023, 0.042, powder)
}

export function shadeTable(
  g: Batch,
  x: number,
  z: number,
  angle: number,
  seed: number,
  y = 14.671,
  ochre = false
) {
  const rng = random(seed),
    p = placement(x, y, z, angle)
  const cloth = ochre ? '#f6c84b' : seed % 3 === 0 ? '#215593' : '#214778'
  const dark = '#53544e'
  g.cylinder(x, y, z, 0.31, 0.072, dark, 16, 0.262)
  g.cylinder(x, y + 0.05, z, 0.086, 0.688, metal, 10, 0.074)
  g.cylinder(x, y + 0.725, z, 0.581, 0.034, rim, 28, 0.575)
  g.cylinder(x, y + 0.759, z, 0.562, 0.019, '#aaa79d', 28)
  g.cylinder(x, y + 0.766, z, 0.034, 1.738, powder, 10)
  g.cylinder(x, y + 2.514, z, 0.053, 0.096, rim, 8, 0.032)
  const crown = p(0, 2.543, 0)
  const edge = (index: number, r: number, dy = 0) => {
    const a = (index * TAU) / 8,
      l = r * 1.526
    return p(l * Math.cos(a), 2.545 - 0.463 * r - 0.038 * Math.sin(Math.PI * r) + dy, l * Math.sin(a))
  }
  for (let i = 0; i < 8; i++) {
    // Relaxed canvas droops a little between ribs and curves into the hem.
    const sample = (j: number, k: number) => {
      const r = 0.229 + (0.771 * k) / 3,
        l = j / 4
      const a = edge(i, r),
        b = edge(i + 1, r)
      return [
        a[0] + (b[0] - a[0]) * l,
        a[1] - Math.sin(l * Math.PI) * 0.068 * r,
        a[2] + (b[2] - a[2]) * l,
      ] as XYZ
    }
    const c = shade(cloth, 0.966 + rng() * 0.072)
    for (let j = 0; j < 4; j++) {
      g.tri(crown, sample(j + 1, 0), sample(j, 0), c)
      g.tri(crown, sample(j, 0), sample(j + 1, 0), shade(c, 0.698))
      for (let k = 0; k < 3; k++) {
        const a = sample(j, k),
          b = sample(j + 1, k),
          c0 = sample(j + 1, k + 1),
          d = sample(j, k + 1)
        g.quad(a, b, c0, d, c)
        g.quad(d, c0, b, a, shade(c, 0.688))
      }
      g.rod(sample(j, 3), sample(j + 1, 3), 0.009, ochre ? '#bf8c2a' : '#496d97', 4)
    }
    g.rod(edge(i, 0, -0.049), edge(i, 0.58, -0.056), 0.0135, powder, 5)
    g.rod(p(0, 1.744, 0), edge(i, 0.536, -0.048), 0.0115, rim, 5)
    g.rod(edge(i, 0.58, -0.056), edge(i, 1, -0.019), 0.012, powder, 5)
    g.rod(edge(i, 0, 0.003), edge(i, 0.58, -0.033), 0.006, ochre ? '#f4d66d' : '#4371a5', 3)
    g.rod(edge(i, 0.58, -0.033), edge(i, 1, 0.002), 0.006, ochre ? '#f4d66d' : '#4873a2', 3)
    g.rod(edge(i, 0.98, -0.017), edge(i, 1.018, -0.016), 0.016, powder, 6)
  }
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * TAU) / 4 + (rng() - 0.5) * 0.23
    const d = 0.818 + rng() * 0.168
    chair(g, x + Math.cos(a) * d, y, z + Math.sin(a) * d, a + Math.PI / 2 + (rng() - 0.5) * 0.52)
  }
}

export function patio(g: Batch) {
  const { u, v, r } = roses
  const [x, z] = onAxis(physical, u, v)
  g.cylinder(x, 14.615, z, r, 0.227, '#c0aa96', 52, r - 0.045, AGGREGATE)
  g.cylinder(x, 14.827, z, r - 0.152, 0.023, '#71553b', 52, r - 0.152, MULCH)
  g.cylinder(x, 14.771, z, r + 0.025, 0.072, '#cbb9a1', 52, r + 0.018, AGGREGATE)
  for (const [i, [u, v]] of canopies.entries()) {
    shadeTable(g, ...onAxis(physical, u, v), i * 1.943, 59237 + i)
  }
  for (const u of planters) {
    const [x, z] = onAxis(physical, u, planterV)
    g.cylinder(x, 14.61, z, 1.32, 0.23, '#c0a485', 32, 1.284, AGGREGATE)
    g.cylinder(x, 14.818, z, 1.238, 0.175, '#775841', 32, 0.866, MULCH)
    g.cylinder(x, 14.984, z, 0.89, 0.086, '#755842', 32, 0.376, MULCH)
  }
}
