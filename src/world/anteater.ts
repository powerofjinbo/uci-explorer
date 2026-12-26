import * as T from 'three'
import { bicycle, blue, navy, yellow, cream, ink, Part } from './models'
import { TAU, clamp } from './campus'
import { canvas } from './paint'

export type Mode = 'walk' | 'fly' | 'bike' | 'cart'

const fur = '#998675',
  tan = '#c2ab8c',
  face = '#e7cda8',
  coal = '#302e34',
  warm = '#ad6c45'
function makeTail() {
  // An asymmetric taper keeps the tail recognizable in profile and from above.
  const g = new T.BufferGeometry()
  const vs: number[] = [],
    cs: number[] = [],
    idx: number[] = []
  const count = 24,
    sides = 24
  for (let j = 0; j <= count; j++) {
    const t = j / count,
      r = 0.091 * (1 - t) + 0.194 * Math.sin(Math.PI * t) ** 0.73 + 0.003
    const bend = Math.sin(t * Math.PI) * 0.09
    for (let i = 0; i < sides; i++) {
      const angle = (TAU * i) / sides
      const x = r * 0.82 * Math.cos(angle),
        y = r * Math.sin(angle)
      vs.push(x + bend, y - 0.17 * t - 0.18 * Math.sin(t * Math.PI), t * 0.93)
      const c = new T.Color(t > 0.78 ? coal : t > 0.71 ? '#60514a' : Math.sin(angle) > 0.45 ? fur : '#604d46')
      c.multiplyScalar(0.88 + 0.13 * Math.sin(angle * 5 + t * 1.9))
      cs.push(c.r, c.g, c.b)
      if (j < count) {
        const a = j * sides + i,
          b = j * sides + ((i + 1) % sides)
        idx.push(a, b, a + sides, b, b + sides, a + sides)
      }
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(cs, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.castShadow = false
  return mesh
}
function bagPatch(parent: T.Object3D) {
  const c = canvas(256, 160)
  c.fillStyle = '#f5b931'
  c.beginPath()
  c.roundRect(4, 4, 248, 152, 33)
  c.fill()
  c.strokeStyle = '#fbe5a6'
  c.lineWidth = 7
  c.stroke()
  c.font = '900 106px Manrope, sans-serif'
  c.textAlign = 'center'
  c.fillStyle = '#123667'
  c.fillText('UCI', 128, 119)
  const tex = new T.CanvasTexture(c.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const patch = new T.Mesh(
    new T.PlaneGeometry(0.294, 0.18),
    new T.MeshLambertMaterial({ map: tex, transparent: true })
  )
  patch.position.set(0, 0.192, 0.475)
  parent.add(patch)
}
const furSkin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 })
export class Anteater {
  readonly root = new T.Group()
  readonly body = new T.Group()
  readonly head: T.Mesh
  readonly tail = makeTail()
  readonly arms: T.Mesh[] = []
  readonly legs: T.Mesh[] = []
  readonly scarf: T.Mesh[] = []
  readonly cycle = bicycle(this.root)
  readonly shadow: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>
  constructor() {
    this.root.name = 'Scout'
    this.root.add(this.body)
    const facePart = new Part()
    facePart.ball([0, 0, 0], [0.35, 0.323, 0.328], tan, undefined, 26)
    // Long, down-curved snout with a cream stripe and blunt dark tip.
    facePart.tube([0, -0.04, -0.165], [0, -0.164, -0.63], 0.207, face, 0.069, 22)
    facePart.ball([0, -0.162, -0.624], [0.083, 0.071, 0.086], coal)
    facePart.ball([0, -0.124, -0.671], [0.033, 0.017, 0.021], '#8c8582')
    for (const s of [-1, 1]) {
      facePart.ball([s * 0.245, 0.19, 0.055], [0.141, 0.145, 0.082], coal, [0, s * 0.45, s * -0.52], 20)
      facePart.ball([s * 0.25, 0.197, 0.023], [0.105, 0.105, 0.069], '#e9b698', [0, s * 0.48, s * -0.52], 18)
      facePart.ball([s * 0.259, 0.216, 0.111], [0.078, 0.08, 0.033], fur, [0, s * 0.48, s * -0.52], 18)
      facePart.ball([s * 0.176, 0.01, -0.243], [0.117, 0.142, 0.067], cream, [0, -s * 0.47, s * -0.42], 18)
      facePart.ball([s * 0.19, 0.022, -0.29], [0.059, 0.08, 0.049], ink)
      facePart.ball([s * 0.199, 0.052, -0.332], [0.021, 0.024, 0.012], '#ffffff')
      facePart.ball([s * 0.22, -0.069, -0.241], [0.055, 0.025, 0.02], '#db8b6b')
    }
    facePart.ball([0, 0.112, 0.006], [0.35, 0.057, 0.328], navy)
    facePart.hoop([0, 0.088, 0], 0.323, 0.026, '#905d36', [Math.PI / 2, 0, 0])
    for (const d of [-1, 1]) {
      facePart.ball([d * 0.133, 0.213, -0.183], [0.136, 0.108, 0.065], '#704127', [0.78, -d * 0.23, 0])
      facePart.ball([d * 0.133, 0.22, -0.194], [0.116, 0.089, 0.065], yellow, [0.78, -d * 0.23, 0])
      facePart.ball([d * 0.133, 0.243, -0.217], [0.095, 0.073, 0.055], '#14598a', [0.78, -d * 0.23, 0])
      facePart.ball([d * 0.151, 0.281, -0.23], [0.046, 0.012, 0.022], '#b9eaff', [0.78, -d * 0.23, 0])
    }
    this.head = facePart.mesh(this.body, [0, 0.517, -0.038], furSkin)
    const jacket = new Part()
    jacket.ball([0, 0.025, 0], [0.32, 0.417, 0.317], blue, undefined, 20)
    jacket.ball([0, -0.203, 0.01], [0.32, 0.228, 0.3], navy)
    jacket.ball([0, 0.331, 0.002], [0.347, 0.102, 0.33], yellow, undefined, 18)
    jacket.ball([-0.236, 0.338, 0.209], [0.127, 0.11, 0.098], '#f9a31b')
    jacket.box([0, 0.026, 0.316], [0.494, 0.514, 0.27], navy, 0.125)
    jacket.box([0, 0.129, 0.361], [0.485, 0.316, 0.198], '#1665a3', 0.075)
    jacket.box([0, -0.096, 0.408], [0.41, 0.195, 0.161], '#18578f', 0.058)
    jacket.box([0, -0.019, 0.478], [0.346, 0.022, 0.019], yellow, 0.009)
    for (const s of [-1, 1]) {
      jacket.box([0.227 * s, 0.06, 0.289], [0.047, 0.39, 0.118], '#173350', 0.019)
      jacket.tube([s * 0.189, 0.344, 0.166], [s * 0.197, 0.206, 0.35], 0.027, warm)
      jacket.box([s * 0.26, -0.083, 0.316], [0.052, 0.172, 0.13], blue, 0.019)
    }
    jacket.mesh(this.body, [0, 0, 0], furSkin)
    bagPatch(this.body)
    this.body.add(this.tail)
    this.tail.position.set(0, -0.278, 0.195)
    for (const s of [-1, 1]) {
      const arm = new Part()
      arm.ball([0, -0.18, 0], [0.132, 0.236, 0.144], blue)
      arm.tube([0, -0.292, 0], [0, -0.354, 0], 0.128, yellow, 0.12, 14)
      arm.tube([0, -0.354, 0], [0, -0.393, 0], 0.122, navy, 0.117, 14)
      arm.ball([0, -0.45, 0], [0.114, 0.14, 0.116], coal)
      for (let j = -1; j <= 1; j++) arm.ball([j * 0.049, -0.548, -0.042], [0.024, 0.049, 0.032], cream)
      this.arms.push(arm.mesh(this.body, [s * 0.239, 0.217, 0], furSkin))
      const leg = new Part()
      leg.ball([0, -0.146, 0], [0.152, 0.202, 0.151], fur)
      leg.tube([0, -0.245, 0], [0, -0.321, 0], 0.119, cream, 0.102, 12)
      leg.box([0, -0.34, -0.034], [0.232, 0.157, 0.325], navy, 0.064)
      leg.box([0, -0.393, -0.049], [0.239, 0.07, 0.343], cream, 0.031)
      leg.box([0, -0.31, 0.126], [0.129, 0.052, 0.021], yellow)
      this.legs.push(leg.mesh(this.body, [s * 0.165, -0.226, 0.007], furSkin))
      const end = new Part()
      const len = s === 1 ? 0.61 : 0.44
      end.box([0, -len / 2, 0], [0.128, len, 0.033], yellow, 0.016)
      end.box([0, -len + 0.06, 0], [0.128, 0.028, 0.036], '#fff0bc')
      this.scarf.push(end.mesh(this.body, [-0.255, 0.325, 0.258], furSkin))
    }
    const blob = canvas(128)
    const fade = blob.createRadialGradient(64, 64, 0, 64, 64, 64)
    fade.addColorStop(0, 'rgba(9,22,46,.64)')
    fade.addColorStop(1, 'rgba(9,22,46,0)')
    blob.fillStyle = fade
    blob.fillRect(0, 0, 128, 128)
    this.shadow = new T.Mesh(
      new T.PlaneGeometry(1.42, 1.66),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(blob.canvas),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      })
    )
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.position.y = 0.025
    this.root.add(this.shadow)
  }
  pose(mode: Mode, t: number, phase: number, velocity: number, lean: number, look: number, seated = false) {
    const fly = mode === 'fly',
      bike = mode === 'bike',
      ride = mode === 'cart' || seated
    const wave = Math.sin(phase),
      swing = wave * clamp(Math.abs(velocity) * 0.6)
    const { body, cycle } = this
    this.shadow.visible = !fly && !seated
    this.shadow.scale.set(ride ? 1.82 : 1, ride ? 2.12 : bike ? 1.57 : 1, 1)
    cycle.bike.visible = bike
    body.position.set(
      0,
      fly
        ? 0.08 * Math.sin(t * 2)
        : bike
          ? 1.247
          : seated
            ? 0.849
            : ride
              ? 1.13
              : 0.657 + 0.037 * Math.abs(swing) + 0.009 * Math.sin(t * 3),
      bike ? 0.165 : ride ? 0.1 : 0
    )
    body.rotation.set(
      fly
        ? -1.15 + look * 0.45
        : bike
          ? -0.19
          : ride
            ? -0.09
            : 0.015 * Math.sin(t * 2) - 0.047 * Math.abs(swing),
      0,
      fly ? -lean * 0.36 : bike ? -lean * 0.19 : 0.044 * swing,
      'YXZ'
    )
    this.head.rotation.set(fly ? 1.08 : bike ? 0.18 : 0, 0.075 * Math.sin(t * 1.7), 0.033 * Math.cos(t * 1.5))
    this.tail.rotation.set(
      fly ? 1.24 + 0.09 * Math.sin(t * 2.5) : bike ? -0.07 : ride ? 0.23 : 0.018 + 0.047 * Math.sin(t * 2.1),
      bike ? 0.43 : fly ? 0.41 + 0.19 * Math.sin(t * 1.95) : 0.3 + 0.17 * Math.cos(t * 1.6) - swing * 0.195,
      0
    )
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1
      this.arms[i].rotation.set(
        fly ? -0.19 : bike ? 1.09 : ride ? 1.09 : -s * swing * 0.69,
        0,
        s * (fly ? 1.41 + 0.09 * Math.sin(t * 2) : bike ? 0.135 : ride ? 0.09 : 0.19),
        'ZXY'
      )
      this.legs[i].rotation.set(
        fly
          ? -0.44 + 0.12 * s * Math.sin(t * 2.1)
          : bike
            ? 0.44 + 0.64 * s * wave
            : ride
              ? 1.2
              : s * swing * 0.74,
        0,
        s * (fly ? 0.18 : 0.03)
      )
      this.legs[i].scale.y = bike ? 1.5 + 0.32 * s * Math.cos(phase) : 1
      this.scarf[i].rotation.set(
        fly ? -0.41 + 0.19 * Math.sin(t * 6 + i) : bike ? -1.24 : ride ? -0.85 : -0.84 + 0.24 * swing,
        0,
        -0.63 + s * 0.22 + 0.11 * Math.sin(t * 4.5 + i),
        'ZXY'
      )
    }
    cycle.pedal.rotation.x = -phase
    for (const wheel of cycle.wheels) wheel.rotation.x = -phase * 2.21
  }
}
