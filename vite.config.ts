import { createHash } from 'node:crypto'
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

// Keep the production assets under the host's 25 MiB limit without
// reducing the atlas or quantizing the transfer coefficients again.
// Development and the baker still share the original deflate stream.
function splitDaylight(): Plugin {
  const source = resolve('public/data/skylight.bin')
  const bake = readFileSync(source)
  const hash = createHash('sha256').update(bake).digest('hex').slice(0, 16)
  const count = Math.ceil(bake.length / (16 * 1024 * 1024))
  const stride = Math.ceil(bake.length / count)
  const names = Array.from({ length: count }, (_, i) => `skylight-${hash}-${i}.bin`)
  return {
    name: 'split-daylight',
    config: () => ({ define: { 'import.meta.env.UCI_DAYLIGHT_FILES': JSON.stringify(names) } }),
    writeBundle({ dir }) {
      if (!dir || !count) throw new Error('Missing daylight output')
      const copy = resolve(dir, 'data/skylight.bin')
      if (copy === source || !bake.equals(readFileSync(copy)))
        throw new Error('Daylight changed while building')
      names.forEach((name, i) => {
        writeFileSync(resolve(dir, 'data', name), bake.subarray(i * stride, (i + 1) * stride))
      })
      unlinkSync(copy)
    },
  }
}

export default defineConfig(({ command }) => ({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 850 },
  server: { host: '127.0.0.1' },
  plugins: command === 'build' ? [splitDaylight()] : [],
}))
