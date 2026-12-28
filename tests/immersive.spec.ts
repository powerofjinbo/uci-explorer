import { expect, test } from '@playwright/test'
import { readFile, readdir } from 'node:fs/promises'

test('opening on foot, ground picking, lighting, the gallery, and a 4K PNG', async ({ page }) => {
  test.setTimeout(260000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 600))
  })
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  await page.waitForFunction(() => !!window.game && document.getElementById('splash')?.hidden, null, {
    timeout: 90000,
  })
  const act = (id: string) => page.locator('[data-action="' + id + '"]:visible').last()
  await expect(page.locator('#where')).toContainText('Gateway')
  const atStart = await page.evaluate(() => window.game.motion.pose)
  expect(atStart.mode).toBe('walk')
  expect(await page.evaluate(() => window.game.motion.immersive)).toBe(true)
  await page.mouse.click(644, 482)
  await expect.poll(() => page.evaluate(() => window.game.motion.z)).toBeLessThan(atStart.z - 0.23)
  await expect(act('stop-walk')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(act('stop-walk')).toHaveCount(0)
  await expect(act('views')).toBeVisible()
  await page.keyboard.press('x')
  await expect(page.locator('.vista').first()).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLImageElement>('.vista img')].every((img) => img.naturalWidth >= 480)
      )
    )
    .toBe(true)
  await expect(page.locator('#toast')).toBeHidden()
  const previews = (await readdir('public/data'))
    .filter(name => /^view-.*\.webp$/.test(name))
    .map(name => 'vista:' + name.slice(5, -5))
    .sort()
  const cards = page.locator('.vista')
  expect(await cards.evaluateAll(items => items.map(i => i.getAttribute('data-action')).sort())).toEqual(previews)
  // BC's Cavern and Brandywine & Middle Earth must read the same in the
  // thumbnail, tooltip and screen reader, in either language.
  expect(
    await cards.evaluateAll(items => items.every(card => {
      const title = card.querySelector('b')?.textContent
      const label = card.getAttribute('aria-label')
      return title && label?.startsWith(title + ' · ') && label === card.getAttribute('title')
    }))
  ).toBe(true)
  await act('view-group:life').click()
  const life = page.locator('.vista[data-collection="life"]')
  await expect(page.locator('.vista:visible')).toHaveCount(await life.count())
  await expect(act('vista:cafe')).toBeVisible()
  await expect(act('vista:robots')).toBeVisible()
  await expect(act('vista:rain')).toBeHidden()
  await act('view-group:light').click()
  await expect(act('vista:barclay')).toBeVisible()
  await page.locator('.panel.views').focus()
  await page.keyboard.press('ArrowRight')
  await expect(act('vista:barclay')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(act('view-group:light')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(act('vista:barclay')).toBeFocused()
  await page.keyboard.press('End')
  await expect(page.locator('.vista[data-collection="light"]').last()).toBeFocused()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await expect(act('vista:rain')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect.poll(() => page.evaluate(() => window.game.stage.sky.weather)).toBe('rain')
  await act('views').click()
  await page.check('#preserve-light')
  await act('vista:infinity').click()
  await expect(page.locator('#where')).toContainText('喷泉')
  expect(await page.evaluate(() => window.game.stage.sky.weather)).toBe('rain')
  await act('views').click()
  await act('vista:infinity').click()
  await expect.poll(() => page.evaluate(() => window.game.stage.sky.weather)).toBe('clear')
  await page.keyboard.press('p')
  const download = page.waitForEvent('download', { timeout: 139000 })
  await act('capture-4k').click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^UC-Irvine-4K-\d+\.png$/)
  const buffer = await readFile((await file.path())!)
  expect(buffer.readUInt32BE(0)).toBe(0x89504e47)
  expect([buffer.readUInt32BE(16), buffer.readUInt32BE(20)]).toEqual([3840, 2160])
  await page.keyboard.press('Escape')
  await expect(act('views')).toBeVisible()
  await act('uhd').click()
  await expect(page.locator('#uhd-switch')).toHaveAttribute('aria-pressed', 'true', { timeout: 42000 })
  expect(
    await page.evaluate(() => {
      const c = window.game.stage.canvas
      return [c.width, c.height]
    })
  ).toEqual([3840, 2160])
  await page.keyboard.press('k')
  await expect(act('uhd')).toHaveAttribute('aria-pressed', 'false', { timeout: 42000 })
  await act('home').click()
  await expect(act('mode:fly')).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => { location.hash = 'view/bio-cafe' })
  await expect(act('place:b-1051403930')).toContainText('Starbucks')
  expect(errors).toEqual([])
})
