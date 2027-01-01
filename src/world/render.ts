import { connectSunlight } from './sunlight'
import { gardenBronze } from './bronze'
import { Couriers } from './couriers'
import { Hedges } from './hedges'
import { BunchGrass } from './bunchgrass'
import { Brush } from './brush'
import { applyDaylight, daylightData } from './skylight'
import { MirrorView } from './reflection'
import { CampusClock } from './administration'
import { FlagCourt } from './flags'
import { Gardens } from './flowers'
import { Walkway } from '../sim/walkway'
import { travelMaterial, travelIndex, TravelLight } from './preview'
import { LampPosts } from './lampPosts'
import {plazaLights} from './plazaGarden'
import {musicMediaLights} from './musicMediaLights'
import {athleticsLights} from './athleticsCourt'
import {humanitiesMallLights} from './humanitiesMallLights'
import {trevorCourtLights} from './trevorCourtLights'
import {beallLights} from './beallCourt'
import {gatewayLights} from './engineeringGatewayCourt'
import {croulLights} from './croulCourt'
import {aquaticsWater} from './water'
import {courtyardLights} from './crawfordYard'
import {schonfeldWater} from './schonfeldWater'
import { fountainWater } from './infinity'
import { ContactField } from './contact'
import { bakeSite, halos } from './siteField'
import { GroundCover } from './groundcover'
import { PathCover } from './paths'
import { Optics } from './optics'
import { atlas, loadMaterials } from './textures'
import * as T from 'three'
import { type Campus } from './campus'
import { readPortraits } from './portraits'
import { People } from './people'
import { Interior } from './interior'
import { type Place } from '../content/guide'
import { Guide } from '../content/guide'
import { streets, type Seat } from './streets'
import { Sky } from './sky'
import { grainTexture, facades } from './materials'
import { createGround, distanceScene } from './land'
import { Groves } from './trees'
import { clearGlazing } from './clearGlass'
import { createBuildings } from './buildings'
import { BusView } from './bus'
import { Shuttle } from '../sim/shuttle'
import { Motion } from '../sim/motion'
import { type Input } from '../sim/motion'

export type Quality = 'auto' | 'low' | 'medium' | 'high' | 'ultra'
// Use the full short edge of UHD in either orientation. Ultra-wide screens
// preserve the field of view within the same pixel budget.
export function uhdFrame(w: number, h: number) {
  const scale = Math.min(3840 / Math.max(w, h), 2160 / Math.min(w, h))
  return [Math.round(w * scale), Math.round(h * scale)] as const
}
export type Progress = (n: number, message: string) => Promise<void>

