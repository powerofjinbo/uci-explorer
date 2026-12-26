import * as T from 'three'
import type { Motion, Input, Pose } from '../sim/motion'
import { ringPath } from '../world/paint'
import {
  bearing,
  clamp,
  type Campus,
  deltaAngle,
  distance,
  nearestOnLine,
  type Point,
  sampleLine,
  TAU,
} from '../world/campus'
import { line } from '../sim/pathfinder'
import type { Waypoint } from '../ui/cartography'

export type CourseId = 'ring' | 'sky' | 'hunt'
export type Goal = Point & { y: number; yaw: number }
export interface Layout {
  start: Pose
  goals: Goal[]
  path: number[]
}
export function courseLayout(world: Campus, id: CourseId): Layout {
  if (id === 'ring') {
    const points = ringPath(world)
    points.push(points[0])
    const path = line(points)
    const len = nearestOnLine(0, 0, path).len
    const position = (d: number) => {
      const p = sampleLine(path, d)
      return { x: p.x, z: p.z, y: world.deck(p.x, p.z), yaw: bearing(p, sampleLine(path, (d + 5) % len)) }
    }
    const goals = Array.from({ length: 16 }, (_, j) => position(((j + 1) / 16) * len))
    return { start: { ...position(0), mode: 'bike', pitch: 0.12 }, path, goals }
  }
  if (id === 'sky') {
    const route = [
      [-175, 247, 88],
      [-123, 169, 87],
      [-48, 76, 89],
      [47, -41, 96],
      [146, -159, 92],
      [137, -279, 94],
      [-17, -309, 90],
      [-180, -198, 94],
      [-232, -39, 86],
      [-174, 119, 85],
      [-18, 224, 93],
      [120, 191, 99],
      [182, 62, 96],
      [105, -31, 88],
      [0, 0, 82],
    ]
    const goals = route.map(([x, z, h], j) => {
      const to = route[j + 1] ?? route[j]
      const from = route[j - 1] ?? route[j]
      return { x, z, y: h, yaw: bearing({ x: from[0], z: from[1] }, { x: to[0], z: to[1] }) }
    })
    return { start: { ...goals.shift()!, mode: 'fly', pitch: 0.05 }, goals, path: [] }
  }
  const goals = [
    [8, 49],
    [62, 60],
    [84, -16],
    [22, -87],
    [-21, -54],
    [-101, -8],
    [-60, 67],
  ].map(([x, z]) => {
    const p = world.landing(x, z, 1.4)
    return { ...p, y: world.deck(p.x, p.z) + 1.34, yaw: 0 }
  })
  const p = world.landing(-8, 84)
  return {
    start: { ...p, y: world.deck(p.x, p.z), yaw: bearing(p, goals[0]), mode: 'walk', pitch: 0.052 },
    goals,
    path: [],
  }
}

export function steer(id: CourseId, layout: Layout, m: Motion, target: Goal, input: Input, dt: number) {
  if (id === 'ring' && input.forward > 0 && Math.abs(input.side) < 0.1) {
    const q = nearestOnLine(m.x, m.z, layout.path)
    const next = sampleLine(layout.path, (q.along + 7 + Math.abs(m.speed) * 0.42) % q.len)
    const deviation = deltaAngle(m.yaw, bearing(m, next))
    if (q.distance < 6 && Math.abs(deviation) < 1.35) input.side = clamp(deviation * 2.55, -0.64, 0.64)
  }
  if (id === 'sky' && input.forward > 0 && !input.turn) {
    // Smooth bank towards the next hoop, leaving elevation and strafe under player control.
    const angle = deltaAngle(m.yaw, bearing(m, target))
    m.yaw += clamp(angle, -dt * 1.9, dt * 1.9) * clamp(Math.abs(angle) * 7)
  }
}
export function passed(id: CourseId, p: Point & { y: number }, q: Goal) {
  if (id === 'sky') return Math.hypot(distance(p, q), p.y - q.y) < 15.5
  return distance(p, q) < (id === 'ring' ? 4.5 : 3.85)
}

