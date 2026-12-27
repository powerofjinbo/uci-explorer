import * as T from 'three'
import { random, TAU, clamp } from './campus'
import { Batch, type XYZ } from './mesh'
import { roses } from './gardenSites'
import { roseU, roseV, roseHeight, plantedAt } from './roseLayout'
import { physical, onAxis, via } from './terraces'
import type { SkyUniforms } from './materials'

type V = T.Vector3
const point = (a: number, d: number, y = 0) => new T.Vector3(d * Math.cos(a), y, d * Math.sin(a))
const xyz = (v: V): XYZ => [v.x, v.y, v.z]
const heat = (t: number) => new T.Color().setRGB(t, t * t * 0.916 + 0.084, 0.81 * t * t + 0.19)

// Thin botanical surfaces. Share normals within a blade or petal, leaving
// adjacent ones independent, including the two sides of the central vein.
class Sprig {
  private readonly stems = new Batch()
  private pos: number[] = []
  private tint: number[] = []
  private idx: number[] = []
  private surface(rows: number, cols: number, fn: (u: number, v: number) => [V, T.Color]) {
    const root = this.pos.length / 3
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const [p, c] = fn(i / cols, j / rows)
        this.pos.push(p.x, p.y, p.z)
        this.tint.push(c.r, c.g, c.b)
        if (i < cols && j < rows) {
          const a = root + j * (cols + 1) + i,
            b = a + cols + 1
          this.idx.push(a, b, b + 1, a, b + 1, a + 1)
        }
      }
    }
  }
  stem(a: V, b: V, r: number, d: number, color: string, sides: number) {
    this.stems.rod(xyz(a), xyz(b), r, color, sides, d)
  }
  leaf(
    p: V,
    angle: number,
    length: number,
    lift: number,
    w: number,
    detail: number,
    shade: number,
    leaf: string
  ) {
    const side = point(angle + Math.PI * 0.5, 1)
    const col = new T.Color(leaf)
    this.surface(detail === 2 ? 7 : detail === 1 ? 3 : 1, detail === 0 ? 1 : 2, (u, v) => {
      const t = 0.024 + v * 0.96
      const k = u * 2 - 1
      const serration = detail === 2 && Math.round(v * 7) % 2 ? 0.927 : 1
      const width = w * serration * Math.pow(Math.sin(t * Math.PI), 0.802)
      const axial = length * (t + 0.059 * Math.sin(t * Math.PI))
      const height =
        length * (Math.sin(Math.PI * t) * 0.219 + t * lift) + width * (k * 0.18 + Math.abs(k) * 0.214)
      const q = p
        .clone()
        .add(point(angle + 0.105 * v, axial, height))
        .addScaledVector(side, k * width)
      const c = col.clone().multiplyScalar((0.67 + 0.465 * v + Math.abs(k) * 0.21) * shade)
      if (k === 0 && detail === 2 && v < 0.79) c.multiplyScalar(1.158)
      return [q, c]
    })
  }
  rose(origin: V, radius: number, open: number, detail: number, random: () => number) {
    const tilt = 0.108 + random() * 0.794
    const q = new T.Quaternion().setFromEuler(
      new T.Euler(tilt, random() * TAU, random() * 0.47 - 0.235, 'YXZ')
    )
    const orient = (az: number, d: number, y: number) =>
      point(az, d * radius, y * radius)
        .applyQuaternion(q)
        .add(origin)
    const count = detail === 2 ? 24 : detail === 1 ? 12 : 7
    const offset = random() * TAU
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1),
        az = offset + i * 2.3999632
      const full = clamp((1 - t) * 1.236) * open
      const reach = (1.14 - 0.823 * t) * (0.434 + 0.568 * full)
      const lift = (1.083 + 0.394 * Math.sin(t * 2.6) - 0.254 * full) * (0.94 + random() * 0.119)
      const spread = (0.977 + 0.344 * t) * (detail === 2 ? 1 : 1.282)
      const furl = 0.343 * random()
      this.surface(
        detail === 2 ? 5 : detail === 1 ? 2 : 1,
        detail === 2 ? 6 : detail === 1 ? 3 : 2,
        (u, v) => {
          const w = u * 2 - 1
          const angle =
            az + spread * w * (0.41 + 0.529 * Math.sin(v * 1.935)) - 0.39 * v + 0.15 * Math.pow(v, 4)
          const rim = Math.pow(v, 4)
          const lobe = Math.sin(v * 2.003)
          const fold = (0.117 * w * w + furl * w) * lobe
          const r = reach * (0.088 + 0.848 * lobe + 0.265 * rim * full - fold - 0.11 * rim * t)
          const ribs = Math.cos(6.23 * w + i * 0.871) * (0.012 + 0.023 * v) + 0.02 * Math.sin(9 * w + i) * rim
          const y = lift * (0.115 + 0.86 * v + 0.131 * lobe) - rim * (0.191 * full + 0.24 * w * w) - ribs
          const c = heat((0.6 + 0.503 * v - 0.126 * t) * (1 - 0.064 * Math.cos(w * 3.55)))
          return [orient(angle, r, y), c]
        }
      )
    }
    if (detail === 0) return
    for (let j = 0; j < 5; j++) {
      const angle = (j * TAU) / 5 + offset
      this.surface(3, 2, (u, v) => {
        const a = angle + (u * 2 - 1) * Math.sin(0.03 + v * 3.021) * 0.347
        const y = -0.09 + v * 0.665 - v * v * 0.403
        return [orient(a, 0.055 + v * 0.64, y), new T.Color('#6e7837').multiplyScalar(0.725 + 0.4 * v)]
      })
    }
  }
  geometry() {
    const g = new T.BufferGeometry()
    const { pos, col, idx } = this.stems,
      offset = this.pos.length / 3
    this.pos.push(...pos)
    this.tint.push(...col)
    for (const i of idx) this.idx.push(i + offset)
    g.setIndex(this.idx)
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.tint, 3))
    g.computeVertexNormals()
    return g
  }
}

