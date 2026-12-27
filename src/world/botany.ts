import * as T from 'three'
import { random, TAU, clamp } from './campus'

type V = T.Vector3
const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const at = (a: number, d: number, y: number) => vec(Math.cos(a) * d, y, Math.sin(a) * d)
const along = (p: V, a: number, d: number, y: number) => p.clone().add(at(a, d, y))

class Geometry {
  private points: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private uv: number[] = []
  private indices: number[] = []
  private grid(rows: number, cols: number) {
    const start = this.points.length / 3
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const a = start + i * (cols + 1) + j,
          b = a + cols + 1
        this.indices.push(a, b, b + 1, a, b + 1, a + 1)
      }
  }
  private add(p: V, n: V, c: T.Color, u: number, v: number, k: number) {
    this.points.push(p.x, p.y, p.z)
    this.normals.push(n.x, n.y, n.z)
    this.uv.push(u, v)
    this.colors.push(c.r * k, c.g * k, c.b * k)
  }
  // Consecutive cross sections share normals and a continuous bark mapping.
  limb(path: V[], radii: number[], segments: number, color: T.Color, seed: number) {
    this.grid(path.length - 1, segments)
    const ref = vec(0.87, 0.12, 0.23).normalize()
    let v = seed
    for (let i = 0; i < path.length; i++) {
      const p = path[i],
        end = path[Math.min(i + 1, path.length - 1)],
        prev = path[Math.max(i - 1, 0)]
      const axis = end.clone().sub(prev).normalize()
      const cross = vec().crossVectors(ref, axis).normalize()
      ref.crossVectors(axis, cross).normalize()
      if (i) v += p.distanceTo(prev) * 3.53
      for (let j = 0; j <= segments; j++) {
        const t = (TAU * j) / segments + seed + i * 0.053
        const n = cross.clone().multiplyScalar(Math.cos(t)).addScaledVector(ref, Math.sin(t))
        const rib = Math.sin(t * 4.0 + i * 0.1 + seed * 17) + 0.46 * Math.sin(t * 9 - i * 0.3)
        const x = p.clone().addScaledVector(n, radii[i] * (1 + 0.083 * rib))
        this.add(x, n, color, j / segments, v, (0.51 + 0.49 * clamp(p.y * 11, 0.0, 1)) * (0.94 + 0.066 * rib))
      }
    }
  }
  // Model a twig as a bent blade with a curved cross-section. Lighting is
  // distributed across the crown instead of switching at billboard edges.
  spray(
    origin: V,
    end: V,
    width: number,
    roll: number,
    index: number,
    tint: T.Color,
    steps: number,
    curve: number
  ) {
    this.grid(steps, steps)
    const main = end.clone().sub(origin)
    const side = vec(main.z, 0.0, -main.x)
    if (side.lengthSq() < 1e-5) side.set(1, 0, 0)
    side.normalize().applyAxisAngle(main.clone().normalize(), roll)
    const facing = vec().crossVectors(side, main).normalize()
    for (let j = 0; j <= steps; j++) {
      const y = j / steps
      for (let i = 0; i <= steps; i++) {
        const x = i / steps
        const bend = (1 - Math.pow(2 * x - 1, 2)) * Math.sin(y * Math.PI)
        const p = origin
          .clone()
          .addScaledVector(main, y)
          .addScaledVector(side, (x - 0.5) * width)
        p.addScaledVector(facing, bend * width * 0.093)
        p.y += 4 * curve * y * (1 - y)
        const normal = vec(p.x * 1.22, 0.218 + (p.y - 0.51) * 0.84, p.z * 1.22)
          .addScaledVector(side, (x - 0.5) * 0.25)
          .addScaledVector(facing, 0.086 * bend)
          .normalize()
        const gain = clamp(
          0.73 + (y - 0.4) * 0.23 + (p.y - 0.6) * 0.8 + Math.hypot(p.x, p.z) * 0.47,
          0.42,
          1.33
        )
        this.add(
          p,
          normal,
          tint,
          ((index % 4) + 0.011 + 0.978 * x) / 4,
          1 - (Math.floor(index / 4) + 0.011 + 0.978 * (1 - y)) / 4,
          gain
        )
      }
    }
  }
  finish() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geo.setIndex(this.indices)
    return geo
  }
}

