import { clamp, type Point } from '../world/campus'
import { still, type Input } from './motion'

type Handler = {
  look: (dx: number, dy: number) => void
  tap: (x: number, y: number) => void
  zoom: (amount: number) => void
  key: (code: string, e: KeyboardEvent) => boolean
  blocked: () => boolean
  invalidate: () => void
  freeze: () => void
}
export const touch = () => matchMedia('(any-pointer: coarse)').matches || innerWidth < 620
export class Controls {
  private keys = new Set<string>()
  private pointers = new Map<number, { x: number; y: number; dist: number; button: number }>()
  private analog: Point = { x: 0, z: 0 }
  private holds = new Map<number, string>()
  private pad?: number
  private padCenter = { x: 0, y: 0, r: 1 }
  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly callbacks: Handler
  ) {
    addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
      if (target?.matches('input,select,textarea,[contenteditable]') && e.code !== 'Escape') return
      if (
        (e.code === 'Space' || e.code === 'Enter') &&
        target?.matches('button,a') &&
        target.matches(':focus-visible')
      )
        return
      if (!e.repeat && callbacks.key(e.code, e)) {
        e.preventDefault()
        return
      }
      if (callbacks.blocked()) return
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
          'Space',
          'KeyQ',
          'KeyC',
          'KeyR',
          'KeyF',
          'ShiftLeft',
          'ShiftRight',
          'KeyZ',
          'KeyX',
          'PageUp',
          'PageDown',
        ].includes(e.code)
      ) {
        this.keys.add(e.code)
        callbacks.invalidate()
        e.preventDefault()
      }
    })
    addEventListener('keyup', (e) => this.keys.delete(e.code))
    addEventListener('blur', () => {
      this.reset()
      callbacks.freeze()
    })
    document.addEventListener('visibilitychange', () => {
      this.reset()
      callbacks.freeze()
    })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    canvas.addEventListener('pointerdown', (e) => {
      if (callbacks.blocked() || e.button === 1) return
      canvas.focus({ preventScroll: true })
      canvas.setPointerCapture(e.pointerId)
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, dist: 0, button: e.button })
      if (this.pointers.size > 1) for (const p of this.pointers.values()) p.dist = 100
    })
    canvas.addEventListener('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId)
      if (!p || callbacks.blocked()) return
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y
      p.dist += Math.hypot(dx, dy)
      if (this.pointers.size === 1 && p.dist > 2) {
        const scale = clamp(3.65 / Math.max(innerWidth, innerHeight), 0.0028, 0.0067)
        callbacks.look(dx * scale, dy * scale * 0.81)
      } else if (this.pointers.size === 2) {
        const other = Array.from(this.pointers.values()).find((t) => t !== p)!
        const old = Math.hypot(p.x - other.x, p.y - other.y)
        const current = Math.hypot(e.clientX - other.x, e.clientY - other.y)
        callbacks.zoom((current - old) * 0.012)
      }
      p.x = e.clientX
      p.y = e.clientY
    })
    const release = (e: PointerEvent) => {
      const p = this.pointers.get(e.pointerId)
      if (e.type === 'pointerup' && p && p.dist < 7 && p.button === 0 && !callbacks.blocked())
        callbacks.tap(e.clientX, e.clientY)
      this.pointers.delete(e.pointerId)
    }
    for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
      canvas.addEventListener(evt, release as EventListener)
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        if (!callbacks.blocked()) callbacks.zoom(clamp(-e.deltaY * 0.0028, -1.2, 1.2))
      },
      { passive: false }
    )
    const ui = document.getElementById('interface')!
    ui.addEventListener('pointerdown', (e) => {
      const node = (e.target as HTMLElement).closest<HTMLElement>('[data-hold],#stick')
      if (!node || callbacks.blocked()) return
      e.preventDefault()
      node.setPointerCapture(e.pointerId)
      if (node.id === 'stick') {
        const r = node.getBoundingClientRect()
        this.padCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width * 0.35 }
        this.pad = e.pointerId
        this.position(e)
      } else if (node.dataset.hold) {
        node.classList.add('pressed')
        this.holds.set(e.pointerId, node.dataset.hold)
      }
      callbacks.invalidate()
    })
    ui.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.pad) this.position(e)
    })
    const lift = (e: PointerEvent) => {
      if (e.pointerId === this.pad) this.center()
      if (this.holds.delete(e.pointerId))
        (e.target as HTMLElement).closest('[data-hold]')?.classList.remove('pressed')
    }
    for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
      ui.addEventListener(evt, lift as EventListener)
    ui.addEventListener('contextmenu', (e) => {
      if ((e.target as Element).closest('[data-hold],#stick')) e.preventDefault()
    })
  }
  private position(e: PointerEvent) {
    const { x, y, r } = this.padCenter,
      a = (e.clientX - x) / r,
      b = (e.clientY - y) / r
    const d = Math.max(1, Math.hypot(a, b))
    this.analog = { x: a / d, z: b / d }
    const knob = document.querySelector<HTMLElement>('#stick b')
    if (knob) knob.style.transform = 'translate(' + (a / d) * r + 'px,' + (b / d) * r + 'px)'
  }
  private center() {
    this.pad = undefined
    this.analog = { x: 0, z: 0 }
    const knob = document.querySelector<HTMLElement>('#stick b')
    if (knob) knob.style.transform = ''
  }
  reset() {
    this.keys.clear()
    this.pointers.clear()
    this.holds.clear()
    this.center()
    document.querySelectorAll('.pressed').forEach((n) => n.classList.remove('pressed'))
  }
  get active() {
    return !!(this.keys.size || this.holds.size || this.pointers.size || this.pad != null)
  }
  read(): Input {
    if (this.callbacks.blocked()) return still()
    const check = (...keys: string[]) =>
      +keys.some((k) => this.keys.has(k) || Array.from(this.holds.values()).includes(k))
    const dead = (n: number) => (Math.abs(n) < 0.105 ? 0 : n)
    return {
      forward: clamp(check('KeyW') - check('KeyS') - dead(this.analog.z), -1, 1),
      side: clamp(check('KeyD') - check('KeyA') + dead(this.analog.x), -1, 1),
      turn: check('ArrowRight') - check('ArrowLeft'),
      tilt: check('ArrowDown') - check('ArrowUp'),
      rise: check('Space', 'KeyR', 'PageUp') - check('KeyC', 'KeyF', 'PageDown'),
      fast: !!check('ShiftLeft', 'ShiftRight'),
      brake: !!check('Space'),
    }
  }
}
