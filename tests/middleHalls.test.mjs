import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus }, { Walkway }, { Batch, MULCH }, { surveys, plan, outlineAt, metric }, { middleModels }, site, p,
  { brandywineLevel },
] = await modules('world/campus', 'sim/walkway', 'world/mesh', 'world/surveySites',
  'world/middleHalls', 'world/middleSite', 'world/middlePlan', 'world/brandywineSite')
const world = createCampus(Campus)
const walker = new Walkway(world, [], [], [])
const { middleHalls, southCape, mirkwood, stair } = p
const dorms = middleHalls.filter(h => h !== southCape)
const at = (h, u, v) => plan(surveys[h.id].axis, u, v * h.side)
function close(a, b, tolerance = .001) {
  assert.ok(Math.abs(a - b) < tolerance, a + ' differs from ' + b)
}
const material = new MeshBasicMaterial()
const models = new Map(middleHalls.map(h => [h.id, [true, false].map(near => {
  const batch = new Batch()
  middleModels[h.id](batch, near ? { put() {} } : undefined)
  return batch.mesh(material)
})]))
function hit(h, mesh, u, v, y = 50, direction = -1) {
  const [x, z] = at(h, u, v)
  return new Raycaster(new Vector3(x, y, z), new Vector3(0, direction, 0)).intersectObject(mesh)[0]
}
const cast = (...args) => hit(...args)?.point.y

test('the original Middle Earth halls retain their OSM ids and match the UC housing directory and roof datums', () => {
  const records = [
    [624107481, '563', 'South Cape', 13.86], [624107480, '561', 'Mirkwood', 17.895],
    [1042971109, '555', 'Hobbiton', 20.955], [624107482, '553', 'Lorien', 20.945],
    [624107478, '551', 'Isengard', 20.335], [624108551, '547', 'The Shire', 22.775],
    [809866699, '549', 'Rivendell', 22.775], [1042971110, '545', 'Misty Mountain', 23.395],
  ]
  assert.equal(middleHalls.length, records.length)
  for (const [id, code, name, deck] of records) {
    const b = world.byNumber.get(code), s = surveys[id]
    assert.equal(world.byId.get(id), b)
    assert.equal(b.n, name)
    assert.equal(b.style, 'residence')
    assert.equal(b.levels, code === '563' ? 1 : 2)
    close(b.base + b.h, deck)
    assert.deepEqual(b.p, outlineAt(s.axis, s.outline))
    assert.equal(b.rooftop, undefined)
    const [near, far] = models.get(id)
    assert.ok(near.geometry.index.count > far.geometry.index.count)
    for (const mesh of [near, far]) {
      const normal = mesh.geometry.attributes.normal
      for (let i = 0; i < normal.count; i++) {
        close(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)), 1)
      }
    }
  }
})

test('both detail levels retain both roof decks, the low projection and all seventy inclined clerestories', () => {
  assert.equal(p.lights.length, 10)
  for (const h of dorms) {
    for (const mesh of models.get(h.id)) {
      close(cast(h, mesh, -8.04, -15.13), h.low)
      close(cast(h, mesh, 10.02, -12.29), h.low + 4.005)
      close(cast(h, mesh, 14.45, 10.93), h.low + 1.13)
      for (const [i, [u, a, b]] of p.lights.entries()) {
        const base = h.low + (i < 5 ? 0 : 4.005)
        for (const t of [.19, .79]) {
          const v = a + t * (b - a)
          for (const x of [.32, .96, 1.39]) close(cast(h, mesh, u + x, v), base + x)
          close(cast(h, mesh, u + 1.68, v), base + 1.56)
          close(cast(h, mesh, u + 2.17, v), base)
        }
      }
    }
  }
  for (const mesh of models.get(southCape.id)) {
    close(cast(southCape, mesh, -16.17, -6.45), 13.86)
    close(cast(southCape, mesh, -23.95, -14.63), 13.71 + 1.87 / 4.51)
    close(cast(southCape, mesh, -20.71, -17.49), 13.71 + 1.87 / 4.64)
  }
})

