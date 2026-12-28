import type { Quality } from '../world/render'
import type { TFn } from '../content/guide'

const id = 'irvine.explorer.v1'
export class Profile {
  english = false
  quality: Quality = 'auto'
  labels = true
  first = false
  volume = 0.44
  motion = true
  students = true
  seen = new Set<string>()
  tours = new Set<string>()
  best: Record<string, number> = {}
  storage = true
  constructor(defaultEnglish = false) {
    this.english = defaultEnglish
    const query = new URLSearchParams(location.search)
    try {
      const data = JSON.parse(localStorage.getItem(id) || '{}')
      if (typeof data.english === 'boolean') this.english = data.english
      if (['auto', 'low', 'medium', 'high', 'ultra'].includes(data.quality)) this.quality = data.quality
      this.first = !!data.first
      this.labels = data.labels !== false
      this.students = data.students !== false
      this.motion = data.motion ?? !matchMedia('(prefers-reduced-motion: reduce)').matches
      if (data.volume >= 0 && data.volume <= 1) this.volume = +data.volume
      if (Array.isArray(data.seen)) this.seen = new Set(data.seen)
      if (Array.isArray(data.tours)) this.tours = new Set(data.tours)
      if (data.best && typeof data.best === 'object') this.best = data.best
    } catch {
      this.storage = false
    }
    if (query.has('en') || query.get('lang') === 'en') this.english = true
    if (query.has('zh') || query.get('lang') === 'zh') this.english = false
  }
  t: TFn = (cn, en) => (this.english ? en : cn)
  save() {
    try {
      const { english, quality, labels, first, volume, motion, students, seen, best, tours } = this
      localStorage.setItem(
        id,
        JSON.stringify({
          english,
          quality,
          labels,
          first,
          volume,
          motion,
          students,
          seen: [...seen],
          best,
          tours: [...tours],
        })
      )
    } catch {
      this.storage = false
    }
  }
  visit(id: string) {
    if (this.seen.has(id)) return false
    this.seen.add(id)
    this.save()
    return true
  }
  record(id: string, score: number, low = false) {
    const prev = this.best[id]
    if (prev != null && (low ? prev <= score : prev >= score)) return false
    this.best[id] = score
    this.save()
    return true
  }
}
