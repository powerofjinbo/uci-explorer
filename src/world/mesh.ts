import * as T from 'three'
import { TAU } from './campus'

export type XYZ = [number, number, number]
export type Tint = string | T.Color
const colors = new Map<string, T.Color>()
function color(c: Tint) {
  if (typeof c !== 'string') return c
  let v = colors.get(c)
  if (!v) {
    v = new T.Color(c)
    colors.set(c, v)
  }
  return v
}
export const shade = (c: Tint, k: number) => color(c).clone().multiplyScalar(k)
export function local(x: number, z: number, theta: number) {
  const c = Math.cos(theta),
    s = Math.sin(theta)
  return (u: number, v: number): [number, number] => [x + u * c - v * s, z + v * c + u * s]
}
const normal = new T.Vector3(),
  other = new T.Vector3()

export const WALL = 0,
  GLASS = 1,
  WINDOWS = 2,
  LOUVER = 3,
  SOLAR = 4,
  BRICK = 5,
  ROOF = 6,
  CLAD = 7,
  LIGHT = 8,
  RIBS = 9,
  SLITS = 10,
  AGGREGATE = 11,
  WOOD = 12,
  TILES = 13,
  BRONZE = 14,
  MULCH = 15,
  CONCRETE = 16,
  POLISHED = 17,
  GLAZED_TILE = 18,
  PANTILES = 19,
  FOYER = 20,
  UPLIT = 21
