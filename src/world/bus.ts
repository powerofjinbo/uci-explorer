import * as T from 'three'
import type { Shuttle } from '../sim/shuttle'
import type { Motion } from '../sim/motion'
import type { Input } from '../sim/motion'
import { canvas } from './paint'
import { Batch, type XYZ } from './mesh'
import { Part } from './models'
import { clamp, deltaAngle, fromAngle } from './campus'

const blue = '#155082',
  gold = '#ffbc2a',
  pearl = '#f8f7ef',
  frame = '#18232d',
  glass = '#244155',
  chrome = '#9faeb9'

// Local -Z is the front. The rear LED, vents and roof are visible in chase view.
function sign(parent: T.Group, p: XYZ, w: number, h: number, yaw: number, text: string, dark = false) {
  const c = canvas(640, 112)
  c.fillStyle = dark ? '#121922' : '#154e82'
  c.fillRect(0, 0, 640, 112)
  c.fillStyle = dark ? '#ffc553' : '#ffffff'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.font = '800 77px "Manrope Variable",sans-serif'
  c.fillText(text, 320, 56, 594)
  const texture = new T.CanvasTexture(c.canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture }))
  mesh.position.set(...p)
  mesh.rotation.y = yaw
  parent.add(mesh)
}
function cabin() {
  const root = new T.Group()
  const p = new Part()
  p.box([0, 0.34, 0], [2.43, 0.15, 9.95], '#485261')
  p.box([0, 3.01, 0], [2.46, 0.1, 9.98], pearl)
  p.box([0, 2.81, -4.89], [2.41, 0.285, 0.155], frame)
  p.box([0, 1.003, -4.89], [2.45, 1.221, 0.185], blue)
  p.box([0, 1.57, -4.657], [2.41, 0.24, 0.524], '#333e48', 0.058)
  p.box([-0.53, 1.685, -4.52], [0.853, 0.202, 0.205], frame, 0.053)
  p.box([-0.53, 1.69, -4.41], [0.73, 0.129, 0.04], '#18455e')
  for (let i = 0; i < 8; i++)
    p.box([-0.795 + i * 0.075, 1.694, -4.383], [0.047, 0.058, 0.023], i === 7 ? gold : '#49a9d0', 0.009)
  p.box([0, 2.14, -4.968], [0.055, 1.78, 0.07], frame)
  p.tube([-0.53, 1.32, -4.36], [-0.53, 1.71, -4.135], 0.054, frame)
  p.hoop([-0.53, 1.739, -4.13], 0.286, 0.031, frame, [-0.92, 0, 0])
  p.box([-0.53, 1.74, -4.13], [0.152, 0.13, 0.104], frame, 0.031, [-0.92, 0, 0])
  p.box([-0.53, 1.74, -4.13], [0.55, 0.053, 0.052], frame)
  p.box([0.155, 1.68, -4.421], [0.334, 0.37, 0.184], frame)
  p.box([0.155, 1.72, -4.32], [0.273, 0.18, 0.032], '#2867a1')
  p.box([0.155, 1.595, -4.316], [0.208, 0.029, 0.033], gold)
  for (const d of [-1, 1]) {
    p.box([1.172 * d, 2.06, -4.884], [0.113, 1.47, 0.133], frame)
    p.box([1.21 * d, 0.892, 0], [0.101, 1.2, 9.95], blue)
    p.box([1.214 * d, 2.81, 0], [0.104, 0.344, 9.97], frame)
    p.box([0.777 * d, 2.923, 0], [0.17, 0.046, 9.86], '#f7f4df')
    p.tube([d * 0.51, 2.568, -3.21], [d * 0.51, 2.568, 4.637], 0.027, gold)
    for (let j = 0; j < 7; j++) {
      p.box([1.211 * d, 2.08, -4.9 + j * 1.392], [0.105, 1.26, 0.109], frame)
      if (j < 1) continue
      const z = -3 + j * 1.064
      p.box([d * 0.818, 0.756, z], [0.606, 0.19, 0.604], '#2a5a89', 0.05)
      p.box([d * 0.818, 1.24, z + 0.261], [0.606, 0.863, 0.165], '#205378', 0.052, [0.094, 0, 0])
      p.box([d * 0.818, 1.644, z + 0.315], [0.489, 0.149, 0.177], gold, 0.04)
      p.tube([d * 0.51, 0.46, z], [d * 0.51, 2.568, z], 0.024, gold)
    }
  }
  p.box([0, 1.68, 4.913], [2.47, 2.55, 0.119], blue)
  p.mesh(root)
  return root
}

