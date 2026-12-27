// Layout regression across desktop and touch breakpoints. Only rendering
// and animation are paused. The live HUD is populated by normal game actions.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { host: '127.0.0.1', port: 5360, hmr: false, watch: null } })
await server.listen()
const b = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--disable-gpu-watchdog'],
})
const failures = []
try {
  for (const touch of [false, true]) {
    const p = await b.newPage({
      viewport: { width: touch ? 390 : 1340, height: 800 },
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    p.on('pageerror', (err) => failures.push(err.message))
    await p.goto(server.resolvedUrls.local[0])
    await p.waitForFunction(() => document.getElementById('splash')?.hidden === true, null, {
      timeout: 110000,
    })
    await p.evaluate(() => {
      stage.markSubmitted = () => {}
      stage.render = () => {}
      stage.resize = () => {}
      game.tick = () => {}
    })
    for (const language of ['zh', 'en']) {
      if (language === 'en')
        await p.evaluate(async () => {
          await game.act('language')
          game.close()
        })
      assert.ok((await p.getAttribute('html', 'lang')).startsWith(language))
      const sizes = [
        [344, 704],
        [375, 667],
        [429, 872],
        [620, 900],
        [680, 885],
        [681, 501],
        [690, 414],
        [760, 720],
        [790, 850],
        [791, 492],
        [851, 720],
        [900, 640],
        [960, 768],
        [1068, 585],
        [1199, 629],
        [1201, 760],
        [1279, 796],
        [1321, 918],
        [1390, 728],
        [1536, 864],
        [1920, 1080],
        [800, 450],
        [667, 375],
        [932, 430],
        [530, 400],
        [1020, 570],
        [320, 568],
        [360, 720],
        [390, 844],
        [432, 930],
        [568, 320],
        [640, 360],
        [660, 900],
        [720, 1080],
        [768, 1024],
        [844, 390],
        [850, 650],
        [852, 650],
        [915, 425],
        [940, 620],
        [1024, 768],
        [1120, 680],
        [1240, 740],
        [1440, 900],
      ]
      for (const [width, height] of sizes) {
        await p.setViewportSize({ width, height })
        const results = await p.evaluate(async () => {
          await new Promise((r) => requestAnimationFrame(r))
          const results = []
          const rect = (id) => document.querySelector(id)?.getBoundingClientRect()
          for (const state of [
            'walk',
            'walknear',
            'walknav',
            'walkinside',
            'fly',
            'cart',
            'near',
            'tour',
            'inside',
          ]) {
            game.exit()
            game.cancel()
            if (state.startsWith('walk')) {
              game.deepLink()
              if (state === 'walknav') await game.act('route:arc')
              if (state === 'walknear') {
                game.jump(game.guide.get('bren-hall'))
                game.near = game.guide.get('bren-hall')
              }
              if (state === 'walkinside') game.enter(game.guide.get('bren-hall'))
            } else if (state === 'fly') {
              game.immerse(false, false)
              game.motion.home()
            }
            if (state === 'near') game.jump(game.guide.get('bren-hall'))
            if (state === 'cart') {
              const m = game.motion,
                c = m.carts[0]
              m.lookAt({ x: c.x - 2, z: c.z }, c)
              m.change('cart')
            }
            if (state === 'tour') await game.act('tour-start:first')
            if (state === 'inside') game.enter(game.guide.get('bren-hall'))
            game.hud.resize()
            game.refresh()
            document.querySelector('#toast').hidden = true
            const ids = [
              '.walk-place',
              '.walk-camera',
              '.walk-switch',
              '.explore-tools',
              '.brand',
              '.right-top',
              '#compass',
              '.controls',
              '.right-base',
              '.left-base',
              '#stick',
              '#hold-buttons',
              '#hints',
              '#nav',
              '#room-name',
              '#toast',
            ]
            const list = ids
              .map((q) => [q, rect(q)])
              .filter(
                ([q, r]) =>
                  r?.width && r.height && getComputedStyle(document.querySelector(q)).visibility !== 'hidden'
              )
            const err = []
            for (let j = 0; j < list.length; j++) {
              const [a, r] = list[j]
              if (r.x < -0.1 || r.y < -0.1 || r.right > innerWidth + 0.1 || r.bottom > innerHeight + 0.1)
                err.push(a + ' edges')
              for (const [c, v] of list.slice(j + 1)) {
                const x = Math.min(v.right, r.right) - Math.max(v.left, r.left)
                const y = Math.min(v.bottom, r.bottom) - Math.max(v.top, r.top)
                if (x >= 4 && y >= 4) err.push(a + ' ' + c + ' ' + Math.round(x) + 'x' + Math.round(y))
              }
            }
            if (err.length) results.push([state, ...err])
          }
          game.exit()
          game.cancel()
          game.deepLink()
          await game.act('views')
          const panel = document.querySelector('.panel.views')
          if (!panel) throw new Error('Starting point gallery is missing')
          const err = []
          const frame = panel.getBoundingClientRect()
          if (
            frame.left < 0 ||
            frame.right > innerWidth + 0.1 ||
            frame.top < 0 ||
            frame.bottom > innerHeight + 0.1
          )
            err.push('gallery bounds')
          for (const node of panel.querySelectorAll(
            'header,.panel-body,.views-toolbar,.views-footer,.vista,.vista b,.keep-light'
          )) {
            if (node.scrollWidth > node.clientWidth + 1)
              err.push(
                (node.className || node.nodeName) + ' overflows by ' + (node.scrollWidth - node.clientWidth)
              )
          }
          if (rect('.views .panel-body').height < 78) err.push('gallery is too short')
          for (const node of panel.querySelectorAll('.vista')) {
            const badge = node.querySelector('span').getBoundingClientRect()
            const title = node.querySelector('b').getBoundingClientRect()
            const tag = node.querySelector('em')?.getBoundingClientRect()
            if (tag && tag.x < badge.right + 1) err.push('location overlaps the clock')
            if (title.top < badge.bottom) err.push('title overlaps badge ' + node.dataset.action)
          }
          if (rect('.views header h2').height > 34) err.push('wrapped gallery heading')
          if (rect('#views-count').height > 24) err.push('wrapped count')
          if (
            rect('.views header').bottom > rect('.views-toolbar').y + 0.2 ||
            rect('.views-toolbar').bottom > rect('.views .panel-body').y + 0.2 ||
            rect('.views .panel-body').bottom > rect('.views-footer').y + 0.2
          )
            err.push('controls overlap')
          if (err.length) results.push(['gallery', ...new Set(err)])
          game.close()
          return results
        })
        if (results.length) failures.push([language, touch ? 'touch' : 'desktop', width, height, results])
      }

      console.log(
        sizes.length,
        'viewport sizes',
        touch ? 'touch' : 'desktop',
        language,
        'in 9 travel states and the gallery'
      )
    }
    await p.close()
  }
  assert.deepEqual(failures, [])
} finally {
  await b.close()
  await server.close()
}
