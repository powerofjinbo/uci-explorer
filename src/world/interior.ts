import * as T from 'three'
import { Campus, pick, random, type Point, TAU, fromAngle } from './campus'
import type { Place } from '../content/guide'
import { roomFor, type RoomType } from '../content/rooms'
import { Batch, local, type XYZ } from './mesh'
import { canvas } from './paint'
import type { Seat } from './streets'

// These are original, representative spaces. No private floor plans are used.
const wood = '#b98255',
  maple = '#dec19a',
  steel = '#5c7484',
  white = '#f8f4e7',
  navy = '#163962',
  gold = '#ffbf38',
  dark = '#263747'
const books = ['#184976', '#daac50', '#8a4036', '#2c6d71', '#b7c6c6', '#746380', '#c98462', '#2a5067']
const paint = ['#bd594e', '#edc05b', '#6d97a5', '#285882', '#349681', '#edebdc']

export class Interior {
  readonly scene = new T.Scene()
  readonly room: RoomType
  readonly world = new Campus(
    {
      origin: [0, 0],
      extent: [-32, -32, 64, 64],
      areas: [],
      trees: [],
      buildings: [],
      benches: [],
      paths: [],
    },
    new Int16Array(17 * 17),
    new Int16Array(0)
  )
  readonly seats: Seat[] = []
  readonly exit: Point
  readonly spawn: Point
  private readonly g = new Batch()
  private readonly glow = new Batch()
  private readonly rng = random(6391)
  readonly hw: number
  readonly hd: number
  private readonly wallHeight: number
  constructor(readonly place: Place) {
    this.room = roomFor(place.id)!
    const { room } = this
    const arena = room === 'arena',
      small = ['study', 'store', 'dorm'].includes(room)
    this.hw = arena ? 13 : small ? 7 : room === 'theatre' ? 12 : 10
    this.hd = arena ? 17 : small ? 8 : room === 'theatre' ? 14 : 11
    this.wallHeight = arena ? 11 : room === 'theatre' ? 8.5 : room === 'dining' ? 5.7 : 5
    this.exit = { x: 0, z: this.hd - 1.38 }
    this.spawn = { x: 0, z: arena ? 7 : this.hd - 5.5 }
    const ambient = new T.HemisphereLight(0xfffbf4, 0xe8cfb2, 1.92)
    const sun = new T.DirectionalLight(0xfff9ec, 1.08)
    sun.position.set(-6, 10, 4)
    this.scene.background = new T.Color('#d9e4ed')
    this.scene.add(ambient, sun)
    this.shell()
    if (room === 'library' || room === 'store') {
      this.library()
      if (room === 'store') this.merch()
    }
    if (room === 'computer' || room === 'esports' || room === 'study') this.computers()
    if (room === 'lecture' || room === 'theatre') this.auditorium()
    if (room === 'gallery') this.gallery()
    if (room === 'rec') this.rec()
    if (room === 'lounge' || room === 'dorm') this.lounge()
    if (room === 'dining') this.dining()
    if (room === 'arena') this.court()
    const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
    this.scene.add(
      this.g.mesh(mat, false, false),
      this.glow.mesh(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), false, false)
    )
  }
  private solid(x: number, z: number, w: number, d: number, h = 2, theta = 0) {
    const f = local(x, z, theta)
    this.world.block({
      top: h,
      holes: [],
      p: [...f(-w / 2, -d / 2), ...f(w / 2, -d / 2), ...f(w / 2, d / 2), ...f(-w / 2, d / 2)],
    })
  }
  private poster(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    theta: number,
    draw: (c: CanvasRenderingContext2D) => void
  ) {
    const c = canvas(1024, 400)
    draw(c)
    const texture = new T.CanvasTexture(c.canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 4
    const frame = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture }))
    frame.position.set(x, y, z)
    frame.rotation.y = theta
    this.scene.add(frame)
  }
  private shell() {
    const { g, glow, room, hd: d, hw: w, wallHeight: h } = this
    const arena = room === 'arena',
      club = room === 'esports' || room === 'theatre'
    const boards = ['arena', 'gallery', 'lecture', 'lounge', 'dorm', 'library'].includes(room)
    const wallColor = arena ? navy : club ? '#344660' : white
    const floor = boards ? maple : club ? '#36425b' : room === 'dining' ? '#c8bfb3' : '#8b9da4'
    g.box(0, -0.1, 0, 2 * w, 0.2, 2 * d, floor)
    for (let i = -w; i < w; i += boards ? 0.28 : 1.2) {
      g.box(i, 0.001, 0, 0.008, 0.004, 2 * d, boards ? '#997650' : '#637176')
    }
    for (let i = -d; i < d; i += boards ? 3.2 : 1.2)
      g.box(0, 0.002, i, 2 * w, 0.004, 0.009, boards ? '#ae8e64' : '#637176')
    g.box(0, h + 0.125, 0, 2 * w, 0.25, 2 * d, club ? dark : '#d5d9d7')
    for (const s of [-1, 1]) {
      this.solid(0, s * (d + 0.2), 2 * w + 0.9, 0.4, h)
      this.solid(s * (w + 0.2), 0, 0.4, 2 * d + 0.9, h)
      g.box(0, h / 2, s * (d + 0.17), 2 * w, 0.34 + h, 0.34, wallColor)
      g.box(s * (w + 0.17), h / 2, 0, 0.34, h + 0.34, 2 * d, wallColor)
      g.box(0, 0.125, s * (d - 0.04), 2 * w, 0.25, 0.08, steel)
      g.box(s * (w - 0.04), 0.125, 0, 0.08, 0.25, 2 * d, steel)
      g.box(0, h - 0.43, s * (d - 0.085), 2 * w, 0.3, 0.17, club ? gold : navy)
      g.box(s * (w - 0.085), h - 0.43, 0, 0.17, 0.3, 2 * d, club ? gold : navy)
      for (let z = -d + 2.2; z < d - 1.8; z += 4.1) {
        if (!club && !arena) {
          const y = h * 0.5
          g.box(s * (w - 0.076), y, z, 0.124, h - 0.97, 3.72, steel)
          glow.box(s * (w - 0.161), y, z, 0.067, h - 1.19, 3.5, '#bfdeee')
          glow.box(s * (w - 0.214), 1.24, z, 0.054, 1.12, 3.5, '#87aa86')
          for (let k = -1; k <= 1; k++) g.box(s * (w - 0.274), y, z + k * 1.28, 0.113, h - 1.04, 0.066, steel)
          g.box(s * (w - 0.27), h - 0.98, z, 0.134, 0.091, 3.58, white)
          g.box(s * (w - 0.29), 0.721, z, 0.38, 0.135, 3.8, maple)
        } else {
          g.box(s * (w - 0.16), h * 0.54, z, 0.22, h * 0.72, 2.96, club ? '#285073' : '#205388')
          glow.box(s * (w - 0.29), h * 0.66, z, 0.07, 0.16, 2.54, club ? '#49ccff' : gold)
        }
      }
    }
    for (let z = -d + 2; z < d; z += 3.55) {
      g.box(0, h - 0.143, z, w * 2, 0.28, 0.158, club ? '#1d293e' : '#9ea8aa')
      for (let x = -w + 2.4; x < w - 1; x += 4.65) {
        g.box(x, h - 0.32, z, 2.42, 0.1, 0.48, steel)
        glow.box(x, h - 0.391, z, 2.34, 0.04, 0.409, club ? '#b8c9ff' : '#fffae5')
      }
    }
    const door = g.frame(0, 0, d - 0.058, 0)
    door(0, 1.42, 0, 3.16, 2.86, 0.105, navy)
    for (const s of [-1, 1]) {
      door(s * 0.759, 1.459, -0.089, 1.38, 2.714, 0.085, '#59859d')
      door(s * 0.117, 1.218, -0.162, 0.058, 0.65, 0.086, gold)
    }
    this.poster(0, 3.23, d - 0.174, 1.43, 0.46, Math.PI, (c) => {
      c.fillStyle = '#13775a'
      c.fillRect(0, 0, 1024, 400)
      c.font = '800 284px Arial'
      c.fillStyle = 'white'
      c.textAlign = 'center'
      c.fillText('EXIT', 512, 300)
    })
    const screen = room === 'theatre' || room === 'lecture'
    const height = arena ? 6.6 : room === 'theatre' ? 4.25 : 2.94
    const width = arena ? 9 : screen ? 6.8 : 5.1
    g.box(0, height, -d + 0.12, width + 0.21, width * 0.393 + 0.21, 0.212, club ? metalColor : navy)
    this.poster(0, height, -d + 0.24, width, width * 0.39, 0, (c) => {
      const a = c.createLinearGradient(0, 0, 900, 400)
      a.addColorStop(0, '#092e51')
      a.addColorStop(1, '#2064a0')
      c.fillStyle = a
      c.fillRect(0, 0, 1024, 400)
      c.strokeStyle = '#ffffff24'
      c.lineWidth = 6
      for (let i = 0; i < 8; i++) {
        c.beginPath()
        c.arc(1006, 451, 82 + 57 * i, 0, TAU)
        c.stroke()
      }
      c.fillStyle = '#ffcc46'
      c.fillRect(63, 79, 95, 11)
      c.font = '800 54px "Manrope Variable",Arial'
      c.fillText('UC IRVINE', 61, 172)
      c.fillStyle = '#ffffff'
      c.font = '800 89px "Manrope Variable",Arial'
      c.fillText(this.place.short, 59, 298, 908)
    })
    for (const s of [-1, 1]) {
      this.plant(s * (w - 1.07), -d + 1.09)
      this.plant(s * (w - 1.07), d - 1.09)
    }
  }
  private plant(x: number, z: number) {
    const { g } = this
    g.cylinder(x, 0, z, 0.292, 0.725, '#b65b46', 11, 0.45)
    g.cylinder(x, 0.695, z, 0.423, 0.048, '#534836', 12)
    for (let j = 0; j < 10; j++) {
      const a = (j * TAU) / 10,
        h = 1.47 + this.rng() * 0.72
      const p: XYZ = [x + 0.36 * Math.cos(a), h, z + 0.36 * Math.sin(a)]
      g.rod([x, 0.68, z], p, 0.046, j % 2 ? '#477658' : '#619160', 5, 0.121)
      g.rod(p, [x + 0.55 * Math.cos(a), h + 0.37, z + 0.55 * Math.sin(a)], 0.125, '#497545', 5, 0.013)
    }
  }
  private chair(x: number, z: number, yaw = 0, color = navy) {
    const b = this.g.frame(x, 0, z, -yaw)
    b(0, 0.484, 0, 0.66, 0.132, 0.62, color)
    b(0, 0.875, 0.27, 0.642, 0.726, 0.11, color)
    for (const s of [-1, 1]) for (const t of [-1, 1]) b(s * 0.25, 0.24, t * 0.197, 0.05, 0.465, 0.05, steel)
    this.seats.push({ x, z, y: 0, yaw })
  }
  private desk(x: number, z: number, w: number, d: number) {
    const b = this.g.frame(x, 0, z, 0)
    b(0, 0.846, 0, w, 0.098, d, maple)
    b(0, 0.733, 0, w - 0.264, 0.132, d - 0.22, steel)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) b((w / 2 - 0.15) * s, 0.393, (d / 2 - 0.136) * t, 0.081, 0.78, 0.081, steel)
    this.solid(x, z, w, d, 0.9)
  }
  private shelf(x: number, z: number, w: number, theta = 0) {
    const b = this.g.frame(x, 0, z, theta),
      rng = this.rng
    b(0, 1.12, -0.178, w, 2.24, 0.081, '#7a533b')
    for (const s of [-1, 1]) b((s * w) / 2, 1.13, 0, 0.089, 2.26, 0.48, wood)
    for (let j = 0; j < 6; j++) {
      b(0, j * 0.43 + 0.082, 0, w, 0.056, 0.47, wood)
      if (j === 5) continue
      for (let k = 0.145; k < w - 0.09; k += 0.105) {
        if (rng() < 0.069) continue
        const h = 0.243 + rng() * 0.126
        b(k - w / 2, 0.115 + j * 0.43 + h / 2, 0.025, 0.099, h, 0.279, pick(rng, books))
      }
    }
    this.solid(x, z, w, 0.46, 2.28, theta)
  }
  private library() {
    const { hw: w, hd: d } = this
    for (const s of [-1, 1]) {
      if (this.room === 'library') {
        for (let z = -d + 3; z < d - 2; z += 3.6) this.shelf(s * (w - 1.77), z, 3.44, (s * Math.PI) / 2)
        for (let z = -d + 3; z < d - 4; z += 4.5) {
          this.desk(s * 3.82, z, 4.77, 1.49)
          for (let j = -1; j <= 1; j++) {
            if (j === 0) this.g.box(s * 3.82, 0.934, z, 0.56, 0.1, 0.314, navy)
            else this.g.box(s * 3.82 + j * 1.49, 0.917, z, 0.396, 0.058, 0.326, pick(this.rng, books))
            this.chair(s * 3.82 + j * 1.49, z + 1.26)
            this.chair(s * 3.82 + j * 1.49, z - 1.26, Math.PI, '#41758a')
          }
          this.g.box(s * 3.82, 1.47, z, 4.4, 0.07, 0.21, steel)
          this.glow.box(s * 3.82, 1.423, z, 4.35, 0.024, 0.18, '#ffedb7')
          for (const t of [-1, 1]) this.g.box(s * 3.82 + t * 1.98, 1.16, z, 0.042, 0.569, 0.055, steel)
        }
      } else {
        for (let z = -4; z < 4; z += 3.6) this.shelf(s * (w - 1.41), z, 3.17, (s * Math.PI) / 2)
      }
    }
    if (this.room === 'library') {
      for (const s of [-1, 1]) this.shelf(5.5 * s, -d + 0.49, 4.17)
      this.desk(0, -d + 1.4, 3.56, 0.86)
    }
  }
  private merch() {
    const b = this.g
    for (const s of [-1, 1]) {
      for (const z of [-4.6, 0.3, 4.36]) {
        const x = s * 2.54
        this.desk(x, z, 2.29, 1.31)
        for (let i = -1; i < 2; i++)
          for (let j = 0; j < 4; j++)
            b.box(
              x + i * 0.57,
              0.96 + j * 0.122,
              z,
              0.53,
              0.119,
              0.5,
              j % 2 === 0 ? navy : i === 1 ? white : gold
            )
      }
    }
  }
  private computers() {
    const esports = this.room === 'esports',
      study = this.room === 'study'
    const { g, hw: w, hd: d } = this
    for (const s of [-1, 1])
      for (let z = -d + 3.55; z < d - 3.5; z += 3.14) {
        const width = w - 3.8,
          x = s * (1.52 + width / 2)
        this.desk(x, z, width, 0.95)
        const count = Math.floor(width / 1.45)
        for (let j = 0; j < count; j++) {
          const px = x + width * ((j + 0.5) / count - 0.5)
          this.chair(px, z + 0.94, 0, esports ? '#164e68' : navy)
          if (study) {
            g.box(px, 0.926, z, 0.43, 0.052, 0.319, pick(this.rng, books))
            continue
          }
          g.box(px, 1.145, z - 0.15, 0.091, 0.53, 0.085, dark)
          g.box(px, 1.44, z - 0.16, 1.124, 0.683, 0.115, dark)
          this.glow.box(px, 1.44, z - 0.091, 1.04, 0.589, 0.022, esports ? '#143989' : '#176296')
          for (let k = 0; k < 4; k++)
            this.glow.box(
              px - 0.24,
              1.57 - k * 0.064,
              z - 0.075,
              0.29 - this.rng() * 0.13,
              0.018,
              0.016,
              k % 2 ? gold : '#71e3eb'
            )
          g.box(px, 0.932, z + 0.211, 0.477, 0.057, 0.18, dark)
          g.box(px + 0.377, 0.93, z + 0.225, 0.079, 0.073, 0.113, dark)
          if (esports) this.glow.box(px, 1.07, z - 0.081, 1.09, 0.036, 0.027, '#23f3ff')
        }
      }
    this.desk(0, -d + 1.25, 3.5, 0.88)
  }
  private auditorium() {
    const theatre = this.room === 'theatre'
    const { g, hw: w, hd: d } = this
    const stage = theatre ? 1 : 0.27
    g.box(0, stage / 2, -d + 1.46, w * 1.6, stage, 3.07, wood)
    this.solid(0, -d + 1.46, w * 1.6, 3.07, stage)
    if (theatre)
      for (const s of [-1, 1])
        for (let i = 0; i < 14; i++) {
          g.cylinder(s * (4.2 + i * 0.41), 0, -d + 1.03, 0.25, this.wallHeight, '#982a37', 8, 0.317)
        }
    g.box(-2.85, stage + 0.598, -d + 1.9, 0.9, 1.19, 0.674, navy)
    g.box(-2.85, stage + 1.23, -d + 1.9, 1.02, 0.1, 0.789, maple)
    for (let z = -d + 5.6; z < d - 3.6; z += theatre ? 1.72 : 2.38)
      for (const s of [-1, 1]) {
        const count = theatre ? 8 : 5
        if (!theatre) this.desk(s * 4.5, z - 0.794, 6.58, 0.42)
        for (let i = 0; i < count; i++)
          this.chair(s * (1.76 + i * (theatre ? 1.063 : 1.37)), z, 0, theatre ? '#a5393b' : '#285b90')
      }
  }
  private dining() {
    const { g, hd: d } = this
    g.box(0, 0.562, -d + 2, 14, 1.124, 1.81, navy)
    g.box(0, 1.13, -d + 2, 14.4, 0.106, 1.93, maple)
    this.solid(0, -d + 2, 14, 1.84, 1.23)
    for (let j = -4; j <= 4; j++) {
      const x = j * 1.45
      g.box(x, 1.26, -d + 2, 1.174, 0.15, 1.32, steel)
      for (let p = -1; p <= 1; p++)
        for (let q = -1; q <= 1; q++)
          g.cylinder(
            x + p * 0.32,
            1.339,
            -d + 2 + q * 0.33,
            0.148,
            0.16,
            pick(this.rng, ['#6ba75c', '#ffae53', '#ba5c40']),
            7,
            0.125
          )
    }
    for (let x = -5.9; x <= 6; x += 3.94)
      for (let z = -5; z < d - 3; z += 4.15) {
        g.cylinder(x, 0.792, z, 1.04, 0.096, maple, 18)
        g.cylinder(x, 0, z, 0.152, 0.837, steel, 8)
        this.solid(x, z, 1.79, 1.79, 0.88)
        for (let j = 0; j < 4; j++) {
          const a = (j * TAU) / 4 + Math.PI / 4,
            u = fromAngle(a)
          this.chair(x - u.x * 1.48, z - u.z * 1.48, a, pick(this.rng, [navy, '#236c71', wood]))
        }
      }
  }
  private gallery() {
    const { g, hd: d, hw: w } = this
    for (const s of [-1, 1])
      for (let z = -d + 4; z < d - 2; z += 5.6) {
        const x = s * (w - 0.95)
        g.box(x, 2, z, 0.22, 3.98, 4.4, '#efece6')
        this.solid(x, z, 0.23, 4.4, 4)
        const frame = g.frame(x - s * 0.18, 1.4, z, (Math.PI * s) / 2)
        frame(0, 0.58, 0, 2.9, 2.19, 0.1, wood)
        for (let j = 0; j < 10; j++)
          frame(
            -1.17 + this.rng() * 2.34,
            this.rng() * 1.48 - 0.18,
            0.064 + 0.038 * j,
            0.13 + this.rng() * 0.54,
            this.rng() * 0.62 + 0.2,
            0.028,
            pick(this.rng, paint)
          )
        g.box(s * 3.8, 0.54, z, 1.58, 1.08, 1.58, white)
        this.solid(s * 3.8, z, 1.58, 1.58, 2.62)
        for (let j = 0; j < 6; j++)
          g.box(s * 3.8, 1.25 + j * 0.27, z, 0.88, 0.29, 0.65, pick(this.rng, paint), j * 0.57)
        if (z > 0) this.chair(s * 6.2, z, (Math.PI * s) / 2, wood)
      }
  }
  private lounge() {
    const { g } = this
    for (const s of [-1, 1]) {
      for (const z of [-3.3, 2.8]) {
        const x = s * (this.hw * 0.63)
        const b = g.frame(x, 0, z, (s * Math.PI) / 2)
        b(0, 0.427, 0, 3.26, 0.501, 1.02, '#266281')
        b(0, 0.915, -0.45, 3.41, 0.814, 0.294, '#274c72')
        for (let k = -1; k <= 1; k++) {
          this.seats.push({ x, z: z + k * 1.02, y: 0.16, yaw: (-Math.PI * s) / 2 })
          b(k * 1.047, 0.683, 0, 1.006, 0.105, 0.84, '#40789c')
        }
        for (const k of [-1, 1]) b(k * 1.62, 0.55, 0, 0.21, 0.96, 1.14, navy)
        g.cylinder(x - s * 1.9, 0.594, z, 0.914, 0.11, maple, 13)
        g.cylinder(x - s * 1.9, 0, z, 0.173, 0.615, steel, 8)
        this.solid(x - s * 1.9, z, 1.64, 1.64, 0.7)
      }
    }
    this.shelf(0, -this.hd + 0.49, 4.52)
  }
  private rec() {
    const { g } = this
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1]) {
        const x = s * (2.21 + i * 1.44),
          z = -3.7
        g.box(x, 0.21, z, 1.13, 0.36, 2.75, dark)
        g.box(x, 0.412, z, 0.84, 0.076, 2.39, '#434a56')
        for (const k of [-1, 1])
          g.rod([x + k * 0.47, 0.26, z - 0.89], [x + k * 0.47, 1.73, z - 0.61], 0.066, steel, 7)
        g.box(x, 1.66, z - 0.61, 1.09, 0.42, 0.178, dark)
        this.glow.box(x, 1.672, z - 0.501, 0.5, 0.254, 0.07, '#3aa0c4')
        this.solid(x, z, 1.18, 2.75, 1.7)
        if (i % 2 === 1) continue
        const a = this.g.frame(x, 0, 3, 0)
        a(0, 0.462, 0, 0.73, 0.17, 2.43, navy)
        for (const k of [-1, 1]) {
          a(k * 0.68, 0.81, -0.87, 0.11, 1.62, 0.11, steel)
          a(0, 0.214, k * 0.83, 0.52, 0.41, 0.13, dark)
          const from: XYZ = [x + k * 0.78, 1.47, 2.12],
            to: XYZ = [x + k * 1.04, 1.47, 2.12]
          g.rod(from, to, 0.326, dark, 12)
          g.rod([x, 1.47, 2.12], [x + k * 1.2, 1.47, 2.12], 0.044, steel)
        }
        this.solid(x, 3, 1.49, 2.41, 1.75)
      }
  }
  private court() {
    const { g } = this
    for (const s of [-1, 1]) {
      g.box(0, 0.011, s * 14, 15.08, 0.02, 0.085, white)
      g.box(s * 7.5, 0.011, 0, 0.085, 0.02, 28.05, white)
      g.box(0, 0.012, s * 11.12, 4.97, 0.021, 5.73, '#2768a3')
      const z = s * 13.55
      g.box(0, 1.95, z, 2.19, 3.9, 0.37, navy)
      g.box(0, 3.78, z - s * 0.71, 2.34, 1.55, 0.128, '#c2dce4')
      g.box(0, 3.69, z - s * 0.8, 0.93, 0.759, 0.048, white)
      for (let j = 0; j < 24; j++) {
        const ring = (a: number): XYZ => [0.342 * Math.cos(a), 3.12, z - s * 1.21 + 0.342 * Math.sin(a)]
        const pt = ring((j / 24) * TAU)
        g.rod(pt, ring(((j + 1) / 24) * TAU), 0.032, '#ed6d2d', 5)
        if (j % 2 === 0) g.rod(pt, [pt[0] * 0.71, 2.52, pt[2]], 0.012, white)
      }
      this.solid(0, z, 2.25, 0.45, 4.5)
      for (let i = 0; i < 6; i++) {
        g.box(s * (8.66 + 0.74 * i), 0.297 * i, 0, 0.8, 0.57 * i + 0.36, 26, '#587a9e')
        for (let j = -11; j < 12; j++)
          g.box(s * (8.66 + 0.74 * i), 0.55 * i + 0.51, j, 0.37, 0.81, 0.79, j % 4 === 0 ? gold : navy)
      }
      this.solid(s * 10.56, 0, 4.85, 26, 4.3)
    }
    g.box(0, 0.008, 0, 15, 0.012, 0.087, white)
    g.cylinder(0, 0.015, 0, 2.04, 0.018, white, 44)
    g.cylinder(0, 0.027, 0, 1.93, 0.014, navy, 44)
    g.cylinder(0, 0.04, 0, 1.55, 0.012, gold, 44)
  }
  dispose() {
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          m.map?.dispose()
          m.dispose()
        }
      }
    })
    this.scene.clear()
  }
}
const metalColor = '#75879c'
