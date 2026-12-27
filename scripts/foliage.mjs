// Bake a deterministic set of transparent branch sprays. Each blade is
// shaded independently. No images are fetched during this step.
import { chromium } from 'playwright'
import { writeFile, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const cache = process.env.UCI_DATA_CACHE || fileURLToPath(new URL('../.cache/', import.meta.url))
// Run python scripts/nursery.py once to populate these CC0 channels.
const types = ['pine_tree_01', 'fir_tree_01', 'island_tree_03', 'tree_small_02', 'jacaranda_tree', 'shrub_03']
const scans = await Promise.all(
  types.map((type) =>
    Promise.all(
      ['diff', 'alpha'].map(async (channel) =>
        (
          await readFile(join(cache, 'botany', 'spray-' + type + '-' + channel + '.jpg'))
        ).toString('base64')
      )
    )
  )
)
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage', '--no-sandbox'] })
try {
  const page = await browser.newPage()
  const png = await page.evaluate(async (channels) => {
    const n = 640
    const target = document.createElement('canvas')
    target.width = target.height = 6 * n
    const ctx = target.getContext('2d')
    const tiles = []
    let seed = 1805
    const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
    const r = (a, b) => a + (b - a) * rnd()
    const signed = () => (rnd() < 0.5 ? -1 : 1)
    const color = (rgb, k = 1) =>
      'rgb(' + rgb.map((v) => Math.min(255, Math.max(0, (v * k) | 0))).join(',') + ')'
    const tau = 2 * Math.PI
    const surface = () => {
      const c = document.createElement('canvas')
      c.width = c.height = n
      return c.getContext('2d')
    }
    const greens = [
      [
        [78, 103, 42],
        [96, 119, 51],
        [108, 123, 63],
        [76, 100, 44],
        [71, 94, 39],
        [95, 109, 53],
      ],
      [
        [61, 86, 40],
        [64, 87, 42],
        [73, 101, 49],
        [68, 95, 51],
        [86, 107, 56],
        [75, 100, 47],
      ],
      [
        [95, 113, 76],
        [85, 109, 77],
        [82, 105, 74],
        [88, 115, 76],
        [94, 112, 66],
        [116, 127, 80],
      ],
      [
        [62, 83, 62],
        [76, 100, 77],
        [89, 110, 78],
        [87, 100, 62],
        [74, 90, 62],
        [87, 99, 77],
      ],
      [
        [66, 76, 46],
        [71, 84, 42],
        [78, 89, 38],
        [82, 97, 45],
        [106, 132, 52],
      ],
      [
        [85, 97, 52],
        [89, 95, 43],
        [61, 72, 41],
        [92, 102, 45],
        [80, 93, 42],
      ],
      [
        [52, 79, 43],
        [68, 89, 50],
        [72, 88, 51],
        [81, 105, 72],
        [79, 98, 64],
      ],
      [
        [85, 97, 43],
        [106, 112, 35],
        [102, 122, 53],
        [113, 126, 45],
        [103, 126, 56],
      ],
    ]
    for (let tile = 0; tile < 8; tile++) {
      const c = surface()
      c.scale(n / 1000, n / 1000)
      const gum = tile === 2 || tile === 3
      const jac = tile === 4 || tile === 5
      const conifer = tile === 6
      const fan = tile === 7
      const pallet = greens[tile]
      const choose = (a) => a[Math.floor(rnd() * a.length)]
      function twig(x, y, X, Y, diameter, tint) {
        c.beginPath()
        c.lineWidth = diameter
        c.moveTo(x, y)
        c.lineTo(X, Y)
        c.lineCap = 'round'
        c.strokeStyle = color([99, 81, 51], tint)
        c.stroke()
        if (diameter > 4) {
          c.lineWidth = diameter * 0.32
          c.strokeStyle = color([128, 117, 83], tint)
          c.beginPath()
          c.moveTo(x + diameter * 0.2, y)
          c.lineTo(X + diameter * 0.22, Y)
          c.stroke()
        }
      }
      function blade(x, y, angle, length, width, col, s) {
        const ox = Math.cos(angle),
          oy = Math.sin(angle)
        const X = x + ox * length,
          Y = y + oy * length
        const wx = -oy * width,
          wy = ox * width
        const bend = r(-0.38, 0.2)
        c.beginPath()
        c.moveTo(x, y)
        c.bezierCurveTo(
          x + 0.32 * ox * length + wx,
          y + 0.33 * oy * length + wy,
          x + 0.63 * ox * length + 0.82 * wx,
          y + 0.64 * oy * length + 0.83 * wy,
          X + wx * bend,
          Y + wy * bend
        )
        c.bezierCurveTo(
          X - 0.53 * ox * length - 0.53 * wx,
          Y - 0.54 * oy * length - 0.66 * wy,
          x + 0.18 * ox * length - 0.91 * wx,
          y + 0.17 * oy * length - 0.92 * wy,
          x,
          y
        )
        c.fillStyle = color(col, s)
        c.fill()
        c.lineTo(X + wx * bend, Y + wy * bend)
        c.bezierCurveTo(
          X - 0.53 * ox * length - 0.53 * wx,
          Y - 0.54 * oy * length - 0.66 * wy,
          x + 0.18 * ox * length - 0.91 * wx,
          y + 0.17 * oy * length - 0.92 * wy,
          x,
          y
        )
        c.fillStyle = color(col, s * r(0.72, 1.13))
        c.fill('evenodd')
        if (width > 7 && rnd() < 0.55) {
          c.lineWidth = 0.7
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(X - 0.19 * ox * length, Y - 0.23 * oy * length)
          c.strokeStyle = color(col, s * 1.46)
          c.stroke()
        }
      }
      function branch(x, y, angle, length, depth, light) {
        const dx = Math.cos(angle) * length,
          dy = Math.sin(angle) * length
        const X = x + dx,
          Y = y + dy
        if (X < 44 || X > 956 || Y < 56 || Y > 965) return
        const diameter = (depth + 0.64) ** 1.6 * r(0.6, 1.4)
        twig(x, y, X, Y, diameter, light)
        const blossoms = jac && depth < 2 && rnd() < 0.67
        if (depth < 2) {
          const count = gum ? 11 : conifer ? 17 : 10
          const base = choose(pallet),
            q = r(0.71, 1.21)
          for (let j = 0; j < count; j++) {
            const t = (j + rnd()) / count
            const a = j % 2 === 0 ? 1 : -1
            let d = angle + a * r(0.45, 1.26)
            if (gum) d = Math.PI * 0.5 + a * r(0.12, 1.21)
            const k = r(0.69, 1.1)
            const len = k * (gum ? 68 : conifer ? 49 : jac ? 38 : 42)
            const width = k * (gum ? 6.9 : conifer ? 3 : jac ? 9 : r(6, 14))
            const xp = x + t * dx,
              yp = y + t * dy
            const illum = light * (1.31 - 0.64 * yp * 0.001) * q * r(0.72, 1.35)
            blade(xp, yp, d, len, width, rnd() < 0.48 ? base : choose(pallet), illum)
            if (blossoms && rnd() < 0.72) {
              const tx = xp + Math.cos(d) * len,
                ty = yp + Math.sin(d) * len
              const hue = tile === 4 ? [152, 119, 200] : [210, 158, 58]
              for (let p = 0; p < 6; p++)
                blade(tx, ty, (p * tau) / 6 + r(-0.22, 0.33), r(7, 18), r(5, 14), hue, illum * r(0.85, 1.47))
            }
          }
        }
        if (depth === 0) return
        const forks = depth > 1 ? 3 : 2
        for (let j = 0; j < forks; j++) {
          const f = j === 0 ? 0.94 : r(0.34, 0.86)
          const spin = j === 0 ? r(-0.38, 0.38) : (j % 2 === 0 ? 1 : -1) * r(0.55, 1.37)
          const a = angle + spin
          const scale = j === 0 ? r(0.66, 0.86) : r(0.56, 0.89)
          branch(x + dx * f, y + dy * f, a, length * scale, depth - 1, light * r(0.89, 1.16))
        }
      }
      if (!fan) {
        twig(500, 977, 494, 859, 20, 0.76)
        for (let i = 0; i < 8; i++) {
          const a = -Math.PI / 2 + (i - 3.5) * 0.292 + r(-0.1, 0.1)
          const shadow = i % 3 === 0 ? 0.7 : i % 3 === 1 ? 1.03 : 0.97
          branch(494, 859, a, (214 - Math.abs(i - 3.5) * 29) * r(0.89, 1.17), i % 3 === 1 ? 4 : 3, shadow)
        }
      } else {
        // Narrow leaflets on both sides of a palm rachis.
        for (let i = 0; i < 104; i++) {
          const p = i / 104,
            x = 500 + 15 * Math.sin(3 * p),
            y = 974 - p * 939
          twig(x, y, 500 + 15 * Math.sin((p + 0.01) * 3), y - 10, 4 + 22 * (1 - p), 1.13)
          for (let a of [-1, 1]) {
            const length = 105 + 325 * Math.pow(Math.sin(Math.PI * p), 0.7)
            const dir = -Math.PI / 2 + a * r(0.69, 1.23)
            blade(x, y, dir, length * r(0.76, 1.15), r(9, 23), choose(pallet), r(0.77, 1.23))
          }
        }
      }
      tiles.push(c.canvas)
    }
    // The second half contains pre-composited groups for distant views.
    for (let tile = 0; tile < 8; tile++) {
      const c = surface()
      function spray(cx, cy, w, h, angle) {
        c.save()
        c.translate(cx * n, cy * n)
        c.rotate(angle)
        c.drawImage(tiles[tile], -0.5 * n * w, -0.53 * n * h, n * w, n * h)
        c.restore()
      }
      if (tile === 6) {
        for (let i = 0; i < 13; i++) {
          for (let k of [-1, 1]) {
            spray(
              0.5 + k * (0.183 - 0.013 * i),
              0.84 - i * 0.058,
              0.26 - i * 0.006,
              0.53 - i * 0.028,
              k * r(1.25, 1.65)
            )
          }
        }
      } else if (tile === 7) {
        for (let i = 0; i < 30; i++) {
          const a = (tau * i) / 30
          spray(0.5 + 0.21 * Math.sin(a), 0.53 - 0.17 * Math.cos(a), 0.25, r(0.41, 0.63), a)
        }
      } else {
        for (let i = 0; i < 23; i++) {
          const a = i * 2.4
          const d = Math.sqrt((i + 0.1) / 23) * 0.31
          spray(0.5 + d * Math.sin(a), 0.53 - d * Math.cos(a), r(0.39, 0.56), r(0.38, 0.53), a * 0.38)
        }
      }
      tiles.push(c.canvas)
    }
    // Generate the finer, compound branch textures by arranging measured
    // cutouts along curved twigs. The high-detail geometry also uses the
    // individual tips around each spray. These are rendered together so
    // every LOD and the shadow pass can use the same texture sampler.
    const sources = await Promise.all(
      channels.map(async ([diffuse, opacity]) => {
        async function image(src) {
          const i = new Image()
          i.src = 'data:image/jpeg;base64,' + src
          await i.decode()
          return i
        }
        const [colour, mask] = await Promise.all([image(diffuse), image(opacity)])
        const c = document.createElement('canvas')
        c.width = c.height = 1024
        const g = c.getContext('2d', { willReadFrequently: true })
        g.drawImage(colour, 0, 0)
        const out = g.getImageData(0, 0, 1024, 1024)
        g.drawImage(mask, 0, 0)
        const a = g.getImageData(0, 0, 1024, 1024).data
        for (let i = 0; i < a.length; i += 4) out.data[i + 3] = a[i]
        g.putImageData(out, 0, 0)
        return c
      })
    )
    // Source, UV bounds, anchor at the petiole and axis at the tip.
    const needle = [0, 24, 30, 214, 434, 126, 451, -Math.PI / 2]
    const feather = [1, 312, 400, 357, 406, 510, 791, -Math.PI / 2]
    const wax = [2, 13, 16, 139, 522, 59, 521, -Math.PI / 2]
    const smooth = [2, 163, 13, 187, 404, 252, 400, -Math.PI / 2]
    const heart = [5, 23, 314, 299, 357, 154, 655, -Math.PI / 2]
    const round = [5, 47, 31, 236, 279, 160, 301, -Math.PI / 2]
    const pair = [3, 16, 703, 251, 178, 254, 796, Math.PI]
    const compound = [4, 158, 22, 853, 452, 164, 249, 0]
    const maple = [2, 218, 573, 149, 449, 310, 1002, -Math.PI / 2]
    function leaf(c, reference, x, y, d, length, aspect) {
      const [k, u, v, w, h, p, q, angle] = reference
      const horizontal = angle === 0 || angle === Math.PI
      const gain = length / (horizontal ? w : h)
      c.save()
      c.translate(x, y)
      c.rotate(d - angle)
      c.scale(gain * (horizontal ? 1 : aspect), gain * (horizontal ? aspect : 1))
      c.drawImage(sources[k], u, v, w, h, u - p, v - q, w, h)
      c.restore()
    }
    function limb(c, x, y, x1, y1, thickness, t) {
      const dx = x1 - x,
        dy = y1 - y
      c.lineWidth = thickness
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + dx * 0.57 + dy * 0.052, y + dy * 0.529 - dx * 0.076, x1, y1)
      c.strokeStyle = color([90, 78, 52], t)
      c.stroke()
      c.lineWidth = thickness * 0.257
      c.strokeStyle = color([126, 111, 82], t)
      c.stroke()
    }
    function attach(c, x, y, dir, length, index, light, thin) {
      const long = index === 3 || index === 2
      const fall = index === 3
      const pine = index === 7 || index === 6
      const fern = index === 4
      const count = pine ? (thin ? 9 : 13) : fern ? 6 : thin ? 8 : 15
      const dx = length * Math.cos(dir),
        dy = length * Math.sin(dir)
      const kink = r(-0.16, 0.17)
      const ox = (t) => x + t * (dx + dy * (kink * (1 - t)))
      const oy = (t) => y + t * (dy - dx * (kink * (1 - t)))
      const ref = [smooth, heart, wax, maple, compound, pair, feather, needle][index]
      const strength = light * r(0.972, 1.051)
      const arc = r(0.331, 0.613)
      for (let j = 0; j < count; j++) {
        const t = (j + 1) / count
        const q = j / count
        const widen = (1 - t) * 0.667 + 0.85
        const twig = thin ? 8.6 : 4.4
        limb(c, ox(q), oy(q), ox(t), oy(t), widen * twig, strength)
        const sign = j % 2 === 0 ? 1 : -1
        let angle = dir + sign * (arc + r(0.13, 0.74))
        if (fall) angle += (Math.PI / 2 - angle) * 0.14
        if (j === count - 1) angle = dir + r(-0.14, 0.14)
        const spread = pine ? r(0.482, 0.765) : fern ? r(0.483, 0.753) : r(0.238, 0.478)
        const len = spread * length * (0.939 + 0.189 * Math.sin(t * 3.14))
        const w = (long ? r(0.493, 1.074) : r(0.632, 1.188)) * signed()
        leaf(c, ref, ox(t), oy(t), angle, len, w)
        if (!pine && !fern && rnd() < 0.36)
          leaf(
            c,
            [smooth, round, wax, wax, compound, heart][index],
            ox(t),
            oy(t),
            angle - sign * r(0.328, 1.02),
            len * r(0.69, 0.94),
            w * 0.67
          )
      }
    }
    for (let j = 0; j < 16; j++) {
      const c = surface()
      c.scale(n / 1000, n / 1000)
      const i = j % 8,
        fine = j >= 8
      const count = fine ? 6 : 13
      const root = 955
      const mainY = fine ? 279 : 237
      const lean = r(-62, 61)
      limb(c, 500, root, 500 + lean, mainY, fine ? 11 : 12, 1.12)
      for (let a = 0; a < count; a++) {
        const t = (a + r(0.18, 0.705)) / count
        const sign = a % 2 === 0 ? -1 : 1
        const baseX = 500 + lean * t - 18 * Math.sin(Math.PI * t)
        const baseY = root + (mainY - root) * t
        const f = sign * (1 - t)
        const tilt = -(Math.PI / 2) + f * 1.3 + sign * r(-0.036, 0.36)
        const len = (fine ? 331 : 321) * (.92 - 0.34 * t) * r(.828,.981)
        attach(c, baseX, baseY, tilt, len, i, 0.704 + t * 0.512, fine)
        if (!fine && a % 3 !== 2)
          attach(c, baseX, baseY, tilt + sign * 0.386, len * 0.834, i, r(0.91, 1.16), true)
      }
      tiles.push(c.canvas)
    }
    for (const [i, radius] of [
      [22, 0.32],
      [19, 0.263],
      [16, 0.294],
      [23, 0.297],
    ]) {
      const c = surface()
      for (let k = 0; k < 37; k++) {
        const a = k * 2.399916
        const d = Math.sqrt((k + 0.035) / 37) * radius
        const x = 0.5 + d * Math.cos(a)
        const y = 0.48 + d * Math.sin(a) * (i === 23 ? 0.921 : 1)
        const scale = r(.324, .462)
        c.save()
        c.translate(x * n, y * n)
        c.rotate(a + Math.PI*.5 + r(-.34,.34))
        c.drawImage(tiles[i], -0.5 * scale * n, -0.411 * scale * n, scale * n, scale * n)
        c.restore()
      }
      tiles.push(c.canvas)
    }

    for (let i = 0; i < tiles.length; i++) {
      ctx.drawImage(tiles[i], n * (i % 6), n * Math.floor(i / 6))
    }
    return target.toDataURL('image/webp', 0.88).split(',')[1]
  }, scans)
  const path = fileURLToPath(new URL('../public/data/leaves.webp', import.meta.url))
  const data = Buffer.from(png, 'base64')
  await writeFile(path, data)
  console.log('Canopy atlas', data.length)
} finally {
  await browser.close()
}