function visit(h, u, v, previous, radius = .425) {
  const xy = at(h, u, v), y = world.deck(...xy, previous)
  const label = h.name + ' at ' + [u, v, y].map(t => t.toFixed(3)).join(', ')
  assert.ok(world.free(...xy, radius), 'building obstruction ' + label)
  assert.ok(walker.free(...xy, .33), 'walkway obstruction ' + label)
  assert.ok(!world.blockedAt(...xy, y, .305), 'collision at height ' + label)
  assert.ok(world.surface(...xy) <= y + .024, 'exposed substrate ' + label)
  return y
}

function traverse(h, path) {
  let last, change = 0, up = 0, down = 0
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1], [c, d] = path[i]
    const steps = Math.ceil(Math.hypot(c - a, d - b) / .047)
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = a + (c - a) * t, v = b + (d - b) * t
      const y = visit(h, u, v, last)
      const delta = y - (last ?? y)
      if (delta > .109) up++
      if (delta < -.109) down++
      change = Math.max(change, Math.abs(delta))
      last = y
    }
  }
  return { change, up, down }
}

test('Mirkwood joins Brandywine at five risers and a continuous west walk to South Cape', () => {
  const h = mirkwood
  for (const u of [1.57, 2.24, 2.91]) {
    const path = [[u, -23.5], [u, -15.7], [1.21, -13.2], [1.21, -11.04]]
    const descent = traverse(h, path), ascent = traverse(h, path.reverse())
    assert.deepEqual([descent.down, descent.up, ascent.down, ascent.up], [5, 0, 0, 5])
    assert.ok(ascent.change < .153 && descent.change < .153)
    for (let i = 0; i < 5; i++) {
      const v = site.nosing(i) + .144
      const y = stair.hi - .143 * (i + 1)
      close(world.deck(...at(h, u, v)), y)
      for (const mesh of models.get(h.id)) close(cast(h, mesh, u, v, y + .71), y)
    }
    // Check both sides of each vertical edge. Avoid querying exactly on a
    // face boundary where a downward ray can hit either tread.
    for (let i = 0; i < 5; i++) {
      for (const dir of [-1, 1]) {
        const v = site.nosing(i) + dir * .001
        const y = world.deck(...at(h, u, v))
        close(y, site.stepY(i + Number(dir > 0)), .003)
        const [near, far] = models.get(h.id)
        const strip = dir === -1 && i > 0 ? .004 : 0
        close(cast(h, near, u, v, y + .71), y + strip)
        close(cast(h, far, u, v, y + .71), y)
      }
    }
    assert.ok(Number.isFinite(brandywineLevel(...at(h, u, -20.11))))
  }
  for (const u of [stair.left, stair.right]) {
    assert.ok(!world.free(...at(h, u, -18.81), .21))
    for (let i = 1; i < stair.n; i++) {
      const v = site.nosing(i) - .031
      const x = u + (u === stair.left ? .071 : -.071)
      for (const mesh of models.get(h.id)) {
        const step = site.stepY(i)
        assert.ok(cast(h, mesh, x, v, step + .3) > step + .06)
      }
    }
  }
  const side = [[-11.1, -24.2], [-11.1, -18.76], [.06, -18.76], [.08, -16.74], [1.23, -15.6], [1.23, -11.07]]
  assert.ok(traverse(h, side).change < .062)
  assert.ok(traverse(h, side.reverse()).change < .062)
  assert.ok(traverse(southCape, [[-12.1, -24], [-11.1, -18], [-11.8, -13.95], [-14.26, -13.95]]).change < .05)
})

