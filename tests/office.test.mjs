import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Raycaster, MeshBasicMaterial, DoubleSide } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus, bearing },
  { office, offsite, toAxis },
  { Motion, still },
  { Walkway },
  { Batch },
  { Inscriptions },
  { administration, CampusClock },
] = await modules(
  'world/campus',
  'world/terraces',
  'sim/motion',
  'sim/walkway',
  'world/mesh',
  'world/craft',
  'world/administration'
)
const world = createCampus(Campus)
const doors = new Walkway(world, [], [], [])
const point = (u, v) => {
  const [x, z] = offsite(u, v)
  return { x, z }
}
const g = new Batch()
administration(g, new Inscriptions())
const mesh = g.mesh(new MeshBasicMaterial({ side: DoubleSide }))
const ray = new Raycaster()
const cycle = [
  [1.135, 37.8],
  [1.135, 24.79],
  [1.135, 20.61],
  [1.135, 24.79],
  [-22.2, 24.79],
  [-22.2, 14.55],
  [-37.02, 14.55],
  [-37.02, -0.01],
  [-32.93, -0.01],
  [-37.02, -0.01],
  [-48.25, -0.01],
]
test('walk from the flag court to the two Aldrich lobbies and Ring Mall in both directions', () => {
  const m = new Motion(world)
  m.immersive = true
  m.walkway = doors
  for (const path of [cycle, [...cycle].reverse()]) {
    m.lookAt(point(...path[0]), point(...path[1]))
    let changes = 0
    for (let i = 1; i < path.length; i++) {
      const b = point(...path[i])
      m.yaw = bearing(m, b)
      const steps = Math.round((Math.hypot(m.x - b.x, m.z - b.z) / 1.68 + (i === 1 ? 0.065 : 0)) * 60)
      for (let j = 0; j < steps; j++) {
        const y = m.y
        m.step({ ...still(), forward: 1 }, 1 / 60)
        const dh = Math.abs(y - m.y)
        if (dh > 0.116) changes++
        assert.ok(dh < 0.159)
      }
      assert.ok(Math.hypot(m.x - b.x, m.z - b.z) < 0.128, String(path[i]))
    }
    assert.equal(changes, 18)
  }
})
test('stair treads and both balconies have a floor at the exact navigation height and free headroom', () => {
  assert.ok(g.pos.every(Number.isFinite) && g.normals.every(Number.isFinite))
  const directions = [
    [0, 1, 0],
    [0, -1, 0],
  ].map((v) => new Vector3(...v))
  for (let n = 1; n < cycle.length; n++) {
    const [a, b] = cycle[n - 1],
      [u, v] = cycle[n]
    const len = Math.hypot(u - a, v - b),
      count = Math.ceil(len / 0.52)
    for (let j = 0; j <= count; j++) {
      const t = j / count
      const [x, z] = offsite(a + (u - a) * t, b + (v - b) * t),
        y = world.deck(x, z)
      const [p, q] = toAxis(office, x, z)
      if (p < -46.51 || q > 36.17) continue
      ray.set(new Vector3(x, y + 0.04, z), directions[0])
      ray.far = 1.91
      assert.equal(ray.intersectObject(mesh, false).length, 0, String([p, q]))
      ray.set(new Vector3(x, y + 0.04, z), directions[1])
      ray.far = 0.065
      assert.ok(ray.intersectObject(mesh, false).length > 0, String([p, q]))
    }
  }
})
test('tap navigation follows the open corner of the balcony in either direction', () => {
  for (const path of [
    [cycle[0], cycle[7]],
    [cycle[7], cycle[0]],
  ]) {
    const from = point(...path[0]),
      to = point(...path[1])
    const route = doors.route(from, to)
    assert.ok(route?.length >= 4)
    assert.ok(route.some((p) => toAxis(office, p.x, p.z)[0] < -20))
    assert.deepEqual(route.at(-1), to)
  }
})
test('tower dial is synchronized to scene minutes, including at midnight', () => {
  const clock = new CampusClock()
  for (const [minute, hour, hand] of [
    [0, 0, 0],
    [195, 3.25, 15],
    [750.5, 12.508333333333, 30.5],
    [1440, 24, 0],
  ]) {
    clock.update(minute)
    const [h, m] = clock.group.children
    assert.ok(Math.abs(h.rotation.z + (hour * Math.PI) / 6) < 1e-8)
    assert.ok(Math.abs(Math.cos(m.rotation.z + (hand * Math.PI) / 30) - 1) < 1e-8)
  }
})
