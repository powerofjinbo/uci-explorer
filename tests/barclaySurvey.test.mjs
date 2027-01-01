import assert from 'node:assert/strict'
import test from 'node:test'
import { DoubleSide, MeshBasicMaterial, Raycaster, Scene, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus, distance }, { barclayGrid, foyerGrid, plan }, { Walkway }, { WalkTo }, { Motion, still },
  { Batch }, { barclay }, { barclayCourt }, { Section }, { flights, edgeStair },
] = await modules(
  'world/campus', 'world/surveySites', 'sim/walkway', 'sim/walkTo', 'sim/motion',
  'world/mesh', 'world/barclay', 'world/barclayCourt', 'world/construction', 'world/barclaySite'
)
const world = createCampus(Campus), access = new Walkway(world, [], [], [])
const point = (grid, u, v) => {
  const [x, z] = plan(grid, u, v)
  return { x, z, y: world.deck(x, z) }
}
const at = (u, v) => point(barclayGrid, u, v)
const lobby = (x, z) => point(foyerGrid, x, z)
const material = new MeshBasicMaterial({ side: DoubleSide })
const up = new Vector3(0, 1, 0), down = new Vector3(0, -1, 0)
const hit = (mesh, { x, z }, y, direction) => {
  const ray = new Raycaster(new Vector3(x, y, z), direction)
  return ray.intersectObject(mesh, false)[0]?.point.y
}
const near = (a, b, tol = .002) =>
  assert.ok(Math.abs(a - b) < tol, a + ' should be within ' + tol + ' of ' + b)
function building(detail) {
  const g = new Batch()
  barclay(g, detail ? { put() {} } : undefined)
  assert.ok(g.pos.every(Number.isFinite))
  return g.mesh(material)
}

test('both theatre models preserve the roof falls, eight vent hoods and two open courts', () => {
  const b = world.byId.get(35599084)
  near(b.base, -3.086)
  near(b.base + b.h, 16.86)
  for (const detail of [true, false]) {
    const mesh = building(detail)
    assert.ok(mesh.geometry.index.count / 3 < (detail ? 16000 : 3900))
    const roof = (u, v) => hit(mesh, at(u, v), 26, down)
    near(roof(399.48, -54.1), 17.007, .012)
    near(roof(390.115, -72.04), 16.536, .018)
    near(roof(399.48, -82.88), 20.523, .018)
    near(roof(399.48, -89.20), 21.291, .012)
    for (const u of [388.75, 392.165, 395.52, 398.08, 401.56, 404.024, 407.24, 410.68])
      near(roof(u, -82.973), 21.03, .038)
    near(roof(413.04, -87.822), 22.035)
    near(roof(385.42, -98.18), -.427)
    near(roof(385.42, -106.74), -.427)
    assert.equal(roof(385.42, -102.35), undefined)
    assert.equal(roof(390, -103), undefined)
    assert.equal(roof(377.26, -85.18), undefined)
    near(roof(377.26, -83.738), .575)
    near(roof(402.92, -113.393), 1.484, .035)
    near(hit(mesh, lobby(6.12, .658), -.247, up), .765, .03)
  }
})

function traverse(points) {
  let y = points[0].y, risers = 0
  for (let i = 1; i < points.length; i++) {
    const p = points[i-1], q = points[i], count = Math.ceil(distance(p, q) / .053)
    for (let j = 0; j <= count; j++) {
      const t = j / count, x = p.x + (q.x-p.x)*t, z = p.z + (q.z-p.z)*t
      const h = world.deck(x, z, y), step = Math.abs(h - y)
      const tag = ' at ' + [x, z, h].map(n => n.toFixed(3)).join(', ')
      assert.ok(world.free(x, z, .473) && access.free(x, z, .337), 'blocked' + tag)
      assert.ok(!world.blockedAt(x, z, h, .308), 'barrier' + tag)
      assert.ok(world.surface(x, z) < h + .026, 'terrain' + tag)
      assert.ok(step < .182, 'jump' + tag)
      if (step > .125) risers++
      y = h
    }
  }
  near(y, points.at(-1).y)
  return risers
}

