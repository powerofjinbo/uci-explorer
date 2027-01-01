import {jaoBridgeLevel,jaoBridgeCameraHit} from '../world/jaoBridgeSite'
import {plazaStairLevel} from '../world/plazaStairPlan'
import {dceLower} from '../world/studentHealthBridgeRoute'
import {dceCameraHit} from '../world/studentHealthBridgePlan'
import * as T from 'three'
import {
  Campus,
  approach,
  bearing,
  clamp,
  deltaAngle,
  distance,
  fromAngle,
  LIMIT,
  type Point,
} from '../world/campus'
import { Anteater, type Mode } from '../world/anteater'
import type { Walkway } from './walkway'
import { utilityCart } from '../world/models'

export type Input = {
  forward: number
  side: number
  rise: number
  turn: number
  tilt: number
  fast: boolean
  brake: boolean
}
export const still = (): Input => ({
  forward: 0,
  side: 0,
  rise: 0,
  turn: 0,
  tilt: 0,
  fast: false,
  brake: false,
})
export type Pose = Point & { yaw: number; pitch: number; mode: Mode; y: number }
export type Cart = Point & { yaw: number; model: T.Group }
const cartLocations: [[number, number, number], ...[number, number, number][]] = [
  [66, -249, 1.9],
  [-89.54, 182.31, 2.08],
  [234.639, 199.974, 0.90904], // Service strip behind 313, clear of the front accessible ramp
  [-206, -340, -0.64],
  [328, -126, 1.44],
  [1302, 267, 0.41],
]

