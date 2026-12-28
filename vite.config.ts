import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { readDaylight } from './scripts/daylight.mjs'

export default defineConfig(({ mode }) => {
  const { names } = readDaylight(resolve('public/data'))
  return {
    base: './',
    plugins: [
      mode === 'pages' && {
        name: 'github-pages',
        generateBundle() {
          this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' })
        },
      },
    ],
    build: { target: 'es2022', chunkSizeWarningLimit: 850 },
    server: { host: '127.0.0.1' },
    define: { 'import.meta.env.UCI_DAYLIGHT_FILES': JSON.stringify(names) },
  }
})
