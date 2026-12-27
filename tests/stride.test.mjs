import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules } from './load.mjs'

const [{ footfall, kneePose, pelvisHeight }] = await modules('world/stride')

test('the supporting foot holds its position while the body moves', () => {
  for (const stride of [1.23, 1.296, 1.379]) {
    const initial = footfall(0, stride)
    for (let i = 0; i <= 58; i++) {
      const f = i / 100
      const target = footfall(f, stride)
      assert.ok(Math.abs(initial.z - (target.z - f * stride)) < 1e-9)
      const y = target.y - 0.086 * Math.cos(target.angle)
      assert.ok(
        Math.abs(y - Math.max(0.071 * Math.sin(target.angle), -0.183 * Math.sin(target.angle))) < 1e-9
      )
    }
    assert.ok(footfall(0.81, stride).y > 0.148)
    assert.ok(Math.abs(footfall(0.999999, stride).z - initial.z) < 0.00001)
  }
})

test('both legs retain their lengths on level ground and 16 cm steps', () => {
  const stride = 1.345
  for (let i = 0; i < 120; i++) {
    const phase = i / 120
    for (const rise of [-0.16, 0, 0.16]) {
      const feet = [footfall(phase, stride), footfall(phase + 0.5, stride)]
      feet[1].y += rise
      const hip = pelvisHeight(...feet, phase)
      for (const target of feet) {
        const knee = kneePose(hip, target)
        assert.ok(Number.isFinite(knee.pitch + knee.shin))
        assert.ok(Math.abs(Math.hypot(hip - knee.y, knee.z) - 0.439) < 1e-6)
        assert.ok(Math.abs(Math.hypot(knee.y - target.y, knee.z - target.z) - 0.432) < 1e-6)
        assert.ok(knee.z <= Math.max(0, target.z))
      }
    }
  }
})

test('student portraits use eye-relative local geometry and stay within the material atlas', async () => {
  const { readFile } = await import('node:fs/promises')
  const [{ decodePortraits }] = await modules('world/portraits')
  const src = await readFile(new URL('../public/data/portraits.bin', import.meta.url))
  const collection = decodePortraits(Uint8Array.from(src).buffer)
  assert.ok(collection.length >= 6)
  for (const { geometry } of collection) {
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox
    assert.ok(min.x > -0.145 && max.x < 0.145 && max.y < 0.37 && min.y > -0.22)
    assert.ok(max.z < 0.325 && min.z > -0.192)
    for (const x of geometry.attributes.uv.array) assert.ok(x >= 0 && x <= 1)
    for (const index of geometry.index.array) assert.ok(index < geometry.attributes.position.count)
    assert.ok(geometry.index.count % 3 === 0)
  }
})
