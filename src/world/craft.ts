import * as T from 'three'
import { Batch, local, type XYZ, type Tint, shade, GLASS, LIGHT, TILES } from './mesh'
import { canvas } from './paint'

export type Placement = (u: number, h: number, v: number) => XYZ
export function placement(x: number, y: number, z: number, theta: number): Placement {
  const f = local(x, z, theta)
  return (u, h, v) => {
    const [px, pz] = f(u, v)
    return [px, y + h, pz]
  }
}

export class Inscriptions {
  private items: {
    pose: XYZ
    theta: number
    text: string
    width: number
    height: number
    ink: string
    tilt: number
    roll: number
    grade: number
  }[] = []
  put(pose: XYZ, theta: number, text: string, width: number, height: number, ink = '#263847', tilt = 0, roll = 0, grade = 0) {
    this.items.push({ pose, theta, text, width, height, ink, tilt, roll, grade })
  }
  mesh() {
    const length = this.items.length,
      columns = 3,
      rows = Math.ceil(length / columns)
    const w = 1024,
      h = Math.min(192, Math.floor(4096 / rows)),
      c = canvas(w * columns, h * rows)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const points: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    for (let i = 0; i < length; i++) {
      const { pose, theta, text, width, height, ink, tilt, roll, grade } = this.items[i]
      const col = i % columns,
        row = Math.floor(i / columns)
      c.save()
      c.font = '700 ' + Math.round(h * 0.91) + 'px "Manrope Variable", sans-serif'
      c.fillStyle = ink
      c.translate((col + 0.5) * w, (row + 0.492) * h)
      const fit = (w - 12) / Math.max(1, c.measureText(text).width)
      c.scale(fit, 1)
      c.fillText(text, 0, 0)
      c.restore()
      const f = placement(...pose, theta)
      for (const [x, y] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const u=(x-.5)*width,h=(y-.5)*height
        const a=u*Math.cos(roll)-h*Math.sin(roll),b=u*Math.sin(roll)+h*Math.cos(roll)
        points.push(...f(a,b*Math.cos(tilt)+a*grade,-b*Math.sin(tilt)))
        uv.push((col + 0.005 + 0.99 * x) / columns, 1 - (row + 0.975 - 0.95 * y) / rows)
      }
      const k = i * 4
      indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    const g = new T.BufferGeometry()
    g.setIndex(indices)
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    const map = new T.CanvasTexture(c.canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const labels = new T.Mesh(
      g,
      new T.MeshLambertMaterial({ map, transparent:true, depthWrite:false, alphaTest:.018, polygonOffset:true, polygonOffsetFactor:-1 })
    )
    labels.name = 'Building lettering'
    labels.receiveShadow = true
    return labels
  }
}

// A sequence of rectangular sections with variable depth and width forms
// the flares and reveals of the precast concrete piers.
export function pier(
  g: Batch,
  f: Placement,
  x: number,
  profile: [height: number, width: number, back: number, front: number][],
  tint: Tint
) {
  let last: XYZ[] | undefined
  for (const [y, w, a, b] of profile) {
    const l = x - w / 2,
      r = x + w / 2
    const row = [f(l, y, b), f(r, y, b), f(r, y, a), f(l, y, a)]
    if (last) {
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        g.quad(last[i], last[j], row[j], row[i], i === 2 ? shade(tint, 0.67) : tint)
      }
    } else g.quad(row[3], row[2], row[1], row[0], shade(tint, 0.67))
    last = row
  }
  if (last) g.quad(last[0], last[1], last[2], last[3], tint)
}

export function lobby(
  g: Batch,
  at: Placement,
  theta: number,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  count: number
) {
  const center = at(x, y, z)
  const f = g.frame(...center, theta)
  const unit = width / count
  const metal = '#3b484b'
  f(0, height * 0.5, 0, width, height, 0.115, '#426071', GLASS, count)
  for (let i = 0; i <= count; i++) {
    const u = -width * 0.5 + i * unit
    f(u, height * 0.5, 0.087, 0.071, height, 0.092, metal)
    if (i === count) continue
    f(u + unit * 0.5, 0.11, 0.083, unit - 0.08, 0.193, 0.049, '#969b96')
    f(u + unit * 0.5, height - 0.071, 0.086, unit - 0.077, 0.082, 0.058, metal)
    const latch = u + (i % 2 ? 0.16 : unit - 0.16)
    f(latch, 1.051, 0.178, 0.024, 0.56, 0.032, '#cbc5b6')
    for (const h of [0.82, 1.29]) f(latch, h, 0.139, 0.035, 0.034, 0.096, metal)
  }
  f(0, height, 0.082, width + 0.08, 0.099, 0.19, metal)
  f(0, 0.038, 0.14, width + 0.21, 0.073, 0.36, '#a8a397')
  for (let j = 0; j < 2; j++)
    f(width * (j - 0.5) * 0.85, height - 0.105, 0.137, 0.227, 0.026, 0.061, '#fff2dc', LIGHT)
}

export function parapet(
  g: Batch,
  f: Placement,
  theta: number,
  start: number,
  end: number,
  balcony: number,
  front: number,
  height = 1.03
) {
  const n = Math.max(1, Math.round((end - start) / 1.63))
  const step = (end - start) / n
  const p = f(0.5 * (start + end), balcony, front)
  const b = g.frame(...p, theta),
    bone = '#eee7db'
  b(0, height * 0.275, 0, end - start, height * 0.55, 0.21, bone)
  b(0, height - 0.08, 0, end - start, 0.16, 0.25, bone)
  for (let i = 0; i <= n; i++) {
    b((i - n * 0.5) * step, height * 0.716, 0, 0.162, height * 0.376, 0.212, bone)
  }
}
export function decking(g: Batch, center: XYZ, theta: number, width: number, depth: number) {
  const b = g.frame(...center, theta)
  b(0, -0.259, 0, width, 0.496, depth, '#dedbd2')
  b(0, -0.014, 0, width - 0.24, 0.029, depth - 0.24, '#ae6650', TILES)
  b(0, -0.46, 0, width + 0.085, 0.09, depth + 0.085, '#e2ddd2')
}
