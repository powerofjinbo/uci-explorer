import * as T from 'three'
import { type Campus, random, pick, nearestOnLine, sampleLine, type Point, distance } from './campus'
import * as cloth from './wardrobe'
import { portraitMaterial, type Portraits } from './portraits'
import { TAU, clamp } from './campus'
import { via, onAxis, physical } from './terraces'
import { footfall, kneePose, pelvisHeight } from './stride'
import {ringSection} from './innerRing'
import { canvas } from './paint'

type Student = Point & {
  path: number[]
  length: number
  pace: number
  start: number
  lane: number
  ring:boolean
  height: number
  build: number
  bag: T.Color | null
  outfit: number
  style: number
  face: number
  tint: T.Color
  glasses: boolean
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
  '#252936',
  '#d6d9d7',
  '#ece9d9',
  '#c69c93',
  '#24212a',
  '#394556',
  '#566457',
  '#ded7ce',
]
const hair = ['#442e20', '#382d2c', '#211e26', '#815039', '#c39c64', '#222730']
const pants = ['#384357', '#4b6386', '#243049', '#5b554f', '#262735', '#506780']
const bags = ['#415267', '#95554a', '#25242a', '#445947', '#35415f', '#989786', '#1b2e43', '#947043']
const white = new T.Color('#ffffff')

