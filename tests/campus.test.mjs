import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { modules, createCampus } from './load.mjs'

const [
  geo,
  { Guide, tours },
  { vistas },
  { Pathfinder, line },
  { courseLayout, passed },
  { arc, basketMade },
  { questions, orders, sample },
  { rooms },
] = await modules(
  'world/campus',
  'content/guide',
  'content/vistas',
  'sim/pathfinder',
  'play/course',
  'play/shoot',
  'play/quiz',
  'content/rooms'
)
const { Campus, random, distance, nearestOnLine, sampleLine, inside } = geo
const world = createCampus(Campus),
  guide = new Guide(world),
  finder = new Pathfinder(world)

test('campus geometry and height grids agree', () => {
  const d = world.data
  assert.deepEqual(d.extent, [-1280, -1152, 3072, 2304])
  assert.ok(d.buildings.length > 1700)
  assert.ok(d.paths.length > 4000)
  assert.ok(d.trees.length > 10000)
  assert.ok(d.buildings.filter((b) => b.source === 'lidar').length > 1600)
  assert.equal(world.mountains.length, 601 * 601)
  assert.equal(world.spacing,1)
  assert.equal(world.relief.length,3073*2305)
  for (let j = 0; j < world.relief.length; j += 2351) {
    const x = world.left + (j % 3073),
      z = world.top + Math.floor(j / 3073)
    assert.ok(Math.abs(world.ground(x, z) - world.relief[j] * 0.01) < 0.0001)
  }
  assert.throws(() => new Campus(d, new Int16Array(7), world.mountains), /grid/)
  for (const b of d.buildings) {
    assert.ok(b.h > 0 && b.h < 125 && b.levels >= 1 && b.p.length >= 6)
    assert.ok(Number.isFinite(b.base) && b.p.every(Number.isFinite))
    assert.equal(b.p.length % 2, 0)
  }
})

test('spatial hash respects footprints, interior courtyards, and exterior boundaries', () => {
  const b = world.byNumber.get('302')
  assert.ok(inside(89, 183, b.p))
  assert.ok(inside(89, 183, b.holes[0]))
  assert.ok(world.free(89, 183, 0.6))
  // The two open breezeways connect the atrium to the engineering deck.
  assert.ok(world.free(78, 192, 0.5))
  assert.ok(!world.free(86, 202, 0.5))
  assert.ok(world.free(0, 0, 1))
  assert.ok(!world.free(-2000, 1, 0))
  for (const p of [
    [-1500, 0],
    [0, 1450],
    [78, 192],
    [9999, -7777],
  ]) {
    const point = world.landing(...p, 1.32)
    assert.ok(world.free(point.x, point.z, 1.32))
  }
})

test('each stop has unique links, bilingual text and a safe landing', () => {
  assert.equal(guide.stops.length, 61)
  assert.ok(guide.places.length >= 280)
  assert.equal(guide.lookup.size, guide.places.length)
  for (const p of guide.stops) {
    assert.match(p.id, /^[a-z0-9-]+$/)
    assert.ok(p.description.length >= 28, p.id)
    assert.ok(p.name && p.short)
    assert.doesNotMatch([p.name, p.short, p.description].join(' '), /\p{Script=Han}/u)
    assert.equal(new URL(p.source).protocol, 'https:')
    assert.ok(distance(p.entry, p) < 160, p.id)
  }
  for (const p of guide.places) assert.ok(world.free(p.entry.x, p.entry.z, 1.05), p.id)
  for (const [id] of Object.entries(rooms)) assert.ok(guide.get(id)?.featured, id)
  assert.ok(Object.keys(rooms).length >= 18)
})

