import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [
  { Gardens },
  { canopies, roses, planters },
  { onAxis, physical },
  { Campus },
  { Walkway },
  { Motion },
  { plazas },
  { Batch },
] = await modules(
  'world/flowers',
  'world/gardenSites',
  'world/terraces',
  'world/campus',
  'sim/walkway',
  'sim/motion',
  'world/plazas',
  'world/mesh'
)

test('the rose garden keeps identical roots when the camera changes detail', () => {
  const bed = new Gardens({})
  const [x, z] = onAxis(physical, roses.u, roses.v)
  const camera = new Vector3(x, 16.3, z)
  const samples = new Set()
  function roots(tier) {
    bed.update(camera, tier)
    const origins = []
    for (const mesh of bed.group.children) {
      if (!mesh.visible) continue
      const { geometry: g, instanceMatrix: m, count: n } = mesh
      assert.ok(n > 0 && n <= m.count)
      for (const attribute of Object.values(g.attributes)) assert.ok(attribute.array.every(Number.isFinite))
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
      samples.add(g.index.count)
      for (let i = 0; i < n; i++) origins.push([12, 13, 14].map((j) => m.array[i * 16 + j]))
    }
    return origins.sort((a, b) => a[0] - b[0] || a[2] - b[2])
  }
  const close = roots(4)
  assert.ok(close.length > 100)
  assert.deepEqual(roots(0), close)
  assert.ok(samples.size >= 2)
  for (const [u, , v] of close) assert.ok(Math.hypot(u - x, v - z) < roses.r)
  bed.update(new Vector3(910, 15, 910), 4)
  assert.ok(bed.group.children.every((m) => !m.visible))
})

test('patio furniture and flower beds are clear of parked carts and block walking through the centre', () => {
  const world = createCampus(Campus)
  const seats = []
  plazas(world, new Batch(), seats)
  const motion = new Motion(world)
  const walk = new Walkway(world, motion.carts, seats, [])
  for (const [u, v] of [...canopies, [roses.u, roses.v], ...planters.map((u) => [u, -4.12])]) {
    const [x, z] = onAxis(physical, u, v)
    assert.equal(walk.free(x, z), false)
    assert.ok(motion.carts.every((c) => Math.hypot(x - c.x, z - c.z) > 2.85))
  }
})
