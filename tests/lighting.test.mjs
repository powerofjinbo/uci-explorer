import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { Group, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus },
  { Batch, GLASS },
  { createBuildings },
  { plazas },
  { applyDaylight, ambientMap },
  { FacadePlanes, reflectedCamera },
] = await modules(
  'world/campus',
  'world/mesh',
  'world/buildings',
  'world/plazas',
  'world/skylight',
  'world/reflection'
)
const world = createCampus(Campus)
const mat = new MeshBasicMaterial()

test('the daylight bake matches all static architecture and plaza positions', () => {
  const raw = inflateSync(readFileSync(new URL('../public/data/skylight.bin', import.meta.url)))
  const data = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)
  const group = createBuildings(world, mat, false),
    b = new Batch()
  plazas(world, b, [])
  const floor = b.mesh(mat)
  floor.name = 'Plaza'
  group.add(floor)
  assert.equal(
    applyDaylight(data, [group]),
    group.children.length,
    'Regenerate with node scripts/skylight.mjs'
  )
  assert.equal(ambientMap.value.image.width, 4096)
  assert.equal(ambientMap.value.image.height, 4096)
  let mapped = 0
  for (const m of group.children) {
    const { position, dayTexel } = m.geometry.attributes
    assert.equal(dayTexel.count, position.count)
    const a = dayTexel.array
    for (let i = 0; i < a.length; i += 2) {
      if (!a[i]) continue
      mapped++
      if (a[i] > 4096 || a[i + 1] < 1 || a[i + 1] > 4096) assert.fail('invalid daylight coordinates')
    }
  }
  assert.ok(mapped > 850000)
  const field = ambientMap.value.image.data
  const at = (x, z) => field[(z + 512) * 4096 + x + 512]
  assert.ok(at(-2, 23) > at(140, -275) + 57)
})
test('opaque walls occlude panes when choosing a surface for reflections', () => {
  const make = (solid) => {
    const g = new Batch()
    g.box(0, 1, 0, 14, 11, 0.3, 'white', 0, GLASS, 5)
    if (solid) g.box(0, 1, 2, 14, 11, 0.3, 'white')
    const m = g.mesh(mat)
    m.name = 'Buildings'
    const group = new Group()
    group.add(m)
    const f = new FacadePlanes()
    f.survey(group)
    return f
  }
  const c = new PerspectiveCamera(45, 1, 0.08, 4000)
  c.position.set(0, 1, 5)
  assert.ok(make(false).choose(c, 40))
  assert.equal(make(true).choose(c, 40), undefined)
  c.rotateY(Math.PI)
  assert.equal(make(false).choose(c, 40), undefined)
})
test('a single mirror projection covers all UHD tiles and clips the space behind the pane', () => {
  for (const normal of [new Vector3(0, 1, 0), new Vector3(0.8, 0, 0.6)]) {
    const eye = new Vector3(7, 5, 7)
    const d = 1.74
    const focus = eye
      .clone()
      .addScaledVector(normal, d - normal.dot(eye))
      .add(new Vector3(0.02, 0.01, -1))
    const a = new PerspectiveCamera(67, 16 / 9, 0.08, 42000),
      b = new PerspectiveCamera()
    a.position.copy(eye)
    a.lookAt(focus)
    a.updateMatrixWorld()
    const projections = []
    for (const x of [-112, 1168, 2448]) {
      a.setViewOffset(3840, 2160, x, -112, 1504, 1304)
      assert.ok(reflectedCamera(a, normal, d, b))
      assert.ok(Math.abs(b.position.dot(normal) + eye.dot(normal) - 2 * d) < 1e-7)
      const p = eye.clone().addScaledVector(normal, d - normal.dot(eye))
      assert.ok(p.clone().addScaledVector(normal, 0.1).project(b).z > -1)
      assert.ok(p.clone().addScaledVector(normal, -0.1).project(b).z < -1)
      projections.push(b.projectionMatrix.clone())
    }
    assert.ok(projections.every((m) => m.equals(projections[0])))
  }
})
