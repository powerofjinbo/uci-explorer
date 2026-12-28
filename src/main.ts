import './ui/base.css'
import { campusImage } from './content/vistas'
import { Scene } from './world/render'
import { loadCampus } from './world/campus'
import { Profile } from './sim/profile'
import { el } from './ui/shared'
import { plainMap } from './ui/flat'
import { Game } from './sim/game'

const splash = el('splash'),
  profile = new Profile(document.documentElement.lang === 'en')
const { t } = profile
el<HTMLImageElement>('cover').src = campusImage('welcome.webp')
async function progress(n: number, zh: string, en: string) {
  el('stage').textContent = t(zh, en)
  splash.querySelector('progress')!.value = n
  el('progress-label').textContent = n + '%'
  await new Promise<void>((r) => requestAnimationFrame(() => r()))
}
async function main() {
  await progress(8, '载入尔湾校区', 'Loading UC Irvine')
  const world = await loadCampus()
  const canvas = el<HTMLCanvasElement>('scene')
  const twoD = new URLSearchParams(location.search).has('flat')
  if (
    twoD ||
    !canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
  ) {
    plainMap(world, profile, !twoD)
    return
  }
  const stage = new Scene(canvas, world)
  await stage.build(progress)
  canvas.dataset.daylightBatches = String(stage.litBatches)
  await progress(84, '标记校园导览点', 'Marking places to explore')
  const game = new Game(stage, profile)
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    game.controls.reset()
    el('stage').textContent = t('显卡连接中断，正在等待恢复…', 'Waiting for graphics to reconnect…')
    splash.hidden = false
    splash.classList.remove('ready')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    stage.sky.light.shadow.needsUpdate = true
    game.refresh()
    splash.hidden = true
  })
  await progress(96, '准备出发', 'Getting ready')
  game.start()
  await progress(100, '欢迎来到尔湾', 'Welcome to Irvine')
  splash.classList.add('ready')
  setTimeout(() => {
    if (!splash.classList.contains('ready')) return
    splash.hidden = true
    if (game.motion.immersive && !game.motion.photo && !game.blocked) {
      game.hud.toast(
        matchMedia('(pointer: coarse)').matches
          ? t('点击地面行走 · 拖动环顾', 'Tap ground to walk · Drag to look')
          : t(
              '点击地面或 WASD 行走 · 拖动环顾 · X 换景',
              'Click ground or use WASD to walk · Drag to look · X for views'
            ),
        'Footprints',
        4800
      )
    }
  }, 520)
  if (import.meta.env.DEV)
    Object.assign(window, {
      stage,
      game,
      world,
      preview: (x: number, z: number, yaw: number, pitch: number, m = 1) => {
        stage.motion.teleport({
          x,
          z,
          yaw,
          pitch,
          y: world.deck(x, z) + (m === 2 ? 125 : 0),
          mode: m === 2 ? 'fly' : m === 3 ? 'bike' : 'walk',
        })
        game.refresh()
      },
    })
}
main().catch((e) => {
  console.error(e)
  el('stage').textContent = t(
    '载入失败，请检查网络或尝试二维地图。',
    'Could not load. Check your connection or try the 2D map.'
  )
  const retry = document.createElement('button'),
    flat = document.createElement('button')
  retry.textContent = t('重新载入', 'Retry')
  retry.onclick = () => location.reload()
  flat.textContent = t('打开二维地图', 'Open the 2D map')
  flat.onclick = () => {
    const u = new URL(location.href)
    u.searchParams.set('flat', '1')
    location.href = u.href
  }
  splash.querySelector('.opening')!.append(retry, flat)
})
