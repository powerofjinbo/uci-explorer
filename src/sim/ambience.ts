import { clamp } from '../world/campus'
import type { Scene } from '../world/render'

// Request and decode the loops only in response to an explicit opt-in.
// A shared filter lets the sound soften indoors and high above campus.
export class Ambience {
  enabled = false
  private ctx?: AudioContext
  private mixer?: BiquadFilterNode
  private inputs: GainNode[] = []
  private loading?: Promise<void>
  private last = ''

  async set(on: boolean) {
    this.enabled = on
    this.last = ''
    if (!on) {
      if (this.ctx?.state === 'running') await this.ctx.suspend()
      return
    }
    try {
      this.ctx ??= new AudioContext()
      await this.ctx.resume()
      this.loading ??= this.load(this.ctx)
      await this.loading
    } catch (e) {
      this.enabled = false
      this.inputs = []
      this.loading = undefined
      const prior = this.ctx
      this.ctx = undefined
      await prior?.close().catch(() => {})
      throw e
    }
  }
  private async load(ctx: AudioContext) {
    const buffers = await Promise.all(
      ['./grove.mp3', './rain.mp3'].map(async (url) => {
        const data = await fetch(url)
        if (!data.ok) throw Error('Could not load the nature loop')
        return ctx.decodeAudioData(await data.arrayBuffer())
      })
    )
    this.mixer = ctx.createBiquadFilter()
    this.mixer.type = 'lowpass'
    this.mixer.Q.value = -3
    this.mixer.connect(ctx.destination)
    for (const buffer of buffers) {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      const channel = ctx.createGain()
      channel.gain.value = 0
      source.connect(channel).connect(this.mixer)
      this.inputs.push(channel)
      source.start()
    }
  }
  visibility(hidden: boolean) {
    const ctx = this.ctx
    if (ctx && this.enabled) void (hidden ? ctx.suspend() : ctx.resume()).catch(() => {})
  }
  update(stage: Scene, level: number) {
    if (!this.enabled || !this.ctx || !this.mixer || this.inputs.length !== 2) return
    const { sky, motion: m, interior } = stage
    const rain = sky.weather === 'rain'
    const day = sky.minutes > 360 && sky.minutes < 1210
    const height = m.flying ? clamp(Math.round(m.altitude / 4) / 47) : 0
    const key = [rain, day, height, !!interior, level].join()
    if (this.last === key) return
    this.last = key
    const t = this.ctx.currentTime
    const volume = (1 - 0.73 * height) * level * (interior ? 0.32 : 1)
    this.mixer.frequency.setTargetAtTime(interior ? 1250 : 15000 - 10400 * height, t, 0.42)
    this.inputs[0].gain.setTargetAtTime(volume * (rain ? 0.097 : day ? 0.52 : 0.17), t, 0.48)
    this.inputs[1].gain.setTargetAtTime(volume * (rain ? 1 : 0), t, 0.4)
  }
}
