import './ui/base.css'
import { campusImage } from './content/vistas'
import { Scene } from './world/render'
import { loadCampus } from './world/campus'
import { Profile } from './sim/profile'
import { el } from './ui/shared'
import { plainMap } from './ui/flat'
import { Game } from './sim/game'

const splash = el('splash'),
  profile = new Profile()
el<HTMLImageElement>('cover').src = campusImage('welcome.webp')
async function progress(n: number, message: string) {
  el('stage').textContent = message
  splash.querySelector('progress')!.value = n
  el('progress-label').textContent = n + '%'
  await new Promise<void>((r) => requestAnimationFrame(() => r()))
}
async function main() {
  await progress(8, 'Loading UC Irvine')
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
  await progress(84, 'Marking places to explore')
  const game = new Game(stage, profile)
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    game.controls.reset()
    el('stage').textContent = 'Waiting for graphics to reconnect…'
    splash.hidden = false
    splash.classList.remove('ready')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    stage.sky.light.shadow.needsUpdate = true
    game.refresh()
    splash.hidden = true
  })
  await progress(96, 'Getting ready')
  game.start()
  await progress(100, 'Welcome to Irvine')
  splash.classList.add('ready')
  setTimeout(() => {
    if (!splash.classList.contains('ready')) return
    splash.hidden = true
    if (game.motion.immersive && !game.motion.photo && !game.blocked) {
      game.hud.toast(
        matchMedia('(pointer: coarse)').matches
          ? 'Tap to walk · Drag to look around'
          : 'Click or use WASD to walk · Drag to look around · X for views',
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
  el('stage').textContent = 'Could not load. Check your connection or try the 2D map.'
  const retry = document.createElement('button'),
    flat = document.createElement('button')
  retry.textContent = 'Retry'
  retry.onclick = () => location.reload()
  flat.textContent = 'Open the 2D map'
  flat.onclick = () => {
    const u = new URL(location.href)
    u.searchParams.set('flat', '1')
    location.href = u.href
  }
  splash.querySelector('.opening')!.append(retry, flat)
})
