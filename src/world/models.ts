import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { type XYZ } from './mesh'
import { TAU } from './campus'

export const blue = '#166bb6',
  navy = '#113667',
  yellow = '#ffbd23',
  cream = '#ffefd0',
  ink = '#1f2536'
const colorMat = new T.MeshLambertMaterial({ vertexColors: true })
// Rigid parts of articulated models are combined before animation.
export class Part {
  private shapes: T.BufferGeometry[] = []
  add(g: T.BufferGeometry, p: XYZ, c: string, rotation: XYZ = [0, 0, 0]) {
    // Retain shared sphere and tube vertices through merging. Rounded boxes
    // have a flat triangle list, so give those an explicit compatible index.
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    g.deleteAttribute('uv')
    g.rotateX(rotation[0])
    g.rotateY(rotation[1])
    g.rotateZ(rotation[2])
    g.translate(...p)
    const v = g.getAttribute('position'),
      color = new T.Color(c),
      colors = new Float32Array(v.count * 3)
    for (let i = 0; i < v.count; i++) color.toArray(colors, i * 3)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    this.shapes.push(g)
    return this
  }
  ball(p: XYZ, r: XYZ, c: string, rotation?: XYZ, sub = 14) {
    return this.add(
      new T.SphereGeometry(1, sub, Math.max(6, Math.floor(sub * 0.75))).scale(...r),
      p,
      c,
      rotation
    )
  }
  box(p: XYZ, d: XYZ, c: string, round = 0.02, rot?: XYZ) {
    return this.add(
      round ? new RoundedBoxGeometry(...d, round > 0.07 ? 2 : 1, round) : new T.BoxGeometry(...d),
      p,
      c,
      rot
    )
  }
  tube(a: XYZ, b: XYZ, r: number, c: string, r2 = r, n = 8) {
    const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const g = new T.CylinderGeometry(r2, r, v.length(), n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()))
    return this.add(g, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], c)
  }
  hoop(p: XYZ, r: number, w: number, c: string, rotation: XYZ = [0, 0, 0], s = 36) {
    return this.add(new T.TorusGeometry(r, w, 8, s), p, c, rotation)
  }
  // A stack of elliptical cross sections. The centre and the aspect ratio
  // can move independently, e.g. from the heel to the toe of a trainer.
  profile(
    rows: [height: number, rx: number, rz: number, offsetZ?: number, offsetX?: number][],
    tint: string,
    n = 12,
    power = 1,
    crease = 0
  ) {
    const positions: number[] = []
    const indices: number[] = []
    const section = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), power)
    for (let j = 0; j < rows.length; j++) {
      const [y, w, d, z = 0, x = 0] = rows[j]
      for (let i = 0; i < n; i++) {
        const a = (TAU * i) / n
        const b = 1 + crease * (0.59 * Math.sin(5 * a + j * 0.67) + 0.41 * Math.cos(3 * a - j * 0.951))
        positions.push(x + w * b * section(Math.cos(a)), y, z + d * b * section(Math.sin(a)))
        if (j) {
          const u = (j - 1) * n + i,
            v = (j - 1) * n + ((i + 1) % n)
          indices.push(u, u + n, v, v, u + n, v + n)
        }
      }
    }
    const end = (rows.length - 1) * n
    for (let i = 1; i < n - 1; i++) indices.push(0, i, i + 1, end, end + i + 1, end + i)
    const shell = new T.BufferGeometry()
    shell.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    shell.setIndex(indices)
    shell.computeVertexNormals()
    return this.add(shell, [0, 0, 0], tint)
  }
  geometry() {
    const geometry = mergeGeometries(this.shapes)!
    this.shapes.forEach((g) => g.dispose())
    this.shapes = []
    return geometry
  }
  mesh(parent: T.Object3D, p: XYZ = [0, 0, 0], mat: T.Material = colorMat) {
    const mesh = new T.Mesh(this.geometry(), mat)
    mesh.position.set(...p)
    mesh.castShadow = false
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
}

