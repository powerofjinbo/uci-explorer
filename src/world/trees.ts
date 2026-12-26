import * as T from 'three'
import { Campus, type Tree, pick, random, TAU, clamp } from './campus'
import { canvas } from './paint'
import { Batch, type XYZ } from './mesh'
import { type SkyUniforms } from './materials'

// Leaf clusters are drawn once into a 4 × 2 cutout atlas. The crowns below
// intersect at different tilts so the treetops also read from directly above.
function canopyAtlas() {
  const size = 512,
    c = canvas(size * 4, size * 2),
    rng = random(1971)
  const palettes = [
    ['#243f2e', '#365432', '#648041', '#91a64c', '#bcc75f'],
    ['#263f2d', '#385733', '#526930', '#7c973e', '#adbd5b'],
    ['#324b42', '#415f49', '#68854e', '#8d9e55', '#b7b968'],
    ['#1f4831', '#30543b', '#466733', '#557e40', '#879b42'],
    ['#334330', '#473f61', '#72549a', '#9c77c3', '#d3a8ee'],
    ['#454931', '#785351', '#aa5875', '#df8a9f', '#f9c5ca'],
    ['#3a5435', '#697439', '#ac943d', '#e3b342', '#ffdb6a'],
    ['#324423', '#475f2a', '#667b35', '#94a847', '#cfca63'],
  ]
  function leaf(x: number, y: number, r: number, h: number, angle: number, color: string) {
    c.beginPath()
    c.ellipse(x, y, Math.max(0.3, r), Math.max(0.3, h), angle, 0, TAU)
    c.fillStyle = color
    c.fill()
  }
  for (let tile = 0; tile < 8; tile++) {
    c.save()
    c.translate((tile % 4) * size, Math.floor(tile / 4) * size)
    c.beginPath()
    c.rect(4, 4, 504, 504)
    c.clip()
    const shades = palettes[tile],
      gum = tile === 2,
      pine = tile === 3
    if (tile === 7) {
      for (let j = 0; j < 34; j++) {
        const side = j % 2 === 0 ? 1 : -1,
          s = side * (0.32 + rng() * 0.68),
          h = 50 + rng() * 254
        let px = 256,
          py = 257
        const color = pick(rng, shades)
        for (let i = 1; i <= 70; i++) {
          const v = i / 70,
            x = 256 + s * 225 * v,
            y = 257 - h * (1 - (v * 1.56 - 1) ** 2) + v * v * (h * 0.58 + rng() * 4)
          c.beginPath()
          c.moveTo(px, py)
          c.lineTo(x, y)
          c.lineWidth = 5.8 - 4.5 * v
          c.strokeStyle = color
          c.stroke()
          for (let a = -1; a <= 1; a += 2) {
            c.beginPath()
            c.moveTo(x, y)
            c.lineTo(x + side * (4 + 34 * v * (1 - v)), y + Math.sin(v * Math.PI) * (a === 1 ? 52 : -22))
            c.lineWidth = 2.4
            c.strokeStyle = pick(rng, [color, color, shades[3]])
            c.stroke()
          }
          px = x
          py = y
        }
      }
    } else {
      const groups: { x: number; y: number; r: number }[] = []
      for (let i = 0; i < (pine ? 184 : 104); i++) {
        const theta = rng() * TAU,
          r = Math.sqrt(rng())
        let x = 256 + Math.cos(theta) * r * 172,
          y = 246 + Math.sin(theta) * r * 159,
          s = 27 + rng() * 44
        if (pine) {
          y = 44 + rng() * 401
          x = 256 + (rng() - 0.5) * 0.78 * y
          s = 4 + y * 0.085 + rng() * 20
        }
        if (gum) {
          s *= 0.76
          y = 236 + Math.sin(theta) * r * 173
        }
        groups.push({ x, y, r: s })
      }
      groups.sort((a, b) => b.y - a.y)
      for (const { x, y, r } of groups) {
        const t = clamp(0.15 + (400 - y) / 590 + (rng() - 0.55) * 0.33)
        const dark = Math.floor(t * 2.9)
        leaf(x, y, r * 0.92, r * 0.65, rng() * 0.6 - 0.3, shades[dark])
        for (let j = 0; j < 44; j++) {
          const a = rng() * TAU,
            d = Math.sqrt(rng()),
            u = x + Math.cos(a) * d * r,
            v = y + Math.sin(a) * d * r * 0.79
          const k = clamp(Math.round(t * 3 + 0.5 + ((y - v) / r) * 0.94 + (rng() - 0.5) * 1.85), 0, 4)
          leaf(u, v, r * (0.05 + 0.28 * rng()), r * (0.04 + 0.16 * rng()), rng() * 2.8, shades[k])
          for (let h = 0; h < 3; h++)
            leaf(
              u + (rng() - 0.5) * r * 0.7,
              v + (rng() - 0.5) * r * 0.7,
              rng() * 6 + 1,
              rng() * 3 + 0.65,
              rng() * Math.PI,
              shades[clamp(k + (rng() > 0.6 ? 1 : -1), 0, 4)]
            )
        }
      }
    }
    c.restore()
  }
  const t = new T.CanvasTexture(c.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 2
  return t
}

class Leaves {
  readonly positions: number[] = []
  readonly normals: number[] = []
  readonly colors: number[] = []
  readonly uv: number[] = []
  readonly indices: number[] = []
  card(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
    tilt: number,
    tile: number,
    c: T.Color
  ) {
    const cw = Math.cos(angle) * w * 0.5,
      sw = Math.sin(angle) * w * 0.5,
      ct = Math.cos(tilt) * h * 0.5,
      st = Math.sin(tilt) * h * 0.5
    const base = this.positions.length / 3
    for (const [s, v] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ]) {
      const dx = cw * s + Math.sin(angle) * st * v,
        dz = sw * s - Math.cos(angle) * st * v
      this.positions.push(x + dx, y + ct * v, z + dz)
      const n = new T.Vector3(dx / w, 0.67 + v * 0.37, dz / w).normalize()
      this.normals.push(n.x, n.y, n.z)
      const k = 1 + v * 0.12
      this.colors.push(c.r * k, c.g * k, c.b * k)
      this.uv.push(((tile % 4) + 0.5 + s * 0.496) / 4, 1 - (Math.floor(tile / 4) + 0.5 - v * 0.496) / 2)
    }
    this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  geo() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.indices)
    return g
  }
}
export function createTrees(world: Campus, sky: SkyUniforms, small: boolean) {
  const group = new T.Group(),
    rng = random(657)
  group.name = 'Groves'
  const texture = canopyAtlas()
  const mat = new T.MeshLambertMaterial({
    map: texture,
    side: T.DoubleSide,
    alphaTest: 0.37,
    vertexColors: true,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.windTime = sky.windTime
    s.vertexShader =
      'uniform float windTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.x+=.066*sin(position.y*.73+position.z*.87+windTime*1.6);
      transformed.z+=.034*cos(position.x*.46+position.y*.3+windTime*1.45);
    `
      )
    // Double-sided cutouts represent whole bunches of leaves.
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `
      #include <normal_fragment_begin>
      if(!gl_FrontFacing) normal=-normal;
    `
    )
  }
  const trunkMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const blocks = new Map<string, Tree[]>()
  for (const tree of world.data.trees) {
    const key = Math.floor(tree[0] / 265) + ',' + Math.floor(tree[1] / 265)
    if (!blocks.has(key)) blocks.set(key, [])
    blocks.get(key)!.push(tree)
  }
  for (const trees of blocks.values()) {
    const leaves = new Leaves(),
      wood = new Batch(),
      low: number[] = []
    for (const [x, z, raw, kind] of trees) {
      const near = Math.hypot(x, z) < 495,
        far = !near && Math.hypot(x, z) > 885
      const gum = kind === 'gum',
        palm = kind === 'palm',
        pine = kind === 'pine',
        bloom = kind === 'bloom'
      const h = clamp(raw, 3.8, palm ? 17 : 24),
        y = world.ground(x, z)
      const ratio = palm ? 0.49 : gum ? 0.63 : pine ? 0.53 : bloom ? 0.99 : 0.88
      const w = Math.min(gum ? 15 : 13, h * ratio * (0.9 + 0.24 * rng()))
      const tile = palm
        ? 7
        : pine
          ? 3
          : gum
            ? 2
            : bloom
              ? pick(rng, [4, 4, 4, 5, 6])
              : pick(rng, [0, 0, 1, 1, 2])
      const col = new T.Color(
        pick(rng, ['#f4ffe7', '#f2efdb', '#fdf3d2', '#eaf0ff', '#f6f7ef'])
      ).multiplyScalar(0.79 + rng() * 0.59)
      const bark = palm
        ? '#947c5c'
        : gum
          ? '#a5997e'
          : pick(rng, ['#786351', '#695240', '#635648', '#897c64'])
      const base = palm ? 0.71 : pine ? 0.09 : gum ? 0.39 : 0.27
      const cy = (1 + base) * 0.5 * h + y
      const a = rng() * TAU,
        hh = h * (1 - base) * 1.13
      const r = clamp(h * 0.024, 0.095, 0.43)
      const tx = x + (rng() - 0.5) * w * 0.12,
        tz = z + (rng() - 0.5) * w * 0.12
      const split = y + h * (palm ? 0.85 : pine ? 0.66 : gum ? 0.32 : 0.295)
      wood.rod([x, y - 0.34, z], [tx, split, tz], r * 1.22, bark, near ? 6 : 4, r * 0.66)
      if (!palm && !pine && (!small || near) && !far) {
        for (let i = 0; i < 3; i++) {
          const angle = a + (i * TAU) / 3
          const high: XYZ = [
            tx + Math.cos(angle) * w * 0.195,
            y + h * (gum ? 0.63 : 0.57),
            tz + Math.sin(angle) * w * 0.195,
          ]
          wood.rod([tx, split - 0.3, tz], high, r * 0.62, bark, 4, r * 0.19)
        }
      }
      const begin = leaves.indices.length
      const cards = near && !small ? 4 : 3
      for (let i = 0; i < cards; i++) {
        const angle = a + (i * Math.PI) / cards
        leaves.card(tx, cy, tz, w * 1.1, hh, angle, (i % 2 ? 1 : -1) * (0.16 + 0.35 * rng()), tile, col)
      }
      low.push(...leaves.indices.slice(begin, begin + 6), ...leaves.indices.slice(begin + 12, begin + 18))
      if (!pine) leaves.card(tx, cy + hh * 0.115, tz, w, w * 0.97, a + 0.87, 1.24, tile, col)
      if (near && !small && !palm && !pine) {
        for (let i = 0; i < 3; i++) {
          const angle = a + (i * TAU) / 3
          leaves.card(
            tx + 0.23 * w * Math.cos(angle),
            cy + hh * (rng() - 0.6) * 0.35,
            tz + 0.23 * w * Math.sin(angle),
            w * 0.59,
            hh * 0.65,
            angle + 0.4,
            0.3 + rng() * 0.83,
            tile,
            col
          )
        }
      }
    }
    const mesh = new T.Mesh(leaves.geo(), mat)
    mesh.userData.fullIndex = mesh.geometry.index
    mesh.userData.farIndex =
      mesh.geometry.attributes.position.count > 65535
        ? new T.Uint32BufferAttribute(low, 1)
        : new T.Uint16BufferAttribute(low, 1)
    mesh.name = 'Leaves'
    mesh.castShadow = true
    mesh.receiveShadow = true
    const trunks = wood.mesh(trunkMat)
    trunks.name = 'Trunks'
    group.add(mesh, trunks)
  }
  return group
}
