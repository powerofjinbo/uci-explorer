import { expect, test, type Page } from '@playwright/test'
import type { Game } from '../src/sim/game'
import { readFile } from 'node:fs/promises'

declare global {
  interface Window {
    game: Game
  }
}
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const issues: string[] = []
  errors.set(page, issues)
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('response', (res) => {
    if (res.status() >= 400) issues.push(res.status() + ' ' + res.url())
  })
})
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]))

const action = (p: Page, id: string) => p.locator('[data-action="' + id + '"]:visible').last()
const click = (p: Page, id: string) => action(p, id).click()
async function launch(page: Page, path = '/') {
  await page.goto(path)
  await page.waitForFunction(() => !!window.game && document.getElementById('splash')?.hidden, null, {
    timeout: 70000,
  })
  await expect(page.locator('#scene')).toBeVisible()
}
async function select(page: Page, query: string) {
  await page.fill('#search', query)
  await page.locator('#search').press('Enter')
  await expect(page.locator('#selected h3')).toBeVisible()
}
const pose = (p: Page) => p.evaluate(() => window.game.motion.pose)

test('flight, camera drag, all four travel modes, sitting and photo download', async ({ page }) => {
  await launch(page, '/#overview')
  const start = await pose(page)
  expect(start.mode).toBe('fly')
  await page.keyboard.down('w')
  await expect.poll(async () => (await pose(page)).z).toBeLessThan(start.z - 0.4)
  await page.keyboard.up('w')
  const y = (await pose(page)).y
  await page.keyboard.down('Space')
  await expect.poll(async () => (await pose(page)).y).toBeGreaterThan(y + 0.8)
  await page.keyboard.up('Space')
  const high = (await pose(page)).y
  await page.keyboard.down('c')
  await expect.poll(async () => (await pose(page)).y).toBeLessThan(high - 0.1)
  await page.keyboard.up('c')
  await page.mouse.move(505, 385)
  await page.mouse.down()
  await page.mouse.move(585, 371, { steps: 3 })
  await page.mouse.up()
  expect((await pose(page)).yaw).toBeGreaterThan(start.yaw + 0.12)
  await page.keyboard.press('1')
  await expect(action(page, 'mode:walk')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('v')
  await expect.poll(() => page.evaluate(() => window.game.motion.first)).toBe(true)
  await page.keyboard.press('v')
  await page.keyboard.press('3')
  await expect(action(page, 'mode:bike')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('2')
  await expect(action(page, 'mode:fly')).toHaveAttribute('aria-pressed', 'true')
  // Place the player next to real interactive objects and use the public controls.
  await page.evaluate(() => {
    const { motion: m } = window.game
    const c = m.carts[0]
    m.lookAt({ x: c.x - 2, z: c.z }, c)
    window.game.invalidate()
  })
  await page.keyboard.press('e')
  expect((await pose(page)).mode).toBe('cart')
  await page.keyboard.press('e')
  expect((await pose(page)).mode).toBe('walk')
  const target=await page.evaluate(() => {
    const { stage, motion: m } = window.game
    // Both benches here are within reach. The nearer one follows its
    // neighbour in the seat table, so a first-match search gets it wrong.
    const seat = stage.seats.find((s)=>s.x===.354&&s.z===80.798)!
    m.lookAt({x:seat.x+.88,z:seat.z+.36},seat)
    window.game.invalidate()
    return {x:seat.x,z:seat.z,yaw:seat.yaw}
  })
  await page.waitForFunction(() => document.querySelector('#hints')?.textContent?.includes('Sit down'))
  await page.keyboard.press('e')
  expect(await page.evaluate(() => window.game.motion.seated)).toBe(true)
  expect(await pose(page)).toMatchObject(target)
  await page.keyboard.press('e')
  expect(await page.evaluate(()=>window.game.motion.seated)).toBe(false)
  await page.keyboard.down('w')
  await expect.poll(async () => (await pose(page)).x).toBeGreaterThan(target.x+.86)
  await page.keyboard.up('w')
  await page.keyboard.press('p')
  await click(page, 'zoom-in')
  await expect(page.locator('#zoom-value')).toHaveText('1.3×')
  const receive = page.waitForEvent('download')
  await click(page, 'capture')
  const image = await receive
  expect(image.suggestedFilename()).toMatch(/^UC-Irvine-\d+\.png$/)
  const data = await readFile((await image.path())!)
  expect(data.readUInt32BE(0)).toBe(0x89504e47)
  expect(data.length).toBeGreaterThan(20000)
  await page.keyboard.press('Escape')
  await expect(page.locator('#camera-tools')).toBeHidden()
})

test('indoor directory, a legacy language preference, routes and a full guided tour', async ({ page }) => {
  await page.addInitScript(() => {
    const id = 'irvine.explorer.v1'
    if (!localStorage.getItem(id)) localStorage.setItem(id, JSON.stringify({ english: false }))
  })
  await launch(page, '/?lang=zh')
  await page.keyboard.press('i')
  await expect(page.locator('#places .place-row')).toHaveCount(18)
  await select(page, 'DBH')
  await expect(page.locator('#selected h3')).toHaveText('Donald Bren Hall')
  await click(page, 'enter:bren-hall')
  await expect(page.locator('#room-name')).toContainText('Computer lab')
  await expect(page.locator('#progress-count')).toHaveText('1/61')
  await page.keyboard.press('Escape')
  await expect(page.locator('#room-name')).toBeHidden()
  await page.keyboard.press('m')
  await click(page, 'filter:all')
  await select(page, 'ARC')
  await expect(page.locator('#selected h3')).toContainText('Recreation')
  await click(page, 'route:arc')
  await expect(page.locator('#nav')).toContainText('Rec Center')
  await click(page, 'follow')
  await expect(action(page, 'follow')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.down('ArrowLeft')
  await expect(action(page, 'follow')).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.up('ArrowLeft')
  await click(page, 'skip')
  await expect(page.locator('#nav')).toBeHidden()
  await page.keyboard.press('j')
  await click(page, 'tour-start:first')
  await expect(page.locator('.route-info')).toContainText('Watson')
  const itinerary = await page.evaluate(() => window.game.activeTour!.ids)
  expect(itinerary.slice(0, 3)).toEqual(['watson', 'rose-garden', 'barclay'])
  for (const stop of itinerary.slice(1)) {
    expect(await page.evaluate(() => window.game.nav.target?.id)).toBe(stop)
    await click(page, 'skip')
  }
  await expect(page.locator('#nav')).toBeHidden()
  expect(await page.evaluate(() => window.game.profile.tours.has('first'))).toBe(true)
  await click(page, 'settings')
  await expect(page.locator('[data-action="language"]')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.locator('#quality').selectOption('low')
  await click(page, 'close')
  await page.reload()
  await page.waitForFunction(() => !!window.game && document.getElementById('splash')?.hidden, null, {
    timeout: 60000,
  })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('#modes')).toContainText('Walk')
  expect(await page.evaluate(() => window.game.profile.seen.size)).toBeGreaterThanOrEqual(12)
  expect(await page.evaluate(() => window.game.stage.active)).toBe('low')
})

test('clock, rain, local music, activity records and playback controls', async ({ page }) => {
  await launch(page, '/?en#inside/brandywine')
  await expect(page.locator('#room-name')).toContainText('Dining')
  await page.keyboard.press('g')
  for (let j = 0; j < 5; j++) {
    const order = await page
      .locator('[data-step]')
      .evaluateAll((list) => list.map((el) => (el as HTMLElement).dataset.flavour))
    expect(order.length).toBeGreaterThanOrEqual(2)
    for (const i of order) await click(page, 'mix:' + i)
  }
  await expect(page.locator('.results')).toBeVisible()
  await click(page, 'games')
  await click(page, 'play:quiz')
  for (let j = 0; j < 5; j++) {
    await page.keyboard.press('1')
    await expect(page.locator('#explain')).toBeVisible()
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('.results')).toBeVisible()
  expect(await page.evaluate(() => Object.keys(window.game.profile.best).sort())).toEqual(['cafe', 'quiz'])
  await click(page, 'games')
  await click(page, 'play:shoot')
  await expect(page.locator('#shot')).toBeVisible()
  await click(page, 'throw')
  await page.keyboard.press('Escape')
  await click(page, 'stop-game')
  await page.keyboard.press('i')
  await expect(page.locator('#room-name')).toBeHidden()
  await page.keyboard.press('t')
  const date=page.locator('#scene-date')
  await date.fill('2026-12-21')
  await expect(page.locator('#time-zone')).toHaveText('PST')
  await click(page,'day:1007')
  await expect(page.locator('#time-value')).toHaveText('16:47')
  await expect(page.locator('#minutes')).toHaveValue('1007')
  await date.fill('2026-05-06')
  await expect(page.locator('#time-zone')).toHaveText('PDT')
  await click(page, 'day:1179')
  await click(page, 'ambience')
  await expect(action(page, 'ambience')).toHaveAttribute('aria-checked', 'true')
  await click(page, 'weather:rain')
  await click(page, 'close')
  await expect(page.locator('#clock')).toContainText('19:39')
  expect(await page.evaluate(() => window.game.stage.sky.weather)).toBe('rain')
  await click(page, 'music')
  await expect(action(page, 'music')).toHaveAttribute('aria-pressed', 'true')
  await click(page, 'music')
  await page.keyboard.press('q')
  await expect(page.locator('.event')).toHaveCount(3)
  await click(page, 'replay:2')
  await expect(page.locator('#replay')).toContainText('CI.STG')
  await click(page, 'toggle-replay')
  await expect(action(page, 'shake')).toHaveAttribute('aria-pressed', 'false')
  await page.locator('#scrub').focus()
  await page.keyboard.press('End')
  await expect(page.locator('#counter')).toContainText('40.0')
  await click(page, 'toggle-replay')
  await click(page, 'shake')
  await expect(action(page, 'shake')).toHaveAttribute('aria-pressed', 'true')
  await click(page, 'end-replay')
  await expect(page.locator('#replay')).toHaveCount(0)
})

test('touchscreen joystick, rotation, assisted travel and map search', async ({ browser, baseURL }) => {
  const phone = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const issues: string[] = []
  phone.on('pageerror', (e) => issues.push(e.message))
  try {
    await launch(phone)
    await expect(phone.locator('#stick')).toBeVisible()
    const stick = (await phone.locator('#stick').boundingBox())!
    const client = await phone.context().newCDPSession(phone)
    const x = stick.x + stick.width / 2,
      y = stick.y + stick.height / 2
    const original = await pose(phone)
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 42 }] })
    await expect.poll(async () => (await pose(phone)).z).toBeLessThan(original.z - 0.45)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => phone.evaluate(() => window.game.controls.active)).toBe(false)
    await action(phone, 'map').tap()
    await select(phone, '314')
    await action(phone, 'flyto:bren-hall').tap()
    await expect(action(phone, 'follow')).toHaveAttribute('aria-pressed', 'true')
    await action(phone, 'skip').tap()
    await expect(phone.locator('#nav')).toBeHidden()
    await phone.setViewportSize({ width: 844, height: 390 })
    await action(phone, 'mode:bike').tap()
    await expect(action(phone, 'mode:bike')).toHaveAttribute('aria-pressed', 'true')
    await action(phone, 'games').tap()
    for (const id of ['ring', 'sky', 'hunt']) {
      await action(phone, 'play:' + id).tap()
      await expect(phone.locator('#session')).toBeVisible()
      await phone.keyboard.press('Escape')
    }
    await action(phone, 'stop-game').tap()
    await expect(phone.locator('#session')).toBeHidden()
    expect(issues).toEqual([])
  } finally {
    await phone.close()
  }
})

