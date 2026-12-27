// Generate the two fabric albedos. To work offline pass a local copy of
// https://commons.wikimedia.org/wiki/File:Flag_of_California.svg as argv[2].
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
const url = 'https://upload.wikimedia.org/wikipedia/commons/0/01/Flag_of_California.svg'
const file = process.argv[2]
  ? await readFile(process.argv[2])
  : Buffer.from(await (await fetch(url)).arrayBuffer())
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] })
try {
  const page = await browser.newPage()
  for (const name of ['bear', 'union']) {
    const src = await page.evaluate(
      async ([name, svg]) => {
        const cloth = document.createElement('canvas')
        const ca = name === 'bear'
        const w = (cloth.width = ca ? 1536 : 1900),
          h = (cloth.height = ca ? 1024 : 1000)
        const c = cloth.getContext('2d')
        if (ca) {
          const image = new Image()
          image.src = 'data:image/svg+xml;base64,' + svg
          await image.decode()
          c.drawImage(image, 0, 0, w, h)
        } else {
          // US federal proportions. Stagger the five- and six-star rows.
          c.fillStyle = '#fffdf6'
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#b31942'
          for (let j = 0; j < 13; j += 2) c.fillRect(0, (j * h) / 13, w, h / 13 + 0.23)
          const blueW = w * 0.4,
            blueH = (h * 7) / 13
          c.fillStyle = '#0a3161'
          c.fillRect(0, 0, blueW, blueH + 0.1)
          c.fillStyle = '#fffdf6'
          for (let j = 0; j < 9; j++) {
            for (let i = 0; i < (j % 2 ? 5 : 6); i++) {
              const x = ((i * 2 + 1 + (j % 2)) * blueW) / 12,
                y = ((j + 1) * blueH) / 10
              c.beginPath()
              for (let n = 0; n < 10; n++) {
                const r = (n % 2 ? 0.381966 : 1) * h * 0.0308,
                  a = (n * Math.PI) / 5
                c.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r)
              }
              c.closePath()
              c.fill()
            }
          }
        }
        // Double-folded hems, selvedge and weathering by the stitching.
        c.fillStyle = '#eeeae1'
        c.fillRect(0, 0, 32, h)
        c.lineWidth = 1.88
        for (const d of [5, 14, 25]) {
          c.strokeStyle = 'rgba(60,42,22,.21)'
          c.strokeRect(d, d, w - 2 * d, h - 2 * d)
          c.setLineDash([5, 4])
          c.strokeStyle = 'rgba(247,244,216,.63)'
          c.strokeRect(d + 1.3, d + 1.3, w - 2 * d, h - 2 * d)
          c.setLineDash([])
        }
        for (const y of [22, h - 22]) {
          for (const [r, tint] of [
            [11, '#796333'],
            [8, '#e3cf89'],
            [6, '#362e22'],
          ]) {
            c.beginPath()
            c.arc(16, y, r, 0, Math.PI * 2)
            c.fillStyle = tint
            c.fill()
          }
        }
        return cloth.toDataURL('image/webp', 0.983).split(',')[1]
      },
      [name, file.toString('base64')]
    )
    await writeFile('public/data/' + name + '.webp', Buffer.from(src, 'base64'))
  }
} finally {
  await browser.close()
}
