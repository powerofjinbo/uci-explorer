import { nearWatson, watsonLevel } from './watsonSite'
import { paved } from './terraces'
import { siteField } from './siteField'
import * as T from 'three'
import { type Campus, TAU, random, pick } from './campus'
import type { SkyUniforms } from './materials'
import type { PathCover } from './paths'

// Stable world-space scatter. The position of each tuft is independent of
// the camera centre and of the level-of-detail transition.
const hash = (x: number, z: number) => {
  let h = Math.imul(x, 0x1f1f1f1f) ^ Math.imul(z, 0x343291ac)
  h = Math.imul(h ^ (h >>> 13), 0x85ebca6b)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

function blades(sky: SkyUniforms) {
  const g = new T.BufferGeometry()
  const pos: number[] = [],
    colors: number[] = [],
    normals: number[] = []
  const rng = random(1998)
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4
    const dx = Math.cos(a),
      dz = Math.sin(a)
    const size = 0.008 + rng() * 0.012
    const radius = rng() * 0.115
    const tip = 0.022 + rng() * 0.039
    const x = dx * radius,
      z = dz * radius
    pos.push(
      x - dz * size,
      -0.012,
      z + dx * size,
      x + dz * size,
      -0.012,
      z - dx * size,
      x + dx * 0.031,
      tip,
      z + dz * 0.031
    )
    const brightness = 0.86 + 0.42 * rng()
    colors.push(
      0.117,
      0.193,
      0.034,
      0.155,
      0.212,
      0.046,
      0.241 * brightness,
      0.372 * brightness,
      0.074 * brightness
    )
    for (let i = 0; i < 3; i++) normals.push(dx * 0.35, 0.937, dz * 0.35)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  m.onBeforeCompile = (s) => {
    s.uniforms.windTime = sky.windTime
    s.uniforms.siteMap = siteField
    s.uniforms.night = sky.night
    s.vertexShader =
      'uniform float windTime;varying vec2 lawnPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 origin=instanceMatrix[3].xyz;
      lawnPos=origin.xz;
      float follow=length(origin-cameraPosition);
      float tip=max(position.y,.0);
      transformed.x+=tip*.12*sin(2.1*windTime+origin.z+origin.x*1.3);
      transformed.y-=tip*(1.17*smoothstep(6.,12.,follow));
    `
      )
    s.fragmentShader =
      'varying vec2 lawnPos;uniform sampler2D siteMap; uniform float night;\n' +
      s.fragmentShader
        .replace(
          '#include <opaque_fragment>',
          `
      float pool=texture2D(siteMap,(lawnPos+vec2(1280.,1152.))/vec2(3072.,2304.)).b;
      outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.29)*pool*night*1.52;
      #include <opaque_fragment>
    `
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
      #include <normal_fragment_begin>
      if(!gl_FrontFacing)normal=-normal;
    `
        )
  }
  const field = new T.InstancedMesh(g, m, 37800)
  field.name = 'Lawn blades'
  field.instanceMatrix.setUsage(T.DynamicDrawUsage)
  field.frustumCulled = false
  field.receiveShadow = true
  field.count = 0
  return field
}

function leafLitter() {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0.001, -0.058, -0.021, 0.007, -0.016, 0, 0.0035, 0.006, 0.023, 0.006, -0.018, -0.012, 0.011, 0.025,
        0.012, 0.008, 0.028, 0, 0.014, 0.057,
      ],
      3
    )
  )
  g.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      [0.63, 0.58, 0.51, 0.94, 0.88, 0.78, 1, 1, 1, 0.79, 0.7, 0.56, 1, 1, 1, 0.86, 0.83, 0.77, 1, 1, 0.98],
      3
    )
  )
  g.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 6, 3, 2, 5, 2, 6, 5])
  g.computeVertexNormals()
  const m = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetFactor: -1.1,
  })
  const mesh = new T.InstancedMesh(g, m, 6400)
  mesh.name = 'Fallen leaves and petals'
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  mesh.count = 0
  return mesh
}

