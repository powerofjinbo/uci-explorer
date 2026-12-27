import { skyFragment } from './atmosphere'
import { skyMaps } from './textures'
import * as T from 'three'
import { clamp, lerp, random, TAU } from './campus'
import { type SkyUniforms } from './materials'

export type Weather = 'clear' | 'cloudy' | 'rain'
const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export const irvineMinutes = () => {
  const time = localTime.formatToParts(new Date())
  return (
    Number(time.find((t) => t.type === 'hour')?.value || 0) * 60 +
    Number(time.find((t) => t.type === 'minute')?.value || 0)
  )
}
const skyVertex = `
  varying vec3 dir;
  void main(){
    dir=position;
    vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
    gl_Position=p.xyww;
  }
`
export class Sky {
  uniforms: SkyUniforms = {
    daylight: { value: 1 },
    night: { value: 0 },
    sunDir: { value: new T.Vector3() },
    fogTint: { value: new T.Color() },
    cloud: { value: 0 },
    windTime: { value: 0 },
    topColor: { value: new T.Color() },
  }
  readonly topColor = this.uniforms.topColor.value
  readonly light = new T.DirectionalLight(0xffffff, 2.1)
  private readonly hemi = new T.HemisphereLight(0xdcecff, 0xc2af90, 1.85)
  private readonly sky: T.Mesh
  private readonly stars: T.Points<T.BufferGeometry, T.PointsMaterial>
  private readonly rain: T.LineSegments<T.BufferGeometry, T.LineBasicMaterial>
  private readonly fog = new T.FogExp2('#c9dceb', 0.00076)
  minutes = 910
  weather: Weather = 'clear'
  rate = 0
  live = false
  wind = 1
  clock = 0
  private lastHour = -1
  private lastLight = new T.Vector3(10000, 0, 0)
  private shadowSpan = 500
  constructor(scene: T.Scene) {
    const map = new T.ShaderMaterial({
      uniforms: { ...this.uniforms, ...skyMaps },
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      side: T.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
    })
    this.sky = new T.Mesh(new T.SphereGeometry(15000, 36, 22), map)
    this.sky.frustumCulled = false
    this.sky.renderOrder = 10
    const rng = random(1965)
    const stars: number[] = []
    for (let i = 0; i < 2700; i++) {
      const th = TAU * rng(),
        h = rng(),
        r = 16000 * Math.sqrt(1 - h * h)
      stars.push(Math.sin(th) * r, h * 16000, Math.cos(th) * r)
    }
    const dots = new T.BufferGeometry()
    dots.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
    this.stars = new T.Points(
      dots,
      new T.PointsMaterial({
        size: 1.65,
        sizeAttenuation: false,
        transparent: true,
        fog: false,
        depthWrite: false,
      })
    )
    this.stars.renderOrder = 12
    const drops = new T.BufferGeometry()
    const points: number[] = []
    for (let i = 0; i < 2000; i++) {
      const x = rng() * 60 - 30,
        y = rng() * 40 - 15,
        z = rng() * 60 - 30
      points.push(x, y, z, x + 0.06, y - 0.5, z + 0.015)
    }
    drops.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    this.rain = new T.LineSegments(
      drops,
      new T.LineBasicMaterial({ color: '#deeeff', transparent: true, opacity: 0.42, depthWrite: false })
    )
    this.rain.renderOrder = 15
    this.light.castShadow = true
    this.light.shadow.mapSize.set(2048, 2048)
    this.light.shadow.normalBias = 0.042
    this.light.shadow.bias = -0.000038
    this.light.shadow.radius = 1.35
    this.light.shadow.autoUpdate = false
    scene.fog = this.fog
    scene.add(this.sky, this.hemi, this.light, this.light.target, this.stars, this.rain)
  }
  quality(size: number) {
    if (this.light.shadow.mapSize.width !== size) {
      const s = this.light.shadow
      s.mapSize.set(size, size)
      s.map?.dispose()
      s.map = null
      s.needsUpdate = true
    }
  }
  update(dt: number, camera: T.Camera, focus: T.Vector3, flyHeight: number, still = false, animate = true) {
    this.clock += dt
    if (!still) {
      if (this.live) this.minutes = irvineMinutes()
      else this.minutes = (this.minutes + dt * this.rate + 1440) % 1440
      if (animate) this.uniforms.windTime.value += dt * this.wind
    }
    const u = this.uniforms
    const t = ((this.minutes / 60 - 13) / 24) * TAU
    // Irvine latitude with an illustrative late-spring solar declination.
    const lat = (33.646 * Math.PI) / 180,
      dec = (16 * Math.PI) / 180
    const h = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(t)
    const sun = u.sunDir.value
      .set(
        -Math.cos(dec) * Math.sin(t),
        h,
        Math.sin(lat) * Math.cos(dec) * Math.cos(t) - Math.cos(lat) * Math.sin(dec)
      )
      .normalize()
    const day = clamp((h + 0.145) * 5.05),
      dusk = clamp(1 - Math.abs(h - 0.025) * 3.25)
    const sky = clamp((h + 0.04) * 2.2),
      cloud = this.weather === 'rain' ? 1 : this.weather === 'cloudy' ? 0.69 : 0
    u.cloud.value = cloud
    u.daylight.value = day
    u.night.value = clamp((0.18 - h) * 3.1)
    const tint = u.fogTint.value
      .set('#263860')
      .lerp(new T.Color('#c6daef'), day)
      .lerp(new T.Color('#ffae7a'), dusk * 0.91)
    this.topColor
      .set('#091631')
      .lerp(new T.Color('#2462a8'), day)
      .lerp(new T.Color('#60578f'), dusk * 0.52)
    const overcast = new T.Color('#273245').lerp(new T.Color('#a5b7c7'), day)
    tint.lerp(overcast, cloud * 0.9)
    this.topColor.lerp(overcast, cloud * 0.78)
    this.fog.color.copy(tint)
    this.fog.density = 0.00054 + cloud * 0.00087 + dusk * 0.0001
    this.hemi.color
      .set('#8ca6ef')
      .lerp(new T.Color('#c1dcff'), day)
      .lerp(new T.Color('#e1e9fa'), cloud * 0.78)
    this.hemi.groundColor.set('#566389').lerp(new T.Color('#f7d5b6'), day)
    this.hemi.intensity = lerp(0.56, 1.32, day) + day * cloud * 0.74
    this.light.color
      .set('#8da5ed')
      .lerp(new T.Color('#ff8f43'), day)
      .lerp(new T.Color('#fff2db'), sky)
      .lerp(new T.Color('#dae7fd'), cloud * 0.85)
    this.light.intensity = (day * (1.04 + 2.34 * sky) + (1 - day) * 0.33) * (1 - cloud * 0.94)
    // Keep sun shadows stable until the camera leaves the inner rectangle.
    const span = flyHeight > 20 ? Math.min(1250, Math.round((flyHeight * 3.5 + 226) / 64) * 64) : 146
    if (
      this.lastLight.distanceToSquared(focus) > Math.pow(span * 0.16, 2) ||
      Math.abs(this.lastHour - this.minutes) > 1.7 ||
      this.shadowSpan !== span
    ) {
      this.lastLight.copy(focus)
      this.lastHour = this.minutes
      this.shadowSpan = span
      const lightPos = sun.clone()
      if (h < -0.08) lightPos.negate()
      lightPos.y = Math.max(0.115, lightPos.y)
      this.light.target.position.copy(focus)
      const extent = span * 0.76 + 155
      this.light.position.copy(lightPos.normalize().multiplyScalar(extent)).add(focus)
      const metresPerTexel = span / this.light.shadow.mapSize.width
      this.light.shadow.normalBias = clamp(metresPerTexel * 0.42, 0.017, 0.135)
      this.light.shadow.bias = -clamp(metresPerTexel * 0.16, 0.008, 0.075) / (extent * 2)
      this.light.shadow.radius = clamp(0.055 / metresPerTexel + 1.17, 0.95, 2.25)
      const cam = this.light.shadow.camera
      Object.assign(cam, {
        left: -span / 2,
        right: span / 2,
        top: span / 2,
        bottom: -span / 2,
        near: 1,
        far: extent * 2,
      })
      cam.updateProjectionMatrix()
      this.light.shadow.needsUpdate = true
    }
    this.stars.visible = h < 0.06 && cloud < 0.9
    if (this.stars.visible) {
      this.stars.position.copy(camera.position)
      this.stars.rotation.y = t
      this.stars.material.opacity = clamp((0.04 - h) * 6) * 0.82 * (1 - cloud)
    }
    this.rain.visible = this.weather === 'rain'
    if (this.rain.visible) {
      this.rain.position.copy(camera.position)
      if (!animate || still) return
      const pos = this.rain.geometry.attributes.position as T.BufferAttribute
      for (let i = 0; i < pos.count; i += 2) {
        const y = ((pos.getY(i) + 55 - ((dt * 18) % 40)) % 40) - 15
        pos.setY(i, y)
        pos.setY(i + 1, y - 0.5)
      }
      pos.needsUpdate = true
    }
  }
}