export class Motion implements Pose {
  mode: Mode = 'fly'
  x = -165
  z = 284
  y = 0
  yaw = 0.522
  pitch = 0.372
  facing = 0.522
  speed = 0
  lean = 0
  phase = 0
  fov = 55
  zoom = 1
  first = false
  immersive = false
  walkway?: Walkway
  checkDetails = true
  sway = true
  photo = false
  seated = false
  private character?: Anteater
  get avatar() {
    return (this.character ??= new Anteater())
  }
  readonly carts: Cart[]
  current?: Cart
  private orbit = 0
  private aimTime = 0
  private vy = 0
  private strafe = 0
  private simTime = 0
  private stepTime = 0
  private slope = 0
  private yawInertia = 0
  private heightLag = 0
  constructor(
    public world: Campus,
    scene?: T.Scene
  ) {
    this.y = world.ground(this.x, this.z) + 126
    this.carts = cartLocations.map(([x, z, yaw]) => {
      const p = world.landing(x, z, 1.8)
      const model = utilityCart()
      model.position.set(p.x, world.deck(p.x, p.z), p.z)
      model.rotation.y = -yaw
      scene?.add(model)
      return { ...p, yaw, model }
    })
    scene?.add(this.avatar.root)
  }
  get flying() {
    return this.mode === 'fly'
  }
  get moving() {
    return Math.abs(this.speed) > 0.09 || Math.abs(this.strafe) > 0.09 || Math.abs(this.vy) > 0.09
  }
  recenter() {
    this.aimTime = this.orbit = 0
    this.pitch = this.flying ? 0.29 : this.vehicle ? 0.124 : 0.06
  }
  get vehicle() {
    return this.mode === 'bike' || this.mode === 'cart'
  }
  get eyeHeading() {
    return this.vehicle ? this.yaw + this.orbit : this.yaw
  }
  get altitude() {
    return this.y - this.world.deck(this.x, this.z)
  }
  get pose(): Pose {
    const { x, y, z, mode, yaw, pitch } = this
    return { x, y, z, mode, yaw, pitch }
  }
  get cartNearby() {
    return this.carts.find((c) => distance(c, this) < 4.6)
  }
  home() {
    this.teleport({
      x: -165,
      z: 284,
      y: this.world.ground(-165, 284) + 126,
      yaw: 0.522,
      pitch: 0.372,
      mode: 'fly',
    })
  }
  teleport(p: Pose) {
    this.park()
    this.mode = p.mode === 'cart' ? 'walk' : p.mode
    this.yaw = p.yaw
    this.pitch = clamp(p.pitch, -1.17, 1.38)
    // Tight walks through clipped hedges can fit a pedestrian while leaving
    // less than a vehicle's clearance. Preserve a safe, authored eye point.
    const pos = this.flying ? p : this.world.landing(p.x, p.z, this.mode === 'walk' ? 0.53 : 1.1)
    this.x = clamp(pos.x, LIMIT.west, LIMIT.east)
    this.z = clamp(pos.z, LIMIT.north, LIMIT.south)
    const inside = this.flying ? undefined : plazaStairLevel(this.x,this.z,p.y)
      ?? jaoBridgeLevel(this.x, this.z, p.y) ?? dceLower(this.world,this.x,this.z,p.y)
    const ground = inside ?? this.world.deck(this.x, this.z)
    this.y = this.flying
      ? clamp(
          Math.max(ground + 4, (this.world.obstacle(this.x, this.z, 1)?.top ?? -Infinity) + 2, p.y),
          ground + 3,
          430
        )
      : ground
    this.reset()
  }
  lookAt(position: Point, focus: Point, mode: Mode = 'walk', height = 38, pitch = 0.064) {
    const y = this.world.deck(position.x, position.z) + (mode === 'fly' ? height : 0)
    this.teleport({ ...position, y, yaw: bearing(position, focus), pitch, mode })
  }
  change(mode: Mode) {
    if (mode === 'cart') {
      const cart = this.cartNearby
      if (!cart || this.flying) return false
      this.current = cart
      this.x = cart.x
      this.z = cart.z
      this.yaw = cart.yaw
    } else this.park()
    const old = this.mode
    this.mode = mode
    if (!this.flying) {
      const p = this.world.landing(this.x, this.z, this.vehicle ? 1.26 : 0.96)
      this.x = p.x
      this.z = p.z
      const inside = old === 'fly' ? undefined : jaoBridgeLevel(p.x, p.z, this.y) ?? dceLower(this.world,p.x,p.z,this.y)
      this.y = inside ?? this.world.deck(p.x, p.z)
      this.pitch = mode === 'walk' ? 0.06 : 0.124
    } else if (old !== mode) {
      this.y = Math.max(this.y + 13, (this.world.obstacle(this.x, this.z, 1)?.top ?? 0) + 3)
      this.pitch = 0.23
    }
    this.reset()
    return true
  }
  private reset() {
    this.facing = this.yaw
    this.seated = false
    this.orbit =
      this.aimTime =
      this.speed =
      this.strafe =
      this.vy =
      this.lean =
      this.slope =
      this.phase =
      this.heightLag =
      this.yawInertia =
        0
  }
  park() {
    if (!this.current) return
    this.current.x = this.x
    this.current.z = this.z
    this.current.yaw = this.yaw
    this.current.model.visible = true
    this.current = undefined
    const side = fromAngle(this.yaw + Math.PI / 2)
    const p = this.world.landing(this.x + 1.63 * side.x, this.z + 1.63 * side.z)
    this.x = p.x
    this.z = p.z
    this.y = jaoBridgeLevel(p.x, p.z, this.y) ?? dceLower(this.world,p.x,p.z,this.y) ?? this.world.deck(p.x, p.z)
    this.mode = 'walk'
    this.reset()
  }
  look(horizontal: number, vertical: number) {
    if (this.vehicle) {
      this.orbit += horizontal
      this.aimTime = 1.55
    } else {
      this.yaw += horizontal
      this.yawInertia = clamp(this.yawInertia + horizontal * 1.4, -0.75, 0.75)
    }
    this.pitch = clamp(
      this.pitch + vertical,
      this.flying || this.photo ? -1.25 : -0.875,
      this.flying || this.photo ? 1.43 : 1.08
    )
  }
  step(input: Input, dt: number) {
    const { world } = this
    this.simTime += dt
    if (this.seated && (input.side || input.forward)) this.seated = false
    if (input.turn || input.tilt) this.look(input.turn * 1.7 * dt, input.tilt * 1.24 * dt)
    const { forward, side } = input
    let lateral = side,
      thrust = forward
    if (this.vehicle) {
      const cart = this.mode === 'cart',
        limit = cart ? (input.fast ? 17 : 9.3) : input.fast ? 13.5 : 8.2
      const target = input.brake ? 0 : forward * limit * (forward < 0 ? 0.45 : 1)
      const speedUp = input.brake
        ? 17
        : forward
          ? forward * this.speed < 0
            ? 12
            : cart
              ? 6.4
              : 5.2
          : cart
            ? 1.97
            : 1.57
      this.speed += clamp(target - this.speed, -dt * speedUp, dt * speedUp)
      this.yaw +=
        side *
        (cart ? 1.52 : 1.94) *
        dt *
        clamp(1.2 - Math.abs(this.speed) * 0.025, 0.67, 1) *
        (this.speed < -0.2 ? -1 : 1)
      this.aimTime -= dt
      if (this.aimTime < 0 && Math.abs(this.speed) > 0.25)
        this.orbit += deltaAngle(this.orbit, 0) * (1 - Math.exp(-dt * 4.1))
      this.facing = this.yaw
      this.strafe = 0
      this.lean = approach(this.lean, side * clamp(this.speed * 0.15), 7, dt)
    } else {
      const max = this.flying
        ? input.fast
          ? 62
          : 29
        : this.immersive
          ? input.fast
            ? 4.9
            : 1.68
          : input.fast
            ? 6.75
            : 3.9
      const inv = Math.max(1, Math.hypot(thrust, lateral))
      this.speed = approach(this.speed, (thrust * max) / inv, this.flying ? 5.2 : 16, dt)
      this.strafe = approach(this.strafe, (lateral * max) / inv, this.flying ? 5.2 : 16, dt)
      this.lean = approach(this.lean, this.flying ? lateral * 0.65 + this.yawInertia : 0, 7, dt)
      this.yawInertia = approach(this.yawInertia, 0, 6, dt)
      const a = this.yaw + (this.flying ? 0.19 * side : thrust || lateral ? Math.atan2(lateral, thrust) : 0)
      if (!this.seated && (this.flying || thrust || lateral))
        this.facing += deltaAngle(this.facing, a) * (1 - Math.exp(-dt * 13))
    }
    const dir = fromAngle(this.yaw)
    const dx = (this.speed * dir.x - this.strafe * dir.z) * dt,
      dz = (this.speed * dir.z + this.strafe * dir.x) * dt
    const lastX = this.x,
      lastZ = this.z
    if (this.flying) {
      this.x = clamp(this.x + dx, LIMIT.west, LIMIT.east)
      this.z = clamp(this.z + dz, LIMIT.north, LIMIT.south)
      this.vy = approach(this.vy, input.rise * (input.fast ? 42 : 20), 8, dt)
      let floor = world.deck(this.x, this.z) + 3.4
      let min = floor
      for (let i = 0; i < 5; i++) {
        const u = this.x + dir.x * this.speed * 0.103 * i,
          v = this.z + dir.z * this.speed * 0.103 * i
        const b = world.obstacle(u, v, 2)
        const h = Math.max(world.ground(u, v) + 3.4, b ? b.top + 2 : -Infinity)
        if (i === 0) floor = Math.max(floor, h)
        min = Math.max(h - 1.44 * i, min)
      }
      this.y = clamp(this.y + this.vy * dt + Math.max(0, min - this.y) * (1 - Math.exp(-dt * 14)), floor, 430)
    } else {
      const margin = this.mode === 'cart' ? 1.15 : this.mode === 'bike' ? 0.66 : 0.47
      const move = (x: number, z: number) => {
        if (!world.free(x, z, margin)) return false
        if (
          this.immersive &&
          this.checkDetails &&
          this.walkway?.world === world &&
          !this.walkway.free(x, z, 0.243, this)
        )
          return false
        const next = world.deck(x, z, this.y)
        if (
          Math.abs(next - this.y) > 0.5 ||
          world.blockedAt(x, z, next, this.vehicle ? Math.min(0.817, margin) : 0.239)
        )
          return false
        if (this.carts.some((c) => c !== this.current && Math.hypot(x - c.x, z - c.z) < margin + 0.83))
          return false
        this.x = x
        this.z = z
        return true
      }
      if (dx || dz) {
        if (!move(this.x + dx, this.z + dz)) {
          const mx = move(this.x + dx, this.z),
            mz = move(this.x, this.z + dz)
          if (!mx && !mz && this.vehicle) this.speed = 0
        }
      }
      const h = world.deck(this.x, this.z, this.y)
      this.heightLag = approach(this.heightLag + this.y - h, 0, 13, dt)
      this.y = h
      if (this.vehicle) {
        const rise =
          world.deck(this.x + dir.x * 0.56, this.z + dir.z * 0.56, h) -
          world.deck(this.x - dir.x * 0.56, this.z - dir.z * 0.56, h)
        this.slope = approach(this.slope, clamp(Math.atan(rise / 1.12), -0.49, 0.49), 12, dt)
      }
    }
    this.stepTime = Math.hypot(this.x - lastX, this.z - lastZ) / Math.max(dt, 0.0001)
    this.phase += dt * this.stepTime * (this.vehicle ? (this.speed < 0 ? -1 : 1) * 1.25 : 3.45)
  }
  place(camera: T.PerspectiveCamera, aspect: number, vehicleFocus = true) {
    const { avatar, photo } = this
    const first = (this.immersive || this.first) && !this.flying && !photo
    avatar.root.visible = !photo && !first
    avatar.root.position.set(this.x, this.y, this.z)
    avatar.root.rotation.set(this.slope, -this.facing, 0, 'YXZ')
    avatar.pose(this.mode, this.simTime, this.phase, this.stepTime, this.lean, this.pitch, this.seated)
    if (this.current) {
      const cart = this.current.model
      cart.visible = !photo
      cart.position.copy(avatar.root.position)
      cart.rotation.copy(avatar.root.rotation)
    }
    const fov = (this.flying ? 55 : this.immersive ? 66 : 62) + (aspect < 1 ? 12 : 0)
    this.fov = photo ? fov / this.zoom : fov
    camera.fov = this.fov
    camera.aspect = aspect
    camera.near = this.flying ? 0.24 : 0.055
    camera.updateProjectionMatrix()
    const yaw = this.eyeHeading,
      dir = fromAngle(yaw),
      p = this.pitch
    camera.rotation.set(-p, -yaw, this.flying ? -this.lean * 0.044 : 0, 'YXZ')
    if (this.flying) {
      const back = 7.05 * (aspect < 1 ? 1.36 : 1)
      const drop = back * Math.tan((fov * Math.PI) / 360) * 0.407
      const bx = back * Math.cos(p) - drop * Math.sin(p)
      camera.position.set(
        this.x - dir.x * bx,
        this.y + back * Math.sin(p) + drop * Math.cos(p),
        this.z - dir.z * bx
      )
      const wall = this.world.obstacle(camera.position.x, camera.position.z, 1)
      camera.position.y = Math.max(
        camera.position.y,
        this.world.deck(camera.position.x, camera.position.z) + 1.6,
        wall ? wall.top + 0.8 : -Infinity
      )
    } else {
      const h = this.y + this.heightLag
      if (first || photo) {
        const amplitude =
          this.immersive && !photo && !this.seated && !this.vehicle && this.sway
            ? clamp(this.stepTime * 0.58, 0, 1)
            : 0
        const lateral = 0.019 * Math.sin(this.phase) * amplitude
        const rise = 0.014 * Math.sin(2 * this.phase) * amplitude
        camera.position.set(
          this.x - dir.z * lateral,
          h + (this.seated ? 1.28 : this.vehicle ? 1.74 : 1.66) + rise,
          this.z + dir.x * lateral
        )
      } else {
        const back =
          (this.mode === 'walk' ? 4.93 : this.mode === 'bike' ? 5.42 : 6.24) * (aspect < 1 ? 1.13 : 1)
        const anchor = h + (this.seated ? 1.85 : this.vehicle ? 1.91 : 1.57)
        let l = 0,
          y = anchor
        for (let j = 0.13; j <= back; j += 0.15) {
          const r = j * Math.cos(p),
            x = this.x - dir.x * r,
            z = this.z - dir.z * r
          const height = anchor + j * Math.sin(p)
          if (this.world.obstacle(x, z, 0.26, height - 0.12) ||
              jaoBridgeCameraHit(x, z, height) || dceCameraHit(x,z,height)) break
          l = r
          y = Math.max(height, this.world.deck(x, z, this.y) + 0.36)
        }
        if (l < (this.vehicle ? 2.85 : 2.25) && vehicleFocus) avatar.root.visible = false
        camera.position.set(this.x - dir.x * l, y, this.z - dir.z * l)
      }
    }
    camera.updateMatrixWorld()
  }
}
