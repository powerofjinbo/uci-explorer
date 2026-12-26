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
const skyFragment = `
  varying vec3 dir;
  uniform vec3 fogTint;
  uniform vec3 topColor;
  uniform vec3 sunDir;
  uniform float cloud;
  uniform float daylight;
  uniform float night;
  uniform float windTime;
  uniform sampler2D noiseMap;
  float n(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return texture2D(noiseMap,(i+f+.5)/512.).r;
  }
  void main(){
    vec3 d=normalize(dir);
    float y=max(.0,d.y),f=pow(smoothstep(.0,.83,y),.48);
    vec3 c=mix(fogTint,topColor,f);
    float sd=dot(d,sunDir);
    float noon=smoothstep(-.12,.24,sunDir.y);
    vec3 glow=mix(vec3(1.,.34,.065),vec3(1.,.94,.81),noon);
    c+=glow*(pow(max(.0,sd),11.)*.38+pow(max(.0,sd),273.)*.68)*daylight;
    c+=glow*smoothstep(.99953,.99966,sd)*daylight*2.;
    vec3 moon=normalize(vec3(-sunDir.x,-sunDir.y,-sunDir.z+.25));
    c+=vec3(.79,.875,1.)*night*(smoothstep(.99967,.99975,dot(d,moon))+.13*pow(max(0.,dot(d,moon)),108.));
    if(y>.012){
      vec2 p=d.xz*3.2/(y+.055)+vec2(windTime*.014,windTime*.009);
      vec2 a=p;float w=.52;float sum=0.;
      for(int i=0;i<5;i++){
        sum+=w*n(a);a=mat2(1.57,1.24,-1.24,1.57)*a+vec2(27.,3.);w*=.5;
      }
      float clouds=smoothstep(.54-cloud*.47,.82-cloud*.34,sum)*smoothstep(.01,.145,y);
      vec3 vapor=mix(vec3(.071,.088,.128),mix(vec3(.99,.95,.88),vec3(.46,.52,.56),cloud),daylight);
      vapor=mix(vapor,glow*.85,daylight*(1.-noon)*.77);
      c=mix(c,vapor*(.7+sum*.34),clouds*(.91-.18*night));
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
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
  }
  readonly topColor = new T.Color()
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
  constructor(scene: T.Scene, grain: T.Texture) {
    const map = new T.ShaderMaterial({
      uniforms: { ...this.uniforms, noiseMap: { value: grain }, topColor: { value: this.topColor } },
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
    this.light.shadow.normalBias = 0.16
    this.light.shadow.bias = -0.00024
    this.light.shadow.radius = 1.6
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
    const day = clamp((h + 0.18) * 4.2),
      dusk = clamp(1 - Math.abs(h - 0.015) * 3.35)
    const sky = clamp((h + 0.04) * 2.2),
      cloud = this.weather === 'rain' ? 1 : this.weather === 'cloudy' ? 0.69 : 0
    u.cloud.value = cloud
    u.daylight.value = day
    u.night.value = clamp((0.18 - h) * 3.1)
    const tint = u.fogTint.value
      .set('#293457')
      .lerp(new T.Color('#bfd9eb'), day)
      .lerp(new T.Color('#ffb688'), dusk * 0.82)
    this.topColor
      .set('#091631')
      .lerp(new T.Color('#337fc0'), day)
      .lerp(new T.Color('#60578f'), dusk * 0.52)
    const overcast = new T.Color('#273245').lerp(new T.Color('#a5b7c7'), day)
    tint.lerp(overcast, cloud * 0.9)
    this.topColor.lerp(overcast, cloud * 0.78)
    this.fog.color.copy(tint)
    this.fog.density = 0.00069 + cloud * 0.00072
    this.hemi.color.set('#7f99d6').lerp(new T.Color('#d3eaff'), day)
    this.hemi.groundColor.set('#7983ac').lerp(new T.Color('#c9b59f'), day)
    this.hemi.intensity = lerp(0.73, 1.84, day) + cloud * 0.36
    this.light.color.set('#889fde').lerp(new T.Color('#ff9856'), day).lerp(new T.Color('#fff4de'), sky)
    this.light.intensity = (day * (0.84 + 1.6 * sky) + (1 - day) * 0.45) * (1 - cloud * 0.86)
    // Keep sun shadows stable until the camera leaves the inner rectangle.
    const span = flyHeight > 65 ? Math.min(1024, Math.round((flyHeight * 2.65 + 215) / 96) * 96) : 246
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
      lightPos.y = Math.max(0.19, lightPos.y)
      this.light.target.position.copy(focus)
      this.light.position.copy(lightPos.normalize().multiplyScalar(1000)).add(focus)
      const cam = this.light.shadow.camera
      Object.assign(cam, {
        left: -span / 2,
        right: span / 2,
        top: span / 2,
        bottom: -span / 2,
        near: 12,
        far: 2300,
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
