import * as T from 'three'
import { Batch, type XYZ, shade } from './mesh'
import { type Campus, type Point, TAU, clamp } from './campus'
import { gateway, via } from './terraces'
import { deliveries } from './courtSites'
import { canvas } from './paint'
import type { SkyUniforms } from './materials'

const axle = 0.0975,
  lens = '#11222c',
  coal = '#252a2e',
  trim = '#39414a',
  tire = '#252524',
  white = '#edf0f2'
type Form = [width: number, depth: number, radius: number, height: number, color: string, gloss?: number]

class Coachwork {
  private pos: number[] = []
  private idx: number[] = []
  private col: number[] = []
  private shine: number[] = []
  readonly small = new Batch()
  section(rows: Form[], corners: number) {
    const count = (corners + 1) * 4
    for (let j = 0; j < rows.length; j++) {
      const [w, d, r, y, t, g] = rows[j]
      const c = new T.Color(t)
      for (let i = 0; i < count; i++) {
        const k = Math.floor(i / (corners + 1))
        const phi = Math.PI * 0.5 * (k + (i % (corners + 1)) / corners)
        const x = (k === 0 || k === 3 ? 1 : -1) * (0.5 * w - r) + r * Math.cos(phi)
        const z = (k < 2 ? 1 : -1) * (0.5 * d - r) + r * Math.sin(phi)
        this.pos.push(x, y, z)
        this.col.push(c.r, c.g, c.b)
        this.shine.push(g ?? 0.57)
      }
      if (j) this.connect(count, false)
    }
  }
  circle(radius: number, depth: number, color: string, n: number, gloss: number, first = false) {
    const c = new T.Color(color)
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n
      this.pos.push(radius * Math.cos(a), radius * Math.sin(a), depth)
      this.col.push(c.r, c.g, c.b)
      this.shine.push(gloss)
    }
    if (!first) this.connect(n, true)
  }
  private connect(count: number, reverse: boolean) {
    const j = this.pos.length / 3 - 2 * count
    for (let i = 0; i < count; i++) {
      const a = j + i,
        b = j + ((i + 1) % count),
        c = a + count,
        d = b + count
      if (reverse) this.idx.push(a, b, d, a, d, c)
      else this.idx.push(a, c, d, a, d, b)
    }
  }
  finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    const norm = [...g.attributes.normal.array]
    // A continuous shallow crown across the lid. Near the top the long
    // diagonal of a tapered quad otherwise dominates weighted normals.
    for (let i = 0; i < norm.length; i += 3) {
      const y = this.pos[i + 1]
      if (y < 0.558) continue
      const q = new T.Vector3(this.pos[i] * 0.44, 1, this.pos[i + 2] * 0.743).normalize()
      norm[i] = q.x
      norm[i + 1] = q.y
      norm[i + 2] = q.z
    }
    const n = this.pos.length / 3,
      h = this.small
    for (const i of h.idx) this.idx.push(n + i)
    this.pos.push(...h.pos)
    this.col.push(...h.col)
    norm.push(...h.normals)
    this.shine.push(...Array.from(h.surface,(k) => (k === 1 ? 0.94 : k === 2 ? 1.35 : 0.377)))
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.setAttribute('coat', new T.Float32BufferAttribute(this.shine, 1))
    g.setIndex(this.idx)
    return g
  }
}