test('no WebGL automatically opens the 2D map with search, directions, stamps and English labels', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(context, {
      apply(target, self, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, self, args)
      },
    })
  })
  await page.goto('/?zh')
  await expect(page.locator('.flat-info')).toContainText('WebGL 2 is unavailable')
  await select(page, 'ARC')
  await expect(page.locator('#selected h3')).toHaveText('Anteater Recreation Center')
  await click(page, 'flat-route')
  await click(page, 'flat-jump')
  await expect(page.locator('#flat-count')).toHaveText('1')
  await expect(page.locator('[data-action="flat-lang"]')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('h2')).toContainText('Campus map')
  await select(page, 'Langson')
  await expect(page.locator('#selected h3')).toHaveText('Langson Library')
})

test('board by stop, ride, switch to first person, alight and change activities', async ({ page }) => {
  await launch(page, '/#bus')
  await expect(page.locator('.bus-bar')).toContainText('Campus loop')
  await click(page, 'bus-pause')
  await click(page, 'bus-next')
  await expect(page.locator('.bus-bar')).toContainText('Puerta del Sol South')
  await click(page, 'bus-fast')
  await expect(action(page, 'bus-fast')).toHaveAttribute('aria-pressed', 'true')
  await click(page, 'view')
  await expect(action(page, 'view')).toHaveAttribute('aria-pressed', 'true')
  await click(page, 'ride')
  await expect(action(page, 'mode:walk')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('e')
  await expect(page.locator('.bus-bar')).toBeVisible()
  await page.keyboard.press('g')
  await click(page, 'play:ring')
  expect(await page.evaluate(() => window.game.shuttle.riding)).toBe(false)
  await page.keyboard.press('Escape')
  await click(page, 'stop-game')
  await click(page, 'map')
  await select(page, 'shuttle')
  await click(page, 'ride:stop-137')
  await expect(page.locator('.bus-bar')).toContainText('Puerta del Sol South')
  await click(page, 'map')
  await select(page, 'DBH')
  await click(page, 'enter:bren-hall')
  await expect(page.locator('#room-name')).toContainText('Computer lab')
  expect(await page.evaluate(() => window.game.shuttle.riding)).toBe(false)
})
