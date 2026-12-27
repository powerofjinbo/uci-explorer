import * as T from 'three'
import { readCampusFile } from './campus'

export const ambientMap = { value: new T.DataTexture(new Uint8Array([255]), 1, 1, T.RedFormat) }
ambientMap.value.needsUpdate = true

// Validate individual batches while rebuilding a district. A changed footprint
// can fall back to hemispheric light without displacing other patches.
export function meshStamp(g: T.BufferGeometry) {
  const p = g.attributes.position.array
  let tag = p.length
  for (let i = 0; i < p.length; i += 29) tag = Math.imul(tag ^ Math.round(p[i] * 16), 16777619)
  return tag >>> 0
}
export async function daylightData() {
  if (typeof DecompressionStream === 'undefined') return undefined
  const file = await readCampusFile('skylight.bin')
  if (!file.ok || !file.body) return
  const inflated = file.body.pipeThrough(new DecompressionStream('deflate'))
  return new Response(inflated).arrayBuffer()
}
export function applyDaylight(buffer: ArrayBuffer | undefined, objects: T.Group[]) {
  if (!buffer) return 0
  const row = new Uint32Array(buffer, 0, 4)
  if (row[0] !== 0x34494355 || row[1] !== 4096) throw new Error('Unknown daylight atlas')
  const [, w, h, count] = row
  const pixels = new Uint8Array(buffer, 16, w * h)
  const slots = new Map<number, T.Uint16BufferAttribute>()
  let start = 16 + w * h
  for (let i = 0; i < count; i++) {
    const [stamp, size] = new Uint32Array(buffer, start, 2)
    start += 8
    slots.set(stamp, new T.Uint16BufferAttribute(new Uint16Array(buffer, start, 2 * size), 2))
    start += size * 4
  }
  const map = new T.DataTexture(pixels, w, h, T.RedFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  ambientMap.value = map
  const matched = new Set<number>()
  for (const obj of objects)
    for (const m of obj.children) {
      if (!(m instanceof T.Mesh) || !['Buildings', 'Plaza'].includes(m.name)) continue
      const key = meshStamp(m.geometry),
        coord = slots.get(key)
      if (!coord || coord.count !== m.geometry.attributes.position.count) continue
      m.geometry.setAttribute('dayTexel', coord)
      matched.add(key)
    }
  return matched.size
}
