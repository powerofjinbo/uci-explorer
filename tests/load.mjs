import { createServer } from 'vite'
import { readFileSync } from 'node:fs'

export async function modules(...files) {
  const server = await createServer({
    configFile: false,
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    return await Promise.all(files.map((file) => server.ssrLoadModule('/src/' + file + '.ts')))
  } finally {
    await server.close()
  }
}
export function createCampus(Campus) {
  const raw = (file) => readFileSync(new URL('../public/data/' + file, import.meta.url))
  const i16 = (file) => new Int16Array(Uint8Array.from(raw(file)).buffer)
  return new Campus(JSON.parse(raw('campus.json')), i16('relief.bin'), i16('horizon.bin'))
}
