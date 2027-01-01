import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { modules, createCampus } from './load.mjs'

const [{ Campus, distance }, { Guide, tours }, { Motion, still }, { Navigation }] = await modules(
  'world/campus',
  'content/guide',
  'sim/motion',
  'sim/navigation'
)
const world = createCampus(Campus),
  guide = new Guide(world)
const m = new Motion(world),
  nav = new Navigation(world, new Scene(), m.carts)

test('indoor directory includes searchable room types and excludes outdoor locations', () => {
  assert.equal(guide.query('', 'indoor').length, 18)
  assert.equal(guide.query('阅览室', 'indoor').length, 2)
  assert.equal(guide.query('Reading room', 'indoor').length, 2)
  assert.equal(guide.query('DBH', 'indoor')[0].id, 'bren-hall')
  assert.equal(guide.query('park', 'indoor').length, 0)
})

function simulate(from, to, mode, dt) {
  const a = guide.get(from),
    b = guide.get(to)
  m.lookAt(a.entry, a, mode, 120)
  nav.set(m, b)
  nav.follow(m, a)
  const timeout = nav.left / (m.flying ? 10 : 2.5) + 45
  const name = from + ' to ' + to + ' (' + mode + ')'
  const n = Math.ceil(dt / 0.016)
  for (let t = 0; t < timeout; t += dt) {
    const input = still()
    assert.notEqual(nav.control(m, input, dt), 'stalled', name)
    for (let q = 0; q < n; q++) {
      const previous = m.y
      m.step(input, dt / n)
      if (!m.flying && Math.abs(previous - m.y) > 0.5) assert.fail('Jump in height on ' + name)
    }
    if (nav.update(m, dt)) {
      assert.ok(distance(m, b.entry) < 6.2, name)
      return
    }
  }
  assert.fail('Timed out ' + name)
}
test('all 42 walking legs can be followed without leaving the bridge deck or getting stuck', () => {
  for (const tour of tours) {
    const ids = tour.ids
    for (let i = 1; i < ids.length; i++) simulate(ids[i - 1], ids[i], 'walk', 0.085)
  }
})
test('the return from Education to Social Science Plaza clears the SSPS east stair walls', () => {
  simulate('education', 'social-plaza', 'walk', 0.085)
})
test('assisted travel works at low frame rates and manual steering disengages it', () => {
  for (const target of ['utc', 'arts-plaza', 'basic-needs', 'crawford', 'bren-hall', 'arc']) {
    simulate('park', target, 'walk', 0.21)
    simulate('park', target, 'fly', 0.21)
  }
  nav.set(m, guide.get('park'))
  nav.follow(m)
  nav.control(m, { ...still(), side: 1 }, 0.03)
  assert.equal(nav.following, false)
  assert.equal(nav.target.id, 'park')
})

const { Shuttle } = (await modules('sim/shuttle'))[0]
test('transit search, 11 campus stops, curbside clearances and bridge deck undersides', () => {
  const bus = new Shuttle(guide)
  assert.equal(guide.query('校车').length, 20)
  assert.equal(guide.query('停车').length, 8)
  assert.equal(guide.query('APS')[0].name, 'Anteater Parking Structure')
  assert.equal(bus.stops.length, 11)
  assert.ok(bus.length > 5500 && bus.length < 5700)
  for (const [i, station] of bus.stops.entries()) {
    if (i) assert.ok(station.at > bus.stops[i - 1].at)
    assert.equal(station.place.lineIndex, i)
    assert.ok(distance(bus.point(station.at), station.place) < 19)
  }
  let under = 0
  for (let i = 0; i < bus.length; i += 0.5) {
    bus.at = i
    const p = bus.pose
    assert.ok(Math.abs(p.slope) < 0.14, 'excessive grade at ' + i)
    for (const d of [-4.98, 0, 4.98])
      for (const u of [-1.24, 1.24]) {
        const x = p.x + Math.sin(p.yaw) * d + Math.cos(p.yaw) * u
        const z = p.z - Math.cos(p.yaw) * d + Math.sin(p.yaw) * u
        assert.ok(world.free(x, z, 0.17), 'blocked at ' + i)
        const deck = world.deck(x, z)
        if (deck > world.ground(x, z) + 0.35) {
          const roof = p.y + Math.tan(p.slope) * d + 3.31
          assert.ok(deck - 0.67 - roof > 0.65, 'low clearance at ' + i)
          under++
        }
      }
  }
  assert.ok(under > 100)
})
test('shuttle stops exactly once at each station and finishes where it started', () => {
  const bus = new Shuttle(guide)
  bus.board(3)
  bus.paused = true
  const initial = bus.pose
  bus.update(60)
  assert.deepEqual(bus.pose, initial)
  bus.paused = false
  const visits = []
  for (let seconds = 0; seconds < 610; seconds += 0.1) {
    const event = bus.update(0.1)
    if (!event) continue
    visits.push(bus.index)
    assert.equal(bus.speed, 0)
    if (event === 'complete') break
  }
  assert.deepEqual(visits, [4, 5, 6, 7, 8, 9, 10, 0, 1, 2, 3])
  assert.equal(bus.leave(), bus.stops[3].place)
  assert.equal(bus.riding, false)
})