export function courierWheel(detail: number) {
  const a = new Coachwork()
  const n = [9, 15, 30][detail]
  a.circle(0.021, -0.032, coal, n, 0.21, true)
  a.circle(0.084, -0.032, tire, n, 0.22)
  a.circle(0.0975, -0.023, tire, n, 0.15)
  a.circle(0.0975, 0.021, '#302f2d', n, 0.21)
  a.circle(0.091, 0.031, tire, n, 0.21)
  a.circle(0.079, 0.036, '#161a1c', n, 0.2)
  a.circle(0.075, 0.036, '#212629', n, 0.377)
  a.circle(0.073, 0.037, '#d6c95b', n, 0.427)
  a.circle(0.069, 0.037, '#d1c55a', n, 0.427)
  a.circle(0.067, 0.038, '#2e3436', n, 0.388)
  a.circle(0.022, 0.04, '#202325', n, 0.32)
  a.circle(0.0001, 0.042, '#181c1d', n, 0.36)
  if (detail === 2) {
    for (let i = 0; i < 40; i++) {
      const q = (TAU * i) / 40
      const edge = (a: number, r: number, s: number): XYZ => [Math.cos(a) * r, Math.sin(a) * r, s]
      for (const s of [-1, 1])
        a.small.quad(
          edge(q, 0.098, 0),
          edge(q + 0.062, 0.098, 0),
          edge(q + 0.122, 0.0979, s * 0.021),
          edge(q + 0.069, 0.0979, s * 0.021),
          '#202022'
        )
    }
  }
  return a.finish()
}
export function courierShell(detail: number) {
  const a = new Coachwork()
  const g = a.small,
    n = [2, 4, 8][detail]
  a.section(
    [
      [0.501, 0.312, 0.103, 0.139, '#1a2027', 0.21],
      [0.542, 0.341, 0.108, 0.146, '#20262c', 0.21],
      [0.621, 0.358, 0.14, 0.207, coal, 0.31],
      [0.654, 0.417, 0.149, 0.229, trim, 0.32],
      [0.671, 0.451, 0.158, 0.273, coal, 0.38],
      [0.675, 0.455, 0.158, 0.296, coal, 0.39],
      [0.677, 0.455, 0.157, 0.298, '#10141a', 0.37],
      [0.679, 0.458, 0.157, 0.299, '#a5b1b7'],
      [0.681, 0.462, 0.158, 0.309, '#d3d8da'],
      [0.686, 0.467, 0.158, 0.478, white],
      [0.684, 0.466, 0.156, 0.49, '#cad3da'],
      [0.677, 0.462, 0.158, 0.494, coal, 0.92],
      [0.68, 0.463, 0.158, 0.518, lens, 0.96],
      [0.666, 0.458, 0.16, 0.529, '#1e242a', 0.89],
    ],
    n
  )
  a.section(
    [
      [0.667, 0.454, 0.152, 0.526, trim, 0.57],
      [0.691, 0.472, 0.159, 0.53, '#ccd2d7'],
      [0.697, 0.475, 0.157, 0.54, white],
      [0.681, 0.461, 0.156, 0.552, white],
      [0.649, 0.433, 0.159, 0.56, '#e4e9ef'],
      [0.561, 0.361, 0.128, 0.568, white],
      [0.254, 0.213, 0.087, 0.57, '#edf2f5'],
      [0.004, 0.003, 0.001, 0.571, white],
    ],
    n
  )
  for (const s of [-1, 1]) {
    // Pivoting undercarriage and shadow line under the white body.
    g.box(0, 0.164, s * 0.194, 0.491, 0.049, 0.029, '#151922')
    g.rod([-0.231, axle, 0.21 * s], [-0.031, 0.183, 0.189 * s], 0.037, trim, 6)
    g.rod([0.232, axle, 0.204 * s], [0.097, 0.168, 0.19 * s], 0.036, coal, 6)
    g.box(-0.335, 0.499, s * 0.043, 0.015, 0.024, 0.083, '#a01e16', 0, 2)
    if (detail) {
      const r = (x: number, y: number, z: number, d: number, k: string) =>
        g.rod([x, y, z * s], [x, y, (z + 0.01) * s], d, k, 10)
      g.box(0.166, 0.475, 0.223 * s, 0.092, 0.059, 0.025, '#171e24')
      g.box(0.17, 0.413, 0.231 * s, 0.0025, 0.176, 0.002, '#969da3')
      g.box(-0.175, 0.413, 0.231 * s, 0.0025, 0.176, 0.002, '#969da3')
      r(0.164, 0.477, 0.229, 0.028, '#353e47')
      r(0.164, 0.477, 0.239, 0.018, '#0d181e')
      r(0.164, 0.477, 0.248, 0.009, '#33536b')
      g.box(0.297, 0.512, 0.16 * s, 0.079, 0.019, 0.022, trim, 0.723 * s)
      for (let i = 0; i < 3; i++) {
        const aX = -0.342 + 0.046 * i * 0.12
        g.box(aX, 0.51, s * (0.041 + i * 0.019), 0.01, 0.008, 0.009, '#f65020', 0, 2)
      }
      g.box(0.336, 0.491, s * 0.083, 0.016, 0.027, 0.046, '#eee8d7', 0, 2)
      g.rod([0.334, 0.435, s * 0.056], [0.349, 0.435, s * 0.056], 0.022, '#727e89', 12)
      g.rod([0.349, 0.435, s * 0.056], [0.352, 0.435, s * 0.056], 0.017, '#111b24', 12)
      g.rod([0.352, 0.435, s * 0.056], [0.354, 0.435, s * 0.056], 0.01, '#2e526a', 12)
      g.box(0.354, 0.442, s * 0.056, 0.002, 0.004, 0.005, '#a5cede')
      g.box(-0.334, 0.375, s * 0.043, 0.012, 0.063, 0.014, trim)
      g.box(-0.164, 0.452, s * 0.234, 0.014, 0.014, 0.003, '#7c8082')
      g.box(-0.164, 0.452, s * 0.2353, 0.007, 0.007, 0.003, '#2c3131')
    }
  }
  // A narrow amber pennant on a backward-leaning, jointed mast.
  g.rod([0.164, 0.475, 0.231], [0.156, 0.542, 0.24], 0.009, coal, 7)
  g.rod([0.156, 0.533, 0.24], [0.084, 1.179, 0.24], 0.0044, '#222526', 6, 0.0038)
  g.rod([0.079, 1.064, 0.24], [0.081, 1.185, 0.24], 0.0062, '#a43413', 5)
  for (const side of [-1, 1]) {
    const l: XYZ = [0.083, 1.187, 0.24],
      m: XYZ = [-0.042, 1.171, 0.24 + side * 0.018],
      e: XYZ = [-0.114, 1.155, 0.24 + side * 0.015],
      b: XYZ = [0.083, 1.065, 0.24],
      r: XYZ = [-0.038, 1.094, 0.24 + side * 0.021],
      q: XYZ = [-0.099, 1.119, 0.24 + side * 0.018]
    const orange = side < 0 ? '#ec4b05' : '#ff5b0d'
    if (side < 0) {
      g.quad(l, b, r, m, orange)
      g.quad(m, r, q, e, '#fc6b15')
    } else {
      g.quad(b, l, m, r, orange)
      g.quad(r, m, e, q, '#f25d0a')
    }
  }
  if (detail === 2) {
    g.rod([0.336, 0.295, 0], [0.348, 0.295, 0], 0.015, '#141b21', 8)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        g.box(-0.213, 0.25 + 0.0038 * i, side * 0.214, 0.037, 0.0016, 0.004, shade(trim, 0.6), -0.25 * side)
    }
  }
  return a.finish()
}

