import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, DoubleSide, Vector3, Raycaster, Scene } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus, distance },
  { Walkway },
  { Motion, still },
  { WalkTo },
  { via },
  { roseU, roseV, roseHeight, plantings },
  { Batch },
  { roseCourt },
  { gardenBronze },
  { Gardens },
] = await modules(
  'world/campus',
  'sim/walkway',
  'sim/motion',
  'sim/walkTo',
  'world/terraces',
  'world/roseLayout',
  'world/mesh',
  'world/roseCourt',
  'world/bronze',
  'world/flowers'
)
const w = createCampus(Campus)
const access = new Walkway(w, [], [], [])
function p(u, v) {
  const [x, z] = via(u + roseU, v + roseV)
  return { x, z }
}
test('rose paths preserve the visitor position when teleporting, then go around the bronze', () => {
  for (const [a, b, c, d] of [
    [0, -11.9, 0, 17.8],
    [-8, 0, 9, 0],
    [0, 17.8, 0, -16.9],
    [9, 0, -8, 0],
    [-12, 0, 22, 0.48],
  ]) {
    const from = p(a, b),
      to = p(c, d),
      label = [a, b, c, d].join(' ')
    const m = new Motion(w)
    m.immersive = true
    m.walkway = access
    const walk = new WalkTo(access, new Scene())
    m.lookAt(from, to)
    assert.equal(distance(from, m), 0, label)
    assert.ok(walk.start(m, to), label)
    for (let i = 0; i < 3000; i++) {
      const keys = still()
      assert.notEqual(walk.steer(m, keys, 1 / 30, true), 'stalled', label)
      const y = m.y
      for (let j = 0; j < 3; j++) m.step(keys, 1 / 90)
      assert.ok(Math.abs(m.y - y) < 0.208)
      if (!walk.active && !m.moving) break
    }
    assert.ok(distance(m, to) < 0.26, label + ' ended ' + distance(m, to) + ' m away')
  }
})
test('the four walks match the rendered surfaces, including the shallow grade to the bridge', () => {
  const g = new Batch()
  roseCourt(g, w)
  const mesh = g.mesh(new MeshBasicMaterial({ side: DoubleSide }))
  const probe = new Raycaster()
  for (const [a, b, c, d] of [
    [0, 1.48, 0, 18.55],
    [0, -1.45, 0, -19.784],
    [-1.41, 0, -15.72, 0],
    [1.445, 0, 12, 0],
    [16, 0, 30.109, 0],
  ]) {
    for (let i = 0; i < 56; i++) {
      const u = a + ((c - a) * i) / 55,
        v = b + ((d - b) * i) / 55
      const { x, z } = p(u, v),
        y = w.deck(x, z)
      assert.ok(Math.abs(y - roseHeight(u, v)) < 1e-6)
      probe.set(new Vector3(x, y + 0.31, z), new Vector3(0, -1, 0))
      const hit = probe.intersectObject(mesh, false)[0]
      assert.ok(hit && Math.abs(hit.point.y - y) < 0.033, 'floor at ' + [u, v])
    }
  }
})
test('the rose bed positions avoid the paths and the sculpture has continuous finite normals', () => {
  assert.equal(plantings.length, 5)
  const garden = new Gardens({})
  const c = p(0, 0)
  const bushes = garden.bushes.filter(({ center }) => distance(center, c) < 27)
  assert.ok(bushes.length > 200)
  for (const { center } of bushes) assert.ok(!w.free(center.x, center.z, 0))
  const bronze = gardenBronze({})
  const g = bronze.geometry
  g.computeBoundingBox()
  assert.ok(g.boundingBox.max.y > 0.5 && g.boundingBox.max.y < 0.7)
  for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite))
  assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
})