export function bicycle(parent: T.Group) {
  const wheels: T.Mesh[] = []
  const metal = '#d1d8dc',
    rubber = '#242a36',
    frame = '#ffb321'
  const bike = new T.Group()
  const p = new Part()
  for (const z of [-0.58, 0.58]) {
    const wheel = new Part()
    wheel.hoop([0, 0, 0], 0.326, 0.039, rubber, [0, Math.PI / 2, 0])
    wheel.hoop([0, 0, 0], 0.293, 0.011, metal, [0, Math.PI / 2, 0])
    for (let j = 0; j < 14; j++)
      wheel.tube(
        [0, 0, 0],
        [0, 0.3 * Math.cos((j * TAU) / 14), 0.3 * Math.sin((j * TAU) / 14)],
        0.0045,
        metal,
        0.0045,
        4
      )
    wheel.tube([-0.075, 0, 0], [0.075, 0, 0], 0.038, rubber)
    wheels.push(wheel.mesh(bike, [0, 0.365, z]))
  }
  const a: XYZ = [0, 0.365, 0.58],
    b: XYZ = [0, 0.365, 0.04],
    s: XYZ = [0, 0.888, 0.177],
    m: XYZ = [0, 0.88, -0.438],
    f: XYZ = [0, 0.365, -0.58]
  for (const [u, v] of [
    [b, s],
    [b, m],
    [m, s],
    [m, f],
    [a, s],
    [a, b],
  ])
    p.tube(u, v, 0.033, frame)
  p.tube([0, 0.81, 0.17], [0, 0.97, 0.195], 0.035, metal)
  p.ball([0, 0.966, 0.22], [0.159, 0.067, 0.19], ink)
  p.tube([0, 0.82, -0.463], [0, 1.112, -0.39], 0.031, metal)
  p.tube([-0.359, 1.105, -0.4], [0.359, 1.105, -0.4], 0.022, metal)
  for (const d of [-1, 1]) {
    p.tube([d * 0.265, 1.105, -0.4], [d * 0.37, 1.105, -0.4], 0.034, rubber)
    p.tube([d * 0.08, 0.365, 0.58], [d * 0.08, 0.37, 0.023], 0.014, ink)
    p.tube([d * 0.08, 0.37, 0.03], [d * 0.08, 0.425, 0.58], 0.009, rubber)
    p.tube([d * 0.08, 0.365, -0.58], [d * 0.035, 0.66, -0.49], 0.023, frame)
  }
  p.tube([0, 0.905, 0.14], [0, 0.77, 0.5], 0.018, zinc)
  p.box([0, 0.77, 0.505], [0.105, 0.07, 0.063], '#ee4330')
  p.mesh(bike)
  const crank = new Part()
  crank.hoop([0.08, 0, 0], 0.108, 0.021, rubber, [0, Math.PI / 2, 0])
  for (const d of [-1, 1]) {
    crank.tube([0.102 * d, 0, 0], [0.102 * d, d * 0.158, 0], 0.02, metal)
    crank.box([0.154 * d, d * 0.158, 0], [0.137, 0.041, 0.072], rubber, 0.008)
  }
  const pedal = crank.mesh(bike, b)
  parent.add(bike)
  return { bike, wheels, pedal }
}
const zinc = '#a4a9af'
export function utilityCart() {
  const group = new T.Group(),
    p = new Part()
  const shell = '#fadd87',
    trim = '#f2ab2a',
    navy = '#174476',
    seat = '#24364a'
  p.box([0, 0.38, 0], [1.42, 0.25, 2.43], seat, 0.06)
  p.box([0, 0.65, -0.91], [1.49, 0.56, 0.69], navy, 0.135)
  p.box([0, 0.65, 0.9], [1.55, 0.6, 0.68], navy, 0.14)
  p.box([0, 0.51, 0.13], [1.45, 0.074, 1.1], shell)
  p.box([0, 0.74, 0.215], [1.3, 0.27, 0.61], seat, 0.1)
  p.box([0, 1.04, 0.45], [1.3, 0.55, 0.154], seat, 0.12, [-0.08, 0, 0])
  p.box([0, 2.04, 0], [1.64, 0.147, 2.41], trim, 0.069)
  p.box([0, 2.128, 0], [1.39, 0.04, 2.08], shell)
  p.tube([0, 0.55, -0.83], [0, 1.06, -0.49], 0.032, ink)
  p.hoop([0, 1.06, -0.49], 0.2, 0.025, ink, [0.67, 0, 0])
  for (const d of [-1, 1]) {
    p.tube([d * 0.67, 0.88, 0.85], [d * 0.67, 2, 0.85], 0.034, seat)
    p.tube([d * 0.67, 0.87, -1.15], [d * 0.67, 2, -0.9], 0.034, seat)
    p.box([d * 0.499, 0.712, -1.26], [0.348, 0.123, 0.078], '#fff0bb')
    p.box([d * 0.57, 0.718, 1.23], [0.236, 0.144, 0.078], '#f54635')
    p.box([d * 0.67, 1.03, 0.233], [0.063, 0.062, 0.61], zinc)
    for (const z of [-0.822, 0.83]) {
      p.tube([d * 0.55, 0.294, z], [d * 0.79, 0.294, z], 0.292, ink, 0.292, 22)
      p.tube([d * 0.791, 0.294, z], [d * 0.807, 0.294, z], 0.155, zinc, 0.155, 18)
    }
  }
  p.box([0, 0.59, 1.24], [0.472, 0.16, 0.064], trim)
  p.box([0, 0.41, 1.28], [1.35, 0.132, 0.163], ink)
  p.mesh(group)
  return group
}
