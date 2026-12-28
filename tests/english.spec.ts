import { expect, test, type Page } from '@playwright/test'

test.use({ locale: 'zh-CN' })

// Inspect the text a player or screen reader encounters. Search aliases and
// text the player enters in the search box are independent of the interface.
async function checkEnglish(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('UC Irvine Explorer')
  await expect(page.locator('[data-action="language"],[data-action="flat-lang"]')).toHaveCount(0)
  const copy = await page.evaluate(() => {
    const values = [document.body.innerText]
    for (const el of document.querySelectorAll('[aria-label], [alt], [placeholder], [title], option')) {
      for (const attr of ['aria-label', 'title', 'alt', 'placeholder'])
        values.push(el.getAttribute(attr) || '')
      if (el instanceof HTMLOptionElement) values.push(el.text)
    }
    return values.filter((text) => /\p{Script=Han}|\bundefined\b/iu.test(text))
  })
  expect(copy).toEqual([])
}

test('the public entry, map, gallery and panel labels stay English for returning players', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'irvine.explorer.v1',
      JSON.stringify({ english: false, seen: ['park'], quality: 'low' })
    )
  })
  await page.goto('/')
  await expect(page.locator('#splash')).toBeHidden({ timeout: 100000 })
  await expect(page.locator('#where')).toContainText('Gateway')
  await checkEnglish(page)
  const action = (name: string) => page.locator('[data-action="' + name + '"]:visible').first()
  for (const [id, heading] of [
    ['settings', 'Settings'],
    ['about', 'About Explorer'],
    ['help', 'How to explore'],
  ]) {
    await action(id).click()
    await expect(page.locator('.panel:visible h2')).toHaveText(heading)
    if (id === 'about') {
      const author = page.getByRole('region', { name: 'Created by Jinbo Zhang' })
      await expect(author).toBeVisible()
      await expect(author).toContainText('B.S. Physics with Honors, Class of 2027')
      await expect(author).toContainText('University of California, Irvine')
      await expect(author).toContainText('An independent student project.')
      for (const [name, href] of [
        ['Personal website', 'https://powerofjinbo.github.io/'],
        ['GitHub', 'https://github.com/powerofjinbo'],
      ]) {
        const link = author.getByRole('link', { name })
        await expect(link).toHaveAttribute('href', href)
        await expect(link).toHaveAttribute('target', '_blank')
        await expect(link).toHaveAttribute('rel', /noopener/)
      }
    }
    await checkEnglish(page)
  }
  await action('close').click()
  for (const id of ['time', 'views', 'map']) {
    await action(id).click()
    await expect(page.locator('.panel:visible')).toHaveCount(1)
    if (id === 'map') {
      await page.fill('#search', '兰森')
      await page.locator('#search').press('Enter')
      await expect(page.locator('#selected h3')).toHaveText('Langson Library')
    }
    await checkEnglish(page)
    await action('close').click()
  }
  await page.goto('/?zh&flat#brandywine')
  await expect(page.locator('#selected h3')).toContainText('Brandywine')
  await expect(page.locator('.flat h2')).toContainText('Campus map')
  await checkEnglish(page)
})

test('loading and retry copy is English on an old link when campus data cannot load', async ({ page }) => {
  await page.route('**/data/campus.json*', (route) => route.abort())
  await page.goto('/?lang=zh')
  await expect(page.locator('#stage')).toContainText('Could not load')
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open the 2D map' })).toBeVisible()
  await checkEnglish(page)
})