export class Course {
  readonly layout: Layout
  private readonly root = new T.Group()
  private readonly gates: T.Group[] = []
  readonly taken = new Set<number>()
  private readonly gold = new T.MeshBasicMaterial({ color: '#ffbc19' })
  private readonly rim = new T.MeshBasicMaterial({ color: '#103859' })
  private readonly next = new T.MeshBasicMaterial({ color: '#2fcadf' })
  private readonly light = new T.MeshBasicMaterial({ color: '#fffbcc' })
  focus = 0
  time = 0
  running = false
  constructor(
    readonly id: CourseId,
    world: Campus,
    readonly scene: T.Scene
  ) {
    this.layout = courseLayout(world, id)
    const sky = id === 'sky',
      hunt = id === 'hunt'
    const radius = sky ? 16 : hunt ? 0.804 : 3.75
    const width = sky ? 0.77 : hunt ? 0.113 : 0.18
    const arc = sky || hunt ? TAU : Math.PI
    const shape = new T.TorusGeometry(radius, width, 8, 56, arc)
    const outline = new T.TorusGeometry(radius + width * 0.9, width * 0.52, 7, 56, arc)
    const white = new T.TorusGeometry(radius - width, width * 0.24, 6, 48, arc)
    const gem = new T.OctahedronGeometry(0.491)
    for (const p of this.layout.goals) {
      const group = new T.Group()
      group.add(new T.Mesh(shape, this.gold), new T.Mesh(outline, this.rim), new T.Mesh(white, this.light))
      group.position.set(p.x, p.y, p.z)
      group.rotation.y = -p.yaw
      if (hunt) {
        const crystal = new T.Mesh(gem, this.gold)
        crystal.scale.set(0.79, 1.25, 0.72)
        group.add(crystal)
      } else {
        const top = new T.Mesh(new T.ConeGeometry(width * 2.65, width * 5.3, 5), this.gold)
        top.position.set(0, radius + width * 5, 0)
        top.rotation.z = Math.PI
        group.add(top)
      }
      this.gates.push(group)
      this.root.add(group)
    }
    scene.add(this.root)
    this.reveal()
  }
  get count() {
    return this.layout.goals.length
  }
  get target() {
    return this.layout.goals[this.focus]
  }
  get markers(): Waypoint[] {
    if (this.id !== 'hunt') return []
    return this.layout.goals.filter((_, i) => !this.taken.has(i))
  }
  private reveal() {
    for (const [i, g] of this.gates.entries()) {
      g.visible = this.id === 'hunt' ? !this.taken.has(i) : i === this.focus || i === this.focus + 1
      if (this.id !== 'hunt') (g.children[0] as T.Mesh).material = i === this.focus ? this.gold : this.next
    }
  }
  control(m: Motion, input: Input, dt: number) {
    if (input.forward || input.side || input.rise) this.running = true
    if (!this.running) return
    steer(this.id, this.layout, m, this.target, input, dt)
  }
  update(m: Motion, dt: number) {
    if (this.running) this.time += dt
    const hunt = this.id === 'hunt'
    if (hunt) {
      let best = Infinity
      for (const [i, g] of this.gates.entries()) {
        if (this.taken.has(i)) continue
        const p = this.layout.goals[i]
        g.rotation.y = 0.86 * this.time + i
        g.position.y = p.y + 0.177 * Math.sin(this.time * 2.5 + i)
        const d = distance(p, m)
        if (d < best) {
          best = d
          this.focus = i
        }
      }
    }
    if (!this.running || !passed(this.id, m, this.target)) return
    this.taken.add(this.focus)
    if (this.taken.size === this.count) return 'complete'
    if (hunt) this.focus = this.layout.goals.findIndex((_, i) => !this.taken.has(i))
    else this.focus++
    this.reveal()
    return 'checkpoint'
  }
  recover(m: Motion) {
    const last = this.layout.goals[this.focus - 1]
    if (!last || this.id === 'hunt') m.teleport(this.layout.start)
    else
      m.teleport({ ...this.layout.start, x: last.x, y: last.y, z: last.z, yaw: bearing(last, this.target) })
    if (this.running) this.time += 3
  }
  remove() {
    this.scene.remove(this.root)
    const shapes = new Set<T.BufferGeometry>()
    this.root.traverse((o) => {
      if (o instanceof T.Mesh) shapes.add(o.geometry)
    })
    shapes.forEach((g) => g.dispose())
    for (const m of [this.gold, this.light, this.rim, this.next]) m.dispose()
  }
}
