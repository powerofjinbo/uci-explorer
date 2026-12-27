// Capture the guide's photographs in the running campus. Playwright's
// viewport determines both the rendered scene and the native overlay.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
const server = await createServer({ server: { port: 5354, host: '127.0.0.1', hmr: false, watch: null } })
const errors = []
const names = new Set(process.argv.slice(2))
const scenes = [
  ['walk', 'walk'],
  ['promenade', 'view/promenade'],
  ['infinity', 'view/infinity'],
  ['reines', 'view/reines'],
  ['roses', 'view/roses'],
  ['barclay', 'view/barclay'],
  ['watson', 'view/watson'],
  ['utc', 'view/utc'],
  ['overview', 'overview'],
  ['inner-ring', 'bike'],
  ['bus', 'bus'],
  ['map', 'map'],
  ['room', 'inside/bren-hall'],
]
await server.listen()
let browser
try {
  browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--disable-gpu-watchdog'],
  })
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  page.setDefaultTimeout(120000)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 750))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const url = server.resolvedUrls.local[0]
  await page.goto(url + '#walk')
  await page.waitForFunction(() => window.game && document.getElementById('splash').hidden)
  await page.evaluate(() => {
    game.tick = () => {}
    stage.setQuality('high')
    stage.ambient = false
    stage.sky.uniforms.windTime.value = 0
  })
  mkdirSync('docs', { recursive: true })
  for (const [name, hash] of scenes) {
    if (names.size && !names.has(name)) continue
    await page.evaluate(async (h) => {
      history.replaceState(null, '', '#' + h)
      game.deepLink()
      game.refresh()
      document.getElementById('toast').hidden = true
      const gl = stage.renderer.getContext()
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      if (gl.isContextLost()) throw Error('Rendering context lost')
      await document.fonts.ready
    }, hash)
    await page.waitForTimeout(740)
    await page.screenshot({
      path: 'docs/' + name + '.jpg',
      type: 'jpeg',
      quality: 88,
      animations: 'disabled',
    })
    console.log(name)
    if (errors.length) throw Error(errors.join('\n'))
  }
} finally {
  if (browser) await browser.close()
  await server.close()
}
