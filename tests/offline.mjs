// Exercise the actual single-file release, outside Vite and without a network.
import { chromium, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { inflateSync } from 'node:zlib'
import { readDaylight } from '../scripts/daylight.mjs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const path = new URL('../release/UC-Irvine-Explorer.html', import.meta.url)
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--disable-gpu-watchdog'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 820 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 280)))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url().slice(0, 100))
  })
  await page.context().setOffline(true)
  const click = (id) =>
    page
      .locator('[data-action="' + id + '"]:visible')
      .last()
      .click()
  const ready = () =>
    page.waitForFunction(() => document.getElementById('splash')?.hidden, null, { timeout: 75000 })
  const capture = async (tag) => {
    if (process.env.CAPTURE) {
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      )
      await page.screenshot({ path: '.cache/offline' + tag + '.png' })
    }
  }
  await page.goto(path.href)
  await ready()
  const bake = readDaylight(fileURLToPath(new URL('../public/data/', import.meta.url))).bytes
  const expected = inflateSync(bake).readUInt32LE(12)
  assert.ok(expected > 0)
  assert.equal(await page.locator('#scene').getAttribute('data-daylight-batches'), String(expected))
  console.log('Offline daylight batches', expected)
  await capture('')
  await click('settings')
  await click('ambience')
  const sound = page.locator('.panel button[data-action=ambience]')
  await expect(sound).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('#walk-sound')).toHaveAttribute('aria-pressed', 'true')
  await click('ambience')
  await expect(sound).toHaveAttribute('aria-checked', 'false')
  await expect(page.locator('#walk-sound')).toHaveAttribute('aria-pressed', 'false')
  await click('close')
  await click('views')
  await expect(page.locator('.views-grid .vista').first()).toBeVisible()
  assert.equal(
    await page.evaluate(() =>
      [...document.querySelectorAll('.vista img')].every((i) => i.src.startsWith('data:image/webp;base64,'))
    ),
    true
  )
  await click('panorama')
  await expect(page.locator('#pano-scene option')).toHaveCount(44)
  await expect(page.locator('.pano-stage iframe')).toBeHidden()
  await expect(page.locator('.pano-stage span')).toContainText('offline')
  await click('next-view')
  await click('close')
  await click('views')
  await click('tour')
  await click('ride:first')
  await capture('-campus-bus')
  await click('view')
  await capture('-window')
  await click('view')
  await click('ride')
  await click('music')
  await page.waitForFunction(() => document.querySelector('.music')?.getAttribute('aria-pressed') === 'true')
  await click('music')
  await click('map')
  await capture('-map')
  await page.fill('#search', '314')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('#selected h3').textContent(), 'Donald Bren Hall')
  await click('enter:bren-hall')
  await expect(page.locator('#room-name')).toContainText('Computer lab', { timeout: 15000 })
  await capture('-room')
  await click('photo')
  const receive = page.waitForEvent('download')
  await click('capture')
  const file = await receive
  assert.match(file.suggestedFilename(), /^UC-Irvine-\d+\.png$/)
  const png = await readFile(await file.path())
  assert.equal(png.readUInt32BE(0), 0x89504e47)
  assert.ok(png.length > 20000)
  await page.keyboard.press('Escape')
  await click('quakes')
  await click('replay:1')
  await click('toggle-replay')
  await click('shake')
  await click('end-replay')
  await page.goto(path.href + '?flat&en')
  await ready()
  await page.fill('#search', 'DBH')
  await page.keyboard.press('Enter')
  assert.match(await page.locator('#selected').textContent(), /Donald Bren Hall/)
  assert.deepEqual(errors, [])
  console.log(
    'Offline 3D, gallery and panorama fallback, bus, audio, indoor map, photos, replay and 2D fallback passed without external requests.'
  )
} finally {
  await browser.close()
}