const theta = Math.atan2(gateway.s, gateway.c)
const halfTrack = 0.244,
  turn = 1.41
export const courierRuns = [
  [241, 269, 4.223],
  [190, 224, 56.253],
]
// Tangent-continuous, constant arc length. Course distance and signed motion
// in each set of tires diverge on the curved parts of the run.
export function courierCourse(distance: number, lo: number, hi: number) {
  const half = hi - lo + Math.PI * turn
  const side = Math.floor(distance / half)
  const rev = side % 2 !== 0
  const gap = distance - side * half - (hi - lo)
  const angle = Math.max(0, gap / turn)
  const u = (rev ? lo : hi) + (rev ? -1 : 1) * (gap < 0 ? gap : turn * Math.sin(angle))
  const v = (rev ? turn : -turn) * Math.cos(angle)
  const arc = side * Math.PI + angle
  const yaw = theta + arc
  return { u, v, yaw, arc, curve: clamp(1 + gap / 1.204) }
}

export function giveWay(p: Point, yaw: number, walkers: Point[], player?: Point) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const range = (pt: Point) => {
    const dx = pt.x - p.x,
      dz = pt.z - p.z
    if (Math.abs(dx) > 2.58 || Math.abs(dz) > 2.58) return 1
    const ahead = c * dx + s * dz,
      offset = Math.abs(c * dz - s * dx)
    if (ahead < 0 || ahead > 2.37 || offset > 1.09) return 1
    return Math.max(clamp((ahead - 0.864) / 1.439), clamp((offset - 0.689) / 0.4))
  }
  let brake = player ? range(player) : 1
  for (const item of walkers) brake = Math.min(brake, range(item))
  return brake
}

