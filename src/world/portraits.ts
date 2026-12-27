import * as T from 'three'
import { readCampusFile } from './campus'
import { atlas } from './textures'

// Compiled by scripts/portraits.py. Each record contains a head, eyes,
// eyebrows and alpha-cut hair in the same atlas and local coordinate frame.
export function decodePortraits(data: ArrayBuffer) {
  const reader = new DataView(data)
  if (reader.getUint32(0) !== 0x55434932) throw new Error('Unknown portrait data')
  const count = reader.getUint32(4, true)
  let offset = 8
  const records = []
  for (let i = 0; i < count; i++) {
    const n = reader.getUint16(offset, true)
    const length = reader.getUint16(offset + 2, true)
    const skin = new T.Color(reader.getUint32(offset + 4) >>> 8)
    offset += 8
    const position = new Float32Array(n * 3)
    const uv = new Float32Array(n * 2)
    for (let j = 0; j < n; j++, offset += 10) {
      for (let k = 0; k < 3; k++) position[j * 3 + k] = reader.getInt16(offset + k * 2, true) * 0.0001
      for (let k = 0; k < 2; k++) uv[j * 2 + k] = reader.getUint16(offset + 6 + k * 2, true) / 65535
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.BufferAttribute(position, 3))
    geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(data, offset, length), 1))
    offset += length * 2
    geometry.computeVertexNormals()
    records.push({ geometry, skin })
  }
  if (offset !== data.byteLength) throw new Error('Portrait buffer length mismatch')
  return records
}
export async function readPortraits() {
  return decodePortraits(await (await readCampusFile('portraits.bin')).arrayBuffer())
}
export type Portraits = ReturnType<typeof decodePortraits>

export const portraitMaterial = new T.MeshLambertMaterial({
  map: atlas.portraits,
  alphaTest: 0.38,
  side: T.DoubleSide,
  shadowSide: T.DoubleSide,
})
