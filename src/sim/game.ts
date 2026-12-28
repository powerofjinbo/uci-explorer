import {galleryDate} from '../world/ephemeris'
import { WalkTo } from './walkTo'
import { vistas, type Vista } from '../content/vistas'
import { Replay } from '../play/replay'
import { Challenges } from '../play/challenges'
import { roomFor, roomTitle } from '../content/rooms'
import { Vector3 } from 'three'
import { type Guide, type Place, type Tour, metres, tours } from '../content/guide'
import { type Mode } from '../world/anteater'
import { type Campus, clamp, bearing, deltaAngle, distance, fromAngle } from '../world/campus'
import { type Scene } from '../world/render'
import { Panels } from '../ui/panels'
import { Hud } from '../ui/hud'
import { button, el, esc, icon, type Icon, tool } from '../ui/shared'
import { type Overlay } from '../ui/cartography'
import { Ambience } from './ambience'
import { Controls } from './controls'
import { Navigation } from './navigation'
import type { Motion } from './motion'
import type { Profile } from './profile'

export class Game {
  readonly ambience = new Ambience()
  readonly replay = new Replay(this)
  readonly games = new Challenges(this)
  readonly panels: Panels
  readonly hud: Hud
  readonly motion: Motion
  readonly guide: Guide
  readonly world: Campus
  readonly controls: Controls
  readonly nav: Navigation
  readonly walkTo: WalkTo
  readonly music = new Audio('./park-loop.mp3')
  private last = 0
  private lastRender = 0
  private viewElapsed = 0
  private lastActive = -1000
  private wasMoving = false
  private dirty = true
  private hiddenAt = 0
  private near?: Place
  private stop?: Place
  private seat?: Scene['seats'][number]
  private lastStamp = 0
  private stampKey = ''
  private actionFrame = 0
  activeTour?: Tour
  tourIndex = 0
  private staticPoint?: Place
  get blocked() {
    return !el('dialog').hidden || !el('pop').hidden
  }
  constructor(
    readonly stage: Scene,
    readonly profile: Profile
  ) {
    this.world = stage.world
    this.guide = stage.guide
    this.motion = stage.motion
    this.music.loop = true
    this.music.preload = 'none'
    this.music.volume = profile.volume
    this.walkTo = new WalkTo(stage.walkway, stage.scene)
    this.nav = new Navigation(this.world, stage.scene, this.motion.carts)
    this.stage.pedestrians = profile.students
    this.stage.ambient = profile.motion
    // A shared UHD link is a one-off request. Persist it only when a person
    // explicitly selects the setting, never while recording a nearby stamp.
    this.stage.setQuality(new URLSearchParams(location.search).has('4k') ? 'ultra' : profile.quality)
    this.motion.first = profile.first
    this.hud = new Hud(stage, profile)
    this.panels = new Panels(this)
    this.controls = new Controls(stage.canvas, {
      look: (dx, dy) => {
        this.nav.pause()
        this.motion.look(dx / this.motion.zoom, dy / this.motion.zoom)
        this.invalidate()
      },
      tap: (x, y) => this.tap(x, y),
      zoom: (amount) => this.zoom(amount),
      key: (code, e) => this.key(code, e),
      blocked: () => this.blocked || !!this.games.shoot,
      invalidate: () => this.invalidate(),
      freeze: () => this.freeze(),
    })
    addEventListener('resize', () => {
      stage.resize()
      this.hud.resize()
      this.invalidate()
    })
    addEventListener('hashchange', () => this.deepLink())
    el('interface').addEventListener('click', (e) => {
      const node = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]')
      if (node && node.dataset.action && !node.disabled) {
        if (e.detail) node.blur()
        void this.act(node.dataset.action)
      } else if (e.target === el('pop') || e.target === el('dialog')) this.close()
    })
  }
  get t() {
    return this.profile.t
  }
  get shuttle() {
    return this.stage.bus.trip
  }
  start() {
    this.deepLink()
    if (new URLSearchParams(location.search).get('photo') === '1' && !this.blocked && !this.games.active)
      this.photo()
    this.refresh()
    this.last = performance.now()
    requestAnimationFrame(this.tick)
  }
  private deepLink() {
    const id = location.hash.slice(1)
    if (this.motion.photo) this.photo()
    if (this.motion.immersive) this.immerse(false)
    this.games.stop()
    this.replay.stop()
    this.leaveBus()
    this.close()
    this.cancel()
    this.exit()
    if (!id || id === 'walk' || id.startsWith('view/')) {
      const view = vistas.find((v) => v.id === id.slice(5)) ?? vistas[0]
      this.visitView(view, true, true)
      return
    }
    if (id === 'overview' || id === 'fly') {
      this.motion.home()
      this.invalidate()
      return
    }
    if (id.startsWith('walk/')) {
      const point = this.guide.get(id.slice(5))
      if (point) this.jump(point)
      else this.motion.home()
      this.immerse(true)
      return
    }
    const stop = this.guide.get(id)
    if (stop) this.jump(stop)
    else if (id === 'map') this.act('map')
    else if (id.startsWith('tour/') && tours.some((t) => t.id === id.slice(5)))
      this.act('tour-start:' + id.slice(5))
    else if (/^play\/(ring|sky|hunt|cafe|shoot|quiz)$/.test(id)) this.act('play:' + id.slice(5))
    else if (id === 'sunset') {
      this.motion.home()
      this.stage.sky.minutes = this.stage.sky.day.daylight.set
      this.stage.sky.live = false
      this.stage.sky.rate = 0
    } else if (id === 'rain') {
      this.motion.home()
      this.stage.sky.weather = 'rain'
    } else if (id === 'bus') this.board(0)
    else if (id === 'bike') {
      this.exit()
      this.cancel()
      this.motion.lookAt({ x: 32, z: -136 }, { x: 46, z: -132 }, 'bike', 0, 0.11)
    } else if (id === 'carts') {
      this.exit()
      this.cancel()
      const c = this.motion.carts[0]
      this.motion.lookAt({ x: c.x - 2.4, z: c.z + 1.3 }, c)
    } else if (id.startsWith('inside/')) {
      const p = this.guide.get(id.slice(7))
      if (p && roomFor(p.id)) this.enter(p)
    }
  }
  private freeze() {
    this.ambience.visibility(document.hidden)
    this.last = performance.now()
    if (document.hidden) {
      this.hiddenAt = this.last
      if (!this.music.paused) {
        this.music.pause()
        this.music.dataset.resume = 'yes'
      }
    } else if (this.hiddenAt) {
      this.hiddenAt = 0
      if (this.music.dataset.resume) {
        delete this.music.dataset.resume
        this.playMusic()
      }
      this.invalidate()
    }
  }
  overlay(): Overlay {
    const m = this.motion
    const player = this.stage.interior
      ? { ...this.stage.interior.place.entry, eyeHeading: 0, flying: false, altitude: 0 }
      : m
    const c = this.games.course
    if (this.shuttle.riding)
      return {
        player: m,
        carts: [],
        route: this.shuttle.path,
        waypoints: this.shuttle.stops.map((s) => s.place),
        target: this.shuttle.station.place,
      }
    if (c)
      return {
        player: m,
        carts: [],
        route: c.id === 'ring' ? c.layout.path : [],
        waypoints: c.markers,
        target: c.target,
      }
    return {
      player,
      carts: m.carts.filter((c) => c !== m.current),
      route: this.nav.path,
      waypoints: [],
      target: this.nav.target?.entry,
    }
  }
  invalidate() {
    this.dirty = true
  }
  refresh() {
    this.stage.aim(0, true)
    this.stage.render(false, true)
    this.stage.markSubmitted()
    this.hud.invalidate()
    this.updateHud()
    this.dirty = false
    this.lastRender = performance.now()
  }
  private tick = (now: number) => {
    requestAnimationFrame(this.tick)
    if (document.hidden) return
    const realDt = Math.max(0, now - this.last) / 1000
    this.last = now
    const { stage, motion: m } = this
    const dt = Math.min(realDt, stage.software ? 0.21 : 0.085)
    const blocked = this.blocked
    const clockStep = Math.min(realDt, 3)
    this.ambience.update(stage, this.profile.volume)
    this.games.updateDrink(clockStep)
    if (!blocked) {
      this.viewElapsed += clockStep
      this.replay.update(clockStep)
      const input = this.controls.read()
      if (this.shuttle.riding) {
        const event = stage.bus.advance(m, input, Math.min(clockStep, 0.32))
        if (event === 'complete') this.leaveBus()
        if (event) this.invalidate()
      } else {
        this.games.control(input, dt)
        const pauseStop = this.nav.stopInfo
        if (this.nav.control(m, input, pauseStop ? clockStep : dt) === 'stalled') {
          this.hud.toast(
            this.t(
              '前方有障碍，已暂停自动步行。可手动绕开或点旗帜直达。',
              'Route paused. Steer around the obstacle or jump with the flag.'
            ),
            'Flag',
            4100
          )
          this.invalidate()
        }
        if (this.nav.stopInfo !== pauseStop) this.invalidate()
        if (this.walkTo.steer(m, input, dt, this.profile.motion) === 'stalled')
          this.hud.toast(
            this.t('前方有障碍，请换一个落脚点', 'Path blocked. Try a different spot.'),
            'Footprints'
          )
        m.checkDetails = !this.nav.following
        this.stage.step(input, dt)
        this.games.update(dt)
        const arrived = this.nav.update(m, dt)
        if (arrived) this.arrive(arrived)
      }
      this.proximity(now)
    }
    const recentlyActive =
      !blocked &&
      (this.controls.active ||
        (this.nav.following && !this.nav.stopInfo) ||
        this.walkTo.active ||
        m.moving ||
        !!this.games.shoot ||
        !!this.games.course?.running)
    if (recentlyActive) this.lastActive = now
    const moving = !blocked && now - this.lastActive < 310
    const idleMotion = this.profile.motion && !blocked
    const dynamic = (stage.sky.weather === 'rain' && idleMotion) || stage.sky.rate !== 0
    const interval =
      stage.software && !this.games.shoot
        ? moving
          ? 74
          : dynamic
            ? 570
            : stage.sky.live
              ? 2100
              : 15000
        : moving
          ? 0
          : idleMotion || dynamic
            ? 1000 / 28
            : stage.sky.live
              ? 1000
              : 5000
    if (!this.dirty && (blocked || now - this.lastRender < interval) && this.wasMoving === moving) return
    if (!stage.readyForFrame(now, !moving && !this.wasMoving && !this.dirty)) return
    this.wasMoving = moving
    this.lastRender = now
    this.dirty = false
    stage.aim(blocked ? 0 : this.viewElapsed, blocked)
    this.viewElapsed = 0
    this.replay.apply(stage.camera)
    this.updateHud()
    stage.render(moving)
    stage.markSubmitted()
  }
  private proximity(now: number) {
    if (now - this.actionFrame < 130) return
    this.actionFrame = now
    if (this.games.active || this.shuttle.riding) return
    const m = this.motion
    this.stop = undefined
    if (this.stage.interior) {
      this.near = undefined
      const previous = this.seat
      this.seat = !m.seated
        ? this.stage.interior.seats
            .filter((s) => distance(s, m) < 2.22)
            .sort((a, b) => distance(a, m) - distance(b, m))[0]
        : undefined
      if (this.seat !== previous) this.invalidate()
      return
    }
    const previous = this.near,
      priorSeat = this.seat
    const station = this.shuttle.nearest(m).place
    if (m.mode === 'walk' && !m.seated && distance(m, station.entry) < 7) this.stop = station
    this.near = !m.flying ? this.guide.nearbyInfo(m) : undefined
    this.seat = undefined
    if(m.mode==='walk'&&!m.seated){
      let best=2.7
      for(const s of this.stage.seats){
        const d=distance(s,m)
        if(d>=best)continue
        best=d
        this.seat=s
      }
    }
    if (this.near !== previous || this.seat !== priorSeat) this.invalidate()
    if (m.flying || m.photo) return
    const match = this.guide.nearest(m, 8.5)
    if (match && match.id === this.stampKey && now - this.lastStamp > 320) this.stamp(match)
    else if (!match || match.id !== this.stampKey) {
      this.stampKey = match?.id ?? ''
      this.lastStamp = now
    }
  }
  private updateHud() {
    const { motion: m, nav, hud, t } = this
    const interior = this.stage.interior
    hud.inside = !!interior
    el('interface').classList.toggle('inside', !!interior)
    el('room-name').hidden = !interior
    if (interior) {
      const label = interior.place.short + ' · ' + roomTitle(t, interior.room) + t('（示意）', ' · Model')
      if (el('room-name').textContent !== label) el('room-name').textContent = label
    }
    hud.update(this.overlay(), nav.target)
    if (this.games.active) {
      this.games.draw()
      hud.setHint([])
      return
    }
    if (this.shuttle.riding) {
      const bus = this.shuttle
      const stop = bus.station.place
      const title = this.profile.english ? stop.short : stop.cn
      const action = bus.paused ? t('继续行驶', 'Resume ride') : t('暂停行驶', 'Pause ride')
      const message = bus.stopped ? t('停靠中', 'At stop') : t('下一站', 'Next stop')
      hud.setHint([])
      hud.status(
        '<div class="glass route-bar bus-bar"><i>' +
          icon('BusFront') +
          '</i>' +
          button(
            'place:' + stop.id,
            '<strong>' + esc(title) + '</strong><small id="distance"></small>',
            '',
            'route-name'
          ) +
          tool('bus-pause', bus.paused ? 'Play' : 'Pause', action) +
          tool('bus-next', 'Flag', t('到下一站', 'Jump to next stop')) +
          '</div>'
      )
      const line =
        t('环校巴士', 'Campus loop') +
        ' · ' +
        (bus.paused ? t('暂停', 'Paused') : message) +
        (bus.stopped ? '' : ' ' + metres(bus.remaining))
      if (el('distance').textContent !== line) el('distance').textContent = line
      return
    }
    const hints: { act: string; ico: Icon; title: string; k: string }[] = []
    if (!m.photo && !m.flying) {
      if (m.mode === 'cart')
        hints.push({ act: 'interact', ico: 'CarFront', title: t('下车', 'Get out'), k: 'E' })
      else if (!interior && !m.seated && m.cartNearby)
        hints.push({ act: 'interact', ico: 'CarFront', title: t('驾驶电瓶车', 'Drive cart'), k: 'E' })
      else if (this.stop)
        hints.push({ act: 'interact', ico: 'BusFront', title: t('搭乘环校巴士', 'Ride campus loop'), k: 'E' })
      else if (m.seated || this.seat)
        hints.push({
          act: 'interact',
          ico: 'PersonStanding',
          title: m.seated ? t('起身', 'Stand') : t('坐一会儿', 'Sit down'),
          k: 'E',
        })
      else if (interior && distance(m, interior.exit) < 3)
        hints.push({ act: 'exit', ico: 'DoorOpen', title: t('离开', 'Exit'), k: 'E' })
      else if (this.near)
        hints.push({ act: 'place:' + this.near.id, ico: 'Info', title: this.near.short, k: 'E' })
      if (interior && !m.seated && hints.length === 0) {
        if (interior.room === 'arena')
          hints.push({ act: 'play:shoot', ico: 'Dribbble', title: t('投篮挑战', 'Free throws'), k: 'G' })
        if (interior.room === 'dining')
          hints.push({ act: 'play:cafe', ico: 'Coffee', title: t('调制奶茶', 'Mix boba'), k: 'G' })
      }
      if (!interior && m.mode === 'walk' && !m.seated && hints.length < 1 && this.stage.people.nearby)
        hints.push({ act: 'talk', ico: 'MessageCircle', title: t('打招呼', 'Say hi'), k: 'N' })
      if (this.near && roomFor(this.near.id) && !m.seated && m.mode === 'walk')
        hints.push({ act: 'inside', ico: 'DoorOpen', title: t('进入', 'Enter'), k: 'I' })
    }
    hud.setHint(
      this.walkTo.active
        ? [{ act: 'stop-walk', ico: 'Pause', title: t('停止行走', 'Stop walking'), k: 'Esc' }]
        : hints
    )
    if (nav.target) {
      const shown = nav.target.id === 'pin' ? t('自定义地点', 'Dropped pin') : nav.target.short
      const angle = deltaAngle(m.eyeHeading, nav.direction)
      const distanceText = metres(nav.left)
      const act = this.activeTour ? t('下一站', 'Next stop') : t('直接前往', 'Jump there')
      const status = m.flying && nav.left < 12 ? t('下降或切换步行', 'Descend or walk') : distanceText
      const label = nav.following
        ? t('暂停自动漫游', 'Pause following')
        : m.flying
          ? t('自动飞往目的地', 'Fly to destination')
          : t('自动步行', 'Follow on foot')
      const pause = nav.stopInfo
      const info = pause
        ? '<div class="glass route-info"><strong>' +
          esc(pause.name) +
          '</strong><p>' +
          esc(t(pause.zh, pause.en)) +
          '</p></div>'
        : ''
      const follow = button(
        'follow',
        icon(nav.following ? 'Pause' : 'Play') +
          '<span>' +
          t(nav.following ? '暂停' : '跟随', nav.following ? 'Pause' : 'Follow') +
          '</span>',
        label,
        'follow',
        'aria-pressed="' + nav.following + '"'
      )
      hud.status(
        '<div class="glass route-bar"><i id="nav-arrow">' +
          icon('ArrowUp') +
          '</i>' +
          button(
            'destination',
            '<strong>' + esc(shown) + '</strong><small id="distance"></small>',
            '',
            'route-name'
          ) +
          (nav.direct && !m.flying ? '' : follow) +
          tool('skip', 'Flag', act) +
          tool('cancel', 'X', t('结束导航', 'End route')) +
          '</div>' +
          info
      )
      el('nav-arrow').style.transform = 'rotate(' + angle.toFixed(2) + 'rad)'
      const readout =
        status + (this.activeTour ? ' · ' + (this.tourIndex + 1) + ' / ' + this.activeTour.ids.length : '')
      if (el('distance').textContent !== readout) el('distance').textContent = readout
    } else hud.status('')
  }
  private tap(x: number, y: number) {
    const m = this.motion
    if (m.photo || this.stage.interior || this.games.active) return
    const camera = this.stage.camera
    const dir = new Vector3((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.35)
      .unproject(camera)
      .sub(camera.position)
      .normalize()
    const p = camera.position.clone()
    const limit = m.flying ? 1200 : 210
    const stride = m.immersive ? 0.177 : 1.7
    for (let d = 0; d < limit; d += stride) {
      p.addScaledVector(dir, stride)
      const b = this.world.obstacle(p.x, p.z, 0, p.y)?.building
      if (b) {
        const place = this.guide.indexed.get(b.id) ?? this.guide.nearest(b, 42)
        if (place) {
          this.walkTo.stop()
          this.showPlace(place)
        }
        return
      }
      // Look through overhead bridge levels when aiming at a lower turn.
      const floor = this.world.deck(p.x, p.z, undefined, p.y + stride + 0.217)
      if (p.y <= floor) {
        if (m.immersive) {
          this.nav.pause()
          const ok = this.walkTo.start(m, { x: p.x, z: p.z, y: floor })
          if (!ok)
            this.hud.toast(
              distance(p, m) > 60
                ? this.t(
                    '点击 60 米内的地面行走，远处可用地图导航',
                    'Tap within 60 m or use the map for longer walks'
                  )
                : this.t('这里无法直接到达，请换一个落脚点', 'Choose a different spot on the ground'),
              'MapPin'
            )
          this.invalidate()
          return
        }
        const dest =
          this.guide.nearest(p, m.flying ? 19 : 7) ??
          (distance(p, { x: 0, z: 0 }) < 112 && m.flying ? this.guide.get('park') : undefined)
        if (dest) this.showPlace(dest)
        return
      }
    }
  }
  private zoom(amount: number) {
    const m = this.motion
    if (m.photo) m.zoom = clamp(m.zoom + amount, 0.8, 3.4)
    else if (m.flying) {
      this.nav.pause()
      const min = this.world.obstacle(m.x, m.z, 2)?.top ?? 0
      m.y = clamp(
        m.y - amount * clamp(m.altitude * 0.49, 5, 62),
        Math.max(this.world.deck(m.x, m.z) + 4, min + 2),
        430
      )
    } else m.look(0, -amount * 0.139)
    this.invalidate()
  }
  change(mode: Mode) {
    if (this.stage.interior) return
    if (this.motion.immersive && mode !== 'walk') this.immerse(false)
    if (this.shuttle.riding) this.leaveBus()
    this.nav.pause()
    if (mode === this.motion.mode) {
      this.motion.recenter()
      this.invalidate()
      return
    }
    const { t } = this
    if (!this.motion.change(mode)) {
      this.hud.toast(
        t('靠近一辆蓝色校园电瓶车，再按 E 上车', 'Walk up to a blue campus cart and press E'),
        'CarFront'
      )
      return
    }
    this.near = this.stop = undefined
    this.seat = undefined
    this.invalidate()
  }
  private board(index: number) {
    if (this.motion.immersive) this.immerse(false)
    this.replay.stop()
    this.games.stop()
    this.close()
    this.cancel()
    this.exit()
    this.near = this.stop = undefined
    this.seat = undefined
    this.stage.bus.board(this.motion, index)
    this.controls.reset()
    this.invalidate()
  }
  private leaveBus() {
    if (!this.shuttle.riding) return
    const p = this.stage.bus.leave()
    this.face(p)
    this.stop = p
    this.near = undefined
    this.seat = undefined
    this.controls.reset()
    this.invalidate()
  }
  private face(p: Place) {
    const q = p.entry
    let pitch = p.building
      ? -clamp(Math.atan((p.building.h * 0.4) / Math.max(distance(q, p), 4)) * 0.51, 0.026, 0.25)
      : 0.037
    if (p.id === 'park') pitch = 0.037
    if (p.id === 'flagpoles') pitch = -0.249
    if (p.id === 'aldrich') pitch = -0.25
    this.motion.lookAt(q, p, 'walk', 0, pitch)
  }
  jump(p: Place) {
    this.leaveBus()
    this.games.stop()
    this.close()
    this.exit()
    if (this.nav.target !== p) this.cancel()
    this.face(p)
    this.stop = p.lineIndex == null ? undefined : p
    this.near = p.featured ? p : undefined
    this.seat = undefined
    if (this.nav.target === p) this.arrive(p)
    else if (!this.stamp(p)) this.hud.toast(this.title(p), 'MapPin', 1600)
    this.invalidate()
  }
  stamp(p: Place) {
    if (!p.featured || !this.profile.visit(p.id)) return false
    this.hud.counter()
    this.hud.toast(
      this.t('已打卡  ', 'Visited  ') +
        p.short +
        '  ·  ' +
        this.profile.seen.size +
        '/' +
        this.guide.stops.length,
      'BookOpenCheck'
    )
    return true
  }
  startRoute(p: Place, tour?: Tour, fly = false) {
    this.leaveBus()
    this.games.stop()
    this.close()
    this.exit()
    const m = this.motion
    this.activeTour = tour
    this.tourIndex = 0
    if (fly && !m.flying) m.change('fly')
    else if (!fly && m.flying) m.change('walk')
    this.nav.set(m, p)
    this.near = this.stop = undefined
    this.seat = undefined
    const aim = fromAngle(bearing(m, p.entry))
    if (fly) {
      m.yaw = bearing(m, p.entry)
      m.pitch = 0.21
    } else if (this.nav.path.length > 3) {
      const [, , x, z] = this.nav.path
      if (distance(m, { x, z }) > 1) m.yaw = bearing(m, { x, z })
    } else m.yaw = bearing(m, { x: m.x + aim.x, z: m.z + aim.z })
    if (!m.vehicle) m.facing = m.yaw
    if (fly) this.nav.follow(m)
    if (tour) {
      this.nav.follow(m)
      this.jump(p)
    }
    this.invalidate()
  }
  cancel() {
    this.walkTo.stop()
    this.activeTour = undefined
    this.tourIndex = 0
    this.nav.clear()
    this.hud.status('')
    this.invalidate()
  }
  private arrive(p: Place) {
    const tour = this.activeTour
    const auto = this.nav.following
    if (auto) this.face(p)
    if (!this.stamp(p)) this.hud.toast(this.t('已抵达  ', 'Arrived  ') + this.title(p), 'Flag', 2000)
    if (tour && ++this.tourIndex < tour.ids.length) {
      this.nav.set(this.motion, this.guide.get(tour.ids[this.tourIndex])!)
      if (auto) this.nav.follow(this.motion, p)
    } else {
      if (tour) {
        this.profile.tours.add(tour.id)
        this.profile.save()
        this.hud.toast(this.t('路线完成 · ' + tour.cn, 'Tour complete · ' + tour.en), 'Trophy', 3900)
      }
      this.cancel()
    }
    this.invalidate()
  }
  enter(p: Place) {
    if (!roomFor(p.id)) return
    this.leaveBus()
    this.games.stop()
    this.close()
    this.cancel()
    this.stage.enter(p)
    this.seat = undefined
    this.near = this.stop = undefined
    this.stamp(p)
    this.invalidate()
  }
  exit() {
    if (!this.stage.interior) return
    this.stage.exit()
    this.seat = undefined
    this.near = this.stop = undefined
    this.invalidate()
  }
  private talk() {
    const friend = this.stage.people.nearby
    if (!friend || this.stage.interior || this.motion.flying) return
    const choices = this.guide.stops
      .filter((p) => distance(friend, p.entry) > 26)
      .sort((a, b) => distance(friend, a.entry) - distance(friend, b.entry))
    const p =
      choices.find((q) => !this.profile.seen.has(q.id) && distance(q.entry, friend) < 220) ?? choices[0]
    const t = this.t
    this.panels.open(
      'talk',
      friend.name,
      'MessageCircle',
      '<p>' +
        esc(
          t(
            '嗨！要不要去' + p.cn + '看看？从这儿过去大约 ' + metres(distance(p.entry, friend)) + '。',
            'Hi! How about ' + p.name + '? It’s about ' + metres(distance(p.entry, friend)) + ' from here.'
          )
        ) +
        '</p>' +
        '<p>' +
        esc(t(p.zh, p.en)) +
        '</p><div class="place-actions">' +
        button('route:' + p.id, icon('Route') + t('带我去', 'Show route'), '', 'primary') +
        button('place:' + p.id, icon('Info') + t('了解更多', 'Details'), '', 'light') +
        '</div>',
      true
    )
  }
  private interact() {
    const m = this.motion
    this.nav.pause()
    if (this.shuttle.riding) this.leaveBus()
    else if (m.mode === 'cart') m.park()
    else if (m.seated) m.seated = false
    else if (this.stop?.lineIndex != null) this.board(this.stop.lineIndex)
    else if (!this.stage.interior && !m.flying && m.cartNearby) this.change('cart')
    else if (this.seat) {
      const s = this.seat
      m.teleport({ x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: 0.036, mode: 'walk' })
      m.seated = true
    } else if (this.stage.interior) {
      if (distance(m, this.stage.interior.exit) < 3) this.exit()
      else
        this.hud.toast(
          this.t('在椅子旁按 E 坐下，按 I 回到校园', 'E by a chair to sit · I to go outside'),
          'DoorOpen'
        )
    } else if (this.near) this.showPlace(this.near)
    else if (m.flying) this.change('walk')
    else this.act('map')
    this.invalidate()
  }
  private async playMusic() {
    try {
      await this.music.play()
      this.hud.setMusic(true)
    } catch {
      this.hud.setMusic(false)
      this.hud.toast(this.t('无法播放音乐', 'Audio playback unavailable'), 'VolumeX')
    }
  }
  private visitView(v: Vista, light: boolean, intro = false) {
    if (this.motion.photo) this.photo()
    this.cancel()
    this.leaveBus()
    this.games.stop()
    this.replay.stop()
    this.exit()
    this.near = this.stop = undefined
    this.seat = undefined
    this.motion.teleport({ ...v, y: v.y ?? 0, mode: 'walk' })
    if (light) Object.assign(this.stage.sky, { date: galleryDate,minutes: v.time, weather: v.weather, rate: 0, live: false })
    this.immerse(true, intro)
    if (!intro) this.hud.arrival()
  }
  private immerse(on: boolean, showTip = true) {
    const m = this.motion
    this.close()
    if (on) {
      this.replay.stop()
      this.games.stop()
      this.leaveBus()
      this.nav.pause()
      if (m.flying && m.x === -165 && m.z === 284) {
        this.cancel()
        m.teleport({ ...vistas[0], y: 0, mode: 'walk' })
      }
      if (m.mode !== 'walk') this.change('walk')
    }
    m.immersive = on
    el('interface').classList.toggle('is-immersive', on)
    this.controls.reset()
    this.hud.invalidate()
    if (on && showTip && el('splash').hidden)
      this.hud.toast(
        matchMedia('(pointer: coarse)').matches
          ? this.t('拖动画面环顾，用左侧摇杆行走', 'Drag to look around, use the joystick to walk')
          : this.t('WASD 行走 · 拖动环顾 · F 退出', 'WASD to walk · Drag to look · F to exit'),
        'Footprints',
        4000
      )
    this.invalidate()
  }
  private photo() {
    this.close()
    const m = this.motion
    this.nav.pause()
    m.photo = !m.photo
    m.zoom = 1
    this.hud.photo(m.photo)
    this.nav.root.visible = !!this.nav.target && !m.photo
    this.invalidate()
  }
  private capturing = false
  private async capture(uhd = false) {
    if (this.capturing) return
    this.capturing = true
    const control = el('camera-tools')
    const buttons = control.querySelectorAll('button')
    buttons.forEach((b) => (b.disabled = true))
    try {
      if (uhd) {
        this.hud.toast(this.t('正在渲染 4K 照片…', 'Rendering 4K photograph…'), 'Camera', 90000)
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        )
      } else this.refresh()
      const image = uhd ? this.stage.photograph() : this.stage.canvas
      let source = image
      if (!this.stage.interior) {
        const output = uhd ? image : document.createElement('canvas')
        if (!uhd) {
          output.width = image.width
          output.height = image.height
        }
        const c = output.getContext('2d')
        if (c) {
          if (!uhd) c.drawImage(image, 0, 0)
          const font = Math.max(11, Math.round(Math.min(image.width, image.height) * 0.012))
          c.font = '500 ' + font + 'px sans-serif'
          c.textAlign = 'right'
          c.fillStyle = '#ffffffeb'
          c.shadowColor = '#0a192e'
          c.shadowBlur = 4
          c.fillText(
            '© OpenStreetMap contributors · USGS 3DEP · USDA NAIP',
            image.width - font,
            image.height - font * 0.88
          )
          source = output
        }
      }
      const blob = await new Promise<Blob | null>((resolve) => source.toBlob(resolve, 'image/png'))
      if (!blob) throw Error('PNG')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = (uhd ? 'UC-Irvine-4K-' : 'UC-Irvine-') + Date.now() + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 45000)
      this.hud.toast(
        this.t('照片已生成', 'Photo captured') + '  ·  ' + source.width + ' × ' + source.height,
        'Camera'
      )
    } catch {
      this.hud.toast(this.t('照片未能保存，请尝试屏幕尺寸', 'Could not save. Try screen size.'), 'Camera')
    } finally {
      buttons.forEach((b) => (b.disabled = false))
      this.capturing = false
      this.invalidate()
    }
  }
  key(code: string, e: KeyboardEvent) {
    if (this.games.key(code)) return true
    if (this.blocked && this.panels.key(code, e)) return true
    if (code === 'Escape') {
      if (this.blocked) this.close()
      else if (this.motion.photo) this.photo()
      else if (this.walkTo.active) {
        this.walkTo.stop()
        this.invalidate()
      } else if (this.stage.interior) this.exit()
      else if (this.motion.immersive) this.immerse(false)
      else if (this.replay.current) this.replay.stop()
      else if (this.nav.target) this.cancel()
      else if (this.shuttle.riding) this.leaveBus()
      else this.act('help')
      return true
    }
    if (this.blocked) {
      if (code === 'KeyM' && !el('dialog').hidden) this.close()
      return false
    }
    if (this.motion.photo) {
      if (code === 'KeyP') {
        this.photo()
        return true
      }
      if (code === 'Enter') {
        void this.capture(!e.shiftKey)
        return true
      }
      if (code === 'Equal' || code === 'Minus') {
        this.zoom(code === 'Equal' ? 0.25 : -0.25)
        return true
      }
      return false
    }
    const map: Record<string, string> = {
      Digit1: 'mode:walk',
      Digit2: 'mode:fly',
      Digit3: 'mode:bike',
      Digit4: 'mode:cart',
      KeyM: 'map',
      KeyU: 'ride',
      KeyV: 'view',
      KeyF: 'immerse',
      KeyK: 'uhd',
      KeyY: 'panorama',
      KeyX: 'views',
      KeyH: 'help',
      KeyQ: 'quakes',
      Slash: 'help',
      KeyG: 'games',
      KeyJ: 'tour',
      KeyT: 'time',
      KeyB: 'music',
      KeyP: 'photo',
      KeyE: 'interact',
      KeyL: 'labels',
      KeyI: 'inside',
      KeyN: 'talk',
      Home: 'home',
      KeyO: 'settings',
    }
    if (code === 'KeyG' && !this.games.active && this.stage.interior) {
      const id = this.stage.interior.room
      if (id === 'arena' || id === 'dining') {
        void this.act(id === 'arena' ? 'play:shoot' : 'play:cafe')
        return true
      }
    }
    const action = map[code]
    if (action) {
      void this.act(action)
      return true
    }
    return false
  }
  title(p: Place) {
    return p.id === 'pin' ? this.t(p.cn, p.name) : p.name
  }
  private current(id: string) {
    return id === 'pin' ? this.staticPoint : this.guide.get(id)
  }
  async act(command: string) {
    const [key, arg] = command.split(':'),
      m = this.motion
    const p = arg ? this.current(arg) : undefined
    if (this.walkTo.active && !['fullscreen', 'ambience', 'uhd', 'music'].includes(key)) {
      this.walkTo.stop()
      this.invalidate()
    }
    if (
      ['home', 'jump', 'enter', 'exit', 'route', 'flyto', 'tour-start', 'play', 'language', 'photo'].includes(
        key
      )
    )
      this.replay.stop()
    if (
      this.shuttle.riding &&
      ['home', 'play', 'replay', 'tour-start', 'enter', 'jump', 'route', 'flyto'].includes(key)
    )
      this.leaveBus()
    if (
      m.immersive &&
      (['home', 'ride', 'play', 'replay', 'tour-start', 'flyto', 'view'].includes(key) ||
        (key === 'mode' && arg !== 'walk'))
    ) {
      this.immerse(false)
      if (key === 'view') return
    }
    if (this.replay.action(key, arg)) return
    if (this.games.action(key, arg)) return
    if (this.games.active && ['home', 'exit', 'jump', 'enter', 'route', 'tour-start', 'flyto'].includes(key))
      this.games.stop()
    if (this.games.active && ['photo', 'mode', 'inside', 'interact', 'talk', 'views'].includes(key)) return
    switch (key) {
      case 'ride':
        if (this.shuttle.riding && arg == null) this.leaveBus()
        else
          this.board(
            arg === 'first'
              ? 0
              : (p?.lineIndex ?? this.shuttle.nearest(this.overlay().player).place.lineIndex!)
          )
        break
      case 'bus-pause':
        this.shuttle.paused = !this.shuttle.paused
        this.invalidate()
        break
      case 'bus-next':
        if (this.shuttle.skip() === 'complete') this.leaveBus()
        else this.stage.bus.advance(m, this.controls.read(), 0)
        this.invalidate()
        break
      case 'bus-fast':
        this.shuttle.express = !this.shuttle.express
        this.invalidate()
        break
      case 'mode':
        this.change(arg as Mode)
        break
      case 'home':
        this.close()
        this.cancel()
        this.exit()
        m.home()
        this.near = this.stop = undefined
        break
      case 'close':
        this.close()
        break
      case 'inside':
        if (this.stage.interior) this.exit()
        else if (this.near && roomFor(this.near.id)) this.enter(this.near)
        else await this.panels.action('interiors', '')
        break
      case 'exit':
        this.exit()
        break
      case 'enter':
        if (p) this.enter(p)
        break
      case 'map':
        if (this.stage.interior) await this.panels.action('show-map', '', this.stage.interior.place)
        else await this.panels.action('map', '')
        break
      case 'ambience':
        try {
          await this.ambience.set(!this.ambience.enabled)
        } catch {
          this.hud.toast(this.t('当前浏览器无法播放环境声', 'Nature audio unavailable'), 'VolumeX')
        }
        this.hud.sound(this.ambience.enabled)
        if (this.panels.current === 'settings' || this.panels.current === 'time')
          await this.panels.action(this.panels.current, '')
        break
      case 'music':
        if (this.music.paused) await this.playMusic()
        else {
          this.music.pause()
          this.hud.setMusic(false)
        }
        if (this.panels.current === 'settings') this.panels.action('settings', '')
        break
      case 'photo':
        this.photo()
        break
      case 'capture':
      case 'capture-4k':
        await this.capture(key === 'capture-4k')
        break
      case 'stop-walk':
        break
      case 'vista': {
        const choice = vistas.find((v) => v.id === arg)
        if (choice)
          this.visitView(choice, !document.querySelector<HTMLInputElement>('#preserve-light')?.checked)
        break
      }
      case 'pano-walk':
        if (p) {
          this.jump(p)
          this.immerse(true)
        }
        break
      case 'immerse':
        this.immerse(!m.immersive)
        break
      case 'uhd':
        this.profile.quality = this.stage.quality === 'ultra' ? 'auto' : 'ultra'
        this.stage.setQuality(this.profile.quality)
        this.profile.save()
        this.invalidate()
        this.hud.toast(
          (this.profile.quality === 'ultra' ? '4K' : this.t('自动', 'Auto')) +
            ' · ' +
            this.stage.canvas.width +
            ' × ' +
            this.stage.canvas.height,
          'Layers'
        )
        break
      case 'fullscreen':
        try {
          if (document.fullscreenElement) await document.exitFullscreen()
          else await document.documentElement.requestFullscreen()
        } catch {
          this.hud.toast(this.t('浏览器不支持全屏', 'Full screen is unavailable'), 'Fullscreen')
        }
        break
      case 'zoom-in':
        this.zoom(0.3)
        break
      case 'zoom-out':
        this.zoom(-0.3)
        break
      case 'view':
        this.profile.first = m.first = !m.first
        this.profile.save()
        if (m.flying)
          this.hud.toast(this.t('切换到步行或骑行后生效', 'Applies when walking or riding'), 'Eye')
        break
      case 'labels':
        this.profile.labels = !this.profile.labels
        this.profile.save()
        break
      case 'interact':
        this.interact()
        break
      case 'talk':
        this.talk()
        break
      case 'flyto':
        if (p) this.startRoute(p, undefined, true)
        break
      case 'place':
        if (p) this.showPlace(p)
        break
      case 'jump':
        if (p) this.jump(p)
        break
      case 'route':
        if (p) this.startRoute(p)
        break
      case 'follow':
        if (this.nav.following) this.nav.pause()
        else this.nav.follow(m)
        this.invalidate()
        break
      case 'cancel':
        this.cancel()
        break
      case 'destination':
        if (this.nav.target) this.showPlace(this.nav.target)
        break
      case 'skip':
        if (this.nav.target) this.jump(this.nav.target)
        break
      case 'tour-start': {
        const selected = tours.find((t) => t.id === arg)!
        this.startRoute(this.guide.get(selected.ids[0])!, selected)
        break
      }
      default:
        await this.panels.action(key, arg, p)
    }
    if (key === 'language') this.hud.sound(this.ambience.enabled)
    if (key === 'toggle') {
      this.stage.pedestrians = this.profile.students
      this.stage.ambient = this.profile.motion
    }
    if (['home', 'weather', 'day', 'rate', 'live', 'language', 'toggle', 'view', 'labels'].includes(key))
      this.invalidate()
  }
  close() {
    this.panels.close()
  }
  remember(p: Place) {
    if (p.id === 'pin') this.staticPoint = p
  }
  showPlace(p: Place) {
    this.remember(p)
    this.panels.place(p)
  }
}
