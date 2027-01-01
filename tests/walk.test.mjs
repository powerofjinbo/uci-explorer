import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus },
  { Guide },
  { Motion, still },
  { gateway, physical, onAxis },
  { Batch },
  { Inscriptions },
  { library },
  { rowland, reines },
  { plazas },
  { uhdFrame },
  { panoramas, closestPanorama },
] = await modules(
  'world/campus',
  'content/guide',
  'sim/motion',
  'world/terraces',
  'world/mesh',
  'world/craft',
  'world/libraries',
  'world/sciences',
  'world/plazas',
  'world/render',
  'content/panoramas'
)
const world = createCampus(Campus)

test('UHD framing preserves aspect ratio on wide displays and portrait phones', () => {
  assert.deepEqual(uhdFrame(1280, 720), [3840, 2160])
  assert.deepEqual(uhdFrame(900, 1600), [2160, 3840])
  for (const [w, h] of [
    [394, 859],
    [870, 392],
    [3440, 1440],
    [1600, 1200],
    [2560, 1440],
    [721, 721],
  ]) {
    const [x, y] = uhdFrame(w, h)
    assert.ok(x * y <= 3840 * 2160)
    assert.ok(Math.abs(x / y - w / h) < 0.001)
    assert.ok(Math.max(x, y) === 3840 || Math.min(x, y) === 2160)
  }
})

test('panorama links are unique UCI tour URLs and every associated stop exists', () => {
  assert.equal(new Set(panoramas.map((p) => p.url)).size, panoramas.length)
  assert.ok(panoramas.length >= 44)
  const guide = new Guide(world)
  for (const p of panoramas) {
    assert.equal(new URL(p.url).origin, 'https://tour.admissions.uci.edu')
    if (!p.place) continue
    const stop = guide.get(p.place)
    assert.ok(stop, p.place)
    assert.equal(closestPanorama(guide, stop.entry, p.place).place, p.place)
  }
})

const passages = [
  ['Park to Flagpoles', gateway, [152, 0.24], [296, 0.24], 43],
  ['Langson near entrance', gateway, [192, 1.73], [192, 18.42], 10],
  ['Langson far entrance', gateway, [206, 1.55], [206, 18.42], 10],
  ['Gateway Study Center', gateway, [193, -1.64], [193, -16.72], 10],
  ['Physical Sciences', physical, [-13, 0.46], [-40, 0.46], 30],
  ['Rowland Hall lower flight', physical, [-5.45, -11.971], [-11.33, -11.971], 18],
  ['Rowland Hall return', physical, [-11.33, -11.971], [-11.33, -16.66], 12],
  ['Rowland Hall Ring Mall entrance', physical, [-79.54, -53.982], [-74.62, -53.982], 9],
]

test('both directions of the main promenade and all access stairs are traversable at walking speed', () => {
  const m = new Motion(world)
  m.immersive = true
  for (const [name, t, start, end, expected] of passages) {
    for (const [a, b] of [
      [start, end],
      [end, start],
    ]) {
      const [x, z] = onAxis(t, ...a),
        [u, v] = onAxis(t, ...b)
      m.lookAt({ x, z }, { x: u, z: v })
      const length = Math.hypot(x - u, z - v)
      let count = 0
      for (let i = 0; i < Math.floor((length / 1.68 + 0.065) * 60); i++) {
        const y = m.y
        m.step({ ...still(), forward: 1 }, 1 / 60)
        if (Math.abs(m.y - y) > 0.065) count++
        assert.ok(Math.abs(m.y - y) < 0.174, name)
      }
      assert.equal(count, expected, name)
      assert.ok(Math.hypot(m.x - u, m.z - v) < 0.12, name)
    }
  }
})

test('no architectural mesh intersects the eye path, even at the top of the stairs', () => {
  const g = new Batch(),
    text = new Inscriptions()
  for (const big of [true, false]) library(g, big, text)
  rowland(g, text)
  reines(g, text)
  plazas(world, g, [])
  assert.equal(g.surface.length * 3, g.pos.length)
  assert.ok(g.pos.every(Number.isFinite) && g.normals.every(Number.isFinite))
  const mesh = g.mesh(new MeshBasicMaterial({ side: DoubleSide }))
  // Test the whole corridor with a ray at waist level,
  // one at eye level, and one .16 m above it. Break the route into pieces no longer than one flight.
  const ray = new Raycaster()
  for (const [name, t, start, end] of passages) {
    const [x, z] = onAxis(t, ...start),
      [u, v] = onAxis(t, ...end)
    const length = Math.hypot(x - u, z - v)
    const steps = Math.ceil(length / 4.3)
    const point = (i, h) => {
      const a = x + ((u - x) * i) / steps,
        b = z + ((v - z) * i) / steps
      return new Vector3(a, world.deck(a, b) + h, b)
    }
    for (let j = 1; j <= steps; j++) {
      for (const h of [0.775, 1.66, 1.82]) {
        const origin = point(j - 1, h),
          dir = point(j, h).sub(origin)
        ray.far = dir.length() + 0.004
        ray.set(origin, dir.normalize())
        const hits = ray.intersectObject(mesh, false)
        if (hits.length) assert.fail(name + ' at ' + JSON.stringify(hits[0].point))
      }
    }
  }
})
