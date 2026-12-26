import * as T from 'three'
import { type Campus } from './campus'
import { People } from './people'
import { Interior } from './interior'
import { type Place } from '../content/guide'
import { Guide } from '../content/guide'
import { streets, type Seat } from './streets'
import { Sky } from './sky'
import { grainTexture, facades } from './materials'
import { createGround, distanceScene } from './land'
import { createTrees } from './trees'
import { createBuildings } from './buildings'
import { BusView } from './bus'
import { Shuttle } from '../sim/shuttle'
import { Motion } from '../sim/motion'
import { type Input } from '../sim/motion'

export type Quality = 'auto' | 'low' | 'medium' | 'high' | 'ultra'
export type Progress = (n: number, cn: string, en: string) => Promise<void>

export class Scene {
  seats: Seat[] = []
  people!: People
  bus!: BusView
  pedestrians = true
  ambient = true
  interior?: Interior
  readonly renderer: T.WebGLRenderer
  readonly scene = new T.Scene()
  readonly camera = new T.PerspectiveCamera(55, 1, 0.08, 42000)
  readonly sky: Sky
  readonly motion: Motion
  readonly outdoor = new T.Group()
  readonly grain = grainTexture()
  readonly material: T.Material
  readonly mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 720
  readonly software: boolean
  quality: Quality = 'auto'
  active: Exclude<Quality, 'auto'> = 'high'
  private focus = new T.Vector3()
  private lastSize = ''
  private sampleTime = 0
  private sampleFrames = 0
  private smooth = 0
  private lastDraw = 0
  private highRes = true
  private visibleChunks: { mesh: T.Mesh; bounds: T.Sphere; name: string; shadow: boolean }[] = []
  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly world: Campus,
    readonly guide = new Guide(world)
  ) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    const gl = this.renderer.getContext()
    const vendor = gl.getExtension('WEBGL_debug_renderer_info')
    this.software = !!(
      vendor && /swiftshader|llvmpipe|software/i.test(gl.getParameter(vendor.UNMASKED_RENDERER_WEBGL))
    )
    this.renderer.shadowMap.type = T.PCFShadowMap
    this.sky = new Sky(this.scene, this.grain)
    this.material = facades(this.sky.uniforms, this.grain)
    this.scene.add(this.outdoor)
    this.motion = new Motion(world, this.scene)
    this.setQuality('auto')
  }
  async build(progress: Progress) {
    await progress(22, '绘制道路与地形', 'Tracing footpaths and hills')
    this.outdoor.add(
      createGround(this.world, this.grain, this.mobile),
      distanceScene(this.world, this.sky.uniforms)
    )
    await progress(46, '搭建学院与图书馆', 'Building the academic quads')
    this.outdoor.add(createBuildings(this.world, this.material))
    await progress(64, '种植奥德里奇公园的林木', 'Growing the park canopy')
    this.outdoor.add(createTrees(this.world, this.sky.uniforms, this.mobile))
    await progress(74, '放置路牌和长椅', 'Placing signs and benches')
    this.bus = new BusView(new Shuttle(this.guide), this.scene)
    this.people = new People(this.world, this.scene)
    const details = streets(this.world, this.material, this.guide)
    this.seats = details.seats
    this.outdoor.add(details.group)
    for (const group of this.outdoor.children)
      for (const mesh of group.children) {
        if (mesh instanceof T.Mesh) {
          if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
          this.visibleChunks.push({
            mesh,
            bounds: mesh.geometry.boundingSphere,
            name: group.name,
            shadow: mesh.receiveShadow,
          })
        }
      }
  }
  setQuality(q: Quality) {
    this.quality = q
    this.active = q === 'auto' ? (this.mobile ? 'medium' : 'high') : q
    this.resize()
  }
  resize(hi = true) {
    const w = this.canvas.clientWidth || innerWidth,
      h = this.canvas.clientHeight || innerHeight
    const level = this.active
    this.highRes = hi
    const size = level === 'ultra' ? 4096 : level === 'high' ? 2048 : level === 'medium' ? 1536 : 0
    const resolution = level === 'ultra' ? 1.8 : level === 'high' ? 1.25 : level === 'medium' ? 1 : 0.78
    const key = [level, w, h, hi].join()
    if (this.lastSize === key) return
    this.lastSize = key
    const limit = this.mobile ? 1520000 : level === 'ultra' ? 5200000 : 2750000
    const factor = Math.min(devicePixelRatio, resolution, Math.sqrt(limit / (w * h))) * (hi ? 1 : 0.465)
    this.renderer.setPixelRatio(factor)
    this.renderer.setSize(w, h, false)
    this.renderer.shadowMap.enabled = size > 0
    if (size > 0) this.sky.quality(size)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    if (hi) this.sky.light.shadow.needsUpdate = true
  }
  enter(p: Place) {
    this.exit()
    const room = (this.interior = new Interior(p))
    const m = this.motion
    m.park()
    room.scene.add(m.avatar.root)
    m.world = room.world
    m.teleport({ ...room.spawn, y: 0, mode: 'walk', pitch: 0.08, yaw: 0 })
  }
  exit() {
    if (!this.interior) return
    const m = this.motion
    const { place } = this.interior
    this.scene.add(m.avatar.root)
    this.interior.dispose()
    this.interior = undefined
    m.world = this.world
    m.lookAt(place.entry, place, 'walk', 0, -0.04)
    this.sky.light.shadow.needsUpdate = true
  }
  step(input: Input, dt: number) {
    const n = Math.max(1, Math.ceil(dt / 0.016))
    for (let i = 0; i < n; i++) this.motion.step(input, dt / n)
  }
  aim(dt: number, frozen = false) {
    const motion = this.motion,
      cam = this.camera
    if (this.bus.trip.riding) this.bus.camera(motion, cam)
    else motion.place(cam, cam.aspect)
    if (this.interior) return
    this.people.update(motion, dt, this.pedestrians, !frozen && this.ambient)
    this.focus.set(motion.x, motion.y, motion.z)
    if (motion.flying) {
      const d = Math.min(motion.altitude * 1.2, 206)
      this.focus.set(
        motion.x + d * Math.sin(motion.yaw),
        this.world.ground(motion.x, motion.z) + 12,
        motion.z - d * Math.cos(motion.yaw)
      )
    }
    this.sky.update(dt, cam, this.focus, motion.flying ? motion.altitude : 0, frozen, this.ambient)
  }
  render(moving = false, force = false) {
    const now = performance.now()
    if (this.interior) {
      if (!this.highRes) this.resize()
      this.renderer.render(this.interior.scene, this.camera)
      return
    }
    const adapt = this.software && (this.quality === 'auto' || this.quality === 'low') && moving && !force
    if (this.highRes === adapt) this.resize(!adapt)
    // Skip distant districts that are beyond the useful haze range.
    const high = this.active === 'high' || this.active === 'ultra'
    const air = this.motion.flying && this.motion.altitude > 50
    const range = adapt
      ? air
        ? 754
        : 298
      : this.active === 'low'
        ? 860
        : this.active === 'medium'
          ? 1320
          : air
            ? 2260
            : 1290
    const ground = adapt ? 16 : air ? 245 : 112
    const trunks = adapt ? 29 : high ? 416 : 214
    const furniture = adapt ? 40 : high ? 286 : 165
    const structures = adapt ? (air ? 86 : 43) : high ? (air ? 535 : 245) : 205
    const leaves = adapt ? (air ? 65 : 28) : high ? 445 : 232
    const { x, z } = this.camera.position
    for (const { mesh, bounds, name, shadow } of this.visibleChunks) {
      mesh.receiveShadow = shadow && !adapt
      const d = Math.hypot(x - bounds.center.x, z - bounds.center.z) - bounds.radius
      if (name === 'Orange County horizon') {
        if (mesh.name === 'Distant town') mesh.visible = !adapt && (air || high)
        else if (mesh.name === 'Surrounding terrain')
          mesh.geometry.setIndex(adapt || !high ? mesh.userData.farIndex : mesh.userData.fullIndex)
      } else if (name === 'University terrain') {
        mesh.material = adapt ? mesh.userData.lite : mesh.userData.main
        mesh.geometry.setIndex(d > ground ? mesh.userData.farIndex : mesh.userData.fullIndex)
      } else if (mesh.name === 'Buildings') {
        mesh.visible = d < range
        mesh.geometry = d > structures ? mesh.userData.far : mesh.userData.full
      } else if (mesh.name === 'Leaves') {
        mesh.visible = d < range
        mesh.geometry.setIndex(d > leaves ? mesh.userData.farIndex : mesh.userData.fullIndex)
      } else if (mesh.name === 'Trunks') mesh.visible = d < trunks
      else if (mesh.name === 'Furniture') mesh.visible = d < furniture
      else mesh.visible = d < range
    }
    if (adapt) this.sky.light.shadow.needsUpdate = false
    this.renderer.render(this.scene, this.camera)
    if (!this.software && this.quality === 'auto' && moving && this.lastDraw > 0) {
      const d = now - this.lastDraw
      if (d < 480) {
        this.sampleTime += d
        this.sampleFrames++
        if (this.sampleTime > 2200 && this.sampleFrames >= 8) {
          const avg = this.sampleTime / this.sampleFrames
          if (avg > 39 && this.active !== 'low') {
            this.active = this.active === 'high' ? 'medium' : 'low'
            this.smooth = 0
            this.resize()
          } else if (avg < 21 && this.active !== 'high' && ++this.smooth > 3) {
            this.active = this.active === 'low' ? 'medium' : 'high'
            this.smooth = 0
            this.resize()
          }
          this.sampleTime = this.sampleFrames = 0
        }
      }
    }
    this.lastDraw = now
  }
}
