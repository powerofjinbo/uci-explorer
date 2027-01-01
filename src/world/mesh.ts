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
  UPLIT = 21,
  READING_GLASS = 22,
  PRECAST = 23,
  MASONRY = 24,
  MEMBRANE = 25,
  ALUMINUM = 26,
  FORMED = 27,
  SOLDIERS = 28,
  TERRAZZO = 29,
  SAIL = 30,
  SANDSTONE = 31,
  STANDING_SEAM = 32,
  INLAY = 33,
  GRANITE = 34,
  COATED_GLASS = 35,
  ROSE_STONE = 36,
  CERAMIC = 37,
  COMPASS = 38,
  TERRACOTTA = 39,
  ALLOY_SCREEN = 40,
  BOND = 41,
  TILE_BASE = 42,
  WET_STONE = 43,
  EXPOSED = 44,
  PLAZA_PAVING = 45,
  HALL_PAVING = 46,
  SANDED = 47,
  TIED_PANEL = 48,
  DICHROIC = 49,
  GATEWAY_PAVING = 50,
  MOWN = 51,
  BUFF_BLOCK = 52,
  CHECK_TILE = 53,
  TERRACE_PAVING = 54,
  PERFORATED_STEEL = 55,
  AGED_BRONZE = 56,
  DISPLAY_GLASS = 57,
  CURVED_BLOCK = 58,
  PLINTH_BLOCK = 59,
  HALL_GLASS = 60,
  GLAZED_BRICK = 61,
  STUDY_GLASS = 62,
  ASPHALT = 63,
  RING_PANEL = 64,
  BURNISHED = 65,
  SMOKED_GLASS = 66,
  RAIL_GLASS = 67,
  LECTURE_PAVING = 68,
  FORK_PAVING = 69,
  LAB_PAVING = 70,
  ARTS_PAVING = 71,
  GLASS_BLOCK = 72,
  CYCLE_PATH = 73,
  GROUND_COVER = 74,
  CLIPPED_HEDGE = 75,
  RIVER_GRAVEL = 76,
  STACK_BRICK = 77
// Build directly in single-precision pages. A large plaza can contain over
// half a million vertices. Growing twelve arrays of JS numbers in parallel
// would keep old allocations alive at the same time as the WebGL buffers.
class Vertices {
  readonly pos: Float32Array
  readonly normals: Float32Array
  readonly col: Float32Array
  readonly uv: Float32Array
  readonly surface: Uint8Array
  count = 0
  constructor(readonly capacity: number) {
    const o = 4 * capacity
    const buffer = new ArrayBuffer(45 * capacity)
    this.pos = new Float32Array(buffer, 0, 3 * capacity)
    this.normals = new Float32Array(buffer, 3 * o, 3 * capacity)
    this.col = new Float32Array(buffer, 6 * o, 3 * capacity)
    this.uv = new Float32Array(buffer, 9 * o, 2 * capacity)
    this.surface = new Uint8Array(buffer, 11 * o, capacity)
  }
}
const facesPerPage = 8192

// A district shares one geometry and one material, including roof fixtures
// and window panels. Surface codes select finishes without extra draw calls.
export class Batch {
  private vertices: Vertices[] = []
  private page?: Vertices
  private elements: Uint32Array[] = []
  private element?: Uint32Array
  private used = 0
  private completed = 0
  private size = 0

