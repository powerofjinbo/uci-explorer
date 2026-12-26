import * as T from 'three'
import { type XYZ } from '../world/mesh'
import { Part } from '../world/models'

// The release timing determines aim and speed. A parabolic arc and a damped
// rebound carry the ball through the hoop or back off the glass.
export function arc(error: number, time: number, origin: XYZ, goal: XYZ): XYZ {
  const duration = 1.25
  const f = time / duration
  const z = goal[2] - error * 1.2
  return [
    origin[0] * (1 - f) + (goal[0] + error * 1.08) * f,
    origin[1] + (goal[1] - origin[1]) * f + 4.905 * time * (duration - time),
    origin[2] + (z - origin[2]) * f,
  ]
}
export const basketMade = (error: number) => Math.abs(error) <= 0.136
export class FreeThrows {
  private readonly ball: T.Mesh
  readonly shots = 5
  private readonly origin: XYZ = [0.31, 1.33, -5.49]
  private readonly goal: XYZ = [0, 3.12, -12.34]
  private start = -1
  private spin = 0
  private drift = 0
  private bounce = 0
  elapsed = 0
  attempt = 0
  made = 0
  marker = 0.5
  target = 0.45
  result?: boolean
  constructor(readonly scene: T.Scene) {
    const p = new Part()
    p.ball([0, 0, 0], [0.135, 0.135, 0.135], '#de692b', undefined, 24)
    for (let i = 0; i < 3; i++) p.hoop([0, 0, 0], 0.134, 0.004, '#3a2f26', [0, (Math.PI * i) / 3, 0])
    p.hoop([0, 0, 0], 0.134, 0.004, '#3a2f26', [Math.PI / 2, 0, 0])
    this.ball = p.mesh(scene)
    this.ball.position.set(...this.origin)
  }
  get flying() {
    return this.start >= 0
  }
  shoot() {
    if (this.flying || this.attempt >= this.shots) return
    this.start = this.elapsed
    this.result = undefined
    this.drift = (this.marker - this.target) * 1.44
    this.bounce = 0
  }
  update(dt: number) {
    this.elapsed += dt
    if (!this.flying) {
      this.marker = 0.5 + 0.485 * Math.sin(this.elapsed * (2.24 + this.attempt * 0.274) - 1.52)
      this.ball.position.set(...this.origin)
      return
    }
    const t = this.elapsed - this.start
    const success = basketMade(this.drift)
    const point = arc(this.drift, t, this.origin, this.goal)
    if (t >= 1.25 && this.result === undefined) {
      this.result = success
      this.attempt++
      if (success) this.made++
    }
    const y = point[1]
    if (y < 0.137) {
      if (!this.bounce) this.bounce = t
      const b = t - this.bounce
      point[1] = Math.max(0.14, 0.14 + 3.23 * b - 4.905 * b * b)
    }
    if (success && t > 1.25) {
      point[2] = this.goal[2] - (t - 1.25) * 0.75
      point[0] = this.drift
    } else if (!success) {
      if (t > 1.25 && Math.abs(this.drift) < 0.35) {
        point[0] += (t - 1.25) * Math.sign(this.drift) * 3.4
        point[1] = Math.max(0.14, 3.12 + (t - 1.25) * 0.4 - 4.905 * (t - 1.25) ** 2)
      }
      if (point[2] < -12.73) point[2] = -12.73 + (-point[2] - 12.73) * 0.57
    }
    this.ball.position.set(...point)
    this.spin += dt * 11
    this.ball.rotation.set(this.spin, this.drift * this.spin, 0)
    if (t > 2.24) {
      this.start = -1
      this.result = undefined
      this.target = [0.57, 0.34, 0.695, 0.418, 0.54][this.attempt - 1]
      this.ball.position.set(...this.origin)
      if (this.attempt === this.shots) return 'complete'
    }
  }
  dispose() {
    this.scene.remove(this.ball)
    this.ball.geometry.dispose()
  }
}
