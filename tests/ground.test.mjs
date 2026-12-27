import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { modules, createCampus } from './load.mjs'
const [
  { Campus, distance },
  { Motion, still },
  { Walkway },
  { WalkTo },
  { vistas },
  { gateway, physical, onAxis },
  { plazas },
  { Batch },
] = await modules(
  'world/campus',
  'sim/motion',
  'sim/walkway',
  'sim/walkTo',
  'content/vistas',
  'world/terraces',
  'world/plazas',
  'world/mesh'
)
const world = createCampus(Campus)
const seats = []
plazas(world, new Batch(), seats)
const point = (t, u, v) => {
  const [x, z] = onAxis(t, u, v)
  return { x, z }
}
const walkways = () => new Walkway(world, [], seats, [])

test('each featured scene has an accessible, unobstructed starting position', () => {
  const paths = walkways()
  for (const v of vistas) {
    assert.ok(world.free(v.x, v.z, 1.09), v.id + ' starts in a wall')
    assert.ok(paths.free(v.x, v.z), v.id + ' starts against a prop')
  }
})

test('short walking routes pass the fountain and can climb the terrace at a range of frame intervals', () => {
  const m = new Motion(world)
  m.immersive = true
  m.walkway = walkways()
  const walk = new WalkTo(m.walkway, new Scene())
  for (const [axis, a, b] of [
    [gateway, [154, 0.25], [208, 0.25]],
    [gateway, [189, 0], [209, 9.4]],
    [gateway, [196, -1], [192, 18.3]],
    [physical, [7, 0.12], [-10, 0.05]],
    [physical, [-12.4, 0.3], [-39.6, 0.2]],
    [physical, [-15.24, -6.44], [-15.24, -16.48]],
  ]) {
    const from = point(axis, ...a),
      to = point(axis, ...b)
    for (const dt of [1 / 60, 0.133, 0.207]) {
      const label = a + ' to ' + b + ' dt=' + dt
      m.lookAt(from, to)
      assert.ok(walk.start(m, to), label + ' missing route')
      for (let i = 0; i < 55 / dt; i++) {
        const keys = still()
        assert.notEqual(walk.steer(m, keys, dt, true), 'stalled', label + ' stalled near ' + [m.x, m.z])
        const steps = Math.ceil(dt / 0.016)
        for (let j = 0; j < steps; j++) m.step(keys, dt / steps)
        if (!walk.active && !m.moving) break
      }
      assert.ok(distance(m, to) < 0.25, label + ' stopped ' + distance(m, to) + 'm away')
    }
  }
})
test('a manual turn can look around, but movement or braking cancels a tap', () => {
  const m = new Motion(world)
  const walk = new WalkTo(walkways(), new Scene())
  const from = point(gateway, 154, 0.2),
    to = point(gateway, 167, 0.42)
  m.immersive = true
  m.lookAt(from, to)
  for (const key of [{ side: -1 }, { forward: -1 }, { brake: true }]) {
    assert.ok(walk.start(m, to))
    walk.steer(m, { ...still(), turn: 1 }, 1 / 60, true)
    assert.ok(walk.active)
    walk.steer(m, { ...still(), ...key }, 1 / 60, true)
    assert.ok(!walk.active)
  }
})