test('each reflected plan leaves both covered entrances and the separate east approach open', () => {
  for (const h of dorms) {
    if (h !== mirkwood) assert.ok(traverse(h, [[1.23, -21.4], [1.23, -11.05]]).change < .075)
    assert.ok(traverse(h, [[.37, 19.4], [.37, 7.68]]).change < .075)
    assert.ok(traverse(h, [[19.39, -6.42], [14.98, -6.42]]).change < .075)
    for (const [u, v] of [[.38, -11.21], [2.62, -11.16], [.84, 9.4], [1.44, 7.85]]) {
      const y = visit(h, u, v)
      for (const mesh of models.get(h.id)) {
        close(cast(h, mesh, u, v, y + .72), y, .008)
        assert.ok(cast(h, mesh, u, v, y + .72, 1) - y > 2.45, h.name + ' clearance at ' + [u, v])
      }
    }
    const sill = cast(h, models.get(h.id)[0], 16.24, 13.27, h.low)
    const grade = world.deck(...at(h, 16.24, 13.27))
    assert.ok(sill > grade && sill - grade < .15, h.name + ' utility door at ' + [sill, grade])
    for (const [u, v] of [[.37, -10.25], [.71, 6.87], [14.21, -6.31]]) {
      assert.equal(world.obstacle(...at(h, u, v), .16)?.building?.id, h.id)
    }
  }
})

test('the three connected navigation paths follow the measured stairs between low garden walls', () => {
  const h = mirkwood, grid = surveys[h.id].axis
  const upper = world.data.paths.find(a => a.k === 'walk' && a.p[0] === 357.32 && a.p[1] === 83.39)
  const next = (a, k) => world.data.paths.find(b => b.k === k && a.p.at(-2) === b.p[0] && a.p.at(-1) === b.p[1])
  const steps = next(upper, 'stairs'), lower = next(steps, 'walk')
  close(steps.w, 2.46)
  const points = [...upper.p, ...steps.p.slice(2), ...lower.p.slice(2)]
  const route = []
  for (let i = 0; i < points.length; i += 2) route.push(metric(grid, points[i], points[i + 1]))
  close(route[1][0], 2.21)
  close(route[1][1], -19.42)
  close(route[2][0], 2.21)
  close(route[2][1], -18.08)
  assert.equal(traverse(h, route).down, 5)
  assert.equal(traverse(h, route.reverse()).up, 5)
  const copy = structuredClone([upper, steps, lower])
  site.mirkwoodPaths(copy)
  assert.deepEqual(copy, [upper, steps, lower])
  for (const bed of site.screens) {
    const u = (bed.a + bed.b) / 2, v = (bed.back + bed.front) / 2
    const xy = at(h, u, v)
    assert.ok(!world.free(...xy, .2))
    assert.equal(world.obstacle(...xy, .05, bed.top + .13), undefined)
    for (const mesh of models.get(h.id)) close(cast(h, mesh, u, v), bed.top, .16)
  }
})

test('both trees on the Brandywine walk stand in mulch and retain their surveyed crowns', () => {
  const field = site.courts.get(mirkwood.id).field
  const crown = ([x, z, , , w, d, a, , , packed]) => {
    const u = ((packed & 255) - 128) * w / 512, v = (((packed >> 8) & 255) - 128) * d / 512
    return [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)]
  }
  for (const [u, v, x, z, packed] of [[-12.42, -19.34, 343.8, 86.8, 3075019247], [5.74, -18.9, 361.91, 86.94, 3108835769]]) {
    const xy = at(mirkwood, u, v), t = world.data.trees.find(([a, b]) => Math.hypot(a - xy[0], b - xy[1]) < .001)
    assert.ok(t)
    const previous = [x, z, ...t.slice(2, 9), packed]
    for (const j of [0, 1]) close(crown(t)[j], crown(previous)[j], .013)
    const y = world.deck(...xy)
    close(y, field.level(u, v))
    for (const mesh of models.get(mirkwood.id)) {
      const h = hit(mirkwood, mesh, u, v)
      close(h.point.y, y)
      assert.equal(mesh.geometry.attributes.finish.getX(h.face.a), MULCH)
    }
    assert.ok(!walker.free(...xy, .25))
    assert.ok(walker.free(x, z, .31))
  }
})