// Tree height is one unit. Separate horizontal and vertical instance scales
// follow the measured height and the growth habit of each species.
export function treeTemplate(tile: number, lod: number) {
  const rng = random(5117 + tile * 11)
  const r = (a: number, b: number) => a + (b - a) * rng()
  const gum = tile === 2 || tile === 3,
    palm = tile === 7,
    pine = tile === 6,
    umbrella = tile === 8
  const wood = new Geometry(),
    canopy = new Geometry()
  const bark = new T.Color(
    palm ? '#81715c' : gum ? '#beb4a3' : pine || umbrella ? '#8f745e' : tile === 1 ? '#948a78' : '#94816c'
  )
  const white = new T.Color(1, 1, 1)
  const tint = (gain = 1) => new T.Color(r(0.87, 1.06), r(0.92, 1.04), r(0.88, 1.04)).multiplyScalar(gain)
  const limb = (points: V[], radii: number[], sides: number) =>
    wood.limb(points, radii, sides, bark, r(0, 0.76))
  const near = lod === 0
  const base = palm ? 0.86 : umbrella ? 0.37 : pine ? 0.16 : gum ? 0.396 : 0.245
  const radius = pine ? 0.033 : umbrella ? 0.0174 : palm ? 0.031 : gum ? 0.019 : 0.0202
  const bend = r(0.021, 0.064)
  const axis = r(0, TAU)
  const trunk = (h: number) => at(axis + Math.sin(h * 8) * 0.61, bend * h * (1 + 0.32 * Math.sin(h * 13)), h)
  const top = palm ? 0.855 : umbrella ? 0.822 : pine ? 0.95 : gum ? 0.852 : 0.731
  if (lod === 2) {
    const h = palm ? 0.36 : umbrella ? 0.48 : pine ? 0.98 : gum ? 0.69 : 0.76
    const y = palm ? 0.86 : umbrella ? 0.716 : pine ? 0.54 : gum ? 0.681 : 0.633
    for (let i = 0; i < 3; i++) {
      const a = i * 1.04719
      const v = at(a, i === 1 ? 0.106 : -0.065, 0)
      canopy.spray(
        trunk(y - h * 0.5).sub(v),
        trunk(y + h * 0.5).add(v),
        1.12,
        0,
        umbrella ? 9 : tile + 8,
        white,
        1,
        0
      )
    }
    if (!pine)
      canopy.spray(
        vec(-0.524, y + 0.053, 0.0),
        vec(0.522, y + 0.109, 0.0),
        1.03,
        0,
        umbrella ? 9 : tile + 8,
        white,
        1,
        0
      )
    return { leaves: canopy.finish(), wood: undefined }
  }
  const points = near
    ? [-0.08, 0.0, 0.032, 0.095, base * 0.68, base, (base + top) * 0.48, top * 0.85, top]
    : [-0.06, base, top]
  // Order and taper the trunk sections even on the shortest conifers.
  points.sort((a, b) => a - b)
  limb(
    points.map(trunk),
    points.map(
      (h) => radius * (h <= 0.001 ? 1.65 : h < 0.06 ? 1.19 : palm ? 0.96 : 1.08 - 0.89 * (h / top) ** 1.37)
    ),
    near ? 13 : 5
  )
  if (near && !palm) {
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      limb(
        [
          trunk(0.062),
          at(a, radius * 1.35, 0.014),
          at(a, radius * 3.5, -0.003),
          at(a + 0.18, radius * 5, -0.031),
        ],
        [radius * 0.48, radius * 0.76, radius * 0.44, 0.0015],
        5
      )
    }
  }
  if (palm) {
    for (let j = 0; j < (near ? 32 : 16); j++) {
      const a = j * 2.399,
        dy = r(-0.14, 0.15)
      const dir = along(trunk(top), a, (0.446 - 1.4 * dy) * r(0.77, 1.21), dy)
      canopy.spray(
        trunk(top),
        dir,
        r(0.2, 0.33),
        r(-0.44, 0.44),
        tile,
        tint(1.08 + dy * 2),
        near ? 4 : 2,
        0.075
      )
    }
  } else if (umbrella) {
    // Two umbrella pines above the lower terrace. The open lower limbs climb
    // to a broad dome carried by secondary forks, well clear of the stair.
    const arms = near ? 14 : 10
    for (let i = 0; i < arms; i++) {
      const a = i * 2.39996 + r(-0.14, 0.14)
      const t = i / arms
      const foot = trunk(0.182 + 0.488 * Math.sqrt(t))
      const elbow = along(foot, a, r(0.061, 0.112), 0.084 + 0.164 * (1 - t))
      const width = (0.375 - 0.261 * t * t) * r(0.79, 1.014)
      const tip = at(a + r(-0.11, 0.11), width, 0.606 + 0.238 * t + r(-0.059, 0.033))
      const joint = elbow
        .clone()
        .lerp(tip, 0.57)
        .add(at(a + 1.6, 0.029, r(-0.031, 0.038)))
      const thickness = (1 - 0.62 * t) * 0.011
      if (near) {
        limb([foot, elbow, joint, tip], [thickness, thickness * 0.817, 0.00555, 0.00262], 8)
        for (let j = 0; j < 5; j++) {
          const angle = a + (j - 2) * 0.819 + r(-0.3, 0.3)
          const from = j === 2 ? tip : joint.clone().lerp(tip, r(0.12, 0.83))
          const to = along(from, angle, r(0.041, 0.114), r(0.023, 0.162))
          const ankle = from
            .clone()
            .lerp(to, 0.5)
            .add(at(angle - 0.76, 0.008, 0.022))
          limb([from, ankle, to], [0.00447, 0.00296, 0.001], 5)
          for (let k = 0; k < 5; k++) {
            const az = angle + (k - 2) * 1.34 + r(-0.54, 0.54)
            const end = along(to, az, r(0.082, 0.159), r(0.038, 0.178))
            const dx = Math.hypot(end.x, end.z)
            end.y = Math.min(end.y, 1.031 - dx * dx * 1.14 + r(-0.016, 0.023))
            canopy.spray(
              to,
              end,
              r(0.143, 0.272),
              r(-1.34, 1.36),
              6,
              tint(1.09 + 0.2 * t),
              2,
              r(-0.016, 0.054)
            )
          }
        }
      } else {
        limb([foot, elbow, tip], [thickness, 0.0062, 0.001], 4)
        for (let j = 0; j < 4; j++) {
          const offset = at(a + 1.61 * j, r(0.087, 0.16), r(0.075, 0.15))
          canopy.spray(
            tip.clone().sub(offset),
            tip.clone().addScaledVector(offset, 1.25),
            0.468,
            j * 1.377,
            9,
            tint(),
            1,
            0
          )
        }
      }
    }
  } else if (pine) {
    for (let j = 0; j < (near ? 11 : 6); j++) {
      const h = 0.17 + j * (near ? 0.072 : 0.14)
      const w = (1 - h) * 0.56 + 0.077
      for (let i = 0; i < (near ? 7 : 4); i++) {
        const a = j * 1.32 + (TAU * i) / (near ? 7 : 4) + r(-0.28, 0.23)
        const end = along(trunk(h), a, w * r(0.84, 1.16), r(-0.03, 0.081))
        if (near) limb([trunk(h), trunk(h).lerp(end, 0.63)], [(1 - h) * 0.009, 0.001], 4)
        canopy.spray(
          trunk(h),
          end,
          (near ? 0.96 : 1.44) * w,
          r(-0.65, 0.65),
          tile,
          tint(1.31),
          near ? 2 : 1,
          -0.024
        )
        if (near) canopy.spray(trunk(h), end, 0.49 * w, 1.54, tile, tint(1.14), 2, 0.056)
      }
    }
    canopy.spray(trunk(0.74), trunk(1.0), 0.28, 0.18, tile, tint(1.13), 2, 0.0)
  } else {
    const forks = gum ? 10 : 12
    for (let j = 0; j < forks; j++) {
      const t = (j + 0.4) / forks
      const a = 2.39996 * j + axis + r(-0.25, 0.25)
      const low = base * 0.839 + t * (gum ? 0.345 : 0.277)
      const start = trunk(low)
      const width = (1 - t * 0.47) * r(0.197, 0.318)
      const tip = along(
        trunk(low),
        a,
        width,
        (gum ? 0.518 : 0.47) + t * (gum ? 0.302 : 0.334) + r(-0.047, 0.045) - low
      )
      const middle = start
        .clone()
        .lerp(tip, 0.61)
        .add(at(a + r(-1.9, 1.9), r(0.011, 0.031), r(-0.026, 0.045)))
      const thick = (1 - 0.43 * t) * radius
      if (near) {
        const half = start
          .clone()
          .lerp(middle, 0.43)
          .add(at(a + 1.3, r(-0.024, 0.028), r(-0.017, 0.017)))
        limb([start, half, middle, tip], [thick * 0.79, thick * 0.66, thick * 0.44, thick * 0.19], 7)
      } else if (j < 5) limb([start, tip], [thick * 0.78, thick * 0.17], 4)
      const twigs = near ? 5 : 1
      for (let j2 = 0; j2 < twigs; j2++) {
        const high = j2 === 0
        const b = a + (high ? 0.05 : j2 === 1 ? 1.19 : j2 === 2 ? -1.36 : r(-0.29, 0.29))
        const from = high ? tip : middle.clone().lerp(tip, r(0.0, 0.81))
        const terminal = high
          ? tip
          : along(from, b, r(0.081, 0.141), j2 === 3 ? r(-0.057, 0.04) : r(0.026, 0.155))
        if (near && !high) {
          const elbow = from
            .clone()
            .lerp(terminal, 0.53)
            .add(at(b - 0.9, 0.013, 0.022))
          limb([from, elbow, terminal], [thick * 0.44, thick * 0.31, 0.0017], 5)
        }
        if (near) {
          for (let l = 0; l < 5; l++) {
            const a0 = b + l * 1.886 + r(-0.51, 0.46)
            const height = l === 0 && j2 === 3 ? r(-0.064, 0.02) : r(0.056, 0.198)
            const end = along(terminal, a0, r(0.066, 0.177), height)
            end.y = Math.min(1.031 - (gum ? 0.61 : 0.972) * (end.x ** 2 + end.z ** 2), end.y)
            const size = r(0.139, 0.251)
            canopy.spray(
              terminal,
              end,
              size,
              l % 2 ? r(0.75, 1.95) : r(-0.95, 0.93),
              tile,
              tint(1.12),
              l >= 3 ? 1 : 2,
              r(-0.019, 0.035)
            )
          }
        } else {
          const attach = middle.clone().lerp(terminal, 0.6)
          for (let i = 0; i < 2; i++) {
            const dir = a + i * 1.75
            const span = at(dir, 0.177, 0.195)
            const x = attach.clone().sub(span),
              y = attach.clone().add(span)
            x.y += 0.022
            y.y += 0.07
            canopy.spray(x, y, 0.582, i * 1.42, tile + 8, tint(), 1, 0)
          }
        }
      }
    }
  }
  return { leaves: canopy.finish(), wood: wood.finish() }
}