test('directory search prioritizes exact campus codes over incidental substrings', () => {
  const terms = {
    314: 'bren-hall',
    DBH: 'bren-hall',
    'DBH 314': 'bren-hall',
    'UCI 314': 'bren-hall',
    ALP: 'alp',
    ET: 'engineering',
    ARC: 'arc',
    ICS: 'ics',
    UTC: 'utc',
    SLIB: 'science-library',
    LLIB: 'langson',
    兰森: 'langson',
    计算机学院: 'bren-hall',
    中土: 'middle-earth',
    食堂: 'brandywine',
    'UCi bookstore': 'hill',
    'Bren Events': 'bren-events',
    ISEB: 'iseb',
    'Puerta del Sol': 'puerta-del-sol',
    CAliT2: 'calit2',
    'Watson Bridge': 'watson',
    玫瑰园: 'rose-garden',
    Pellar: 'rose-garden',
    'GateWay plaza': 'gateway-plaza',
  }
  for (const [term, id] of Object.entries(terms)) assert.equal(guide.query(term)[0]?.id, id, term)
  assert.equal(guide.query('MPAA')[0]?.no, '2')
  assert.equal(guide.query('232')[0]?.name, 'Continuing Education 4')
  assert.equal(guide.query('医学院')[0]?.no, '836')
  assert.equal(guide.query('no such hall x42').length, 0)
  assert.equal(guide.query('', 'seen', new Set(['park'])).length, 1)
})

test('the kiosk on the Bio Sci patio and the other Starbucks have separate search results', () => {
  const kiosk = guide.get('b-1051403930')
  assert.equal(kiosk.kind, 'life')
  assert.equal(kiosk.short, 'Starbucks')
  for (const name of ['518', '星巴克', 'Starbucks', 'Bio Sci Starbucks']) {
    assert.equal(guide.query(name)[0], kiosk)
  }
  assert.ok(guide.query('Starbucks').some(p => p.id === 'b-281447999'))
  assert.ok(distance(kiosk, kiosk.entry) < 8)
  assert.equal(guide.nearbyInfo(vistas.find(v => v.id === 'bio-cafe')), kiosk)
  assert.equal(guide.nearbyInfo(guide.get('bio3').entry), guide.get('bio3'))
  assert.equal(guide.stops.includes(kiosk), false)
  assert.equal(guide.get('bio3').no, '519')
})

test('routes past the Bio Sci kiosk and across the split-level plazas clear the walls and furniture', () => {
  const here = id => guide.get(id)?.entry ?? vistas.find(v => v.id === id)
  for (const [a, b] of [
    ['bio3', 'b-1051403930'],
    ['bio-north', 'bio-steps'],
    ['middle-earth', 'brandywine'],
  ]) {
    for (const [from, to] of [[a, b], [b, a]]) {
      const path = finder.find(here(from), here(to))
      const key = from + ' to ' + to
      assert.ok(path?.length >= 2, key)
      let y = world.deck(path[0].x, path[0].z)
      for (let j = 1; j < path.length; j++) {
        const start = path[j - 1], end = path[j]
        const steps = Math.ceil(distance(start, end) / .1)
        for (let i = 1; i <= steps; i++) {
          const x = start.x + (end.x - start.x) * i / steps
          const z = start.z + (end.z - start.z) * i / steps
          const h = world.deck(x, z, y)
          assert.ok(Math.abs(h - y) < .34 && world.free(x, z, .31) && !world.blockedAt(x, z, h, .28),
            key + ' at ' + x + ',' + z)
          y = h
        }
      }
    }
  }
})

test('all five tours and every destination are reachable without crossing a building or pond', () => {
  let count = 0
  const connect = (a, b) => {
    const from = guide.get(a).entry,
      to = guide.get(b).entry
    const key = a + ' to ' + b
    const path = finder.find(from, to)
    assert.ok(path?.length >= 2, key)
    assert.ok(distance(path[0], from) < 0.01 && distance(path.at(-1), to) < 0.01, key)
    const flat = line(path)
    const len = nearestOnLine(from.x, from.z, flat).len
    assert.ok(len < distance(from, to) * 3 + 45, key)
    for (let j = 1; j < path.length; j++) {
      const u = path[j - 1],
        v = path[j],
        p = line([u, v]),
        d = distance(u, v)
      for (let k = 0; k < d; k += 0.5) {
        const q = sampleLine(p, k)
        assert.ok(world.free(q.x, q.z, 0.47), key + ' at ' + q.x + ',' + q.z)
      }
    }
    count++
  }
  for (const p of guide.stops) connect('park', p.id)
  for (const tour of tours) for (let i = 1; i < tour.ids.length; i++) connect(tour.ids[i - 1], tour.ids[i])
  assert.equal(count, 103)
})

