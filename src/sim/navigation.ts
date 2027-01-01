import * as T from 'three'
import {
  approach,
  bearing,
  clamp,
  deltaAngle,
  distance,
  type Point,
  nearestOnLine,
  sampleLine,
  type Campus,
  lerp,
} from '../world/campus'
import { type Place } from '../content/guide'
import { Batch, type XYZ } from '../world/mesh'
import type { Input, Motion } from './motion'
import { nearJaoBridge } from '../world/jaoBridgeSite'
import { nearDCE } from '../world/studentHealthBridgeRoute'
import { nearWatson } from '../world/watsonSite'
import type { Footpoint } from './watsonPath'
import { Pathfinder, line } from './pathfinder'

const overpass=(x:number,z:number)=>nearJaoBridge(x,z)||nearDCE(x,z)
export class Navigation {
  target?: Place
  path: number[] = []
  private elevations: number[] = []
  private locate(m: Motion) {
    const multi =
      !m.flying && this.elevations.length > 1 && (nearWatson(m.x, m.z) || overpass(m.x, m.z))
    return nearestOnLine(m.x, m.z, this.path, false, multi ? this.elevations : undefined, m.y)
  }
  left = 0
  direction = 0
  direct = false
  following = false
  stopInfo?: Place
  private delay = 0
  private lastPoint: Point = { x: 0, z: 0 }
  private stationary = 0
  private finder?: Pathfinder
  readonly root = new T.Group()
  readonly marker = new T.Group()
  private track?: T.Mesh
  private material = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -7,
    depthWrite: false,
  })
  private cooldown = 0
  private progress = 0
  constructor(
    readonly world: Campus,
    scene: T.Scene,
    private parked: readonly Point[] = []
  ) {
    this.root.visible = false
    const gold = new T.MeshBasicMaterial({ color: '#ffc820' }),
      rim = new T.MeshBasicMaterial({ color: '#0a4460' })
    const ring = new T.Mesh(new T.TorusGeometry(1.34, 0.11, 8, 40), gold)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.21
    const pin = new T.Mesh(new T.ConeGeometry(0.61, 1.31, 8), gold)
    pin.rotation.x = Math.PI
    pin.position.y = 3.14
    const point = new T.Mesh(new T.OctahedronGeometry(0.87), rim)
    point.position.y = 3.83
    this.marker.add(pin, ring, point)
    this.root.add(this.marker)
    scene.add(this.root)
  }
  prepare() {
    this.finder ??= new Pathfinder(this.world)
  }
  set(from: Point, to: Place) {
    this.clear()
    this.target = to
    this.root.visible = true
    const { x, z } = to.entry
    const y = overpass(x, z) ? (to.entry as Footpoint).y : undefined
    this.marker.position.set(x, this.world.deck(x, z, y), z)
    this.plan(from)
  }
  private plan(from: Point) {
    if (!this.target) return
    this.prepare()
    const dest = this.target.entry
    const route = this.finder!.find(from, dest, this.parked)
    this.path = line(route ?? [from, dest])
    this.elevations = route?.map((p: Footpoint) => p.y ?? this.world.deck(p.x, p.z)) ?? []
    this.direct = !route
    this.left = nearestOnLine(from.x, from.z, this.path).len
    this.progress = 0
    this.direction = bearing(from, dest)
    this.cooldown = 1.1
    this.removeTrack()
    if (route && this.left > 1) {
      const g = new Batch()
      let len = 0
      const vertex = (p: Footpoint, x: number, z: number, y: number): XYZ => [
        p.x + x,
        this.world.deck(p.x + x, p.z + z, p.y) + y,
        p.z + z,
      ]
      for (let j = 1; j < route.length; j++) {
        const a = route[j - 1],
          b = route[j],
          d = distance(a, b),
          n = Math.ceil(d / 1.08)
        const ang = bearing(a, b),
          cx = Math.cos(ang),
          cz = Math.sin(ang)
        for (let step = 0; step < n; step++) {
          const sample = (i: number) => ({
            x: lerp(a.x, b.x, i / n),
            z: lerp(a.z, b.z, i / n),
            y: lerp(this.elevations[j - 1], this.elevations[j], i / n),
          })
          const p = sample(step),
            q = sample(step + 1)
          const side = (p: Point, k: number) => vertex(p, k * cx, k * cz, 0.12)
          g.quad(side(p, -0.272), side(p, 0.272), side(q, 0.272), side(q, -0.272), '#00abdf')
          len += d / n
          if (len >= 6) {
            len = 0
            const tip = vertex(q, 0.53 * cz, -0.53 * cx, 0.166)
            g.tri(
              tip,
              vertex(p, 0.425 * cx, 0.425 * cz, 0.164),
              vertex(p, -0.425 * cx, -0.425 * cz, 0.164),
              '#fff8d4'
            )
          }
        }
      }
      this.track = g.mesh(this.material, false, false)
      this.track.renderOrder = 1
      this.root.add(this.track)
    }
  }
  private removeTrack() {
    if (this.track) {
      this.root.remove(this.track)
      this.track.geometry.dispose()
      this.track = undefined
    }
  }
  pause() {
    this.following = false
    this.stopInfo = undefined
    this.delay = 0
  }
  follow(m: Motion, atStop?: Place) {
    if (!this.target) return
    if (!m.flying) {
      if (m.vehicle || m.seated) m.change('walk')
      if (!atStop) this.plan(m)
      if (this.direct) return
    }
    this.stopInfo = atStop
    this.delay = atStop ? 8 : 0
    this.lastPoint = { x: m.x, z: m.z }
    this.stationary = 0
    this.following = true
  }
  control(m: Motion, input: Input, dt: number) {
    if (!this.following || !this.target) return
    if (
      input.forward ||
      input.side ||
      input.turn ||
      input.tilt ||
      input.rise ||
      input.brake ||
      m.photo ||
      m.vehicle ||
      m.seated
    ) {
      this.pause()
      return
    }
    if (this.delay > 0) {
      this.delay -= dt
      if (this.delay <= 0) this.stopInfo = undefined
      return
    }
    // Keep steering independent of the view. The camera anticipates turns
    // but the walker tracks the path closely through narrow gaps.
    const end = this.target.entry
    const next = this.locate(m)
    if (!m.flying && distance(m, this.lastPoint) < 0.32) {
      this.stationary += dt
      if (this.stationary > 1.4) {
        this.pause()
        return 'stalled'
      }
    } else {
      this.stationary = 0
      this.lastPoint = { x: m.x, z: m.z }
    }
    const aim = m.flying ? end : sampleLine(this.path, next.along + 4.6)
    const heading = bearing(m, aim)
    const turn = deltaAngle(m.yaw, heading)
    const pace = input.fast ? 1 : 0.765
    const rate = 1 - Math.exp(-dt * (m.flying ? 3.7 : 5.2))
    m.yaw += clamp(turn * rate, -2.34 * dt, 2.34 * dt)
    if (m.flying) {
      const d = distance(m, end)
      const here = this.world.ground(m.x, m.z)
      const floor = this.world.deck(end.x, end.z)
      const target = lerp(floor, here, clamp(d / 220)) + clamp(4 + d * 0.43, 6, 73)
      m.pitch = approach(m.pitch, clamp(Math.atan2(m.y - floor, d) * 0.72, 0.18, 0.87), 3, dt)
      input.rise = clamp((target - m.y) * 0.13, -1, 1)
      // Slow down on descent, including flights that started at a high altitude.
      const final = clamp((d - 3) / 20, 0, 1)
      const closing = clamp((d * 1.5 + 14) / Math.max(m.y - floor, 1), 0.08, 1)
      input.forward = Math.max(0, Math.cos(turn)) * final * closing
    } else {
      const point = sampleLine(this.path, next.along + (this.stationary > 0.4 ? 0.42 : 1.28))
      const a = deltaAngle(m.yaw, bearing(m, point))
      const scale = clamp((2.07 - Math.abs(turn)) * 1.2, 0.05, 1) * pace
      m.pitch = approach(m.pitch, 0.06, 3.8, dt)
      input.forward = Math.cos(a) * scale
      input.side = Math.sin(a) * scale
      input.fast = true
    }
  }
  clear() {
    this.pause()
    this.path = []
    this.target = undefined
    this.root.visible = false
    this.removeTrack()
  }
  update(m: Motion, dt: number) {
    if (!this.target) return
    this.cooldown -= dt
    this.marker.rotation.y += dt * 1.9
    const end = this.target.entry
    const near = this.locate(m)
    const direct = distance(m, end)
    if (direct < 6.2) {
      // The paths cross at different levels. A marker can
      // be within a few steps in plan and still be a full deck away.
      const rise = Math.abs(m.y - this.marker.position.y)
      const otherDeck = !m.flying && ((nearJaoBridge(end.x,end.z) && rise > 2.7) ||
        (nearDCE(end.x,end.z) && (rise > .41 || direct > 2.31)))
      if (!otherDeck && (!m.flying || m.altitude < 19 || (this.following && direct < 3.7 && m.altitude < 50)))
        return this.target
    }
    if (m.flying || this.direct) {
      this.left = direct
      this.direction = bearing(m, end)
      return
    }
    if (near.distance > 11 && this.cooldown <= 0) this.plan(m)
    else {
      this.progress = clamp(near.along, 0, near.len)
      this.left = near.distance + near.len - this.progress
      this.direction = bearing(m, sampleLine(this.path, this.progress + (m.vehicle ? 11 : 6)))
    }
  }
}
