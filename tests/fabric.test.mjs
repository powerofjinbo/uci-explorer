import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { modules } from './load.mjs'

const [{ drape, newCloth }] = await modules('world/flags')
test('flag hoists are fixed and every row keeps its woven length through a gust', () => {
  const panel = newCloth()
  const p = panel.attributes.position
  const cols = panel.parameters.widthSegments,
    rows = panel.parameters.heightSegments
  for (const width of [1.746 * 1.9, 1.746 * 1.5]) {
    let last
    for (let j = 0; j < 21; j++) {
      drape(panel, width, 0.5 * j, 0.95)
      const corner = new Vector3().fromBufferAttribute(p, p.count - 1)
      if (last) assert.ok(corner.distanceTo(last) > 0.0001)
      last = corner
      for (let k = 0; k <= rows; k++) {
        const a = new Vector3().fromBufferAttribute(p, k * (cols + 1))
        assert.ok(Math.abs(a.x - 0.144) < 1e-6 && Math.abs(a.z) < 1e-6)
        let length = 0
        for (let i = 1; i <= cols; i++) {
          const b = new Vector3().fromBufferAttribute(p, k * (cols + 1) + i)
          length += a.distanceTo(b)
          a.copy(b)
        }
        assert.ok(Math.abs(width - length) < 1e-5)
      }
    }
  }
})
