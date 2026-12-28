// Run after npm run build. Exercise the same relative URLs on a static host.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { inflateSync } from 'node:zlib'
import { readDaylight } from '../scripts/daylight.mjs'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'

const path = new URL('../dist/data/', import.meta.url)
const source = readDaylight(fileURLToPath(new URL('../public/data/', import.meta.url))).bytes
const files = (await readdir(path)).filter((name) => name.startsWith('skylight'))
files.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
assert.ok(files.length > 0)
const pieces = await Promise.all(files.map((name) => readFile(new URL(name, path))))
assert.ok(pieces.every((part) => part.length > 0 && part.length <= 16 * 1024 * 1024))
assert.ok(Buffer.concat(pieces).equals(source), 'The packaged atlas differs from the bake')
const expected = inflateSync(source).readUInt32LE(12)
assert.ok(expected > 0)
const site = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--disable-gpu-watchdog'],
  })
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  const hits = [], errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)))
  page.on('response', (res) => {
    const file = new URL(res.url()).pathname.split('/').pop()
    if (file.startsWith('skylight')) hits.push([file, res.status()])
  })
  await page.goto(site.resolvedUrls.local[0] + '#view/croul')
  await page.waitForFunction(() => document.getElementById('splash')?.hidden, null, { timeout: 150000 })
  assert.deepEqual(errors, [])
  assert.deepEqual(hits.sort(), files.map((name) => [name, 200]).sort())
  assert.equal(await page.locator('#scene').getAttribute('data-daylight-batches'), String(expected))
  console.log('Browser loaded', files.length, 'parts,', source.length, 'bytes,', expected, 'daylight batches')
} finally {
  await browser?.close()
  await site.close()
}
