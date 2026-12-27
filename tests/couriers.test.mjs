import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules, createCampus } from './load.mjs'

const [
  { Campus },
  { Walkway },
  { via },
  { courierRuns, courierCourse, courierShell, courierWheel, giveWay },
  { deliveries },
] = await modules('world/campus', 'sim/walkway', 'world/terraces', 'world/couriers', 'world/courtSites')
const world = createCampus(Campus)
const ww = new Walkway(world, [], [], [])

test('robots travel in continuous arcs, clear of the stairs, posts, trees and turnouts', () => {
  for (const [a, b] of courierRuns) {
    let prev
    for (let d = 0; d < 2 * (b - a + Math.PI * 1.41) + 0.1; d += 0.02) {
      const { u, v, yaw } = courierCourse(d, a, b)
      const [x, z] = via(u, v),
        y = world.deck(x, z)
      assert.ok(world.free(x, z, 0.43) && ww.free(x, z, 0.43))
      if (prev) {
        const dx = x - prev.x,
          dz = z - prev.z
        assert.ok(Math.abs(y - prev.y) < 0.0002)
        assert.ok(Math.abs(Math.hypot(dx, dz) - 0.02) < 0.000002)
        assert.ok(Math.abs(yaw - prev.yaw) < 0.015)
        assert.ok(dx * Math.cos(yaw) + dz * Math.sin(yaw) > 0.0199)
      }
      prev = { x, y, z, yaw }
    }
  }
  for (const item of deliveries) assert.ok(!ww.free(...via(item.u, item.v), 0.2))
})

test('couriers ease to a stop for a visitor and yield to oncoming pedestrians', () => {
  const p = { x: 0, z: 0 }
  assert.equal(giveWay(p, 0, [], { x: 0.7, z: 0.62 }), 0)
  assert.equal(giveWay(p, Math.PI / 2, [{ x: 0, z: 0.7 }]), 0)
  assert.equal(giveWay(p, 0, [{ x: -0.42, z: 0 }]), 1)
  assert.equal(giveWay(p, 0, [{ x: 0.45, z: 1.481 }]), 1)
  const following = giveWay(p, 0, [{ x: 1.42, z: 0.39 }])
  assert.ok(following > 0 && following < 0.5)
})

test('all courier LODs maintain their physical size and axle height', () => {
  for (let i = 0; i < 3; i++) {
    const body = courierShell(i),
      wheel = courierWheel(i)
    for (const g of [body, wheel]) {
      g.computeBoundingBox()
      const { position, normal, color, coat } = g.attributes
      for (const a of [position, normal, color, coat]) {
        assert.ok(a.array.every(Number.isFinite))
        assert.equal(a.count, position.count)
      }
      assert.ok(g.index.array.every((k) => k < position.count))
    }
    assert.ok(Math.abs(body.boundingBox.max.y - 1.187) < 0.00001)
    assert.ok(Math.abs(body.boundingBox.max.x - body.boundingBox.min.x - 0.697) < 0.007)
    assert.ok(Math.abs(wheel.boundingBox.max.y - 0.0975) < 0.002)
  }
})