export class People {
  readonly root = new T.Group()
  readonly students: Student[] = []
  nearby?: Student
  private readonly rootPose = new T.Object3D()
  private readonly torso = new T.Object3D()
  private readonly limb = new T.Object3D()
  private readonly matrix = new T.Matrix4()
  private clock = 0
  private parts: T.InstancedMesh[] = []
  private rig: ReturnType<People['makeRig']>
  private makeRig() {
    const slot = (
      name: string,
      geom: T.BufferGeometry,
      double = false,
      material: T.Material = cloth.crowdFabric
    ) => {
      const mesh = new T.InstancedMesh(geom, material, this.students.length * (double ? 2 : 1))
      mesh.name = 'Pedestrians · ' + name
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.receiveShadow = !material.transparent
      mesh.count = 0
      this.root.add(mesh)
      this.parts.push(mesh)
      return mesh
    }
    const far = cloth.distantParts()
    const c = canvas(64)
    const blob = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    blob.addColorStop(0, '#0303039e')
    blob.addColorStop(0.48, '#04040443')
    blob.addColorStop(1, '#00000000')
    c.fillStyle = blob
    c.fillRect(0, 0, 64, 64)
    const contact = new T.CanvasTexture(c.canvas)
    contact.colorSpace = T.SRGBColorSpace
    const shade = new T.MeshBasicMaterial({
      map: contact,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
    return {
      shirt: [slot('jersey', cloth.top(false)), slot('hoodie', cloth.top(true))],
      arm: slot('upper arm', cloth.arm(), true),
      sleeve: [
        slot('short sleeve', cloth.sleeve(false), true),
        slot('long sleeve', cloth.sleeve(true), true),
      ],
      forearm: slot('hand', cloth.forearm(), true),
      cuff: slot('cuff', cloth.cuff(), true),
      thigh: slot('thigh', cloth.trouserLeg(true), true),
      shin: slot('shin', cloth.trouserLeg(false), true),
      shoe: slot('trainer', cloth.sneaker(), true),
      head: slot('head', cloth.head()),
      portraits: this.portraits.map(({ geometry }) => slot('portrait', geometry, false, portraitMaterial)),
      neck: slot('neck', cloth.collar()),
      hip: slot('waist', cloth.waistband()),
      hair: [0, 1, 2, 3].map((style) => slot('hair', cloth.hairStyle(style))),
      glasses: slot('glasses', cloth.sunglasses()),
      bag: slot('backpack', cloth.rucksack()),
      farTop: slot('distant torso', far.top),
      farHead: slot('distant head', far.head),
      farLeg: slot('distant leg', far.leg, true),
      contact: slot('foot contact', new T.PlaneGeometry(0.68, 0.71).rotateX(-Math.PI / 2), true, shade),
    }
  }
  private place(
    mesh: T.InstancedMesh,
    base: T.Matrix4,
    tint: T.Color,
    x: number,
    y: number,
    z: number,
    pitch = 0,
    yaw = 0,
    roll = 0,
    scale = 1
  ) {
    const { limb, matrix } = this
    limb.position.set(x, y, z)
    limb.rotation.set(pitch, yaw, roll, 'YXZ')
    limb.scale.setScalar(scale)
    limb.updateMatrix()
    mesh.setMatrixAt(mesh.count, matrix.multiplyMatrices(base, limb.matrix))
    mesh.setColorAt(mesh.count++, tint)
  }
  private pose(s: Student, t: number, theta: number, detail: boolean, portrait: boolean) {
    const { world, rootPose, torso, rig } = this
    const origin = world.deck(s.x, s.z)
    const h = s.height
    const stride = 1.296 + 0.12 * (s.pace - 1.21)
    const phase = (t * s.pace) / (stride * h) + s.phase
    const wave = Math.cos(TAU * (phase - 0.036))
    rootPose.position.set(s.x, origin, s.z)
    rootPose.rotation.set(0, -theta, 0)
    rootPose.scale.set(h * s.build, h, h)
    rootPose.updateMatrix()
    const frame = rootPose.matrix
    if (!detail) {
      const bounce = 0.018 * wave * wave
      this.place(rig.farTop, frame, s.shirt, 0, 0.906 - bounce, 0)
      this.place(rig.farHead, frame, s.skin, 0, 0.906 - bounce, 0)
      for (const side of [-1, 1])
        this.place(rig.farLeg, frame, s.pants, 0.092 * side, 0.904 - bounce, 0, -wave * side * 0.375)
      return
    }
    const c = Math.cos(theta),
      d = Math.sin(theta)
    const ground = (x: number, z: number) =>
      (world.deck(s.x + h * (x * c * s.build - z * d), s.z + h * (x * d * s.build + z * c)) - origin) / h
    const feet = [footfall(phase, stride), footfall(phase + 0.5, stride)]
    const floor = feet.map((foot, i) => ground((2 * i - 1) * 0.092, foot.z))
    for (let i = 0; i < 2; i++) feet[i].y += clamp(floor[i], -0.235, 0.235)
    const hip = pelvisHeight(feet[0], feet[1], phase)
    const sway = 0.019 * Math.sin(TAU * (phase - 0.064))
    const counter = -0.114 * wave
    const angle = 0.065 * Math.sin(t * 0.735 + s.phase * 11) - 0.043 * wave
    const lean = -0.051 - (s.bag ? 0.033 : 0) - 0.22 * clamp(floor[0] + floor[1], 0, 0.15)
    torso.position.set(sway, hip, 0)
    torso.rotation.set(lean, counter, 0.027 * Math.sin(TAU * phase), 'YXZ')
    torso.scale.setScalar(1)
    torso.updateMatrix()
    torso.matrix.premultiply(frame)
    const upper = torso.matrix
    this.place(rig.shirt[s.outfit], upper, s.shirt, 0, 0, 0)
    if (s.bag) this.place(rig.bag, upper, s.bag, 0, 0, 0)
    this.place(rig.hip, frame, s.pants, sway * 0.59, hip, 0, 0, -0.044 * wave)
    const head = (mesh: T.InstancedMesh, color: T.Color) => {
      this.place(
        mesh,
        upper,
        color,
        0,
        0.535,
        -0.037,
        angle - lean,
        0.159 * Math.sin(t * 0.864 + s.phase * 5) - counter * 0.76
      )
    }
    if (portrait) {
      head(rig.portraits[s.face], s.tint)
      head(rig.neck, s.skin)
    } else {
      head(rig.head, s.skin)
      head(rig.hair[s.style], s.hair)
    }
    if (s.glasses) head(rig.glasses, white)
    for (let i = 0; i < 2; i++) {
      const side = 2 * i - 1
      const foot = feet[i],
        knee = kneePose(hip, foot)
      const x = 0.092 * side
      this.place(rig.thigh, frame, s.pants, x + sway * 0.57, hip, 0, knee.pitch, 0, -sway * 0.95)
      this.place(rig.shin, frame, s.pants, x, knee.y, knee.z, knee.shin)
      this.place(rig.shoe, frame, white, x, foot.y, foot.z, foot.angle, -0.075 * side)
      this.place(rig.contact, frame, white, x, floor[i] + 0.021, foot.z - 0.047, 0, 0, 0, 1 + foot.y * 0.67)
      // Counter-rotation of the shoulder girdle and flexion at the elbow.
      const humerus = 0.308
      const a = 0.292 * wave * side - 0.128
      const b = a + 0.396 + 0.113 * wave * side + 0.07 * Math.sin(s.phase * 5.128)
      const armpit = 0.187 * side,
        shoulder = 0.439
      const elbowX = armpit + 0.025 * side
      const elbowY = shoulder - humerus * Math.cos(a)
      const elbowZ = -humerus * Math.sin(a)
      this.place(rig.sleeve[s.outfit], upper, s.shirt, armpit, shoulder, 0, a, 0, 0.081 * side)
      if (!s.outfit) this.place(rig.arm, upper, s.skin, armpit, shoulder, 0, a, 0, 0.081 * side)
      this.place(rig.forearm, upper, s.skin, elbowX, elbowY, elbowZ, b, 0.205 * side, 0.077 * side)
      if (s.outfit)
        this.place(rig.cuff, upper, s.shirt, elbowX, elbowY, elbowZ, b, 0.205 * side, 0.077 * side)
    }
  }
  constructor(
    readonly world: Campus,
    scene: T.Scene,
    private portraits: Portraits
  ) {
    const rng = random(63703),
      clothes = random(45583)
    const lanes = world.data.paths.filter(
      (q) =>
        q.k === 'ring' || q.k === 'inner' || q.bridge || (q.k === 'walk' && Math.hypot(q.p[0], q.p[1]) < 470)
    )
    const add = (p: number[], n: number, w: number,ring=false) => {
      const length = nearestOnLine(0, 0, p).len
      for (let i = 0; i < n; i++) {
        const start = (rng() > 0.5 ? 2 : 0) * length
        const along = (length * (i + 0.18 + 0.64 * rng())) / n
        const face = pick(clothes, [0, 0, 0, 3, 3, 3, 1, 2, 4, 5])
        const tint = new T.Color(1, 0.986, 0.971).multiplyScalar(0.681 + clothes() * 0.48)
        const skin = this.portraits[face].skin.clone().multiply(tint)
        const pathStart = Math.abs(start - along)
        const s = sampleLine(p, Math.min(2 * length - pathStart, pathStart))
        this.students.push({
          ...s,
          path: p,
          length,
          start: pathStart,
          lane: (rng() - 0.5) * w * 0.59, ring,
          height: 0.906 + rng() * 0.177,
          build: 0.875 + clothes() * 0.267,
          bag: clothes() < 0.83 ? new T.Color(pick(clothes, bags)) : null,
          glasses: clothes() < 0.238,
          style: [0, 1, 2, 3, 0, 3][face],
          face,
          tint,
          outfit: clothes() < 0.32 ? 1 : 0,
          phase: rng() * 6,
          skin,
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
      if (q.k === 'inner') add(q.p, 13, q.w,true)
      else if (q.k === 'ring' || q.bridge) add(q.p, Math.max(1, Math.floor(l / (q.bridge ? 38 : 24))), q.w)
      else if (l > 26 && rng() < 0.114) add(q.p, 1, q.w)
    }
    for (const side of [-1, 1]) {
      add([...via(296.7, side * 1.92), ...via(153, side * 1.92)], 6, 3.2)
      const row = (u: number, v: number) => onAxis(physical, u, v)
      add(
        [
          ...row(9.66, side * 5.25),
          ...row(-5.56, side * 5.25),
          ...row(-12.6, side * 1.94),
          ...row(-40, side * 1.94),
        ],
        3,
        2.75
      )
    }
    add([48, -258, 68, -255, 106, -241, 135, -231, 171, -201], 9, 6)
    add([-87, 128, -69, 149, -43, 162, -15, 165], 5, 6)
    add([-347, 6, -295, 6, -261, 5], 6, 4)
    add([1293, 267, 1322, 254, 1341, 253], 5, 5)
    add([126, 176, 149, 198, 164, 215, 186, 224], 6, 6)
    this.root.name = 'Students'
    this.rig = this.makeRig()
    scene.add(this.root)
  }
  update(player: Point, dt: number, enabled: boolean, move: boolean, range = 189) {
    this.nearby = undefined
    this.root.visible = enabled
    if (!enabled) return
    if (move) this.clock += Math.min(0.23, dt)
    const t = this.clock
    for (const mesh of this.parts) mesh.count = 0
    let nearest = 4.1
    for (const s of this.students) {
      const l = (s.start + t * s.pace) % (s.length * 2)
      const rev = l > s.length
      const along = rev ? s.length * 2 - l : l
      const point = sampleLine(s.path, along)
      const a = point.theta
      const rightX = -Math.sin(a),
        rightZ = Math.cos(a)
      let offset = s.lane
      if(s.ring){
        const {white,outside}=ringSection(along)
        offset=(outside+white)*.5+s.lane*(white-outside)*.153
      }
      s.x = point.x + rightX * offset
      s.z = point.z + rightZ * offset
      const d = distance(s, player)
      if (d > range) continue
      // Make room on the path before reaching an eye-level camera.
      if (d < 2.7) {
        const lateral = (s.x - player.x) * rightX + (s.z - player.z) * rightZ
        const gap = Math.max(0, 0.89 - Math.abs(lateral))
        const f = clamp((2.7 - d) / 1.94)
        offset += (lateral < 0 ? -1 : 1) * gap * f * f * (3 - 2 * f)
        s.x = point.x + rightX * offset
        s.z = point.z + rightZ * offset
      }
      if (!this.world.free(s.x, s.z, 0.209)) continue
      if (d < nearest) {
        nearest = d
        this.nearby = s
      }
      const theta = a + Math.PI * 0.5 + (rev ? Math.PI : 0)
      this.pose(s, t, theta, d < (range < 115 ? 18 : 37), d < (range < 115 ? 7.5 : 15))
    }
    for (const mesh of this.parts) {
      mesh.visible = mesh.count > 0
      if (!mesh.count) continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) {
        mesh.instanceColor.clearUpdateRanges()
        mesh.instanceColor.addUpdateRange(0, mesh.count * 3)
        mesh.instanceColor.needsUpdate = true
      }
    }
  }
}