export class BusView {
  private readonly cab = cabin()
  readonly body = new T.Group()
  readonly wheels: T.Group[] = []
  private heading = 0
  constructor(
    readonly trip: Shuttle,
    scene: T.Scene
  ) {
    const p = new Part(),
      v = this.body
    p.box([0, 1.48, 0], [2.44, 2.28, 9.96], blue, 0.17)
    p.box([0, 2.15, 0], [2.49, 1.53, 10.03], frame, 0.145)
    p.box([0, 2.976, 0], [2.48, 0.27, 10.036], pearl, 0.116)
    p.box([0, 1.36, 0], [2.49, 0.13, 10.06], gold, 0.03)
    p.box([0, 3.111, 0.56], [1.89, 0.16, 5.88], chrome, 0.065)
    for (let i = 0; i < 2; i++) {
      p.box([0, 3.225, -0.94 + 2.48 * i], [1.75, 0.137, 2.11], pearl)
      for (let j = 0; j < 9; j++)
        p.box([0.4, 3.298, -1.6 + 2.48 * i + 0.148 * j], [0.57, 0.015, 0.065], chrome, 0)
    }
    for (const d of [-1, 1]) {
      p.box([0.595 * d, 1.944, -5.01], [1.125, 1.37, 0.052], glass, 0.025)
      p.box([0, 0.42, 5.017 * d], [2.49, 0.23, 0.15], frame, 0.055)
      for (const signX of [-1, 1]) {
        p.box([0.949 * signX, 0.95, d * 5], [0.41, 0.23, 0.085], d === 1 ? '#db4938' : '#fbfad8', 0.032)
        p.box([0.949 * signX, 0.72, d * 5], [0.32, 0.101, 0.085], gold)
        p.box([0.92 * signX, 2.982, d * 5.015], [0.18, 0.081, 0.045], d === 1 ? '#ff5843' : gold)
      }
      p.box([1.375 * d, 2.53, -4.77], [0.336, 0.066, 0.066], frame)
      p.box([1.53 * d, 2.291, -4.77], [0.1, 0.525, 0.196], frame)
      for (let j = 0; j < 7; j++) {
        const door = d === 1 && (j === 0 || j === 4)
        const z = (j - 3) * 1.375
        p.box([1.244 * d, door ? 1.545 : 2.121, z], [0.049, door ? 2.199 : 1.133, 1.259], glass, 0.03)
        p.box([1.271 * d, 2.3, z], [0.031, 0.053, 1.28], frame, 0)
        p.box([1.27 * d, 2.508, z], [0.012, 0.314, 1.212], '#446479', 0)
        if (door) p.box([1.282 * d, 1.57, z], [0.06, 2.23, 0.11], frame)
        else p.box([1.222 * d, 0.57, z], [0.026, 0.066, 1.126], gold)
      }
      sign(v, [1.24 * d, 0.977, -1.01], 2.91, 0.5, (d * Math.PI) / 2, 'UC IRVINE')
      for (const z of [-2.91, 3.31]) {
        const wheel = new T.Group(),
          tire = new Part()
        tire.tube([-0.129, 0, 0], [0.129, 0, 0], 0.47, frame, 0.47, 24)
        tire.tube([0.129 * d, 0, 0], [0.151 * d, 0, 0], 0.281, chrome, 0.281, 22)
        for (let j = 0; j < 6; j++) {
          const y = 0.191 * Math.sin((j * Math.PI) / 3),
            u = 0.191 * Math.cos((j * Math.PI) / 3)
          tire.tube([0.151 * d, y, u], [0.164 * d, y, u], 0.039, frame)
        }
        tire.mesh(wheel)
        wheel.position.set(1.155 * d, 0.47, z)
        this.wheels.push(wheel)
        v.add(wheel)
      }
    }
    p.box([0, 2.113, 5.016], [2.25, 1.16, 0.054], glass, 0.031)
    p.box([0, 2.28, 5.047], [1.94, 0.423, 0.032], frame, 0)
    for (let i = 0; i < 5; i++) p.box([0, 0.68 + i * 0.111, 4.991], [1.204, 0.049, 0.044], frame, 0)
    p.box([0, 0.441, 5.105], [0.41, 0.157, 0.032], gold)
    sign(v, [0, 2.28, 5.068], 1.93, 0.354, 0, 'CAMPUS LOOP', true)
    sign(v, [0, 2.774, -5.05], 2.09, 0.332, Math.PI, 'CAMPUS LOOP', true)
    p.mesh(v)
    // Contact shading moves with the tires without entering the static shadow map.
    const pad = canvas(96),
      shade = pad.createRadialGradient(48, 48, 8, 48, 48, 48)
    shade.addColorStop(0, '#081b2bb5')
    shade.addColorStop(0.62, '#061b2e93')
    shade.addColorStop(1, '#071b2b00')
    pad.fillStyle = shade
    pad.fillRect(0, 0, 96, 96)
    const shadow = new T.Mesh(
      new T.PlaneGeometry(4.53, 15.08),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(pad.canvas),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    )
    shadow.position.y = 0.056
    shadow.rotation.x = -Math.PI / 2
    v.add(shadow)
    v.name = 'Campus shuttle'
    scene.add(v, this.cab)
    this.cab.visible = false
    const poles = new Batch()
    for (const { place } of trip.stops) {
      const { x, z } = place,
        h = trip.guide.world.ground(x, z)
      poles.cylinder(x, h - 0.15, z, 0.035, 2.66, chrome, 7)
      poles.box(x, h + 2.47, z, 0.66, 0.79, 0.104, blue)
      poles.box(x, h + 2.78, z, 0.672, 0.14, 0.11, gold)
      for (const side of [-1, 1]) {
        poles.box(x, h + 2.374, z + side * 0.054, 0.4, 0.306, 0.024, pearl)
        poles.box(x, h + 2.43, z + side * 0.068, 0.316, 0.149, 0.021, blue)
      }
    }
    scene.add(poles.mesh(new T.MeshLambertMaterial({ vertexColors: true }), true, true))
    this.position()
  }
  private position() {
    const { x, y, z, yaw, slope } = this.trip.pose
    this.body.position.set(x, y, z)
    this.body.rotation.set(slope, -yaw, 0, 'YXZ')
    for (const wheel of this.wheels) wheel.rotation.x = -this.trip.at / 0.47
    return yaw
  }
  board(m: Motion, index: number) {
    this.trip.board(index)
    this.heading = this.position()
    m.teleport({ ...this.trip.pose, mode: 'walk', pitch: 0.144 })
    this.align(m)
  }
  private align(m: Motion) {
    const { x, y, z } = this.body.position
    m.x = x
    m.y = y
    m.z = z
    m.facing = this.heading
    m.speed = this.trip.paused ? 0 : this.trip.speed
  }
  leave() {
    const stop = this.trip.leave()
    this.position()
    this.body.visible = true
    this.cab.visible = false
    return stop
  }
  advance(m: Motion, input: Input, dt: number) {
    if (input.turn || input.tilt) m.look(input.turn * dt * 1.74, input.tilt * dt * 1.12)
    const event = this.trip.update(dt, input.fast)
    const yaw = this.position()
    m.yaw += deltaAngle(this.heading, yaw)
    this.heading = yaw
    this.align(m)
    return event
  }
  camera(m: Motion, camera: T.PerspectiveCamera) {
    const { x, y, z } = m
    const cab = m.first || m.photo
    this.body.visible = !cab
    this.cab.visible = m.first && !m.photo
    this.cab.position.copy(this.body.position)
    this.cab.quaternion.copy(this.body.quaternion)
    m.avatar.root.visible = false
    camera.fov = (cab && !m.photo ? 77 : camera.aspect < 1 ? 72 : 60) / m.zoom
    camera.near = 0.11
    camera.updateProjectionMatrix()
    const tilt = clamp(m.pitch, cab ? -0.79 : -0.082, cab ? 0.77 : 0.81)
    camera.rotation.set(-tilt, -m.yaw, 0, 'YXZ')
    if (cab) {
      camera.position.set(-0.525, 2.157, -3.425).applyQuaternion(this.body.quaternion).add(this.body.position)
    } else {
      const back = (camera.aspect < 1 ? 14.1 : 12.7) * Math.cos(tilt)
      const chase = fromAngle(m.yaw + 0.257)
      camera.rotation.y = -m.yaw - 0.257
      const cx = x - chase.x * back,
        cz = z - chase.z * back
      const road = m.world.ground(cx, cz),
        deck = m.world.deck(cx, cz)
      const ceiling = deck > road + 2.01 ? deck - 0.95 : Infinity
      const h = Math.max(road + 1.6, y + 2.64 + back * Math.tan(tilt))
      camera.position.set(cx, Math.min(h, ceiling), cz)
    }
    camera.updateMatrixWorld()
  }
}
