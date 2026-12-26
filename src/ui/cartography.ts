import { type Campus, type Point, TAU, clamp, LIMIT } from '../world/campus'
import { type Guide, type Place } from '../content/guide'
import { type Profile } from '../sim/profile'
import { atlas, trace } from '../world/paint'

export type Tracker = Point & { eyeHeading: number; flying: boolean; altitude: number }
export type Waypoint = Point & { color?: string }
export type Overlay = {
  route: number[]
  waypoints: Waypoint[]
  target?: Point
  carts: Point[]
  player: Tracker
}
type Rect = { x: number; y: number; w: number; h: number; p: Place }
type C = CanvasRenderingContext2D
const colors: Record<string, string> = {
  study: '#185789',
  park: '#257557',
  life: '#b86529',
  housing: '#525392',
  arts: '#883d69',
  sport: '#176575',
  transit: '#225b73',
  other: '#384f64',
}
function backdrop(
  c: C,
  world: Campus,
  image: HTMLCanvasElement,
  x: number,
  z: number,
  w: number,
  h: number,
  k: number
) {
  c.fillStyle = '#dadfd3'
  c.fillRect(0, 0, w, h)
  c.drawImage(
    image,
    w / 2 + (world.left - x) * k,
    h / 2 + (world.top - z) * k,
    world.width * k,
    world.depth * k
  )
}
function playerArrow(c: C, x: number, y: number, yaw: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(yaw)
  c.beginPath()
  c.moveTo(0, -size * 0.21)
  c.arc(0, 0, size * 3.1, -2.1, -1.04)
  c.closePath()
  c.fillStyle = '#1379d533'
  c.fill()
  c.beginPath()
  c.moveTo(0, -size)
  c.lineTo(size * 0.756, size * 0.8)
  c.lineTo(0, size * 0.47)
  c.lineTo(-size * 0.756, size * 0.8)
  c.closePath()
  c.lineJoin = 'round'
  c.lineWidth = 3.6
  c.shadowColor = '#10385875'
  c.shadowBlur = 4
  c.shadowOffsetY = 2
  c.strokeStyle = '#fff'
  c.stroke()
  c.fillStyle = '#1368c1'
  c.fill()
  c.restore()
}
function dot(c: C, x: number, y: number, r: number, color: string, ring = '#fff') {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = color
  c.fill()
  c.strokeStyle = ring
  c.lineWidth = 1.8
  c.stroke()
}
function drawOverlay(c: C, overlay: Overlay, pos: Point, w: number, h: number, k: number, mini = false) {
  const xx = (x: number) => w / 2 + (x - pos.x) * k,
    yy = (z: number) => h / 2 + (z - pos.z) * k
  const { route, waypoints, target, carts, player } = overlay
  if (route.length) {
    c.beginPath()
    for (let j = 0; j < route.length; j += 2) c.lineTo(xx(route[j]), yy(route[j + 1]))
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.lineWidth = mini ? 6 : 8
    c.strokeStyle = 'white'
    c.stroke()
    c.lineWidth = mini ? 3.5 : 4.5
    c.strokeStyle = '#0076cb'
    c.stroke()
  }
  for (const p of carts) dot(c, xx(p.x), yy(p.z), mini ? 2.8 : 4.5, '#213b56', '#ffd344')
  for (const p of waypoints) dot(c, xx(p.x), yy(p.z), mini ? 3.7 : 6.5, p.color || '#ffd037', '#173655')
  if (target) dot(c, xx(target.x), yy(target.z), mini ? 5 : 8, '#ffc423', '#173655')
  playerArrow(c, xx(player.x), yy(player.z), player.eyeHeading, mini ? 12 : 14)
}