test('Watson Bridge is above street level and joins the other end of the ramp', () => {
  const bridge = world.bridges.find((b) => b.id === 171194239),
    ramp = world.bridges.find((b) => b.id === 171194269)
  assert.ok(bridge && ramp)
  const mid = sampleLine(bridge.p, bridge.len * 0.5)
  assert.ok(world.deck(mid.x, mid.z) > world.ground(mid.x, mid.z) + 1)
  assert.ok(Math.abs(bridge.height(bridge.len) - ramp.height(ramp.len)) < 0.01)
  for (const span of world.bridges) {
    let prev = world.deck(span.p[0], span.p[1])
    for (let at = 0; at <= span.len; at += 0.25) {
      const p = sampleLine(span.p, at),
        y = world.deck(p.x, p.z, prev)
      assert.ok(Math.abs(y - prev) < 0.1, span.id + ' at ' + at)
      const expect =
        span === bridge || span === ramp || span.id === 624135494 || span.id === 171169264
          ? span.height(at)
          : Math.max(world.ground(p.x, p.z) + 0.06, span.height(at))
      assert.ok(Math.abs(y - expect) < 0.01, span.id + ' at ' + at + ' got ' + y + ' instead of ' + expect)
      prev = y
    }
  }
})

test('race and hunt checkpoints stay within the usable area', () => {
  const ring = courseLayout(world, 'ring')
  const sky = courseLayout(world, 'sky')
  const hunt = courseLayout(world, 'hunt')
  assert.equal(ring.goals.length, 16)
  assert.equal(sky.goals.length, 14)
  assert.equal(hunt.goals.length, 7)
  assert.ok(distance(ring.start, ring.goals.at(-1)) < 0.001)
  const len = nearestOnLine(0, 0, ring.path).len
  assert.ok(len > 850 && len < 930)
  for (let i = 0; i <= len; i += 1.2) {
    const p = sampleLine(ring.path, i)
    assert.ok(world.free(p.x, p.z, 0.7))
  }
  for (const p of sky.goals) {
    const roof = world.obstacle(p.x, p.z, 2)?.top ?? world.deck(p.x, p.z)
    assert.ok(p.y - roof > 18)
    assert.ok(passed('sky', p, p))
    assert.ok(!passed('sky', { ...p, y: p.y + 18 }, p))
  }
  for (const p of hunt.goals) assert.ok(world.free(p.x, p.z, 1.2))
})

test('free throw at the center of the meter crosses the basket on descent', () => {
  const origin = [0.31, 1.33, -5.49],
    goal = [0, 3.12, -12.34]
  assert.deepEqual(arc(0, 0, origin, goal), origin)
  assert.deepEqual(arc(0, 1.25, origin, goal), goal)
  assert.ok(arc(0, 1.22, origin, goal)[1] > goal[1])
  assert.ok(basketMade(0) && !basketMade(0.2))
})

test('quiz and boba challenges use valid, non-repeating items', () => {
  const rng = random(2026)
  const qs = questions()
  assert.ok(qs.length >= 10)
  assert.equal(new Set(sample(qs, 5, rng)).size, 5)
  for (const q of qs) {
    assert.ok(guide.get(q.source)?.featured && q.choices[q.answer] && q.q.length > 8)
    assert.doesNotMatch([q.q, ...q.choices].join(" "), /\p{Script=Han}/u)
  }
  for (const list of orders(rng)) assert.equal(new Set(list).size, list.length)
})

test('three 40 second history clips have valid normalized three-component samples', () => {
  const waves = JSON.parse(readFileSync(new URL('../src/content/waves.json', import.meta.url)))
  assert.equal(waves.length, 3)
  for (const r of waves) {
    assert.ok(Number.isFinite(Date.parse(r.start)))
    assert.equal(r.samples.length, 3)
    assert.ok(r.peak > 0 && r.mag > 0)
    for (const axis of r.samples) {
      assert.equal(axis.length, r.rate * 40)
      assert.ok(axis.every((n) => Number.isInteger(n) && Math.abs(n) <= 1000))
    }
  }
})
