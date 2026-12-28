import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { readDaylight } from './scripts/daylight.mjs'

export default defineConfig(({ mode }) => {
  const { names } = readDaylight(resolve('public/data'))
  return {
    base: './',
    plugins: [
      mode === 'pages' && {
        name: 'english-pages-entry',
        transformIndexHtml(html) {
          return html
            .replace('<html lang="zh-Hans">', '<html lang="en">')
            .replace('UC Irvine Explorer · 校园漫游', 'UC Irvine Explorer')
            .replace('正在载入校园地图', 'Loading the campus map')
        },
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
