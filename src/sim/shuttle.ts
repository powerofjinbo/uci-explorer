import type { Guide, Place } from '../content/guide'
import {
  bearing,
  clamp,
  deltaAngle,
  distance,
  lerp,
  nearestOnLine,
  pathPoints,
  sampleLine,
  type Point,
} from '../world/campus'

export interface Boarding {
  place: Place
  at: number
}

// Replace sharp street graph vertices with short quadratic arcs. Each corner
// can use up to 10 m, leaving straight portions of the road unchanged.
function roundTurns(raw: number[]) {
  const p = pathPoints(raw).slice(0, -1)
  const points: Point[] = []
  for (let i = 0; i < p.length; i++) {
    const center = p[i],
      prev = p[(i + p.length - 1) % p.length],
      next = p[(i + 1) % p.length]
    const from = distance(center, prev),
      to = distance(center, next)
    const r = Math.min(10, from * 0.43, to * 0.43)
    if (r < 0.15 || Math.abs(deltaAngle(bearing(prev, center), bearing(center, next))) < 0.03) {
      points.push(center)
      continue
    }
    const a = { x: lerp(center.x, prev.x, r / from), z: lerp(center.z, prev.z, r / from) }
    const c = { x: lerp(center.x, next.x, r / to), z: lerp(center.z, next.z, r / to) }
    for (let j = 0; j <= 4; j++) {
      const v = j * 0.25,
        u = 1 - v
      points.push({
        x: a.x * u * u + 2 * center.x * u * v + c.x * v * v,
        z: a.z * u * u + 2 * center.z * u * v + c.z * v * v,
      })
    }
  }
  points.push(points[0])
  return points.flatMap((q) => [q.x, q.z])
}

export class Shuttle {
  readonly path: number[]
  readonly stops: Boarding[]
  readonly length: number
  riding = false
  paused = false
  express = false
  speed = 0
  at = 0
  index = 0
  remaining = 0
  private wait = 0
  private legs = 0
  private route: Point[] = []
  private speedLimit: number[]

  constructor(readonly guide: Guide) {
    const data = guide.world.data.shuttle!
    const path = (this.path = roundTurns(data.path))
    this.stops = data.loop.map((id) => {
      const place = guide.get('stop-' + id)!
      return { place, at: nearestOnLine(place.x, place.z, path).along }
    })
    this.length = nearestOnLine(0, 0, path).len
    const count = Math.ceil(this.length)
    let n = 0,
      d = 0
    for (let i = 0; i < count; i++) {
      const along = (i * this.length) / count
      while (n < path.length - 4) {
        const len = Math.hypot(path[n + 2] - path[n], path[n + 3] - path[n + 1])
        if (d + len >= along) break
        d += len
        n += 2
      }
      this.route.push(sampleLine(path.slice(n, n + 4), along - d))
    }
    // Sit in the outer lane. Use the tangent through both axles so lateral
    // offset changes continuously at the joins between OSM ways.
    this.route = this.route.map((p, i, points) => {
      const from = points[(i + count - 4) % count],
        to = points[(i + 4) % count]
      const yaw = bearing(from, to)
      return { x: p.x + Math.cos(yaw) * 1.58, z: p.z + Math.sin(yaw) * 1.58 }
    })
    const heading = (i: number) => bearing(this.route[(i + count - 3) % count], this.route[(i + 3) % count])
    this.speedLimit = this.route.map((_, i) => {
      const curvature = Math.abs(deltaAngle(heading(i - 1), heading(i + 1))) / 2 + 0.00001
      return Math.max(0.99, Math.min(15.4, 0.5 / curvature, Math.sqrt(2.2 / curvature)))
    })
    // Back-propagate each upcoming turn's braking distance around the loop.
    for (let i = count * 2 - 1; i >= 0; i--) {
      const ahead = this.speedLimit[(i + 1) % count]
      this.speedLimit[i % count] = Math.min(this.speedLimit[i % count], Math.sqrt(ahead ** 2 + 4.24))
    }
    this.at = this.stops[0].at
  }
  point(at = this.at) {
    let t = (at % this.length) / this.length
    if (t < 0) t++
    const v = t * this.route.length,
      i = Math.floor(v) % this.route.length
    const a = this.route[i],
      b = this.route[(i + 1) % this.route.length]
    const fraction = v - Math.floor(v)
    const x = lerp(a.x, b.x, fraction),
      z = lerp(a.z, b.z, fraction)
    return { x, z, y: this.guide.world.ground(x, z) }
  }
  get pose() {
    const front = this.point(this.at + 3.08),
      back = this.point(this.at - 3.08)
    const p = this.point()
    const slope = Math.atan2(front.y - back.y, 6.16)
    return { ...p, y: Math.max(p.y, (front.y + back.y) / 2) + 0.035, yaw: bearing(back, front), slope }
  }
  get current() {
    return this.stops[this.index]
  }
  get next() {
    return this.stops[(this.index + 1) % this.stops.length]
  }
  get stopped() {
    return this.wait > 0
  }
  get station() {
    return this.stopped ? this.current : this.next
  }
  nearest(pos: Point) {
    return this.stops.reduce((a, b) => (distance(pos, a.place.entry) < distance(pos, b.place.entry) ? a : b))
  }
  private stopAt(i: number) {
    this.index = i
    this.at = this.current.at
    this.speed = 0
    this.wait = 3.5
    this.remaining = (this.next.at - this.current.at + this.length) % this.length
  }
  board(index: number) {
    this.riding = true
    this.paused = false
    this.express = false
    this.legs = 0
    this.stopAt(index)
  }
  leave() {
    const p = this.station.place
    if (!this.stopped) this.stopAt((this.index + 1) % this.stops.length)
    this.riding = false
    this.speed = 0
    return p
  }
  skip() {
    this.stopAt((this.index + 1) % this.stops.length)
    return ++this.legs === this.stops.length ? 'complete' : 'stop'
  }
  update(dt: number, boost = false) {
    if (!this.riding || this.paused) return
    let time = dt * (this.express || boost ? 2.5 : 1)
    while (time > 0) {
      const step = Math.min(0.05, time)
      time -= step
      if (this.wait > 0) {
        this.wait -= step
        continue
      }
      // Reduce speed before bends and decelerate to a complete stop.
      const i = Math.floor((this.at / this.length) * this.speedLimit.length)
      const target = Math.min(this.speedLimit[i], Math.sqrt(5.6 * this.remaining))
      this.speed += clamp(target - this.speed, -3.32 * step, 2.27 * step)
      const travel = this.speed * step
      if (travel + 0.04 >= this.remaining) return this.skip()
      this.at = (this.at + travel) % this.length
      this.remaining -= travel
    }
  }
}