test('east and rear stairs, the side arcade and the lattice all work in both directions', () => {
  const side = [at(440.67, -44.21), at(418.25, -44.21), lobby(15.989, 7.988), lobby(15.933, 10.984), at(391.716, -18.592)]
  const dock = [at(396.831, -117.35), at(396.831, -110.998), at(399.49, -110.998), at(399.51, -102.03), at(388.833, -102.07)]
  const arcade = [lobby(1.68, 4.03), lobby(14.109, 4.24), lobby(14.074, -21.438), lobby(16.134, -22.483), at(418.1, -44.47)]
  const lattice = [at(373.64, -91.117), at(377.23, -91.003), at(377.21, -63.72), at(370.25, -63.36)]
  for (const [points, count] of [[side, 18], [dock, 7], [arcade, 0], [lattice, 0]]) {
    assert.equal(traverse(points), count)
    assert.equal(traverse(points.toReversed()), count)
  }
  for (const u of [-6.586, -2.892, .774]) {
    const p = lobby(u, 14.88)
    assert.ok(!world.free(p.x, p.z, .01), 'median at ' + u)
    for (const k of [-1, 1]) {
      const rail = lobby(u + k * .302, 15.41)
      assert.ok(!access.free(rail.x, rail.z, .013), 'paired rail at ' + u)
    }
  }
  for (const z of [-2.325, -9.626, -16.925, -24.226]) {
    const { x, z: depth } = lobby(14.975, z)
    assert.equal(access.free(x, depth, .03), false, 'column at ' + z)
  }
})

test('the stair meshes meet the measured levels at every tread and both sides of each landing', () => {
  const g = new Batch()
  barclayCourt(new Section(g, barclayGrid), new Section(g, foyerGrid))
  const mesh = g.mesh(material)
  const probe = (p, expected) => {
    near(p.y, expected, .012)
    near(hit(mesh, p, p.y + .037, down), p.y, .013)
    assert.ok((hit(mesh, p, p.y + .037, up) ?? Infinity) - p.y > 1.96)
  }
  for (const { u, x, n, high, low } of flights) {
    const start = at(x, -44.249), end = at(u, -44.249)
    assert.ok(world.data.paths.some(({ k, p }) =>
      k === 'stairs' && Math.hypot(p[0]-start.x, p[1]-start.z) < .01 &&
      Math.hypot(p[2]-end.x, p[3]-end.z) < .01), 'route at ' + u)
    for (const v of [-45.32, -44.249, -43.07]) {
      probe(at(u - .061, v), high)
      for (let i = 1; i < n; i++)
        probe(at(u + (i - .5) * (x-u)/(n-1), v), high + i * (low-high)/n)
      probe(at(x + .061, v), low)
    }
  }
  const { toe, head, n, low, high } = edgeStair
  probe(at(396.83, toe-.221), low)
  for (let i = 1; i < n; i++)
    probe(at(396.83, toe + (i-.5) * (head-toe)/(n-1)), low + i * (high-low)/n)
  probe(at(396.83, head+.221), high)
})

test('tap walking connects the ramp to Watson Bridge and the flagpoles without a stair', () => {
  const east = lobby(15.928, -9.14), rose = at(391.71, -18.42)
  const walk = at(345.44, -14.877), flags = at(290.1, 0), bridge = at(410.081, 1.51)
  // Each leg is shorter than the 60 m local tap limit.
  for (const [start, end] of [[bridge, east], [east, rose], [rose, walk], [walk, flags]]) {
    for (const [from, goal] of [[start, end], [end, start]]) {
      const m = new Motion(world)
      m.immersive = true
      m.walkway = access
      const route = new WalkTo(access, new Scene())
      m.lookAt(from, goal)
      m.y = from.y
      assert.ok(route.start(m, goal))
      for (let j = 0; j < 900; j++) {
        const keys = still()
        assert.notEqual(route.steer(m, keys, 1/15, true), 'stalled')
        for (let i = 0; i < 5; i++) {
          const y = m.y
          m.step(keys, 1/75)
          assert.ok(Math.abs(y-m.y) < .074, 'step on the ramp')
        }
        if (!route.active && !m.moving) break
      }
      assert.ok(distance(m, goal) < .205 && Math.abs(m.y - goal.y) < .08)
    }
  }
})