export class GroundCover {
  readonly group = new T.Group()
  private lawn: ReturnType<typeof blades>
  private litter = leafLitter()
  private last = new T.Vector2(1e5, 1e5)
  private lastTier = -1
  constructor(
    private world: Campus,
    private paths: PathCover,
    sky: SkyUniforms
  ) {
    this.lawn = blades(sky)
    this.group.add(this.lawn, this.litter)
  }
  update(p: T.Vector3, tier: number) {
    const { world, paths, lawn, litter } = this
    this.group.visible = tier >= 2 && p.y - world.ground(p.x, p.z) < 12
    if (!this.group.visible) return
    const x0 = Math.round(p.x / 1.5) * 1.5,
      z0 = Math.round(p.z / 1.5) * 1.5
    if (this.last.x === x0 && this.last.y === z0 && tier === this.lastTier) return
    this.last.set(x0, z0)
    this.lastTier = tier
    const obj = new T.Object3D(),
      color = new T.Color()
    const spacing = tier === 4 ? 0.122 : tier === 3 ? 0.14 : 0.25
    lawn.count = 0
    for (let i = Math.floor((x0 - 13) / spacing); i < (x0 + 13) / spacing; i++) {
      for (let j = Math.floor((z0 - 13) / spacing); j < (z0 + 13) / spacing; j++) {
        const x = (i + hash(i, j)) * spacing,
          z = (j + hash(j, i + 9)) * spacing
        if ((x - x0) ** 2 + (z - z0) ** 2 > 13 * 13) continue
        const green = paths.vegetated(x, z)
        if (!green || paved(x, z) != null || paths.distance(x, z) < 0.205) continue
        if (nearWatson(x, z) && watsonLevel(x, z) != null) continue
        if (lawn.count === lawn.instanceMatrix.count) break
        const key = hash(i - 67, j + 119)
        const y = world.ground(x, z)
        obj.position.set(x, y + 0.002, z)
        obj.rotation.set(0, key * TAU, 0)
        const dry = hash(i * 2, j) * 0.15
        const wave = Math.sin(x * 1.89 + Math.cos(z * 0.73) * 3.77 - z * 0.8)
        obj.scale.set(1, 0.46 + key * 0.64 + wave * 0.14, 1)
        obj.updateMatrix()
        color.setRGB(1 + dry, 0.97 + key * 0.11, 0.96).multiplyScalar(green * green * (0.89 + wave * 0.14))
        lawn.setMatrixAt(lawn.count, obj.matrix)
        lawn.setColorAt(lawn.count++, color)
      }
    }
    litter.count = 0
    for (const [cx, cz, h, species] of world.data.trees) {
      if (Math.abs(cx - x0) > 31 || Math.abs(cz - z0) > 31 || species === 'palm') continue
      const rand = random(Math.round(cx * 17275 + cz * 1169))
      const bloom = species === 'bloom',
        gum = species === 'gum'
      const size = Math.min(h * 0.49, 7.3)
      const amount = bloom ? 22 : gum ? 14 : 8
      for (let j = 0; j < amount; j++) {
        const d = (0.1 + rand() * 1.11) * size
        const a = rand() * TAU
        const px = cx + Math.sin(a) * d,
          pz = cz + Math.cos(a) * d
        const n = rand() * (bloom ? 24 : 9) + 2
        for (let k = 0; k < n; k++) {
          const r = rand() * rand() * 1.27,
            angle = rand() * TAU
          const x = px + Math.cos(angle) * r,
            z = pz + Math.sin(angle) * r
          if ((x - p.x) ** 2 + (z - p.z) ** 2 > 22 * 22 || litter.count === litter.instanceMatrix.count)
            continue
          const y = paved(x, z) ?? world.ground(x, z)
          const rx = (world.ground(x, z - 0.09) - world.ground(x, z + 0.09)) / 0.18
          const rz = (world.ground(x + 0.09, z) - world.ground(x - 0.09, z)) / 0.18
          obj.position.set(x, y + 0.006, z)
          obj.rotation.set(rx, rand() * TAU, rz, 'XZY')
          const length = 0.43 + rand() * 0.94
          obj.scale.set(gum ? 0.49 * length : length, 1, bloom ? 0.55 * length : gum ? length * 1.38 : length)
          obj.updateMatrix()
          color.set(
            bloom
              ? pick(rand, ['#977bac', '#976fb0', '#ca9bd2'])
              : pick(rand, ['#957744', '#917545', '#604727', '#81643e', '#afa06a', '#80774a'])
          )
          litter.setMatrixAt(litter.count, obj.matrix)
          litter.setColorAt(litter.count++, color)
        }
      }
    }
    for (const m of [lawn, litter]) {
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
  }
}
