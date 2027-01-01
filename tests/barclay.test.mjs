import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, DoubleSide, Vector3, Raycaster, Scene } from 'three'
import { modules, createCampus } from './load.mjs'
const [
  { Campus, distance },
  { Walkway },
  { Motion, still },
  { WalkTo },
  t,
  { Batch, GLASS },
  { theatreCourt },
  { barclay },
] = await modules(
  'world/campus',
  'sim/walkway',
  'sim/motion',
  'sim/walkTo',
  'world/terraces',
  'world/mesh',
  'world/theatreCourt',
  'world/barclay'
)
const { barVia, barGrade, barRails, theatreMargin, underDeck } = t
const w = createCampus(Campus),
  access = new Walkway(w, [], [], [])
const point = (u, v) => {
  const [x, z] = barVia(u, v)
  return { x, z, y: w.deck(x, z) }
}
const vertex = (x, z) => underDeck(x, z, w.ground(x, z))
function groundMesh(x, z) {
  const i = Math.floor(x / 4) * 4,
    j = Math.floor(z / 4) * 4,
    u = (x - i) / 4,
    v = (z - j) / 4
  return u + v <= 1
    ? vertex(i, j) * (1 - u - v) + vertex(i + 4, j) * u + vertex(i, j + 4) * v
    : vertex(i + 4, j + 4) * (u + v - 1) + vertex(i + 4, j) * (1 - v) + vertex(i, j + 4) * (1 - u)
}
test('the 4 m survey grid remains below the theatre paving at all four approaches', () => {
  let samples = 0
  // Split each old interval in two so the new knee walls can exclude
  // their own footprints without losing coverage of the open lanes.
  for (let u = -19.42; u <= 15.9; u += 0.205 / 2)
    for (let v = -2.9; v < 16.22; v += 0.209 / 2) {
      const { x, y, z } = point(u, v)
      if (theatreMargin(u, v) < 0 || !w.free(x, z, 0.18)) continue
      assert.ok(groundMesh(x, z) < y - 0.002, [u, v].join(' '))
      samples++
    }
  assert.ok(samples > 38000)
})

test('all four stair lanes lead to real treads, with clearance under the light strings and canopy', () => {
  const g = new Batch(),
    film = new Batch()
  theatreCourt(w, g)
  barclay(g, { put() {} }, film)
  assert.ok(film.surface.length >= 16 && film.surface.every((k) => k === GLASS))
  assert.ok(g.pos.every(Number.isFinite))
  const mesh = g.mesh(new MeshBasicMaterial({ side: DoubleSide }))
  const ray = new Raycaster()
  const up = new Vector3(0, 1, 0),
    down = new Vector3(0, -1, 0)
  for (let i = 1; i < barRails.length; i++) {
    const u = (barRails[i - 1] + barRails[i]) * 0.5
    const step = (barGrade[1] - barGrade[0]) / barGrade[4]
    for (const v of [
      -0.43,
      0.66,
      3.055,
      5.63,
      9.166,
      11.439,
      13.972,
      ...Array.from({ length: 4 }, (_, j) => barGrade[0] + (j + 0.5) * step),
      16.11,
    ]) {
      const { x, z, y } = point(u, v)
      const origin = new Vector3(x, y + 0.034, z)
      ray.far = 0.038
      ray.set(origin, down)
      assert.ok(ray.intersectObject(mesh, false).length, 'footing ' + u + ' ' + v)
      ray.far = 1.944
      ray.set(origin, up)
      assert.equal(ray.intersectObject(mesh, false).length, 0, 'overhang ' + u + ' ' + v)
    }
  }
})
test('a visitor can tap to walk from the upper plaza to the glass doors and back', () => {
  for (const u of [-8.921, -5.087, -1.117, 2.392]) {
    for (const [from, to] of [
      [18.121, -0.771],
      [-0.771, 18.121],
    ]) {
      const m = new Motion(w)
      m.immersive = true
      m.walkway = access
      const goal = point(u, to)
      m.lookAt(point(u, from), goal)
      const walk = new WalkTo(access, new Scene())
      const tag = u + ' ' + from + ' to ' + to
      assert.ok(walk.start(m, goal), tag)
      for (let i = 0; i < 600; i++) {
        const keys = still()
        assert.notEqual(walk.steer(m, keys, 1 / 24, true), 'stalled', tag)
        const old = m.y
        for (let j = 0; j < 4; j++) m.step(keys, 1 / 96)
        assert.ok(Math.abs(m.y - old) < 0.245, tag)
        if (!walk.active && !m.moving) break
      }
      assert.ok(distance(m, goal) < 0.268, tag + ' ended ' + distance(m, goal) + ' m away')
    }
  }
})
