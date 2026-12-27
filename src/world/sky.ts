import {distribution} from './skyDistribution'
import {solarWeights} from './solarExchange'
import {flowering,springColor} from './season'
import { aimSun, shadowSize,setSolarRadius } from './sunlight'
import { skyFragment } from './atmosphere'
import { CampusTime,Ephemeris } from './ephemeris'
import { starField } from './starfield'
import { atlas,skyMaps } from './textures'
import * as T from 'three'
import { clamp, lerp, random } from './campus'
import { type SkyUniforms } from './materials'

export type Weather = 'clear' | 'cloudy' | 'rain'
const skyVertex = `
  varying vec3 dir;
  void main(){
    dir=position;
    vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
    gl_Position=p.xyww;
  }
`
export class Sky extends CampusTime {
  readonly orbit=new Ephemeris()
  private sunRadius={value:.00465}
  private moonRadius={value:.00451}
  private seasonDate=""
  uniforms: SkyUniforms = {
    lightDir: { value: new T.Vector3(0,1,0) },
    directLightColor: { value: new T.Color() },
    skyFill: { value: new T.Color() },
    skyDistribution:{value:new T.Matrix3()},
    earthFill: { value: new T.Color() },
    airDensity: { value: 0.00054 },
    bloomCycle:{value:new T.Vector4()},
    springFlowers:{value:new T.Vector4()},
    solarWeightA: {value:new T.Vector4()},
    solarWeightB: {value:new T.Vector4()},
    daylight: { value: 1 },
    night: { value: 0 },
    sunDir: { value: this.orbit.sun },
    fogTint: { value: new T.Color() },
    cloud: { value: 0 },
    windTime: { value: 0 },
    topColor: { value: new T.Color() },
  }
  readonly topColor = this.uniforms.topColor.value
  readonly light = new T.DirectionalLight(0xffffff, 2.1)
  readonly closeSun=new T.DirectionalLight(0xffffff,0)
  readonly detailSun=new T.DirectionalLight(0xffffff,0)
  private detailFocus=new T.Vector3()
  private sight=new T.Vector3()
  private readonly hemi = new T.HemisphereLight(0xdcecff, 0xc2af90, 1.85)
  private readonly sky: T.Mesh
  private readonly stars: ReturnType<typeof starField>
  private readonly rain: T.LineSegments<T.BufferGeometry, T.LineBasicMaterial>
  private readonly fog = new T.FogExp2('#c9dceb', 0.00076)
  weather: Weather = 'clear'
  rate = 0
  live = false
  wind = 1
  clock = 0
  private lastInstant = -1e12
  private lastLight = new T.Vector3(10000, 0, 0)
  private shadowSpan = 500
  constructor(scene: T.Scene) {
    super()
    const map = new T.ShaderMaterial({
      uniforms: { ...this.uniforms, ...skyMaps, moonDir:{value:this.orbit.moon},sunRadius:this.sunRadius,
      moonRadius:this.moonRadius,worldToMoon:{value:this.orbit.worldToMoon},moonAlbedo:{value:atlas.moon} },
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
    this.stars=starField(this.orbit)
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
    this.closeSun.castShadow=true
    this.closeSun.shadow.autoUpdate=false
    this.closeSun.shadow.mapSize.set(2048,2048)
    this.detailSun.castShadow=true
    this.detailSun.shadow.autoUpdate=false
    this.detailSun.visible=false
    scene.fog = this.fog
    scene.add(this.sky, this.hemi, this.light, this.light.target,this.closeSun,this.closeSun.target,this.detailSun,this.detailSun.target, this.stars, this.rain)
  }
  quality(size: number, detailed = false) {
    const outer=shadowSize(this.light,size===4096?3584:size)
    const close = size === 2048 && detailed ? 2816 : size === 1536 ? 1024 : size===1024 ? 768 : size
    const inner = shadowSize(this.closeSun, close)
    const enabled=detailed&&size>=2048
    const resized=enabled&&shadowSize(this.detailSun,size===4096?3584:2304)
    if(inner||outer||resized||enabled!==this.detailSun.visible)this.shadowSpan=0
    this.detailSun.visible=enabled
    if(!enabled&&this.detailSun.shadow.map){
      this.detailSun.shadow.map.dispose()
      this.detailSun.shadow.map=null
    }
  }
  update(dt: number, camera: T.Camera, focus: T.Vector3, flyHeight: number, still = false, animate = true) {
    this.clock += dt
    if (!still) {
      if (this.live) this.setInstant(Date.now())
      else if(this.rate)this.setInstant(this.utc+dt*this.rate*60000)
      if (animate) this.uniforms.windTime.value += dt * this.wind
    }
    const u = this.uniforms
    if(this.date!==this.seasonDate){
      flowering(this.date,u.bloomCycle.value)
      springColor(this.date,u.springFlowers.value)
      this.seasonDate=this.date
    }
    this.orbit.update(this.utc)
    this.sunRadius.value=this.orbit.sunRadius
    this.moonRadius.value=this.orbit.moonRadius
    const {sun,moon,illumination}=this.orbit
    solarWeights(sun,u.solarWeightA.value,u.solarWeightB.value)
    const h=sun.y
    const day = clamp((h + 0.145) * 5.05),
      dusk = clamp(1 - Math.abs(h - 0.025) * 3.25)
    const sky = clamp((h + 0.04) * 2.2),
      cloud = this.weather === 'rain' ? 1 : this.weather === 'cloudy' ? 0.69 : 0
    u.cloud.value = cloud
    distribution(sun,cloud,day,u.skyDistribution.value)
    setSolarRadius(h<-.005?this.moonRadius.value:this.sunRadius.value,cloud)
    u.daylight.value = day
    u.night.value = clamp((0.18 - h) * 3.1)
    const westernGlow=T.MathUtils.smoothstep(h,-.121,.026)
    const tint = u.fogTint.value
      .set('#263860')
      .lerp(new T.Color('#c6daef'), day)
      .lerp(new T.Color('#ffba86'), dusk * .617*westernGlow)
    this.topColor
      .set('#091631')
      .lerp(new T.Color('#2462a8'), day)
      .lerp(new T.Color('#564f88'), dusk * .419*westernGlow)
    const overcast = new T.Color('#273245').lerp(new T.Color('#a5b7c7'), day)
    tint.lerp(overcast, cloud * 0.9)
    this.topColor.lerp(overcast, cloud * 0.78)
    this.fog.color.copy(tint)
    this.fog.density = 0.00054 + cloud * 0.00087 + dusk * 0.0001
    this.hemi.color
      .set('#8ca6ef')
      .lerp(new T.Color('#bfdcff'), day)
      .lerp(new T.Color('#e1e9fa'), cloud * 0.78)
    this.hemi.groundColor.set('#566389').lerp(new T.Color('#f5ddc7'), day)
    this.hemi.intensity = lerp(0.56, 1.32, day) + day * cloud * 0.74
    this.light.color
      .set('#8da5ed')
      .lerp(new T.Color('#ff8f43'), day)
      .lerp(new T.Color('#fff7ef'), sky)
      .lerp(new T.Color('#dae7fd'), cloud * 0.85)
    const solarDisc=T.MathUtils.smoothstep(h,-.005,.031)
    const moonDisc=T.MathUtils.smoothstep(moon.y,-.004,.186)
    if(h<-.005)this.light.color.set('#9eb9f2')
    this.light.intensity=(h<-.005?.259*moonDisc*illumination*(1.-day):solarDisc*(.833+2.47*sky+.42*(1.-T.MathUtils.smoothstep(h,.08,.39))))*(1.-cloud*.964)
    // The motion preview uses the same linear irradiance as Lambert shading
    // on the static scene, including the change to moonlight after dusk.
    u.lightDir.value.copy(h<-.005 ? moon : sun)
    u.directLightColor.value.copy(this.light.color).multiplyScalar(this.light.intensity / Math.PI)
    u.skyFill.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity / Math.PI)
    u.earthFill.value.copy(this.hemi.groundColor).multiplyScalar(this.hemi.intensity / Math.PI)
    u.airDensity.value = this.fog.density
    // The short projection resolves leaf shadows across a plaza. The
    // wider projection carries the same sun across Ring Mall and the park.
    const reduced=this.light.shadow.mapSize.width<=1024
    const span=flyHeight>20?Math.min(1430,Math.round((flyHeight*4.6+241)/64)*64):reduced?212:328
    const width=flyHeight>20?Math.max(113,span*.418):reduced?35:53
    // Bias the finest map towards the geometry in front of the eye.
    // Use the uncropped direction so a reflection or tile cannot shift it.
    const detail=width*(11.4/53)
    const centre=this.detailFocus.copy(focus)
    if(this.detailSun.visible&&flyHeight<=20)
      centre.addScaledVector(camera.getWorldDirection(this.sight),detail*.255)
    const shifted=this.detailSun.visible&&this.detailSun.target.position.distanceToSquared(centre)>(detail*.094)**2
    if(shifted||this.lastLight.distanceToSquared(focus)>(width*.133)**2 ||
        Math.abs(this.lastInstant-this.utc)>19250 || this.shadowSpan!==span) {
      this.lastLight.copy(focus)
      this.lastInstant=this.utc
      this.shadowSpan=span
      const direction=(h<-.005?moon:sun).clone()
      direction.y=Math.max(.009,direction.y)
      aimSun(this.light,focus,direction,span,false)
      aimSun(this.closeSun,focus,direction,width,true)
      if(this.detailSun.visible)aimSun(this.detailSun,centre,direction,detail,'detail')
    }
    this.stars.visible = h < 0.06 && cloud < 0.9
    if (this.stars.visible) {
      this.stars.material.uniforms.darkness.value=clamp((.01-h)*5.19)*.459*(1-cloud)*(1.-.44*moonDisc*illumination)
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