export class Scene {
  seats: Seat[] = []
  walkway!: Walkway
  posts!: LampPosts
  people!: People
  groves!: Groves
  flags!: FlagCourt
  hedges!: Hedges
  brush!: Brush
  bunches!: BunchGrass
  couriers!: Couriers
  gardens!: Gardens
  contacts!: ContactField
  paths!: PathCover
  cover!: GroundCover
  bus!: BusView
  pedestrians = true
  ambient = true
  interior?: Interior
  readonly renderer: T.WebGLRenderer
  readonly optics: Optics
  litBatches = 0
  readonly mirror = new MirrorView()
  readonly clock = new CampusClock()
  readonly scene = new T.Scene()
  readonly camera = new T.PerspectiveCamera(55, 1, 0.08, 42000)
  readonly sky: Sky
  readonly motion: Motion
  readonly outdoor = new T.Group()
  readonly grain = grainTexture()
  readonly material: T.Material
  private readonly preview: T.Material
  private readonly travelLight = new TravelLight()
  private water!: T.Group
  private aquatics!:T.Mesh
  private cascade!:T.Group
  private lamps!: T.InstancedMesh
  private adaptive = false
  private pending?: WebGLSync
  private submittedAt = 0
  private previousFrame = 0
  // A software WebGL backend may queue many seconds of frames in a rainy
  // scene. Poll a single fence without waiting and let the UI process input
  // in the meantime. Never apply this throttle to capture or hardware GL.
  readyForFrame(now: number, idle: boolean) {
    if (!this.software) return true
    if (this.pending) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext
      if (gl.clientWaitSync(this.pending, 0, 0) === gl.TIMEOUT_EXPIRED) return false
      gl.deleteSync(this.pending)
      this.pending = undefined
      this.previousFrame = Math.max(0, now - this.submittedAt)
    }
    return !idle || now - this.submittedAt > Math.min(20000, this.previousFrame * 2.82 + 1100)
  }
  markSubmitted() {
    if (!this.software) return
    const gl = this.renderer.getContext() as WebGL2RenderingContext
    if (this.pending) gl.deleteSync(this.pending)
    this.pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) ?? undefined
    this.submittedAt = performance.now()
    gl.flush()
  }
  readonly mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 720
  readonly software: boolean
  quality: Quality = 'auto'
  active: Exclude<Quality, 'auto'> = 'high'
  private focus = new T.Vector3()
  private lastSize = ''
  private shadowTime = 0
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
    this.renderer.shadowMap.type = T.BasicShadowMap
    this.sky = new Sky(this.scene)
    this.optics = new Optics(this.renderer, this.sky, this.software)
    this.preview = travelMaterial(this.sky.uniforms, this.travelLight)
    this.material = facades(this.sky.uniforms, this.grain)
    this.scene.add(this.outdoor, this.clock.group)
    this.motion = new Motion(world, this.scene)
    this.setQuality('auto')
  }
  async build(progress: Progress) {
    await progress(16, 'Loading lighting and surface textures')
    const assets = loadMaterials(this.mobile)
    const patches = daylightData().catch(() => undefined)
    const portraits = readPortraits()
    await progress(22, 'Tracing footpaths and hills')
    this.paths = new PathCover(this.world)
    this.outdoor.add(
      createGround(this.world, this.grain, this.sky.uniforms, this.paths, this.travelLight),
      distanceScene(this.world, this.sky.uniforms)
    )
    await progress(46, 'Building the academic quads')
    const architecture = createBuildings(this.world, this.material, true, this.sky.uniforms)
    this.mirror.catalog.survey(architecture)
    this.outdoor.add(architecture)
    await progress(64, 'Growing the park canopy')
    this.groves = new Groves(this.world, this.sky.uniforms)
    this.gardens = new Gardens(this.sky.uniforms)
    this.hedges = new Hedges(this.world, this.sky.uniforms)
    this.brush=new Brush(this.world,this.sky.uniforms)
    this.bunches=new BunchGrass(this.world,this.sky.uniforms)
    this.scene.add(this.brush.group,this.bunches.group)
    this.couriers = new Couriers(this.world, this.sky.uniforms)
    this.scene.add(this.hedges.group, this.couriers.group)
    this.flags = new FlagCourt(this.world, this.sky.uniforms)
    this.scene.add(this.gardens.group, this.flags.group, gardenBronze(this.sky.uniforms))
    this.cover = new GroundCover(this.world, this.paths, this.sky.uniforms, this.grain)
    this.scene.add(this.groves.group, this.cover.group)
    await progress(74, 'Placing signs and benches')
    this.bus = new BusView(new Shuttle(this.guide), this.scene)
    this.people = new People(this.world, this.scene, await portraits)
    const details = streets(this.world, this.material, this.guide)
    this.posts = new LampPosts(this.world, details.lamps, this.material)
    this.scene.add(this.posts.root)
    details.lamps.push(...courtyardLights(),...plazaLights(),...croulLights(),...gatewayLights(),...athleticsLights(),...humanitiesMallLights(),...trevorCourtLights(),...beallLights(),...musicMediaLights())
    bakeSite(this.world, details.lamps, this.mobile)
    this.lamps = halos(details.lamps, this.sky.uniforms)
    this.water = fountainWater(this.sky.uniforms, this.grain)
    this.cascade=schonfeldWater(this.sky.uniforms,this.grain)
    this.aquatics=aquaticsWater(this.sky.uniforms,this.grain)
    this.scene.add(this.lamps,this.water,this.cascade,this.aquatics)
    for (const obj of [
      this.motion.avatar.root,
      this.bus.body,
      this.people.root,
      ...this.motion.carts.map((c) => c.model),
    ]) {
      obj.traverse((part) => {
        if (part instanceof T.Mesh && !part.material.transparent) {
          part.castShadow = true
          part.receiveShadow = true
        }
      })
    }
    this.seats = details.seats
    this.walkway = this.motion.walkway = new Walkway(this.world, this.motion.carts, this.seats, details.lamps)
    this.contacts = new ContactField(this.world, details.lamps, this.seats, this.mobile)
    if (details.film.pos.length) {
      const panels = details.film.mesh(clearGlazing(this.sky.uniforms), false, false)
      panels.name = 'Terrace glass'
      details.group.add(panels)
    }
    this.outdoor.add(details.group)
    connectSunlight(this.scene)
    this.litBatches = applyDaylight(await patches, [architecture, details.group], this.mobile)
    await assets
    if (!this.mobile) this.paths.register(this.world, atlas.subsoil.image as HTMLImageElement)
    for (const group of this.outdoor.children)
      for (const mesh of group.children) {
        if (mesh instanceof T.Mesh) {
          if (this.software && ['Plaza', 'Buildings', 'Furniture'].includes(mesh.name)) {
            mesh.userData.fullResolution = mesh.geometry.index
            mesh.userData.preview = travelIndex(
              mesh.geometry,
              mesh.name === 'Plaza'
                ? 0.012
                : mesh.name === 'Furniture'
                  ? 0.016
                  : mesh.userData.precise
                    ? 0.061
                    : 0.147
            )
          }
          if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
          this.visibleChunks.push({
            mesh,
            bounds: mesh.userData.worldBounds??mesh.geometry.boundingSphere,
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
    const size = level === 'ultra' ? 4096 : level === 'high' ? 2048 : level === 'medium' ? 1536 : 1024
    const resolution = level === 'high' ? 2 : level === 'medium' ? 1 : 0.78
    const key = [level, w, h, hi, devicePixelRatio].join()
    if (this.lastSize === key) return
    this.lastSize = key
    const limit = this.mobile ? 1820000 : level === 'high' && !this.software ? 8294400 : 2750000
    const factor = Math.min(devicePixelRatio, resolution, Math.sqrt(limit / (w * h))) * (hi ? 1 : 0.465)
    const [rw, rh] = level === 'ultra' ? uhdFrame(w, h) : [Math.round(w * factor), Math.round(h * factor)]
    this.renderer.setSize(Math.max(1, rw), Math.max(1, rh), false)
    this.renderer.shadowMap.enabled = size > 0 && hi
    if (size > 0) this.sky.quality(this.mobile ? Math.min(size, 2048) : size,
      !this.mobile && this.renderer.capabilities.maxTextureSize >= 4096)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    if (hi) this.sky.light.shadow.needsUpdate = true
  }
  // Render an off-axis set of overlapping frusta. Keeping the projection,
  // time, sky and animation constant eliminates seams in reflections and AO.
  photograph() {
    const { camera, canvas, renderer } = this
    const landscape = camera.aspect >= 1
    const w = landscape ? 3840 : 2160,
      h = landscape ? 2160 : 3840
    const output = document.createElement('canvas')
    output.width = w
    output.height = h
    const ctx = output.getContext('2d', { alpha: false })
    if (!ctx) throw Error('Unable to allocate the photograph')
    const level = this.active
    const aspect = camera.aspect
    const tileW = landscape ? 1280 : 1080,
      tileH = landscape ? 1080 : 1280
    const border = 112
    try {
      this.active = 'ultra'
      this.highRes = true
      this.lastSize = ''
      renderer.shadowMap.enabled = true
      this.sky.quality(this.mobile ? 2048 : 4096,!this.mobile&&renderer.capabilities.maxTextureSize>=4096)
      this.sky.light.shadow.needsUpdate = true
      renderer.setSize(tileW + border * 2, tileH + border * 2, false)
      camera.aspect = w / h
      this.aim(0, true)
      for (let y = 0; y < h; y += tileH) {
        for (let x = 0; x < w; x += tileW) {
          camera.setViewOffset(w, h, x - border, y - border, tileW + border * 2, tileH + border * 2)
          this.render(false, true)
          if (renderer.getContext().isContextLost()) throw Error('WebGL context lost')
          ctx.drawImage(canvas, border, border, tileW, tileH, x, y, tileW, tileH)
        }
      }
    } finally {
      camera.clearViewOffset()
      camera.aspect = aspect
      this.active = level
      this.resize()
      this.aim(0, true)
      this.render(false, true)
    }
    return output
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
    this.motion.sway = this.ambient
    const motion = this.motion,
      cam = this.camera
    if (this.bus.trip.riding) this.bus.camera(motion, cam)
    else motion.place(cam, cam.aspect)
    if (this.interior) return
    this.people.update(
      motion,
      dt,
      this.pedestrians,
      !frozen && this.ambient,
      this.software && this.quality === 'auto' ? 91 : 177
    )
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
    if (!frozen && this.ambient && this.pedestrians)
      this.couriers.advance(
        dt,
        this.people.students,
        motion.flying ? undefined : motion,
        this.sky.weather === 'rain'
      )
    this.clock.update(this.sky.minutes)
    this.flags.update(cam.position)
  }
  render(moving = false, force = false) {
    const now = performance.now()
    if (this.interior) {
      if (!this.highRes) this.resize()
      if (this.active === 'high' || this.active === 'ultra')
        this.optics.draw(this.interior.scene, this.camera, true, true)
      else this.renderer.render(this.interior.scene, this.camera)
      return
    }
    const adapt = this.software && (this.quality === 'auto' || this.quality === 'low') && moving && !force
    if (this.highRes === adapt) this.resize(!adapt)
    // Skip distant districts that are beyond the useful haze range.
    const high = this.active === 'high' || this.active === 'ultra'
    const air = this.motion.flying && this.motion.altitude > 50
    const range = adapt
      ? air
        ? 632
        : 273
      : this.active === 'low'
        ? 860
        : this.active === 'medium'
          ? 1320
          : air
            ? 2260
            : 1290
    const ground = adapt ? (air ? -999 : 0) : air ? 245 : 112
    const tier = adapt
      ? 0
      : this.active === 'ultra'
        ? 4
        : this.active === 'high'
          ? 3
          : this.active === 'medium'
            ? 2
            : 1
    // Keep the sun projection across frames at the lowest setting. The
    // sky invalidates it on changes of location or solar direction.
    if (this.groves.update(this.camera, tier) && tier>1) this.sky.light.shadow.needsUpdate = true
    const furniture = adapt ? 40 : high ? 286 : 165
    const structures = adapt ? (air ? 86 : 43) : high ? (air ? 535 : 245) : 205

    const { x, z } = this.camera.position
    if (this.adaptive !== adapt) {
      this.adaptive = adapt
      for (const { mesh } of this.visibleChunks) {
        if (mesh.userData.preview) {
          const full = mesh.userData.full ?? mesh.geometry
          full.setIndex(adapt ? mesh.userData.preview : mesh.userData.fullResolution)
        }
        if (mesh.material === this.preview || mesh.material === this.material)
          mesh.material = adapt ? this.preview : this.material
      }
      for (const lamp of this.posts.root.children)
        if (lamp instanceof T.Mesh) lamp.material = adapt ? this.preview : this.material
    }
    this.lamps.visible = !adapt && this.sky.uniforms.night.value > 0.005
    this.water.visible = this.water.position.distanceToSquared(this.camera.position) < (adapt ? 42 : 435) ** 2
    this.aquatics.visible=this.aquatics.position.distanceToSquared(this.camera.position)<(adapt?138:619)**2
    this.cascade.visible=this.cascade.position.distanceToSquared(this.camera.position)<(adapt?48:319)**2
    const toCamera = (o: T.Object3D) => o.position.distanceToSquared(this.camera.position)
    for (const c of this.motion.carts)
      if (c !== this.motion.current) c.model.visible = toCamera(c.model) < (adapt ? 44 : 238) ** 2
    if (!this.bus.trip.riding) this.bus.body.visible = toCamera(this.bus.body) < (adapt ? 59 : 380) ** 2
    if (!adapt || !air) {
      this.paths.update(x, z)
      this.contacts.update(x, z)
    }
    if (adapt) this.travelLight.sync(this.sky.light.shadow, this.sky.uniforms.lightDir.value)
    this.cover.update(this.camera.position, tier)
    this.gardens.update(this.camera.position, tier)
    this.hedges.update(this.camera.position, tier)
    this.brush.update(this.camera.position,tier)
    this.bunches.update(this.camera.position,tier)
    this.couriers.update(this.camera.position, tier, this.pedestrians)
    this.posts.update(x, z, tier)
    for (const { mesh, bounds, name, shadow } of this.visibleChunks) {
      mesh.receiveShadow = shadow && !adapt
      const d = Math.hypot(x - bounds.center.x, z - bounds.center.z) - bounds.radius
      if (name === 'Orange County horizon') {
        if (mesh.name === 'Distant town') mesh.visible = !adapt && (air || high)
        else if (mesh.name === 'Surrounding terrain')
          mesh.geometry.setIndex(adapt || !high ? mesh.userData.farIndex : mesh.userData.fullIndex)
      } else if (name === 'University terrain') {
        mesh.visible = !adapt || d < (air ? 1190 : 550)
        mesh.material = adapt ? mesh.userData.lite : mesh.userData.main
        const fine=adapt?8:air?31:tier===4?108:tier===3?69:45
        const g=mesh.userData
        mesh.geometry.setIndex(d<fine?g.preciseIndex:d>ground+62?g.farIndex:g.fullIndex)
      } else if (mesh.name === 'Buildings') {
        mesh.visible = d < range
        const localDetail =
          adapt && air ? false : d < (adapt ? (mesh.userData.precise ? 62 : 13) : structures)
        mesh.geometry = localDetail ? mesh.userData.full : mesh.userData.far
      } else if (mesh.name === 'Clear glazing') {
        const source = mesh.userData.facade
        mesh.visible = source.visible && source.geometry === source.userData.full
      } else if (mesh.name === 'Furniture') mesh.visible = d < furniture && (!adapt || !air)
      else if (mesh.name === 'Plaza') mesh.visible = d < (adapt ? (air ? 118 : 77) : 465)
      else if (mesh.name === 'Parked cars') mesh.visible = !adapt && (air || high)
      else mesh.visible = d < range
    }
    if (adapt) this.sky.light.shadow.needsUpdate = false
    else if (!air && !this.camera.view?.enabled && (force || now - this.shadowTime > (tier===1?1280:moving ? 52 : 154))) {
      this.sky.light.shadow.needsUpdate = true
      this.shadowTime = now
    }
    this.sky.closeSun.shadow.needsUpdate=this.sky.light.shadow.needsUpdate
    this.sky.detailSun.shadow.needsUpdate=this.sky.detailSun.visible&&this.sky.light.shadow.needsUpdate
    if (high && !adapt && !air) {
      const edge =
        this.active === 'ultra' ? (this.mobile ? 1008 : 1536) : this.software ? 640 : this.mobile ? 576 : 1008
      this.mirror.update(
        this.renderer,
        this.scene,
        this.camera,
        this.sky,
        this.world,
        edge,
        this.software,
        force,
        eye=>this.groves.prepare(eye,this.sky.light,this.sky.closeSun,this.sky.detailSun)
      )
    } else this.mirror.hide()
    this.groves.prepare(this.camera,this.sky.light,this.sky.closeSun,this.sky.detailSun)
    // Preserve the same exposure, display transfer and sky colour
    // across projection sizes. Only the two higher tiers resolve MSAA.
    if (!adapt)
      this.optics.draw(
        this.scene,
        this.camera,
        false,
        tier>1,
        !high || (this.quality === 'auto' && this.active !== 'ultra'),
        !high
      )
    else this.renderer.render(this.scene, this.camera)
    if (!adapt && this.renderer.shadowMap.enabled)
      this.travelLight.save(this.sky.light.shadow, this.sky.uniforms.lightDir.value)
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