  private attribute(key: 'pos' | 'normals' | 'col' | 'uv', components: number) {
    const result = new Float32Array(this.size * components)
    let cursor = 0
    for (const block of this.vertices) {
      const n = block.count * components
      result.set(block[key].subarray(0, n), cursor)
      cursor += n
    }
    return result
  }
  get pos() {
    return this.attribute('pos', 3)
  }
  get col() {
    return this.attribute('col', 3)
  }
  get normals() {
    return this.attribute('normals', 3)
  }
  get uv() {
    return this.attribute('uv', 2)
  }
  // Replace coordinates on the last emitted face or pair of faces,
  // including the unlikely case where a slab straddles two pages.
  mapUV(...values: number[]) {
    if (values.length % 2 || values.length > 2 * this.size) throw RangeError('Invalid texture coordinates')
    let cursor = values.length
    for (let at = this.vertices.length - 1; cursor > 0; at--) {
      const v = this.vertices[at]
      const n = Math.min(v.count * 2, cursor)
      v.uv.set(values.slice(cursor - n, cursor), 2 * v.count - n)
      cursor -= n
    }
  }
  get surface() {
    const result = new Uint8Array(this.size)
    let cursor = 0
    for (const block of this.vertices) {
      result.set(block.surface.subarray(0, block.count), cursor)
      cursor += block.count
    }
    return result
  }
  get idx() {
    const total = this.used + this.completed
    // 65535 is the primitive restart value for 16-bit element arrays.
    const result = this.size <= 65535 ? new Uint16Array(total) : new Uint32Array(total)
    let at = 0
    for (const page of this.elements) {
      result.set(page === this.element ? page.subarray(0, this.used) : page, at)
      at += page.length
    }
    return result
  }
  private pushFace(a: number, b: number, c: number) {
    if (!this.element || this.used === this.element.length) {
      this.element = new Uint32Array((this.element ? facesPerPage : 256) * 3)
      this.elements.push(this.element)
      this.completed += this.used
      this.used = 0
    }
    const v = this.element,
      i = this.used
    v[i] = a
    v[i + 1] = b
    v[i + 2] = c
    this.used = i + 3
  }
  vertex(p: XYZ, n: T.Vector3, c: T.Color, u: number, v: number, m: number, k = 1) {
    if (!this.page || this.page.count === this.page.capacity) {
      this.page = new Vertices(this.page ? 8192 : 512)
      this.vertices.push(this.page)
    }
    const block = this.page,
      i = block.count++,
      j = i * 3
    block.pos[j] = p[0]
    block.pos[j + 1] = p[1]
    block.pos[j + 2] = p[2]
    block.normals[j] = n.x
    block.normals[j + 1] = n.y
    block.normals[j + 2] = n.z
    block.col[j] = c.r * k
    block.col[j + 1] = c.g * k
    block.col[j + 2] = c.b * k
    block.uv[2 * i] = u
    block.uv[2 * i + 1] = v
    block.surface[i] = m
    this.size++
  }
  // Shared vertices along closed cross sections. A dense relief with
  // continuous normals needs only one attribute sample per ring point.
  rings(rows:{p:XYZ;n:XYZ;k:number}[][],tint:Tint,finish:number) {
    const base=this.size,col=color(tint),width=rows[0].length
    for(let i=0;i<rows.length;i++){
      for(let j=0;j<width;j++){
        const {p,n,k}=rows[i][j]
        this.vertex(p,normal.set(...n),col,p[0]+p[2]*.373,p[1]+p[2]*.288,finish,k)
        if(i===0)continue
        const a=base+(i-1)*width,b=a+(j+1)%width
        this.pushFace(a+j,b,b+width)
        this.pushFace(a+j,b+width,a+j+width)
      }
    }
  }
  smoothTri(points:[XYZ,XYZ,XYZ],normals:[XYZ,XYZ,XYZ],tint:Tint,finish:number) {
    const base=this.size,col=color(tint)
    for(let i=0;i<3;i++){
      const p=points[i]
      this.vertex(p,normal.set(...normals[i]),col,p[0],p[2],finish)
    }
    this.pushFace(base,base+1,base+2)
  }
  // Smooth cast surfaces keep a distinct tangent normal at each
  // corner. Their face indexing matches the architectural light baker.
  smoothPanel(points:XYZ[],normals:XYZ[],tint:Tint,finish:number,u:number,v:number,du:number,dv:number) {
    const base=this.size
    for(let i=0;i<4;i++){
      this.vertex(points[i],normal.set(...normals[i]),color(tint),
        i>1?u+du:u,i===1||i===2?v+dv:v,finish)
    }
    this.pushFace(base,base+1,base+2)
    this.pushFace(base,base+2,base+3)
  }
  // inset preserves parallel tile courses on a trapezoidal hipped roof.
  quad(a: XYZ, b: XYZ, c: XYZ, d: XYZ, tint: Tint, mat = 0, u = 1, v = 1, ao = 1, inset = 0) {
    const n = normal
      .set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      .cross(other.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]))
      .normalize()
    const base = this.size,
      col = color(tint)
    // Plaza paving is measured along the actual rotated slab, not the world axes.
    if (mat === TILES || mat === AGGREGATE || mat === CONCRETE) {
      u = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])
      v = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    }
    // Each detached window carries the origin of its bay. Integer offsets
    // keep the glass mask aligned and let blinds and lights vary per pane.
    const du = mat === GLASS || mat === READING_GLASS || mat === DISPLAY_GLASS || mat === HALL_GLASS || mat === STUDY_GLASS ? Math.floor((a[0] * n.z - a[2] * n.x) * 1.54) % 71 : 0
    const dv = mat === GLASS || mat === READING_GLASS || mat === DISPLAY_GLASS || mat === HALL_GLASS || mat === STUDY_GLASS ? Math.floor(a[1] * 1.73) % 79 : 0
    this.vertex(a, n, col, du, dv, mat, ao)
    this.vertex(b, n, col, du + inset, v + dv, mat)
    this.vertex(c, n, col, u + du - inset, v + dv, mat)
    this.vertex(d, n, col, u + du, dv, mat, ao)
    this.pushFace(base, base + 1, base + 2)
    this.pushFace(base, base + 2, base + 3)
  }
  tri(a: XYZ, b: XYZ, c: XYZ, tint: Tint, mat = 0) {
    const n = normal
      .set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      .cross(other.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]))
      .normalize()
    const base = this.size,
      col = color(tint)
    for (const p of [a, b, c]) this.vertex(p, n, col, p[0], p[2], mat)
    this.pushFace(base, base + 1, base + 2)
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
    // Untiled rectangular members reserve the negative unit square. The
    // finish shader recovers the physical axes of each face and rounds
    // exposed arrises without splitting the skylight charts or glass UVs.
    const rounded = m === WALL || m === SANDSTONE || m === FORMED || m === ALUMINUM || m === BOND || m === TILE_BASE || m === BUFF_BLOCK || m === PLINTH_BLOCK || m === GLAZED_BRICK
    const xTile = rounded ? -1 : n
    const zTile = rounded ? -1 : Math.max(1, Math.round((d / w) * n))
    const yTile = rounded ? -1 : rows
    this.wall(...a, ...b, lo, hi, c, m, xTile, yTile)
    this.wall(...b, ...e, lo, hi, c, m, zTile, yTile)
    this.wall(...e, ...g, lo, hi, c, m, xTile, yTile)
    this.wall(...g, ...a, lo, hi, c, m, zTile, yTile)
    this.quad(
      u(a, hi),
      u(g, hi),
      u(e, hi),
      u(b, hi),
      c,
      m === SOLAR || m >= 10 || m === ROOF || m === LIGHT ? m : 0,
      rounded ? -1 : w / 1.06,
      rounded ? -1 : d / 1.8
    )
    if (base) this.quad(u(a, lo), u(b, lo), u(e, lo), u(g, lo), shade(c, 0.66), 0, rounded ? -1 : 1, rounded ? -1 : 1)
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
      base = this.size
    for (const v of list) this.vertex([v.x, y, v.y], normal.set(0, 1, 0), color(c), v.x, v.y, m)
    for (const [a, b, c] of faces) this.pushFace(base + c, base + b, base + a)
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
  geo(indexed = true) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.BufferAttribute(this.col, 3))
    g.setAttribute('uv', new T.BufferAttribute(this.uv, 2))
    g.setAttribute('finish', new T.BufferAttribute(this.surface, 1))
    if (indexed) {
      g.setIndex(new T.BufferAttribute(this.idx, 1))
      g.computeBoundingSphere()
    }
    return g
  }
  mesh(material: T.Material, cast = true, receive = true) {
    const m = new T.Mesh(this.geo(), material)
    m.castShadow = cast
    m.receiveShadow = receive
    return m
  }
}