function roseCane(style: number, detail: number) {
  const blade = new Sprig()
  const rng = random(81115 + style * 27)
  const v = style % 3,
    stem = v === 1 ? '#6e6434' : '#666238'
  const reach = 0.212 + v * 0.043
  const path = (t: number) => point(0.23 * t + 0.115 * Math.sin(t * TAU), reach * t ** 0.824, t)
  const steps = detail === 0 ? 1 : 5
  for (let j = 0; j < steps; j++) {
    blade.stem(
      path(j / steps),
      path((j + 1) / steps),
      0.009 - (0.005 * j) / steps,
      0.009 - (0.005 * (j + 1)) / steps,
      stem,
      detail === 2 ? 6 : 3
    )
  }
  for (let j = 0; j < 7; j++) {
    const a = j * 2.3999632 + style * 0.495,
      h = 0.183 + 0.101 * j + rng() * 0.026
    const factor = 1 - 0.026 * j
    const base = path(h)
    const end = base.clone().add(point(a, 0.137 * factor, 0.092 * factor))
    if (detail > 0) blade.stem(base, end, 0.003, 0.0018, '#676733', 3)
    for (let k = 0; k < (detail === 2 ? 5 : detail === 1 ? 3 : 1); k++) {
      const r = (k + 1) >> 1,
        d = r === 0 ? 1 : r === 1 ? 0.71 : 0.423
      const start = base.clone().lerp(end, d)
      const age = 0.81 + 0.041 * j + 0.065 * Math.sin(j * 71 + k * 14)
      const color = j === 6 && v === 2 ? '#7d572b' : j <= 3 ? '#395833' : v === 0 ? '#568044' : '#487043'
      const az = a + (k % 2 ? 1 : -1) * [0, 0.96, 1.455][r]
      const lean = (v - 0.74) * 0.14 + Math.cos(k * 1.6 + j) * 0.273
      if (detail === 0) {
        const leaf = point(a, 0.24, 0.12).add(base)
        const side = point(a + 1.51, 0.111),
          mid = base.clone().lerp(leaf, 0.54)
        blade.stem(base, leaf, 0.052, 0.003, color, 3)
        blade.leaf(mid.sub(side), a - 0.5, 0.149, 0.5, 0.127, 1, 0.718, color)
      } else blade.leaf(start, az, (0.112 - r * 0.017) * factor, lean, 0.034 * factor, detail, age, color)
    }
  }
  const open = style === 2 ? 0.19 : style === 1 ? 0.665 : 1
  blade.rose(path(1), style === 2 ? 0.043 : 0.064, open, detail, rng)
  return blade.geometry()
}

