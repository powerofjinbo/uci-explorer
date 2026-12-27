import * as T from 'three'
import { readCampusFile } from './campus'

export const ambientMap = { value: new T.DataTexture(new Uint8Array([255]), 1, 1, T.RedFormat) }
ambientMap.value.needsUpdate = true
export const hasSolarPaths = { value: 0 }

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
export function applyDaylight(buffer: ArrayBuffer | undefined, objects: T.Group[], compact=false) {
  if (!buffer) return 0
  const row = new Uint32Array(buffer, 0, 4)
  const directional = row[0] === 0x36494355
  const indirect = directional || row[0] === 0x35494355
  const full = directional && !compact
  if ((!indirect && row[0] !== 0x34494355) || row[1] !== 4096 || row[2] !== 4096)
    throw new Error('Unknown daylight atlas')
  const [, w, h, count] = row
  const sky = new Uint8Array(buffer, 16, w * h)
  let pixels = sky
  const slots = new Map<number, { sky: T.BufferAttribute, bounce?: T.BufferAttribute }>()
  let start = 16 + w * h
  if (indirect) {
    // R holds the fine visibility charts. Four quadrants of G store
    // the slower-varying diffuse transfer, sharing one texture unit.
    const next = new Uint8Array(buffer, start, w * h)
    start += w * h
    const stride=full?4:2
    pixels = new Uint8Array(stride * w * h)
    for (let i = 0; i < sky.length; i++) {
      pixels[i * stride] = sky[i]
      pixels[i * stride + 1] = next[i]
    }
    if(directional){
      // Both 4-bit lobes expand into normalised hardware-filtered
      // channels. A smaller device can keep the RGB diffuse field alone.
      if(full){
        const paths = new Uint8Array(buffer, start, w * h)
        for(let i=0;i<paths.length;i++){
          pixels[i*4+2]=(paths[i]&15)*17
          pixels[i*4+3]=(paths[i]>>>4)*17
        }
      }
      start+=w*h
    }
  }
  for (let i = 0; i < count; i++) {
    const [stamp, size] = new Uint32Array(buffer, start, 2)
    start += 8
    const entry = () => {
      const attribute = new T.BufferAttribute(new Uint16Array(buffer, start, 2 * size), 2)
      start += size * 4
      return attribute
    }
    slots.set(stamp, { sky: entry(), bounce: indirect ? entry() : undefined })
  }
  if (start !== buffer.byteLength) throw new Error('Incomplete daylight atlas')
  const map = new T.DataTexture(pixels, w, h, full ? T.RGBAFormat : indirect ? T.RGFormat : T.RedFormat)
  hasSolarPaths.value = full ? 1 : 0
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  ambientMap.value = map
  const matched = new Set<number>()
  // District chunks share the same position buffers and differ only in
  // their indices. Hash each unique stream once.
  const seen=new Map<unknown, number>()
  for (const obj of objects)
    for (const m of obj.children) {
      if (!(m instanceof T.Mesh) || !['Buildings', 'Plaza'].includes(m.name)) continue
      const pos=m.geometry.attributes.position
      let key=seen.get(pos)
      if (key==null){key=meshStamp(m.geometry);seen.set(pos,key)}
      const coord=slots.get(key)
      if (!coord || coord.sky.count !== m.geometry.attributes.position.count) continue
      m.geometry.setAttribute('dayTexel', coord.sky)
      if (coord.bounce) m.geometry.setAttribute('bounceTexel', coord.bounce)
      matched.add(key)
    }
  return matched.size
}
