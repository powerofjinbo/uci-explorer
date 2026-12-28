// Regenerate the small gallery previews from the actual 3D scene.
// Requires Chromium (Playwright) and ImageMagick. Run from the repo root.
import { createServer } from 'vite'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const names = new Set(process.argv.slice(2))
const out = join(process.env.UCI_DATA_CACHE || '.cache', 'views')
mkdirSync(out, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', hmr: false, watch: null, port: 5347 } })
await server.listen()
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--disable-gpu-watchdog'],
})
try {
  // Gateway also provides the full-width opening image. Other gallery
  // entries are 512 px thumbnails and can use a smaller source frame.
  const width = names.size && !names.has('gateway') ? Number(process.env.VIEW_WIDTH || 2048) : 2048
  if (!Number.isInteger(width) || width < 1024) throw Error('Expected VIEW_WIDTH >= 1024')
  const page = await browser.newPage({ viewport: { width, height: Math.round(width * 9 / 16) } })
  page.setDefaultTimeout(150000)
  page.on('pageerror', (e) => console.error(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') console.error(e.text().slice(0, 900))
  })
  await page.goto(server.resolvedUrls.local[0] + '#overview')
  await page.waitForFunction(() => window.stage && document.getElementById('splash').hidden)
  const all = await page.evaluate(async () => {
    window.game.tick = () => {}
    const stage = window.stage
    stage.setQuality('high')
    stage.ambient = false
    stage.pedestrians = false
    stage.sky.uniforms.windTime.value = 0
    return (await import('/src/content/vistas.ts')).vistas
  })
  if ([...names].some((id) => !all.some((v) => v.id === id))) throw Error('Unknown view')
  for (const view of all) {
    if (names.size && !names.has(view.id)) continue
    const data = await page.evaluate((v) => {
      const s = window.stage
      s.pedestrians = v.id === 'robots'
      s.motion.teleport({ ...v, mode: 'walk', y: v.y ?? 0 })
      s.motion.immersive = true
      s.motion.photo = true
      Object.assign(s.sky, { minutes: v.time, weather: v.weather, rate: 0, live: false })
      s.aim(0, true)
      s.render(false, true)
      if (s.renderer.getContext().isContextLost()) throw Error('WebGL unavailable')
      return s.canvas.toDataURL('image/png').split(',')[1]
    }, view)
    const file = out + '/' + view.id + '.png'
    writeFileSync(file, Buffer.from(data, 'base64'))
    const webp = (name, width, q) =>
      execFileSync('convert', [
        file,
        '-resize',
        width + 'x',
        '-quality',
        String(q),
        'public/data/' + name + '.webp',
      ])
    webp('view-' + view.id, 512, 83)
    if (view.id === 'gateway') webp('welcome', 2048, 86)
    console.log(view.id, file)
  }
} finally {
  await browser.close()
  await server.close()
}