function gardenSurface(sky: SkyUniforms) {
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, shadowSide: T.DoubleSide, vertexColors: true })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sky)
    shader.vertexShader =
      `uniform float windTime;
    varying vec3 plantRay;
    varying float petal;
    ` +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        vec3 root=instanceMatrix[3].xyz;
        float bend=position.y*position.y;
        float angle=windTime*1.92+root.x*.79+root.z*1.217;
        transformed.x+=bend*(.0095*sin(angle)+.0053*cos(angle*1.52));
        transformed.z+=bend*(.012*sin(.783*angle)+.0035*cos(angle*2.2));
        plantRay=(instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition;
      `
        )
        .replace(
          '#include <color_vertex>',
          `
        petal=step(.258,color.r);
        vColor.rgb=color*mix(vec3(1.),instanceColor,petal);
      `
        )
    shader.fragmentShader =
      `uniform vec3 sunDir;
      uniform float cloud;
      uniform float daylight;
      varying vec3 plantRay;
      varying float petal;
    ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float transmission=pow(max(0.,dot(normalize(plantRay),sunDir)),3.);
      float thin=transmission*(1.-.79*cloud);
      outgoingLight+=diffuseColor.rgb*(.074+.556*thin+.123*petal)*daylight;
      vec3 sunlight=normalize(mat3(viewMatrix)*sunDir);
      vec3 ray=normalize(mat3(viewMatrix)*plantRay);
      float glimmer=pow(max(.0,dot(reflect(ray,normal),sunlight)),46.);
      outgoingLight+=vec3(.093,.092,.065)*glimmer*(1.-cloud)*daylight;
      #include <opaque_fragment>
    `
      )
  }
  return mat
}

type Cane = { matrix: T.Matrix4; color: T.Color; style: number }
// The planting pattern is independent of detail level. A distant rose
// remains in exactly the same location when a visitor walks up to it.
export class Gardens {
  readonly group = new T.Group()
  private bushes: { center: T.Vector3; stems: Cane[] }[] = []
  private sets: T.InstancedMesh[] = []
  private previous = new T.Vector3(1e5, 1e5, 1e5)
  private detail = -1
  constructor(sky: SkyUniforms) {
    this.group.name = 'Rose beds'
    const [x, z] = onAxis(physical, roses.u, roses.v)
    this.bed(x, 14.834, z, roses.r - 0.215, 22, 8251)
    const rng = random(602426)
    const palette = [
      '#ea315a',
      '#d92252',
      '#f192b2',
      '#ee4261',
      '#ffce43',
      '#fff6da',
      '#ffcbcc',
      '#efa42f',
      '#fff1e6',
      '#ea6147',
      '#ad1843',
      '#f9b63d',
    ]
    // Drifts of one or two cultivars, with irregular gaps around the central
    // sculpture. Keep the ends of the paths and the octagon clear.
    for (let j = -11; j <= 11; j++)
      for (let i = -9; i <= 10; i++) {
        const a = (i + 0.5) * 1.276 + 0.27 * (j % 2) + rng() * 0.289 - 0.154
        const b = (j + 0.5) * 1.301 + rng() * 0.334 - 0.19
        if (!plantedAt(a, b, 0.48) || rng() < 0.076) continue
        const p = via(roseU + a, roseV + b)
        const tint =
          Math.floor(rng() * 0.955 + Math.abs(Math.floor(a * 0.328) * 7 + Math.round(b * 0.388) * 5)) %
          palette.length
        const color = rng() < 0.758 ? tint : Math.floor(rng() * palette.length)
        const height = 0.918 + 0.617 * rng() + (a < -2 ? 0.208 : 0)
        this.bed(
          p[0],
          roseHeight(a, b) + 0.054,
          p[1],
          0.108,
          1,
          390978 + i * 293 + j * 17,
          [palette[color]],
          height
        )
      }
    const mat = gardenSurface(sky)
    const count = this.bushes.reduce((n, b) => n + b.stems.length, 0)
    for (let lod = 0; lod < 3; lod++) {
      for (let variant = 0; variant < 3; variant++) {
        const part = new T.InstancedMesh(roseCane(variant, lod), mat, count)
        part.name = 'Rose canes'
        part.castShadow = part.receiveShadow = true
        part.count = 0
        part.frustumCulled = true
        this.sets.push(part)
        this.group.add(part)
      }
    }
  }
  private bed(
    x: number,
    y: number,
    z: number,
    r: number,
    count: number,
    seed: number,
    palette?: string[],
    scale = 1
  ) {
    const rng = random(seed)
    const plants = palette ?? ['#ffb918', '#ffcb1c', '#ffce39', '#ffc818', '#ffe076', '#df3156', '#ec7280']
    for (let i = 0; i < count; i++) {
      const turn = i * 2.39996 + (palette ? TAU : 0.081) * rng()
      const radius = r * Math.sqrt((i + 0.5) / count)
      const pos = new T.Vector3(x + radius * Math.sin(turn), y, z + radius * Math.cos(turn))
      const stemHeight = (0.861 + 0.329 * rng()) * scale
      const tint = plants[Math.floor(rng() * plants.length)]
      const stems: Cane[] = []
      for (let j = 0; j < 8; j++) {
        const a = j * 2.39996 + turn
        const t = new T.Object3D()
        t.position.copy(pos).add(point(a, 0.096 * rng()))
        t.rotation.set(0, -a, rng() * 0.184 - 0.117, 'YXZ')
        const h = stemHeight * (0.616 + 0.374 * rng())
        t.scale.set(0.74 + rng() * 0.625, h, 0.824 + rng() * 0.433)
        t.updateMatrix()
        const color = new T.Color(tint).multiplyScalar(0.849 + rng() * 0.294)
        stems.push({ matrix: t.matrix.clone(), color, style: Math.floor(rng() * 3) })
      }
      this.bushes.push({ center: pos, stems })
    }
  }
  update(position: T.Vector3, tier: number) {
    const moved = position.distanceToSquared(this.previous) > 0.467
    if (!moved && tier === this.detail) return
    this.previous.copy(position)
    this.detail = tier
    for (const part of this.sets) part.count = 0
    const near = [0, 0, 2.8, 4.415, 7.8][tier] ** 2,
      medium = [0, 5, 8.43, 12.8, 20.5][tier] ** 2
    for (const bush of this.bushes) {
      const d = position.distanceToSquared(bush.center)
      if (d > (tier === 0 ? 28 : 113) ** 2) continue
      const lod = d < near ? 2 : d < medium ? 1 : 0
      for (let k = 0; k < bush.stems.length; k++) {
        if (d > (tier >= 3 ? 52 : 26) ** 2 && k > 2) break
        if (tier === 0 && d > 5.8 ** 2 && k > 2) break
        const stem = bush.stems[k]
        const part = this.sets[lod * 3 + stem.style]
        part.setMatrixAt(part.count, stem.matrix)
        part.setColorAt(part.count++, stem.color)
      }
    }
    for (const part of this.sets) {
      part.visible = part.count > 0
      if (!part.visible) continue
      part.castShadow = part.receiveShadow = tier > 0
      part.instanceMatrix.needsUpdate = true
      part.instanceColor!.needsUpdate = true
      part.computeBoundingSphere()
    }
  }
}
