import { nearestVista, vistaName } from '../content/vistas'
import { Vector3 } from 'three'
import { at, button, credit, el, esc, icon, type Icon, key, modeIcon, timeStr, tool } from './shared'
import { type Scene } from '../world/render'
import { type Profile } from '../sim/profile'
import { touch } from '../sim/controls'
import { type Mode } from '../world/anteater'
import { distance, clamp, lerp } from '../world/campus'
import { metres, type Place } from '../content/guide'
import { Cartography, type Overlay } from './cartography'
import './hud.css'
import './immersive.css'

const sunny = (m: number) => m > 365 && m < 1200
const vec = new Vector3()
const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
type Hint = { act: string; ico: Icon; title: string; k: string }
type Tag = { x: number; y: number; w: number; place: Place; d: number; score: number }

export class Hud {
  readonly map: Cartography
  private toastTimer = 0
  private tags = new Map<string, HTMLButtonElement>()
  private tagTime = 0
  private tagCache = ''
  private modeCache = ''
  private skyCache = ''
  private placeText = ''
  private hintCache = ''
  private counterCache = -1
  private compassCache = NaN
  private stripCenter = 0
  private lastStatus = ''
  inside = false
  active = false
  constructor(
    readonly stage: Scene,
    readonly profile: Profile
  ) {
    this.map = new Cartography(stage.world, stage.guide, profile)
    this.mount()
  }
  mount() {
    const { t } = this.profile
    document.documentElement.lang = this.profile.english ? 'en' : 'zh-Hans'
    this.tagCache = this.hintCache = this.modeCache = this.skyCache = this.lastStatus = ''
    this.compassCache = NaN
    this.counterCache = -1
    this.tags.clear()
    this.placeText = ''
    const logo = '<img src="./mark.svg" alt=""><span><strong>UC Irvine</strong><em>EXPLORER</em></span>'
    el('interface').innerHTML = `
      <div id="hud">
        <div id="tags"></div>
        ${button('home', logo, t('返回校园全景', 'Campus overview'), 'float glass brand')}
        <div class="float glass explore-tools">
          ${button('immerse', icon('Footprints') + '<span>' + t('沉浸漫游', 'Explore on foot') + '</span>', t('沉浸漫游 F', 'Immersive walk F'))}
          <span class="rule"></span>
          ${button('panorama', icon('View') + '<span>' + t('360° 实景', '360° views') + '</span>', t('UCI 实景全景 Y', 'UCI panoramas Y'))}
        </div>
        <div class="float glass walk-tools walk-place">
          ${button('views', '<img src="./mark.svg" alt=""><span><small>UC IRVINE</small><strong id="where"></strong></span>' + icon('ChevronDown'), t('切换校园场景 X', 'Choose a campus view X'), 'place-switch')}
          <span class="rule"></span>
          ${tool('map', 'Map', t('打开地图 M', 'Open map M'))}
        </div>
        <div class="float glass walk-tools walk-camera">
          ${button('time', '', t('时间与天气 T', 'Time and weather T'), '', 'id="walk-time"')}
          <span class="rule"></span>
          ${button('uhd', '<span>4K</span>', t('切换 4K 画质 K', 'Toggle 4K K'), 'tool', 'id="uhd-switch"')}
          ${tool('photo', 'Camera', t('拍照 P', 'Camera P'))}
          ${document.fullscreenEnabled ? tool('fullscreen', 'Fullscreen', t('全屏', 'Full screen')) : ''}
          ${tool('settings', 'Settings', t('设置', 'Settings'))}
        </div>
        <div class="float glass walk-tools walk-switch">
          ${button('ambience', icon('VolumeX'), t('校园环境声', 'Campus sounds'), 'tool', 'id="walk-sound" aria-pressed="false"')}
          <span class="rule"></span>
          ${button('panorama', icon('View') + '<span>360°' + t(' 实景', '') + '</span>', t('UCI 实景全景 Y', 'UCI panoramas Y'))}
          ${button('home', icon('Plane') + '<span>' + t('鸟瞰', 'Fly') + '</span>', t('俯瞰校园 Home', 'Campus overview Home'))}
          ${button('immerse', icon('Gamepad2') + '<span>' + t('探索模式', 'Game mode') + '</span>' + key('F'), t('退出沉浸漫游 F', 'Exit immersive walk F'), 'switch-mode')}
        </div>
        <div class="float" id="compass" aria-hidden="true"><div id="scale"></div><i></i></div>
        <div class="float glass right-top">
          ${button('time', '', t('时间与天气', 'Time and weather'), 'clock', 'id="clock"')}
          <span class="rule"></span>
          ${tool('music', 'Music2', t('校园音乐', 'Campus music'), 'music')}
          ${tool('photo', 'Camera', t('拍照 P', 'Photo mode P'), 'photo-tool')}
          ${tool('settings', 'Settings', t('设置', 'Settings'))}
        </div>
        <div class="float left-base">
          <button id="mini" data-action="map" aria-label="${t('打开校园地图 M', 'Open campus map M')}" title="${t('校园地图 M', 'Campus map M')}">
            <canvas id="mini-map" width="360" height="360"></canvas>
            <span class="north">N</span><i>${icon('Map')}${key('M')}</i>
          </button>
          ${credit()}
        </div>
        <div class="float glass controls" id="modes"></div>
        <div class="float glass right-base">
          ${button('tour', icon('BookMarked') + '<span>' + t('导览', 'Tours') + '</span><b id="progress-count"></b>', t('导览与足迹', 'Tours and passport'), 'journal')}
          <span class="rule"></span>
          ${button('games', icon('Gamepad2') + '<span>' + t('挑战', 'Games') + '</span>', t('校园挑战', 'Campus challenges'), 'games')}
          <span class="rule"></span>
          ${tool('quakes', 'Activity', t('地震回放 Q', 'Seismograms Q'), 'quake-btn')}
          ${tool('help', 'CircleHelp', t('操作帮助 H', 'Controls H'))}
        </div>
        <div class="float touch-only" id="stick" aria-label="${t('方向摇杆', 'Move')}"><i></i><b></b></div>
        <div class="float touch-only" id="hold-buttons"></div>
        <div class="float" id="nav" hidden></div>
        <div class="float" id="hints"></div>
        <div class="float" id="session" hidden></div>
        <div class="float glass" id="room-name" hidden></div>
        <div class="float" id="speed"></div>
      </div>
      <div class="float" id="camera-tools" hidden></div>
      <div id="pop" hidden></div>
      <div id="toast" class="float glass" role="status" aria-live="polite" hidden></div>
      <div id="dialog" hidden></div>`
    this.resize()
  }
  resize() {
    el('interface').classList.toggle('touch', touch())
    this.compassCache = NaN
    this.tagCache = ''
  }
  toast(text: string, name: Icon = 'Check', duration = 2500) {
    const node = el('toast')
    clearTimeout(this.toastTimer)
    node.innerHTML = icon(name) + '<span>' + esc(text) + '</span>'
    node.hidden = false
    this.toastTimer = window.setTimeout(() => (node.hidden = true), duration)
  }
  private compass(yaw: number) {
    const deg = (yaw * 180) / Math.PI
    if (this.compassCache === deg) return
    if (!Number.isFinite(this.compassCache) || Math.abs(this.stripCenter - deg) > 70) {
      const start = Math.round(deg / 45) * 45
      this.stripCenter = start
      const marks = []
      for (let j = -27; j <= 27; j++) {
        const d = start + j * 5
        const main = j % 9 === 0
        const text = main ? dirs[((Math.round(d / 45) % 8) + 8) % 8] : ''
        marks.push(
          '<span class="' +
            (main ? 'main' : j % 3 === 0 ? 'mid' : '') +
            '" style="left:' +
            j * 15 +
            'px">' +
            text +
            '</span>'
        )
      }
      el('scale').innerHTML = marks.join('')
    }
    el('scale').style.transform = 'translate3d(' + ((this.stripCenter - deg) * 3).toFixed(1) + 'px,0,0)'
    this.compassCache = deg
  }
  private clock() {
    const { minutes, weather, live } = this.stage.sky
    const clock = timeStr(minutes),
      tag = clock + weather + live
    if (tag === this.skyCache) return
    this.skyCache = tag
    const name =
      weather === 'rain'
        ? 'CloudRain'
        : !sunny(minutes)
          ? 'Moon'
          : weather === 'cloudy'
            ? 'CloudSun'
            : minutes > 1070
              ? 'Sunset'
              : minutes < 480
                ? 'Sunrise'
                : 'Sun'
    el('walk-time').innerHTML = icon(name) + '<span>' + clock + '</span>'
    el('clock').innerHTML = icon(name) + '<span>' + clock + '</span>' + icon('ChevronDown')
  }
  sound(on: boolean) {
    const button = el('walk-sound')
    button.setAttribute('aria-pressed', String(on))
    button.innerHTML = icon(on ? 'Volume2' : 'VolumeX')
  }
  private location() {
    const { motion, guide, interior } = this.stage,
      { t } = this.profile
    const close = nearestVista(motion, 21, this.stage.sky.minutes, this.stage.sky.weather)
    const place = interior?.place ?? guide.nearest(motion, 51, true)
    const text =
      close && !interior
        ? vistaName(close, t)
        : place
          ? t(place.cn, place.short)
          : Math.hypot(motion.x, motion.z) < 128
            ? t('奥德里奇公园', 'Aldrich Park')
            : t('校园漫游', 'Campus Walk')
    if (this.placeText !== text) {
      el('where').textContent = text
      this.placeText = text
    }
  }
  arrival() {
    if (this.profile.motion)
      el('scene').animate([{ opacity: 0.48 }, { opacity: 1 }], { duration: 370, easing: 'ease-out' })
  }
  setMusic(on: boolean) {
    const btn = at('.music')
    btn.classList.toggle('on', on)
    btn.setAttribute('aria-pressed', String(on))
  }
  counter() {
    const n = this.profile.seen.size
    if (this.counterCache === n) return
    this.counterCache = n
    el('progress-count').textContent = n + '/' + this.stage.guide.stops.length
  }
  private controls() {
    const { motion: m } = this.stage,
      { t } = this.profile
    const cart = m.mode === 'cart' || (!m.flying && !!m.cartNearby)
    const bus = this.stage.bus.trip
    const cache = m.mode + cart + this.inside + bus.riding + bus.express + bus.stopped + m.first
    if (cache === this.modeCache) return
    this.modeCache = cache
    el('interface').classList.toggle('riding', bus.riding)
    if (bus.riding) {
      const leave = bus.stopped ? t('下车', 'Get off') : t('到站下车', 'Exit at stop')
      el('modes').innerHTML =
        button('ride', icon('DoorOpen') + leave + key('E'), leave, 'exitRoom') +
        button(
          'view',
          icon('Eye') + t('视角', 'View') + key('V'),
          '',
          'bus-view',
          'aria-pressed="' + m.first + '"'
        ) +
        button(
          'bus-fast',
          icon('ChevronsUp') + (bus.express ? '2.5×' : '1×'),
          t('切换乘车速度', 'Ride speed'),
          'bus-faster',
          'aria-pressed="' + bus.express + '"'
        )
      el('hold-buttons').replaceChildren()
      return
    }
    const names: Record<Mode, string> = {
      walk: t('步行', 'Walk'),
      fly: t('飞行', 'Fly'),
      bike: t('骑行', 'Bike'),
      cart: t('电瓶车', 'Cart'),
    }
    const btn = (k: Mode, i: number) =>
      button(
        'mode:' + k,
        icon(modeIcon[k]) + '<span>' + names[k] + '</span>' + key(String(i + 1)),
        names[k] + ' ' + (i + 1),
        k,
        'aria-pressed="' + (m.mode === k) + '"'
      )
    const modes: Mode[] = cart ? ['walk', 'fly', 'bike', 'cart'] : ['walk', 'fly', 'bike']
    el('modes').innerHTML = this.inside
      ? button('exit', icon('DoorOpen') + t('回到校园', 'Outside') + key('I'), '', 'exitRoom') +
        button('view', icon('Eye') + t('视角', 'View') + key('V'))
      : modes.map(btn).join('')
    const hold = (code: string, i: Icon, title: string) =>
      '<button type="button" class="glass" aria-label="' +
      title +
      '" data-hold="' +
      code +
      '">' +
      icon(i) +
      '</button>'
    el('hold-buttons').innerHTML =
      (m.flying && !this.inside
        ? hold('Space', 'ArrowUp', t('上升', 'Up')) + hold('KeyC', 'ArrowDown', t('下降', 'Down'))
        : m.vehicle
          ? hold('Space', 'Pause', t('刹车', 'Brake'))
          : '') + hold('ShiftLeft', 'ChevronsUp', t('加速', 'Boost'))
  }
  setHint(hints: Hint[]) {
    const id = hints.map((h) => h.act + h.title).join()
    if (this.hintCache === id) return
    this.hintCache = id
    el('hints').innerHTML = hints
      .map((h) => button(h.act, icon(h.ico) + esc(h.title) + key(h.k), h.title, 'glass'))
      .join('')
  }
  status(markup: string) {
    if (markup === this.lastStatus) return
    this.lastStatus = markup
    el('nav').hidden = !markup
    el('nav').innerHTML = markup
  }
  photo(on: boolean) {
    const { t } = this.profile
    el('interface').classList.toggle('is-photo', on)
    const node = el('camera-tools')
    node.hidden = !on
    if (!on) {
      node.innerHTML = ''
      return
    }
    node.innerHTML = `<div class="glass capture">
      ${tool('zoom-out', 'Minus', t('缩小', 'Zoom out'))}<b id="zoom-value">1.0×</b>${tool('zoom-in', 'Plus', t('放大', 'Zoom in'))}
      ${button('capture-4k', icon('Camera') + '4K <span>PNG</span>', t('渲染 4K PNG 照片 · Enter', 'Render 4K PNG · Enter'), 'gold')}
      ${tool('capture', 'Download', t('按当前尺寸保存 · Shift + Enter', 'Save screen size · Shift + Enter'))}
      ${tool('photo', 'X', t('退出拍照', 'Exit camera'))}</div>`
  }
  update(overlay: Overlay, aim?: Place) {
    const { motion: m } = this.stage
    this.controls()
    if (m.photo) {
      const zoom = el('zoom-value')
      if (zoom) zoom.textContent = m.zoom.toFixed(1) + '×'
      return
    }
    if (m.immersive) {
      this.counter()
      this.location()
      this.clock()
      el('uhd-switch').setAttribute('aria-pressed', String(this.stage.quality === 'ultra'))
      return
    }
    this.clock()
    this.compass(m.eyeHeading)
    this.counter()
    if (!this.inside) this.map.mini(el<HTMLCanvasElement>('mini-map'), overlay)
    const readout =
      m.vehicle || this.stage.bus.trip.riding ? Math.round(Math.abs(m.speed) * 3.6) + ' km/h' : ''
    if (el('speed').textContent !== readout) el('speed').textContent = readout
    this.labels(aim)
  }
  invalidate() {
    this.tagCache = ''
    this.tagTime = 0
  }
  private labels(aim?: Place) {
    const { motion: m, guide, camera, world } = this.stage
    const node = el('tags')
    const off = this.inside || !this.profile.labels || this.active
    if (node.hidden !== off) node.hidden = off
    if (off) return
    const now = performance.now()
    const w = innerWidth,
      h = innerHeight,
      small = w < 650 || h < 500
    const tagKey = [m.x, m.y, m.z, m.eyeHeading, m.pitch, m.mode, aim?.id, w, h, camera.position.y].join()
    if (tagKey === this.tagCache || (now - this.tagTime < 34 && this.tagTime !== 0)) return
    this.tagCache = tagKey
    this.tagTime = now
    const elevated = m.flying && m.altitude > 24
    const max = elevated ? clamp(4.62 * m.altitude + 75, 235, 680) : 190
    const candidates: Tag[] = []
    const previously = new Set<string>()
    this.tags.forEach((v, k) => {
      if (!v.hidden) previously.add(k)
    })
    const list = aim && !aim.featured ? [...guide.stops, aim] : guide.stops
    for (const place of list) {
      const d = distance(m, place)
      if (d > max || d < 9) continue
      const y = place.y + (place.building ? 0 : elevated ? 5 : 2.7)
      vec.set(place.x, y, place.z).project(camera)
      if (vec.z > 1 || vec.z < 0 || Math.abs(vec.x) > 1 || Math.abs(vec.y) > 1) continue
      const x = ((vec.x + 1) * w) / 2
      const py = ((1 - vec.y) * h) / 2 - (small ? 19 : 32)
      const width = (small ? 6.05 : 7.22) * place.short.length + (small ? 24 : 83)
      if (
        py < (h < 460 ? 54 : small ? 88 : 90) ||
        py > h - (small ? 118 : 139) ||
        x < width / 2 + 12 ||
        x > w - width / 2 - 12
      )
        continue
      if (touch() && py < (small ? 212 : 238) && x < width / 2 + (small ? 127 : 167)) continue
      if (w < 620 && py < 245 && x > w - width / 2 - 66) continue
      if (
        (aim || this.stage.bus.trip.riding) &&
        Math.abs(x - w / 2) < width / 2 + 219 &&
        py < (w < 620 && w < h ? 323 : 201)
      )
        continue
      if (Math.abs(x - w / 2) < width / 2 + w * 0.061 && py > h * 0.52 && py < h * 0.85) continue
      if (
        py > h - (small ? 184 : 246) &&
        (x < width / 2 + (small ? 108 : 215) || (touch() && x > w - 133 - width / 2))
      )
        continue
      if (!elevated) {
        // Remove labels behind intervening buildings at ground level.
        let blocked = false
        const cam = camera.position
        for (let s = 5; s < d - 10; s += 5) {
          const f = s / d
          const b = world.obstacle(lerp(cam.x, place.x, f), lerp(cam.z, place.z, f), 0, lerp(cam.y, y, f) + 1)
          if (b?.building && b.building !== place.building) {
            blocked = true
            break
          }
        }
        if (blocked) continue
      }
      const score =
        (place === aim ? -100 : 0) +
        place.priority * (elevated ? 2.7 : 1) +
        d * (elevated ? 0.024 : 0.34) -
        (previously.has(place.id) ? 8 : 0)
      candidates.push({ x, y: py, w: width, place, d, score })
    }
    const shown: Tag[] = []
    for (const t of candidates.sort((a, b) => a.score - b.score)) {
      if (shown.length >= (elevated ? (small ? 3 : clamp(Math.floor(w / 259), 4, 6)) : small ? 2 : 3)) break
      if (
        shown.some(
          (a) =>
            Math.abs(a.x - t.x) < (a.w + t.w) * 0.5 + (small ? 12 : 30) &&
            Math.abs(a.y - t.y) < (small ? 55 : 79)
        )
      )
        continue
      shown.push(t)
    }
    this.tags.forEach((v, k) => {
      if (!shown.some((s) => s.place.id === k)) v.hidden = true
    })
    for (const a of shown) {
      const { place: p } = a
      let btn = this.tags.get(p.id)
      if (!btn) {
        btn = document.createElement('button')
        btn.type = 'button'
        btn.dataset.action = 'place:' + p.id
        btn.innerHTML = '<strong>' + esc(p.short) + '</strong><span></span><i></i>'
        btn.setAttribute('aria-label', p.name + ' ' + p.cn)
        node.append(btn)
        this.tags.set(p.id, btn)
      }
      const sub = btn.querySelector('span')!
      const txt = metres(a.d)
      if (sub.textContent !== txt) sub.textContent = txt
      btn.className = 'tag' + (aim === p ? ' target' : '')
      btn.hidden = false
      btn.style.transform =
        'translate3d(' + Math.round(a.x) + 'px,' + Math.round(a.y) + 'px,0) translate(-50%,-100%)'
    }
  }
}
