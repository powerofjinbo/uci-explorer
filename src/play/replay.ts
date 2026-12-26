import records from '../content/waves.json'
import { clamp, lerp } from '../world/campus'
import type { Game } from '../sim/game'
import { button, el, esc, icon, link, tool } from '../ui/shared'
import type { PerspectiveCamera } from 'three'

type RecordData = (typeof records)[number]
const length = (r: RecordData) => r.samples[0].length / r.rate
function trace(node: HTMLCanvasElement, r: RecordData, progress: number, small = false) {
  const c = node.getContext('2d')!
  const w = node.width,
    h = node.height
  c.clearRect(0, 0, w, h)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const traces = small ? [r.samples[1]] : r.samples
  traces.forEach((data, i) => {
    const row = h / traces.length,
      y = row * (i + 0.5)
    c.strokeStyle = small ? '#18395336' : '#ffffff46'
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(w, y)
    c.stroke()
    const gradient = c.createLinearGradient(0, 0, w, 0)
    const played = small ? '#186cad' : ['#65d9ff', '#ffce51', '#a3dec1'][i]
    gradient.addColorStop(progress, played)
    gradient.addColorStop(progress, small ? played : '#ffffff86')
    c.strokeStyle = gradient
    c.lineWidth = small ? 2 : 2.4
    c.beginPath()
    for (let j = 0; j < data.length; j++)
      c.lineTo((w * j) / (data.length - 1), y - (row * 0.46 * data[j]) / 1000)
    c.stroke()
  })
  if (!small) {
    c.fillStyle = 'white'
    c.fillRect(progress * w - 1, 0, 2, h)
    c.font = '600 18px sans-serif'
    ;['E', 'N', 'Z'].forEach((s, i) => c.fillText(s, 4, (h * (i + 0.32)) / 3))
  }
}
export class Replay {
  current?: RecordData
  elapsed = 0
  playing = false
  movement = false
  private lastFrame = -1
  constructor(readonly game: Game) {}
  private get t() {
    return this.game.t
  }
  menu() {
    const { t } = this
    this.stop()
    const items = records
      .map(
        (r, i) => `<div class="event">
      <div><b>M ${r.mag} · ${esc(r.label)}</b><small>${r.local} PT · ${r.epicentral} km</small>
      ${link('https://earthquake.usgs.gov/earthquakes/eventpage/' + r.id + '/executive', 'USGS ' + icon('ArrowUpRight'), 'source')}</div>
      <canvas width="280" height="92" id="record-${i}"></canvas>
      ${button('replay:' + i, icon('Play') + '40 s', t('回放', 'Replay') + ' ' + r.label, 'light')}</div>`
      )
      .join('')
    this.game.panels.open(
      'quakes',
      t('南加州地震记录', 'Southern California seismograms'),
      'Activity',
      `
      <p>${t('三次历史地震，来自同一座台站。下方里程为震中到 Aldrich Park 的近似水平距离，时间为当地时间。', 'Three historical events recorded at one station. Distances are approximate horizontal distances from Aldrich Park to the epicenter. Dates are local.')}</p>
      <div class="events">${items}</div>
      <div class="station">
        <h4>${icon('Activity')} CI.STG · Santiago</h4>
        <p>${t('台站距公园约 7 公里。每段截取 40 秒，三个方向的加速度经过滤波，按每次事件各自的峰值缩放。晃动效果仅供演示，与建筑实际响应无关。', 'The station is about 7 km from the park. Each 40-second clip shows three filtered acceleration channels scaled to that event’s peak. Optional camera motion is illustrative. It does not model building response.')}</p>
        <small>${link('https://doi.org/10.7914/SN/CI', 'Caltech/USGS SCSN')} · ${link('https://doi.org/10.7909/C3WD3xH1', 'SCEDC')} · HNE / HNN / HNZ</small>
      </div>`,
      false,
      'quakes'
    )
    records.forEach((r, i) => trace(el('record-' + i), r, 1, true))
  }
  start(i: number) {
    const r = records[i]
    if (!r) return
    this.game.games.stop()
    this.game.close()
    this.game.cancel()
    this.current = r
    this.elapsed = 0
    this.playing = true
    this.lastFrame = -1
    this.movement = false
    const { t } = this
    const ui = document.createElement('div')
    ui.className = 'glass float'
    ui.id = 'replay'
    ui.innerHTML = `<div><b>M ${r.mag} · ${esc(r.label)}</b><span>${r.local.slice(0, 10)}</span>${tool('end-replay', 'X', t('结束回放', 'End replay'))}</div>
      <canvas width="800" height="150" id="trace"></canvas>
      <input aria-label="${t('回放进度', 'Playback position')}" type="range" id="scrub" min="0" max="${length(r)}" step="0.04" value="0">
      <div>${tool('toggle-replay', 'Pause', t('播放或暂停', 'Play or pause'), 'playback')}
        <small id="counter"></small>
        ${button('shake', icon('Activity') + t('镜头晃动', 'Camera motion'), '', 'shake', 'aria-pressed="false"')}
        ${tool('quakes', 'List', t('选择记录', 'All records'))}
      </div><em>CI.STG · Santiago &nbsp; · &nbsp; ${t('历史回放', 'Historical replay')} &nbsp; · &nbsp; SCSN / SCEDC</em>`
    el('hud').append(ui)
    el<HTMLInputElement>('scrub').oninput = (e) => {
      this.elapsed = +(e.target as HTMLInputElement).value
      this.lastFrame = -1
      this.update(0)
    }
    this.update(0)
  }
  private state() {
    const button = document.querySelector('#replay .playback')
    if (button) button.innerHTML = icon(this.playing ? 'Pause' : this.elapsed >= 40 ? 'RotateCcw' : 'Play')
  }
  update(dt: number) {
    const r = this.current
    if (!r) return
    if (this.playing) this.elapsed += dt
    const len = length(r),
      frame = Math.floor(this.elapsed * r.rate)
    if (frame === this.lastFrame) return
    if (this.elapsed >= len) {
      this.elapsed = len
      this.playing = false
      this.state()
    }
    this.lastFrame = frame
    el('counter').textContent = this.elapsed.toFixed(1) + ' / ' + len + ' s'
    el<HTMLInputElement>('scrub').value = String(this.elapsed)
    trace(el('trace'), r, this.elapsed / len)
    if (this.movement) this.game.invalidate()
  }
  apply(camera: PerspectiveCamera) {
    if (!this.current || !this.playing || !this.movement) return
    const r = this.current,
      t = this.elapsed * r.rate,
      i = Math.floor(t)
    const amp = (j: number) => {
      const a = r.samples[j]
      return lerp(a[i] || 0, a[i + 1] || 0, t - i) / 1000
    }
    camera.rotateZ(clamp(amp(0) * 0.019, -0.018, 0.018))
    camera.rotateY(amp(1) * 0.009)
    camera.rotateX(amp(2) * 0.012)
    camera.updateMatrixWorld()
  }
  stop() {
    if (!this.current) return
    el('replay')?.remove()
    this.current = undefined
    this.playing = false
    this.game.invalidate()
  }
  action(k: string, arg: string) {
    switch (k) {
      case 'quakes':
        this.menu()
        break
      case 'replay':
        this.start(+arg)
        break
      case 'end-replay':
        this.stop()
        break
      case 'toggle-replay':
        this.playing = !this.playing
        if (this.elapsed >= 40) this.elapsed = 0
        this.state()
        this.game.invalidate()
        break
      case 'shake':
        this.movement = !this.movement
        document.querySelector('#replay .shake')?.setAttribute('aria-pressed', String(this.movement))
        this.game.invalidate()
        break
      default:
        return false
    }
    return true
  }
}