function painted(sky: SkyUniforms) {
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    shadowSide: T.DoubleSide,
  })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky)
    s.vertexShader =
      `attribute float coat;
   varying float coating;
   ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     coating=coat;
   `
      )
    s.fragmentShader =
      `varying float coating;
   uniform vec3 sunDir, topColor, fogTint;
   uniform float daylight,cloud,night;
   ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec3 eye=normalize(vViewPosition);
     vec3 bounce=reflect(-eye,normal)*mat3(viewMatrix);
     float glare=pow(max(0.,dot(normal,normalize(eye+mat3(viewMatrix)*sunDir))),146.);
     float grazing=pow(max(0.,1.-dot(normal,eye)),4.);
     float glass=smoothstep(.69,.9,coating);
     vec3 skyReflection=mix(fogTint,topColor,sqrt(max(0.,bounce.y)))*daylight;
     vec3 hedge=mix(vec3(.038,.046,.019),skyReflection,smoothstep(.11,.28,bounce.y));
     float visible=smoothstep(.018,.46,length(outgoingLight)/(length(diffuseColor.rgb)+.007));
     float hard=coating*coating;
     outgoingLight+=visible*(1.-cloud)*glare*daylight*hard*2.4;
     outgoingLight*=1.-.105*hard;
     outgoingLight+=hedge*mix(.087,.35,glass)*hard*(1.+grazing*2.5);
     outgoingLight+=diffuseColor.rgb*step(1.25,coating)*(.47+1.93*night);
     #include <opaque_fragment>
   `
      )
  }
  return material
}
function decals() {
  const ctx = canvas(960, 336)
  ctx.fillStyle = '#202329'
  ctx.beginPath()
  ctx.roundRect(0, 0, 960, 336, 26)
  ctx.fill()
  ctx.fillStyle = '#f4f6f6'
  ctx.font = 'bold 96px Arial,sans-serif'
  ctx.fillText('Hungry?', 32, 98)
  ctx.font = 'bold 87px Arial,sans-serif'
  ctx.fillText('I deliver to Anteaters!', 32, 201, 894)
  ctx.fillStyle = '#d9e0ea'
  ctx.font = 'bold 72px Arial,sans-serif'
  ctx.fillText('UC IRVINE', 32, 301)
  const map = new T.CanvasTexture(ctx.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return new T.MeshLambertMaterial({ map, alphaTest: 0.47 })
}
function shadow() {
  const ctx = canvas(128)
  for (const x of [33, 64, 95])
    for (const z of [31, 97]) {
      const blob = ctx.createRadialGradient(x, z, 0, x, z, 13)
      blob.addColorStop(0, '#060514da')
      blob.addColorStop(0.33, '#06051481')
      blob.addColorStop(1, '#06051400')
      ctx.fillStyle = blob
      ctx.fillRect(x - 14, z - 14, 28, 28)
    }
  const center = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  center.addColorStop(0, '#0906189f')
  center.addColorStop(0.6, '#09061859')
  center.addColorStop(1, '#09061800')
  ctx.fillStyle = center
  ctx.fillRect(0, 0, 128, 128)
  return new T.MeshBasicMaterial({
    map: new T.CanvasTexture(ctx.canvas),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
}

export class Couriers {
  readonly group = new T.Group()
  private sets: T.InstancedMesh[] = []
  private levels: { shell: T.InstancedMesh; wheels: T.InstancedMesh }[]
  private badges: T.InstancedMesh
  private shade: T.InstancedMesh
  private routes = courierRuns.map(([left, right, distance]) => ({ left, right, distance, speed: 0 }))
  private frame = new T.Object3D()
  private transform = new T.Matrix4()
  private local = new T.Matrix4()
  private spin = new T.Matrix4()
  private flip = new T.Matrix4().makeRotationY(Math.PI)
  constructor(
    private world: Campus,
    sky: SkyUniforms
  ) {
    const count = deliveries.length + this.routes.length
    const paint = painted(sky)
    const make = (g: T.BufferGeometry, m: T.Material, n: number, name: string) => {
      const mesh = new T.InstancedMesh(g, m, n)
      mesh.name = 'Couriers · ' + name
      mesh.count = 0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.castShadow = m === paint
      mesh.receiveShadow = !m.transparent
      this.group.add(mesh)
      this.sets.push(mesh)
      return mesh
    }
    this.levels = [0, 1, 2].map((k) => ({
      shell: make(courierShell(k), paint, count, 'Body'),
      wheels: make(courierWheel(k), paint, count * 6, 'Wheels'),
    }))
    this.badges = make(new T.PlaneGeometry(0.305, 0.107), decals(), count * 2, 'Badges')
    this.shade = make(new T.PlaneGeometry(1.015, 0.947).rotateX(-Math.PI / 2), shadow(), count, 'Contact')
  }
  advance(dt: number, walkers: Point[], player: Point | undefined, wet: boolean) {
    const t = clamp(dt, 0, 0.24)
    for (const route of this.routes) {
      const q = courierCourse(route.distance, route.left, route.right)
      const [x, z] = via(q.u, q.v)
      const brake = giveWay({ x, z }, q.yaw, walkers, player)
      const target = (wet ? 0.753 : 1.049) * (1 - 0.442 * q.curve) * brake
      route.speed += clamp(target - route.speed, -2.318 * t, 0.817 * t)
      route.distance += route.speed * t
    }
  }
  update(camera: T.Vector3, tier: number, moving: boolean) {
    for (const m of this.sets) m.count = 0
    for (const row of deliveries) this.place(camera, tier, row.u, row.v, row.yaw)
    if (moving)
      for (const q of this.routes) {
        const c = courierCourse(q.distance, q.left, q.right)
        this.place(camera, tier, c.u, c.v, c.yaw, q.distance, c.arc)
      }
    for (const m of this.sets) {
      m.visible = m.count !== 0
      if (m.visible) {
        m.instanceMatrix.needsUpdate = true
        m.computeBoundingSphere()
      }
    }
  }
  private place(
    camera: T.Vector3,
    tier: number,
    u: number,
    v: number,
    yaw: number,
    distance?: number,
    arc = 0
  ) {
    const [x, z] = via(u, v)
    const a = this.frame
    const y = this.world.deck(x, z)
    a.position.set(x, y + (distance == null ? 0.018 : 0.002), z)
    const dist = a.position.distanceToSquared(camera)
    if (dist > (tier ? 142 : 49) ** 2) return
    const level = dist < [0, 2.7, 4.8, 11, 19][tier] ** 2 ? 2 : dist < [0, 9, 13, 23, 35][tier] ** 2 ? 1 : 0
    const { shell, wheels } = this.levels[level]
    const grade = u > 232 ? 0.22 / 39.4 : -0.06 / 41.8
    a.rotation.set(0, -yaw, grade * Math.cos(yaw - theta), 'YZX')
    a.updateMatrix()
    const local = this.local,
      matrix = this.transform
    shell.setMatrixAt(shell.count++, a.matrix)
    if (level || distance != null) {
      local.makeTranslation(0, 0.0034, 0)
      this.shade.setMatrixAt(this.shade.count++, matrix.multiplyMatrices(a.matrix, local))
    }
    for (const side of [-1, 1]) {
      if (level > 0) {
        local.makeTranslation(-0.009, 0.398, 0.2344 * side)
        if (side < 0) local.multiply(this.flip)
        this.badges.setMatrixAt(this.badges.count++, matrix.multiplyMatrices(a.matrix, local))
      }
      const lateral = side * halfTrack
      this.spin.makeRotationZ(-((distance ?? 0) - lateral * arc) / axle)
      for (const wheel of [-0.231, 0, 0.231]) {
        local.makeTranslation(wheel, axle, lateral).multiply(this.spin)
        if (side < 0) local.multiply(this.flip)
        wheels.setMatrixAt(wheels.count++, matrix.multiplyMatrices(a.matrix, local))
      }
    }
  }
}
