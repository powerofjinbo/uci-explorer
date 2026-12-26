import * as T from 'three'
import { type Campus, random, pick, nearestOnLine, sampleLine, type Point, distance } from './campus'
import { Batch } from './mesh'
import { canvas } from './paint'

type Student = Point & {
  path: number[]
  length: number
  pace: number
  start: number
  lane: number
  height: number
  skin: T.Color
  shirt: T.Color
  hair: T.Color
  pants: T.Color
  name: string
  phase: number
}
const names = [
  'Sam',
  'Kai',
  'Jules',
  'Morgan',
  'Casey',
  'Alex',
  'Lou',
  'Sunny',
  'Charlie',
  'Quinn',
  'Robin',
  'Jamie',
  'Avery',
  'Taylor',
  'Devon',
  'River',
  'Sky',
  'Rowan',
  'Jess',
  'Reese',
]
const shirts = [
  '#1966a8',
  '#f6b533',
  '#e3dcca',
  '#304876',
  '#428680',
  '#b34545',
  '#576d93',
  '#783d5f',
  '#86b7ba',
  '#6a8051',
  '#b57250',
]
const skins = ['#b16d48', '#dc9768', '#fac091', '#f1bb8e', '#885239', '#815439', '#be875a', '#ecc6a6']
const hair = ['#442e20', '#382d2c', '#211e26', '#815039', '#c39c64', '#222730']
const pants = ['#384357', '#4b6386', '#243049', '#5b554f', '#262735', '#506780']
const white = '#ffffff',
  navy = '#152e4c'
const zero = new T.Color('white')

export class People {
  readonly root = new T.Group()
  readonly students: Student[] = []
  nearby?: Student
  private body: T.InstancedMesh[] = []
  private readonly matrix = new T.Matrix4()
  private readonly pose = new T.Object3D()
  private readonly limb = new T.Object3D()
  private clock = 0

