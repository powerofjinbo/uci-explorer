// Build the static material masks ahead of time after editing paint.ts, roads,
// areas or tree locations. Chromium draws the same canvas commands as the map.
// Requires Playwright Chromium and ImageMagick with a WebP encoder.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'

const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  configFile: false,
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
server.middlewares.use((req, res, next) => {
  if (req.url !== '/bake') {
    next()
    return
  }
  res.setHeader('content-type', 'text/html')
  res.end('<!doctype html><title>Campus material painter</title>')
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] })
  const page = await browser.newPage()
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/bake')
  for (const [name, scale, soil] of [
    ['basepaths', 4 / 3, false],
    ['subsoil', 1, true],
  ]) {
    const png = await page.evaluate(
      async ([scale, soil]) => {
        const { loadCampus } = await import('/src/world/campus.ts')
        const { atlas } = await import('/src/world/paint.ts')
        const surface = atlas(await loadCampus(), false, scale, undefined, soil)
        if (soil) {
          const { encodeSubsoil } = await import('/src/world/soilLayers.ts')
          const ink = surface.getContext('2d')
          const pixels = ink.getImageData(0, 0, surface.width, surface.height)
          encodeSubsoil(pixels.data)
          ink.putImageData(pixels, 0, 0)
        }
        return surface.toDataURL('image/png').split(',')[1]
      },
      [scale, soil]
    )
    const data = spawnSync('convert', ['png:-', '-quality', '91', 'webp:-'], {
      input: Buffer.from(png, 'base64'),
      maxBuffer: 67108864,
    })
    if (data.status !== 0) throw Error(data.error || data.stderr?.toString() || 'Unable to encode mask')
    await writeFile('public/data/' + name + '.webp', data.stdout)
    console.log(name, data.stdout.length, 'bytes')
  }
} finally {
  if (browser) await browser.close()
  await server.close()
}