export class Cartography {
  readonly image: HTMLCanvasElement
  private center: Point = { x: 0, z: -40 }
  private scale = 1
  private rects: Rect[] = []
  private miniCache = ''
  private element?: HTMLCanvasElement
  private selected?: Place
  private filtered?: Place[]
  private overlay?: Overlay
  private observer?: ResizeObserver
  private start = false
  private frame = 0
  constructor(
    readonly world: Campus,
    readonly guide: Guide,
    readonly profile: Profile
  ) {
    this.image = atlas(world, true, 1)
  }
  mini(el: HTMLCanvasElement, overlay: Overlay) {
    const p = overlay.player
    const key = [
      Math.round(p.x * 2),
      Math.round(p.z * 2),
      Math.round(p.eyeHeading * 100),
      Math.round(p.altitude),
      overlay.route.length,
      overlay.waypoints.length,
      overlay.target?.x,
      overlay.carts.length,
    ].join(',')
    if (this.miniCache === key && el.dataset.drawn) return
    this.miniCache = key
    el.dataset.drawn = '1'
    const c = el.getContext('2d')!
    const k = 175 / (p.flying ? clamp(230 + p.altitude * 1.7, 225, 570) : 166)
    c.setTransform(el.width / 175, 0, 0, el.height / 175, 0, 0)
    backdrop(c, this.world, this.image, p.x, p.z, 175, 175, k)
    drawOverlay(c, overlay, p, 175, 175, k, true)
  }
  close() {
    this.observer?.disconnect()
    this.observer = undefined
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.element = undefined
    this.filtered = undefined
  }
  open(el: HTMLCanvasElement, overlay: Overlay, choose: (p: Place) => void, initial?: Place) {
    this.close()
    this.overlay = overlay
    this.element = el
    this.selected = initial
    if (!this.start) this.home()
    if (initial) this.select(initial)
    this.observer = new ResizeObserver(() => this.draw())
    this.observer.observe(el)
    const fingers = new Map<number, { x: number; y: number; travel: number }>()
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, travel: 0 })
      if (fingers.size > 1) for (const v of fingers.values()) v.travel = 10
    })
    el.addEventListener('pointermove', (e) => {
      const p = fingers.get(e.pointerId)
      if (!p) {
        const r = el.getBoundingClientRect()
        el.style.cursor = this.hit(e.clientX - r.left, e.clientY - r.top) ? 'pointer' : 'grab'
        return
      }
      el.style.cursor = 'grabbing'
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y
      p.travel += Math.hypot(dx, dy)
      if (fingers.size === 2) {
        const t = Array.from(fingers.values()).find((v) => v !== p)!
        const d = Math.hypot(p.x - t.x, p.y - t.y)
        if (d > 8) this.zoom(Math.hypot(e.clientX - t.x, e.clientY - t.y) / d)
      } else {
        this.center.x -= dx / this.scale
        this.center.z -= dy / this.scale
        this.bound()
        this.schedule()
      }
      p.x = e.clientX
      p.y = e.clientY
    })
    const end = (e: PointerEvent) => {
      const p = fingers.get(e.pointerId)
      fingers.delete(e.pointerId)
      el.style.cursor = 'grab'
      if (e.type !== 'pointerup' || !p || p.travel > 7) return
      const r = el.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top
      const poi =
        this.hit(x, y) ??
        this.guide.pin({
          x: this.center.x + (x - r.width * 0.5) / this.scale,
          z: this.center.z + (y - r.height * 0.5) / this.scale,
        })
      choose(poi)
    }
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(k, end as EventListener)
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        const r = el.getBoundingClientRect()
        this.zoom(
          Math.exp(clamp(-e.deltaY * 0.0017, -0.6, 0.6)),
          e.clientX - r.left - r.width / 2,
          e.clientY - r.top - r.height / 2
        )
      },
      { passive: false }
    )
    this.draw()
  }
  private hit(x: number, y: number) {
    return this.rects.find((q) => Math.abs(x - q.x) < q.w / 2 + 3 && Math.abs(y - q.y) < q.h / 2 + 3)?.p
  }
  private bound() {
    this.center.x = clamp(this.center.x, LIMIT.west, LIMIT.east)
    this.center.z = clamp(this.center.z, LIMIT.north, LIMIT.south)
    this.scale = clamp(this.scale, 0.17, 5.5)
  }
  filter(places?: Place[]) {
    this.filtered = places
    this.schedule()
  }
  zoom(factor: number, x = 0, y = 0) {
    const was = this.scale
    this.scale = clamp(was * factor, 0.17, 5.5)
    this.center.x += x / was - x / this.scale
    this.center.z += y / was - y / this.scale
    this.bound()
    this.schedule()
  }
  home() {
    const el = this.element
    if (!el) return
    this.start = true
    this.center = { x: 0, z: -40 }
    this.scale = clamp(Math.min(el.clientWidth / 800, el.clientHeight / 729), 0.38, 1.26)
    this.schedule()
  }
  fit(a: Point, b: Point) {
    if (!this.element) return
    this.center = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
    this.scale = Math.min(
      1.85,
      this.element.clientWidth / (Math.abs(a.x - b.x) + 135),
      this.element.clientHeight / (Math.abs(a.z - b.z) + 135)
    )
    this.bound()
    this.schedule()
  }
  locate() {
    const p = this.overlay!.player
    this.center = { x: p.x, z: p.z }
    this.scale = Math.max(this.scale, 1.14)
    this.schedule()
  }
  select(p?: Place) {
    this.selected = p
    if (p && this.element) {
      this.scale = Math.max(this.scale, this.element.clientWidth < 520 ? 1 : 1.35)
      this.center = { x: p.x, z: p.z + (this.element.clientWidth < 580 ? 0 : 55) / this.scale }
      this.bound()
    }
    this.schedule()
  }
  private schedule() {
    if (!this.frame)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0
        this.draw()
      })
  }
  private draw() {
    if (!this.element || !this.overlay) return
    const el = this.element,
      c = el.getContext('2d')!,
      w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    const dpr = Math.min(devicePixelRatio, 2)
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    const { x, z } = this.center,
      k = this.scale
    backdrop(c, this.world, this.image, x, z, w, h, k)
    const ax = (u: number) => w / 2 + (u - x) * k,
      ay = (v: number) => h / 2 + (v - z) * k
    const pool = this.filtered || this.guide.stops
    const places = pool.slice().sort((a, b) => a.priority - b.priority)
    if (this.selected) {
      const p = this.selected
      if (p.building) {
        c.save()
        c.translate(ax(0), ay(0))
        c.scale(k, k)
        trace(c, p.building.p, true)
        c.fillStyle = '#ffcb4ec9'
        c.fill()
        c.lineWidth = 2 / k
        c.strokeStyle = '#b0680e'
        c.stroke()
        c.restore()
      }
      places.unshift(p)
    }
    if (k > 1.32) {
      c.font = '800 11px "Manrope Variable", sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#67523f'
      for (const b of this.world.data.buildings) {
        if (b.c && Math.abs(ax(b.x) - w / 2) < w / 2 && Math.abs(ay(b.z) - h / 2) < h / 2)
          c.fillText(b.c, ax(b.x), ay(b.z))
      }
    }
    const rects: Rect[] = []
    const small = w < 510
    c.font = (small ? '750 11px' : '750 12px') + ' "Manrope Variable",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const p of places) {
      const px = ax(p.x),
        py = ay(p.z),
        active = p === this.selected
      if (!active && (px < 3 || py < 7 || px > w - 3 || py > h - 6)) continue
      const name = p.id === 'pin' ? this.profile.t(p.cn, p.name) : p.short
      const width = Math.min(w - 20, Math.ceil(c.measureText(name).width) + 19)
      const height = small ? 23 : 26
      const lx = clamp(px, width * 0.5 + 5, w - width * 0.5 - 5),
        ly = clamp(py < 38 ? py + 19 : py - 19, 18, h - height * 0.5 - 3)
      if (
        !active &&
        ((lx - width / 2 < 75 && ly < 59) ||
          (lx + width / 2 > w - 65 && ly < 182) ||
          (lx - width / 2 < 127 && ly > h - 50) ||
          (lx + width / 2 > w - 166 && ly > h - 42))
      )
        continue
      const ok =
        active ||
        rects.every(
          (r) => Math.abs(r.x - lx) > (r.w + width) * 0.5 + 6 || Math.abs(r.y - ly) > (r.h + height) * 0.5 + 6
        )
      if (!ok) continue
      const color = active ? '#102f50' : colors[p.kind] || colors.other
      rects.push({ x: lx, y: ly, w: width, h: height + 7, p })
      c.shadowColor = '#0a234329'
      c.shadowBlur = 5
      c.beginPath()
      c.roundRect(lx - width / 2, ly - height / 2, width, height, 7)
      c.fillStyle = active ? '#ffcf44' : color
      c.fill()
      c.shadowBlur = 0
      c.lineWidth = 1.3
      c.strokeStyle = active ? '#182f47' : '#ffffffcf'
      c.stroke()
      c.fillStyle = active ? '#102e4e' : 'white'
      c.fillText(name, lx, ly + 0.5, width - 10)
      dot(c, px, py, active ? 5.7 : 3.5, active ? '#ffca31' : color, active ? '#163c54' : 'white')
    }
    this.rects = rects
    drawOverlay(c, this.overlay, this.center, w, h, k)
    const length = [10, 20, 25, 50, 100, 200, 500].reverse().find((m) => m * k < 95) || 10
    c.fillStyle = '#17344dec'
    c.beginPath()
    c.roundRect(13, h - 42, length * k + 14, 27, 6)
    c.fill()
    c.strokeStyle = '#ffffff'
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(20, h - 25)
    c.lineTo(20, h - 22)
    c.lineTo(20 + length * k, h - 22)
    c.lineTo(20 + length * k, h - 25)
    c.stroke()
    c.fillStyle = 'white'
    c.font = '750 11px "Manrope Variable", sans-serif'
    c.fillText(length + ' m', 20 + (length * k) / 2, h - 32)
  }
}
