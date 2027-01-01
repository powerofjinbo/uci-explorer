import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Raycaster, MeshBasicMaterial, DoubleSide } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus, bearing },
  { office, offsite, toAxis, officeEntrance, officeDeck, officePath, officeStairs },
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
  [officeEntrance, 37.8],
  [officeEntrance, 24.79],
  [officeEntrance, 20.61],
  [officeEntrance, 24.79],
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
    assert.equal(changes, 20)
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
test('the return ramp walks around the divider and reaches the lower lobby under the upper hall', () => {
  const route = [[-4.5, 37.86], [-4.5, 29.14], [-21.8, 29.14], [-21.8, 24.57], [-9.195, 24.57]]
  const lower = point(...route.at(-1))
  const y = world.deck(lower.x, lower.z, -0.75)
  assert.ok(Math.abs(y + 1.064) < 0.025)
  assert.equal(world.deck(lower.x, lower.z), officeDeck)
  assert.equal(world.deck(lower.x, lower.z, undefined, 2.82), y)
  const m = new Motion(world)
  m.walkway = doors
  m.immersive = true
  m.lookAt(point(...route[0]), point(...route[1]))
  const trip = [...route.slice(1), ...route.slice(0, -1).reverse()]
  for (const station of trip) {
    const next = point(...station)
    m.yaw = bearing(m, next)
    const steps = Math.round((Math.hypot(m.x - next.x, m.z - next.z) / 1.68 + (station === trip[0] ? 0.065 : 0)) * 60)
    for (let i = 0; i < steps; i++) {
      const before = m.y
      m.step({ ...still(), forward: 1 }, 1 / 60)
      assert.ok(Math.abs(before - m.y) < 0.056, String([station, before, m.y]))
      if (i % 17) continue
      ray.set(new Vector3(m.x, m.y + 0.04, m.z), new Vector3(0, -1, 0))
      ray.far = 0.058
      if (toAxis(office, m.x, m.z)[1] <= 36.17)
        assert.ok(ray.intersectObject(mesh, false).length, 'missing paving at ' + toAxis(office, m.x, m.z))
      ray.set(new Vector3(m.x, m.y + 0.04, m.z), new Vector3(0, 1, 0))
      ray.far = 1.916
      assert.equal(ray.intersectObject(mesh, false).length, 0, 'headroom at ' + toAxis(office, m.x, m.z))
    }
    assert.ok(Math.hypot(m.x - next.x, m.z - next.z) < 0.13, String(station))
  }
  assert.ok(world.blockedAt(...offsite(-10, 27.62), -0.9))
  assert.ok(world.blockedAt(...offsite(-10, 26.43), officeDeck))
  assert.ok(!world.blockedAt(...offsite(-10, 26.43), y))
})
test('a target below the balcony follows the ramp while the same target above it takes the stairs', () => {
  const court = point(officeEntrance, 37.8)
  const upper = point(-9.12, 24.35), lower = { ...upper, y: -1.06 }
  for (const target of [upper, lower]) {
    for (const [a, b] of [[court, target], [target, court]]) {
      const path = doors.route(a, b)
      assert.ok(path?.length)
      assert.equal(path.some(p => toAxis(office, p.x, p.z)[0] < -20.56), target === lower)
      let last = a
      for (const p of path) {
        assert.ok(doors.clear(last, p))
        last = p
      }
      assert.deepEqual(path.at(-1), b)
    }
  }
})
test('the 18-step flight has a sloped soffit and two wider steps before the forecourt', () => {
  const [a, b, high, low, n] = officeStairs
  const [v, z, y, foot] = officePath
  assert.equal(n, 18)
  assert.equal(y, low)
  const samples = [[officeEntrance, (a + b) / 2 - 0.02, high + (low - high) * 8 / 18],
    [officeEntrance + 4, v + 0.02, low], [officeEntrance - 4.45, z - 0.08, (low + foot) / 2],
    [officeEntrance + 4.52, z + 0.005, foot]]
  for (const [u, v, y] of samples) {
    const [x, s] = offsite(u, v)
    assert.ok(Math.abs(world.deck(x, s) - y) < 0.001)
    ray.set(new Vector3(x, y + 0.065, s), new Vector3(0, -1, 0))
    ray.far = 0.066
    assert.ok(ray.intersectObject(mesh, false).length)
  }
  for (const v of [27.5, 29.5]) {
    const [x, z] = offsite(officeEntrance, v)
    ray.set(new Vector3(x, -0.281, z), new Vector3(0, 1, 0))
    ray.far = 4
    const hit = ray.intersectObject(mesh, false)[0]
    const soffit = high - 0.447 + (low - high - 0.02) * (v - 26.43) / (b - 26.43)
    assert.ok(Math.abs(hit.point.y - soffit) < 0.003)
  }
})
test('a film pass replaces opaque glass at all three entrances with lit spaces behind', () => {
  const solid = new Batch(), film = new Batch()
  administration(solid, new Inscriptions(), film)
  const material = new MeshBasicMaterial({ side: DoubleSide })
  const frame = solid.mesh(material), glazing = film.mesh(material)
  assert.ok(film.pos.every(Number.isFinite))
  for (const [u, v, y, du, dv, d] of [[-9.495, 25.4, 0.29, 0, -1, 2.62],
    [0.107, 22.74, 4.66, 0, -1, 2.99], [-34.8, 3.46, 4.64, 1, 0, 2.85]]) {
    const [x, z] = offsite(u, v), [a, b] = offsite(u + du, v + dv)
    ray.set(new Vector3(x, y, z), new Vector3(a - x, 0, b - z).normalize())
    ray.far = d + 6
    const first = (model) => ray.intersectObject(model, false)[0]?.distance
    assert.ok(Math.abs(first(glazing) - d) < 0.02, String([u, v, first(glazing), d]))
    const back = first(frame)
    assert.ok(back > d + 2 && back < d + 5, String([u, v, back, d]))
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
