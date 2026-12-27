import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Raycaster, Vector3, MeshBasicMaterial, DoubleSide } from 'three'
import { modules, createCampus } from './load.mjs'
const [
  { Campus, distance },
  { Motion, still },
  { Walkway },
  { WalkTo },
  { via },
  { runs, span, ramp, upperFlight, toCenter, toSidewalk, sectionAt, endNode, cross, atWatson, axes },
  { watsonBridge },
  { Batch },
  { Guide },
  { Navigation },
] = await modules(
  'world/campus',
  'sim/motion',
  'sim/walkway',
  'sim/walkTo',
  'world/terraces',
  'world/watsonSite',
  'world/watson',
  'world/mesh',
  'content/guide',
  'sim/navigation'
)
const w = createCampus(Campus)
const access = new Walkway(w, [], [], [])
const actual = (s, d = 0) => atWatson(cross(s, d))
const site = (u, v, y) => {
  const [x, z] = via(u, v)
  return { x, z, y: y ?? w.deck(x, z) }
}
const flat = (p) =>
  axes(p.x, p.z)
    .map((v) => v.toFixed(2))
    .join(',') +
  ' / ' +
  p.y?.toFixed(3)
const at = (strip, t) => actual(sectionAt(strip, strip.length * t))

test('surface height stays on the correct turn when climbing or descending with a road underneath', () => {
  for (const strip of runs)
    for (const dir of [-1, 1]) {
      let prev = dir === 1 ? strip.rows[0].y : endNode(strip).y
      const count = Math.ceil(strip.length / 0.048)
      for (let i = 0; i < count; i++) {
        const t = dir === 1 ? i / count : 1 - i / count
        const q = at(strip, t),
          y = w.deck(q.x, q.z, prev)
        const tag = strip.id + ' at ' + flat(q)
        assert.ok(Math.abs(prev - y) < 0.198, tag)
        assert.ok(Math.abs(q.y - y) < (strip.steps ? 0.18 : 0.002), tag)
        assert.ok(!w.blockedAt(q.x, q.z, y, 0.29) && w.free(q.x, q.z, 0.47), tag)
        prev = y
      }
    }
  for (const i of [12, 21, 43, 57]) {
    const a = actual(ramp.rows[i]),
      b = actual(ramp.rows[i + 96])
    assert.ok(distance(a, b) < 1e-5 && a.y > b.y + 2.9)
    assert.ok(Math.abs(w.deck(a.x, a.z) - a.y) < 1e-5)
    assert.ok(Math.abs(w.deck(a.x, a.z, b.y) - b.y) < 1e-5)
    assert.ok(Math.abs(w.deck(a.x, a.z, undefined, b.y + 0.12) - b.y) < 1e-5)
  }
  for (const u of [445, 448, 463, 465]) {
    const p = site(u, 1.552),
      g = w.ground(p.x, p.z)
    assert.ok(p.y - g > 5.25)
    assert.equal(w.deck(p.x, p.z, g), g)
    assert.ok(!w.blockedAt(p.x, p.z, g))
  }
})
test('all runs and both UTC exits have solid footings, open headroom and actual rail collisions', () => {
  const g = new Batch()
  watsonBridge(w, g)
  const mesh = g.mesh(new MeshBasicMaterial({ side: DoubleSide }))
  const up = new Vector3(0, 1, 0),
    down = new Vector3(0, -1, 0)
  const ray = new Raycaster()
  for (const strip of runs) {
    const n = Math.ceil(strip.length / 0.5)
    for (let i = 0; i < n; i++) {
      const frame = sectionAt(strip, ((i + 0.38) * strip.length) / n)
      const p = actual(frame)
      const y = w.deck(p.x, p.z, p.y)
      const tag = strip.id + ' ' + flat(p)
      ray.set(new Vector3(p.x, y + 0.035, p.z), up)
      ray.far = 1.94
      assert.ok(!ray.intersectObject(mesh, false).length, tag + ' overhead')
      ray.set(new Vector3(p.x, y + 0.035, p.z), down)
      ray.far = 0.051
      assert.ok(ray.intersectObject(mesh, false).length, tag + ' footing')
      for (const s of [-1, 1]) {
        const q = actual(frame, s * (frame.r - 0.478))
        assert.ok(w.blockedAt(q.x, q.z, y), tag + ' side ' + s)
      }
    }
  }
})

test('a tap can reach the other turn of the spiral and either staircase in both directions', () => {
  const m = new Motion(w)
  m.immersive = true
  m.walkway = access
  const walk = new WalkTo(access, new Scene())
  for (const [first, last] of [
    [at(span, 0.69), site(492.83, 2.518)],
    [site(476.75, 2.518), at(span, 0.865)],
    [at(upperFlight, 0.2), at(toCenter, 0.94)],
    [at(toSidewalk, 0.26), at(toCenter, 0.89)],
    [at(span, 0.91), site(472.34, 20.6)],
    [actual(ramp.rows[24]), actual(ramp.rows[120])],
  ]) {
    for (const [a, b] of [
      [first, last],
      [last, first],
    ]) {
      m.lookAt(a, b)
      m.y = a.y
      const tag = flat(a) + ' to ' + flat(b)
      assert.ok(walk.start(m, b), tag + ' starting')
      for (let i = 0; i < 1400; i++) {
        const keys = still(),
          step = 1 / 15
        const result = walk.steer(m, keys, step, true)
        assert.notEqual(result, 'stalled', tag + ' stopped at ' + flat(m))
        for (let n = 0; n < 5; n++) m.step(keys, step / 5)
        if (!walk.active && !m.moving) break
      }
      assert.ok(distance(m, b) < 0.25 && Math.abs(m.y - b.y) < 0.224, tag + ' ended at ' + flat(m))
    }
  }
})

test('assisted guide can leave the lower half of the spiral without changing levels', () => {
  const m = new Motion(w)
  const nav = new Navigation(w, new Scene(), m.carts)
  const guide = new Guide(w)
  for (const place of ['watson', 'utc']) {
    const p = actual(ramp.rows[125])
    const goal = guide.get(place)
    m.lookAt(p, goal.entry)
    m.y = p.y
    nav.set(m, goal)
    nav.follow(m)
    for (let i = 0; i < 1190; i++) {
      const keys = still(),
        dt = 0.092
      assert.notEqual(nav.control(m, keys, dt), 'stalled', place + ' stuck at ' + flat(m))
      for (let j = 0; j < 6; j++) m.step(keys, dt / 6)
      if (nav.update(m, dt)) break
    }
    assert.ok(distance(m, goal.entry) < 6.3, place + ' ended at ' + flat(m))
  }
})