// A district shares one geometry and one material, including roof fixtures
// and window panels. Surface codes select finishes without extra draw calls.
export class Batch {
  pos: number[] = []
  col: number[] = []
  normals: number[] = []
  uv: number[] = []
  surface: number[] = []
  idx: number[] = []
  vertex(p: XYZ, n: T.Vector3, c: T.Color, u: number, v: number, m: number, k = 1) {
    this.pos.push(...p)
    this.normals.push(n.x, n.y, n.z)
    this.col.push(c.r * k, c.g * k, c.b * k)
    this.uv.push(u, v)
    this.surface.push(m)
  }
  quad(a: XYZ, b: XYZ, c: XYZ, d: XYZ, tint: Tint, mat = 0, u = 1, v = 1, ao = 1) {
    const n = normal
      .set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      .cross(other.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]))
      .normalize()
    const base = this.pos.length / 3,
      col = color(tint)
    // Plaza paving is measured along the actual rotated slab, not the world axes.
    if (mat === TILES || mat === AGGREGATE || mat === CONCRETE) {
      u = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])
      v = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    }
    // Each detached window carries the origin of its bay. Integer offsets
    // keep the glass mask aligned and let blinds and lights vary per pane.
    const du = mat === GLASS ? Math.floor((a[0] * n.z - a[2] * n.x) * 1.54) % 71 : 0
    const dv = mat === GLASS ? Math.floor(a[1] * 1.73) % 79 : 0
    this.vertex(a, n, col, du, dv, mat, ao)
    this.vertex(b, n, col, du, v + dv, mat)
    this.vertex(c, n, col, u + du, v + dv, mat)
    this.vertex(d, n, col, u + du, dv, mat, ao)
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  tri(a: XYZ, b: XYZ, c: XYZ, tint: Tint, mat = 0) {
    const n = normal
      .set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      .cross(other.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]))
      .normalize()
    const base = this.pos.length / 3,
      col = color(tint)
    for (const p of [a, b, c]) this.vertex(p, n, col, p[0], p[2], mat)
    this.idx.push(base, base + 1, base + 2)
  }
  wall(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    y: number,
    top: number,
    c: Tint,
    m = 0,
    n = 1,
    rows = 1,
    ao = 0.8
  ) {
    this.quad([x1, y, z1], [x1, top, z1], [x2, top, z2], [x2, y, z2], c, m, n, rows, ao)
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Tint,
    theta = 0,
    m = 0,
    n = 1,
    rows = 1,
    base = true
  ) {
    const f = local(x, z, theta),
      a = f(-w / 2, -d / 2),
      b = f(w / 2, -d / 2),
      e = f(w / 2, d / 2),
      g = f(-w / 2, d / 2)
    const lo = y - h / 2,
      hi = y + h / 2,
      u = (p: number[], y: number): XYZ => [p[0], y, p[1]]
    this.wall(...a, ...b, lo, hi, c, m, n, rows)
    this.wall(...b, ...e, lo, hi, c, m, Math.max(1, Math.round((d / w) * n)), rows)
    this.wall(...e, ...g, lo, hi, c, m, n, rows)
    this.wall(...g, ...a, lo, hi, c, m, Math.max(1, Math.round((d / w) * n)), rows)
    this.quad(
      u(a, hi),
      u(g, hi),
      u(e, hi),
      u(b, hi),
      c,
      m === SOLAR || m >= 10 || m === ROOF || m === LIGHT ? m : 0,
      w / 1.06,
      d / 1.8
    )
    if (base) this.quad(u(a, lo), u(b, lo), u(e, lo), u(g, lo), shade(c, 0.66))
  }
  // A frame with local +z towards the observer and local +x to the right.
  frame(x: number, y: number, z: number, theta: number) {
    const f = local(x, z, theta)
    return (
      u: number,
      v: number,
      q: number,
      w: number,
      h: number,
      d: number,
      c: Tint,
      m = 0,
      n = 1,
      rows = 1,
      rot = 0
    ) => {
      const [a, b] = f(u, q)
      this.box(a, y + v, b, w, h, d, c, theta + rot, m, n, rows)
    }
  }
  cylinder(x: number, y: number, z: number, r: number, h: number, c: Tint, sides = 10, rt = r, m = 0) {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * TAU,
        b = ((i + 1) / sides) * TAU
      const at = (q: number, r: number, dy: number): XYZ => [x + r * Math.cos(q), y + dy, z + r * Math.sin(q)]
      this.quad(at(a, r, 0), at(a, rt, h), at(b, rt, h), at(b, r, 0), c, m, 1, 1, 0.7)
      if (rt > 0)
        this.tri([x, y + h, z], at(b, rt, h), at(a, rt, h), c, m === MULCH || m === POLISHED ? m : 0)
    }
  }
  rod(a: XYZ, b: XYZ, r: number, c: Tint, sides = 5, r2 = r) {
    const axis = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    const left = new T.Vector3(...((Math.abs(axis.y) > 0.95 ? [1, 0, 0] : [0, 1, 0]) as XYZ))
      .cross(axis)
      .normalize()
    const up = left.clone().cross(axis)
    function pos(i: number, p: XYZ, r: number): XYZ {
      const x = r * Math.cos((i * TAU) / sides),
        z = r * Math.sin((i * TAU) / sides)
      return [p[0] + x * left.x + z * up.x, p[1] + x * left.y + z * up.y, p[2] + x * left.z + z * up.z]
    }
    for (let i = 0; i < sides; i++)
      this.quad(pos(i, a, r), pos(i, b, r2), pos(i + 1, b, r2), pos(i + 1, a, r), c)
  }
  cap(p: number[], holes: number[][], y: number, c: Tint, m = 0) {
    const vecs = (p: number[]) =>
      Array.from({ length: p.length / 2 }, (_, i) => new T.Vector2(p[i * 2], p[i * 2 + 1]))
    const contour = vecs(p),
      cuts = holes.map(vecs)
    const faces = T.ShapeUtils.triangulateShape(contour, cuts)
    const list = [...contour, ...cuts.flat()],
      base = this.pos.length / 3
    for (const v of list) this.vertex([v.x, y, v.y], normal.set(0, 1, 0), color(c), v.x, v.y, m)
    for (const [a, b, c] of faces) this.idx.push(base + c, base + b, base + a)
  }
  shell(
    p: number[],
    holes: number[][],
    lo: number,
    hi: number,
    c: Tint,
    roof: Tint,
    m = 0,
    rows = 1,
    pitch = 3.25
  ) {
    for (const ring of [p, ...holes])
      for (let i = 0; i < ring.length; i += 2) {
        const j = (i + 2) % ring.length
        const l = Math.hypot(ring[j] - ring[i], ring[j + 1] - ring[i + 1])
        this.wall(
          ring[i],
          ring[i + 1],
          ring[j],
          ring[j + 1],
          lo,
          hi,
          c,
          l < 1.5 ? 0 : m,
          Math.max(1, Math.round(l / pitch)),
          rows,
          0.66
        )
      }
    this.cap(p, holes, hi, roof, ROOF)
  }
  geo() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('finish', new T.Uint8BufferAttribute(this.surface, 1))
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return g
  }
  mesh(material: T.Material, cast = true, receive = true) {
    const m = new T.Mesh(this.geo(), material)
    m.castShadow = cast
    m.receiveShadow = receive
    return m
  }
}
