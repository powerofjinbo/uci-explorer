import * as T from 'three'
import type { Footpoint } from './watsonPath'
import { clamp, distance, bearing, deltaAngle } from '../world/campus'
import type { Motion, Input } from './motion'
import type { Walkway } from './walkway'

// A short click-to-walk action is independent of the saved campus route.
// Dragging to look does not cancel it. Explicit steering always takes over.
export class WalkTo {
  private ring = new T.Group()
  private pulse = new T.MeshBasicMaterial({ color: '#fff4c8', transparent: true, depthWrite: false })
  private route: Footpoint[] = []
  private clock = 0
  private previous = Infinity
  private stalled = 0
  constructor(
    private paths: Walkway,
    scene: T.Scene
  ) {
    this.ring.name = 'Walking destination'
    const marker = new T.Mesh(new T.RingGeometry(0.254, 0.296, 48), this.pulse)
    const dot = new T.Mesh(
      new T.CircleGeometry(0.072, 24),
      new T.MeshBasicMaterial({ color: '#ffc135', transparent: true, opacity: 0.95, depthWrite: false })
    )
    marker.rotation.x = dot.rotation.x = -Math.PI / 2
    this.ring.add(marker, dot)
    this.ring.visible = false
    scene.add(this.ring)
  }
  get active() {
    return this.route.length > 0
  }
  get destination() {
    return this.route.at(-1)
  }
  stop() {
    this.route = []
    this.ring.visible = false
    this.previous = Infinity
    this.stalled = 0
  }
  start(m: Motion, dest: Footpoint) {
    this.stop()
    if (
      (distance(m, dest) < 0.415 && (dest.y == null || Math.abs(dest.y - m.y) < 0.33)) ||
      m.world !== this.paths.world
    )
      return true
    const plan = this.paths.route({ x: m.x, z: m.z, y: m.y }, dest)
    if (!plan?.length) return false
    this.route = plan
    m.seated = false
    const { x, z, y } = plan[plan.length - 1]
    const flat = this.paths.world.deck(x, z, y)
    const slope = (dx: number, dz: number) =>
      clamp(
        (this.paths.world.deck(x + dx, z + dz, flat) - this.paths.world.deck(x - dx, z - dz, flat)) / 0.49,
        -0.48,
        0.48
      )
    const n = new T.Vector3(-slope(0.245, 0), 1, -slope(0, 0.245)).normalize()
    this.ring.position.set(x, flat + 0.058, z)
    this.ring.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n)
    this.clock = 0
    this.ring.visible = true
    return true
  }
  steer(m: Motion, keys: Input, dt: number, animate: boolean) {
    if (!this.active) return
    if (
      !m.immersive ||
      m.photo ||
      m.seated ||
      m.vehicle ||
      m.flying ||
      keys.forward ||
      keys.side ||
      keys.brake ||
      keys.rise ||
      m.world !== this.paths.world
    ) {
      this.stop()
      return
    }
    this.clock += dt
    const reach = distance(m, this.route[0])
    const last = this.route.length === 1
    const pace = keys.fast ? 4.9 : 1.68
    if (reach < (last ? 0.157 : 0.205)) {
      this.route.shift()
      this.previous = Infinity
      this.stalled = 0
      if (!this.active) this.ring.visible = false
      return
    }
    if (reach < this.previous - 0.049) {
      this.previous = reach
      this.stalled = 0
    } else if ((this.stalled += dt) > 1.15) {
      this.stop()
      return 'stalled'
    }
    // Move to the selected place without snapping the viewing direction.
    // Looking to one side while walking up a staircase remains possible.
    const dir = deltaAngle(m.yaw, bearing(m, this.route[0]))
    const scale = clamp((reach - 0.054) / (pace * (0.147 + dt)), 0.19, 1)
    keys.forward = scale * Math.cos(dir)
    keys.side = scale * Math.sin(dir)
    const distanceToEnd = distance(m, this.destination!)
    const wave = animate ? Math.sin(this.clock * 5.5) : 0
    this.ring.scale.setScalar((1 + 0.07 * wave) * clamp(distanceToEnd * 0.048, 0.87, 2.03))
    this.pulse.opacity = (0.827 + 0.137 * wave) * clamp((distanceToEnd - 0.36) * 1.65)
  }
}