  constructor(
    readonly world: Campus,
    scene: T.Scene
  ) {
    const rng = random(63703)
    const lanes = world.data.paths.filter(
      (q) =>
        q.k === 'ring' || q.k === 'inner' || q.bridge || (q.k === 'walk' && Math.hypot(q.p[0], q.p[1]) < 470)
    )
    const add = (p: number[], n: number, w: number) => {
      const length = nearestOnLine(0, 0, p).len
      for (let i = 0; i < n; i++) {
        const start = rng() * 2 * length
        const s = sampleLine(p, Math.min(2 * length - start, start))
        this.students.push({
          ...s,
          path: p,
          length,
          start,
          lane: (rng() - 0.5) * w * 0.59,
          height: 0.868 + rng() * 0.209,
          phase: rng() * 6,
          skin: new T.Color(pick(rng, skins)),
          shirt: new T.Color(pick(rng, shirts)),
          hair: new T.Color(pick(rng, hair)),
          pants: new T.Color(pick(rng, pants)),
          name: pick(rng, names),
          pace: 1.1 + 0.63 * rng(),
        })
      }
    }
    for (const q of lanes) {
      const l = nearestOnLine(0, 0, q.p).len
      if (l < 13) continue
      if (q.k === 'inner') add(q.p, 13, q.w)
      else if (q.k === 'ring' || q.bridge) add(q.p, Math.max(1, Math.floor(l / (q.bridge ? 38 : 24))), q.w)
      else if (l > 26 && rng() < 0.114) add(q.p, 1, q.w)
    }
    add([173, -231, 143, -195, 111, -149, 89, -115, 67, -87, 58, -61], 11, 7)
    add([48, -258, 68, -255, 106, -241, 135, -231, 171, -201], 9, 6)
    add([-87, 128, -69, 149, -43, 162, -15, 165], 5, 6)
    add([-347, 6, -295, 6, -261, 5], 6, 4)
    add([1293, 267, 1322, 254, 1341, 253], 5, 5)
    add([126, 176, 149, 198, 164, 215, 186, 224], 6, 6)
    const material = new T.MeshLambertMaterial({ vertexColors: true })
    const part = (fn: (g: Batch) => void, mat: T.Material = material) => {
      const g = new Batch()
      fn(g)
      const mesh = new T.InstancedMesh(g.geo(), mat, this.students.length)
      mesh.frustumCulled = false
      mesh.receiveShadow = true
      this.body.push(mesh)
      this.root.add(mesh)
    }
    part((g) => {
      g.box(0, 1.067, 0, 0.439, 0.577, 0.296, white)
      g.box(0, 1.346, 0.017, 0.453, 0.098, 0.339, '#e6e3d9')
      g.box(0, 1.149, -0.152, 0.18, 0.073, 0.02, '#ebe9d6')
    })
    part((g) => {
      g.cylinder(0, 1.354, 0, 0.1, 0.18, white, 6)
      g.cylinder(0, 1.498, -0.017, 0.161, 0.274, white, 9, 0.19)
      for (const s of [-1, 1]) g.box(s * 0.167, 1.609, -0.017, 0.06, 0.091, 0.084, white)
    })
    part((g) => {
      g.cylinder(0, 1.677, -0.011, 0.198, 0.113, white, 9, 0.179)
      g.cylinder(0, 1.79, -0.011, 0.179, 0.058, white, 9, 0.089)
      g.box(0, 1.606, 0.108, 0.309, 0.189, 0.132, white)
    })
    part((g) => {
      for (const s of [-1, 1]) {
        g.box(s * 0.061, 1.607, -0.189, 0.024, 0.027, 0.022, '#191d21')
        g.box(s * 0.137, 1.236, -0.15, 0.043, 0.307, 0.032, navy)
      }
      g.box(0, 1.115, 0.21, 0.367, 0.51, 0.177, navy)
      g.box(0, 1.037, 0.309, 0.279, 0.233, 0.044, '#344d6d')
      g.box(0, 1.208, 0.307, 0.154, 0.05, 0.012, '#efbf57')
    })
    for (const s of [-1, 1]) {
      part((g) => g.box(s * 0.032, -0.158, 0, 0.145, 0.372, 0.194, white))
      part((g) => g.box(s * 0.038, -0.433, -0.022, 0.104, 0.303, 0.111, white))
      part((g) => g.box(0, -0.325, 0, 0.174, 0.72, 0.187, white))
      part((g) => {
        g.box(0, -0.68, -0.044, 0.184, 0.129, 0.292, '#eee9d8')
        g.box(0, -0.742, -0.044, 0.189, 0.041, 0.302, '#324154')
      })
    }
    const c = canvas(48),
      shade = c.createRadialGradient(24, 24, 0, 24, 24, 24)
    shade.addColorStop(0, '#0b1e2e95')
    shade.addColorStop(1, '#0b1e2e00')
    c.fillStyle = shade
    c.fillRect(0, 0, 48, 48)
    part(
      (g) =>
        g.quad([-0.61, 0.017, -0.5], [-0.61, 0.017, 0.5], [0.61, 0.017, 0.5], [0.61, 0.017, -0.5], white),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(c.canvas),
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        depthWrite: false,
      })
    )
    scene.add(this.root)
  }
  update(player: Point, dt: number, enabled: boolean, move: boolean) {
    this.nearby = undefined
    this.root.visible = enabled
    if (!enabled) return
    if (move) this.clock += dt
    const t = this.clock
    let nearby = 4.1,
      index = 0
    const { body, pose, limb, matrix } = this
    const set = (part: number, dx: number, y: number, theta: number, col = zero) => {
      const mesh = body[part]
      if (dx === 0 && y === 0) mesh.setMatrixAt(index, pose.matrix)
      else {
        limb.position.set(dx, y, 0)
        limb.rotation.x = theta
        limb.updateMatrix()
        mesh.setMatrixAt(index, matrix.multiplyMatrices(pose.matrix, limb.matrix))
      }
      mesh.setColorAt(index, col)
    }
    for (const s of this.students) {
      const l = (s.start + t * s.pace) % (s.length * 2),
        rev = l > s.length
      const point = sampleLine(s.path, rev ? s.length * 2 - l : l)
      const a = point.theta
      s.x = point.x - Math.sin(a) * s.lane
      s.z = point.z + Math.cos(a) * s.lane
      const d = distance(s, player)
      if (d > 247 || !this.world.free(s.x, s.z, 0.216)) continue
      if (d < nearby) {
        this.nearby = s
        nearby = d
      }
      const theta = a + Math.PI / 2 + (rev ? Math.PI : 0),
        wave = Math.sin(t * s.pace * 4.27 + s.phase)
      pose.position.set(s.x, this.world.deck(s.x, s.z) + Math.abs(wave) * 0.027, s.z)
      pose.rotation.set(0, -theta, 0)
      pose.scale.setScalar(s.height)
      pose.updateMatrix()
      set(0, 0, 0, 0, s.shirt)
      set(1, 0, 0, 0, s.skin)
      set(2, 0, 0, 0, s.hair)
      set(3, 0, 0, 0)
      for (let j = 0; j < 2; j++) {
        const base = 4 + j * 4,
          side = j * 2 - 1
        const swing = wave * side
        set(base, side * 0.213, 1.318, -0.53 * swing, s.shirt)
        set(base + 1, side * 0.213, 1.318, -0.53 * swing, s.skin)
        set(base + 2, side * 0.111, 0.781, 0.57 * swing, s.pants)
        set(base + 3, side * 0.111, 0.781, 0.57 * swing)
      }
      set(12, 0, 0, 0)
      index++
    }
    for (const mesh of body) {
      mesh.count = index
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
}
