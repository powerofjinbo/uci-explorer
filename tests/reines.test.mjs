import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, DoubleSide, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [{ Campus }, { Batch, GLASS }, { Inscriptions }, { reines }, sites, plan, { lights, transom },
  { canopyHeight }, { landing, edge, lintel }, { createBuildings }] = await modules(
  'world/campus', 'world/mesh', 'world/craft', 'world/reines', 'world/surveySites', 'world/reinesPlan',
  'world/reinesDrum', 'world/reinesPortico', 'world/reinesStair', 'world/buildings')
const world = createCampus(Campus)
const { reinesGrid, surveys, plan: place, metric } = sites
const { drum, canopy, lantern, floors, bisector, columnAt, columns, turned, turn, storefront, mainEnd, turnEnd } = plan

const near = new Batch(), film = new Batch(), text = new Inscriptions()
reines(near, text, film)
const far = new Batch()
reines(far)
const material = new MeshBasicMaterial({ side: DoubleSide })
const model = near.mesh(material), distant = far.mesh(material), panes = film.mesh(material)
const ray = new Raycaster()
const at = (u, v, y) => { const [x, z] = place(reinesGrid, u, v); return new Vector3(x, y, z) }
const polar = (r, a, y) => at(r * Math.cos(a), r * Math.sin(a), y)
const T = (u, v, y) => at(...turned(u, v), y)
const codes = near.surface, order = near.idx
// Nested boxes over the triangles. Several thousand rays would otherwise
// each visit the whole model.
function boxes(mesh) {
  const p = mesh.geometry.attributes.position, q = mesh.geometry.index
  const faces = Array.from({ length: q.count / 3 }, (_, id) => {
    const points = [0, 1, 2].map(j => new Vector3().fromBufferAttribute(p, q.getX(id * 3 + j)))
    const box = new Box3().setFromPoints(points)
    return { id, points, box, middle: box.getCenter(new Vector3()) }
  })
  const split = list => {
    const box = list.reduce((b, f) => b.union(f.box), new Box3()).expandByScalar(1e-4)
    if (list.length < 9) return { box, list }
    const size = new Box3().setFromPoints(list.map(f => f.middle)).getSize(new Vector3())
    const axis = size.x > size.y && size.x > size.z ? 'x' : size.y > size.z ? 'y' : 'z'
    list.sort((a, b) => a.middle[axis] - b.middle[axis])
    const half = list.length >> 1
    return { box, parts: [split(list.slice(0, half)), split(list.slice(half))] }
  }
  return split(faces)
}
const trees = new Map([model, distant, panes].map(m => [m, boxes(m)]))
const spot = new Vector3()
function first(mesh) {
  let hit, limit = ray.far
  const visit = part => {
    const enter = ray.ray.intersectBox(part.box, spot)
    if (!enter || !part.box.containsPoint(ray.ray.origin) && enter.distanceTo(ray.ray.origin) > limit) return
    if (part.parts) return part.parts.forEach(visit)
    for (const { id, points } of part.list) {
      if (!ray.ray.intersectTriangle(...points, false, spot)) continue
      const distance = spot.distanceTo(ray.ray.origin)
      if (distance > limit || hit && distance === limit && id > hit.faceIndex) continue
      limit = distance
      hit = { distance, point: spot.clone(), faceIndex: id, points }
    }
  }
  visit(trees.get(mesh))
  return hit && { ...hit, face: { normal: Triangle.getNormal(...hit.points, new Vector3()) } }
}
function cast(from, to, mesh = model, beyond = 0) {
  const d = to.clone().sub(from)
  ray.far = d.length() + beyond
  ray.set(from, d.normalize())
  const hit = first(mesh)
  if (!hit) return
  const [u, v] = metric(reinesGrid, hit.point.x, hit.point.z)
  return { ...hit, u, v, y: hit.point.y, r: Math.hypot(u, v), code: mesh === model ? codes[order[hit.faceIndex * 3]] : undefined }
}
const down = (p, mesh = model) => cast(p.clone().setY(70), p.clone().setY(0), mesh)
function close(a, b, tolerance = .02, label = '') {
  assert.ok(Math.abs(a - b) <= tolerance, `${label} ${a} differs from ${b}`)
}

test('both detail levels are finite, bounded and registered as a surveyed building', () => {
  for (const g of [near, far, film]) {
    assert.ok(g.pos.every(Number.isFinite) && g.normals.every(Number.isFinite))
    assert.equal(g.surface.length * 3, g.pos.length)
  }
  assert.ok(near.idx.length / 3 < 90000, `${near.idx.length / 3} triangles nearby`)
  assert.ok(far.idx.length < near.idx.length * .75, `${far.idx.length / 3} triangles far away`)
  const b = world.byNumber.get('401')
  assert.equal(String(b.id), '157979878')
  close(b.base + b.h, plan.mainRoof, .001)
  assert.deepEqual(b.p, sites.outlineAt(reinesGrid, surveys['401'].outline))
  const group = createBuildings(world, material, false)
  const meshes = group.children.filter(m => m.name === 'Buildings' && m.userData.full.attributes.position.count * 3 === near.pos.length)
  // The scene builds this model once, in place of the older sciences.ts one.
  assert.equal(meshes.length, 1)
  assert.equal(meshes[0].userData.far.attributes.position.count * 3, far.pos.length)
})

test('drum, canopy and storefront are concentric and the lantern is offset along the bisector', () => {
  for (let i = -3; i <= 3; i++) {
    const a = columnAt(i)
    close(cast(polar(34, a, 30.75), polar(0, a, 30.75)).r, drum.r, .012, 'spandrel')
    close(cast(polar(34, a + .06, 18.6), polar(0, a + .06, 18.6)).r, canopy.r, .012, 'fascia')
    const p = down(polar(18, a + .07, 0))
    close(p.y, canopyHeight(18), .05, 'canopy')
  }
  // The measured cone falls by 0.372 m in every metre.
  const fall = canopyHeight(16) - canopyHeight(20)
  close(fall / 4, .372, .012)
  const centre = [lantern.u, lantern.v]
  close(Math.hypot(...centre), 4.83, .01)
  close(Math.atan2(centre[1], centre[0]), bisector, .02)
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + .11
    const p = r => at(centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a), 38.2)
    const hit = cast(p(6.9), p(0))
    close(Math.hypot(hit.u - centre[0], hit.v - centre[1]), lantern.r, .025, 'lantern')
  }
  close(down(at(...centre, 0)).y, lantern.roof, .06)
  // Part of the lantern is an open plant space.
  const open = [centre[0] - 4.6 * Math.cos(bisector), centre[1] - 4.6 * Math.sin(bisector)]
  assert.ok(down(at(...open, 0)).y < 38.6)
})

test('each rotunda light has a real reveal, with glass, mullions and spandrels at measured levels', () => {
  let count = 0
  for (const floor of floors.slice(3)) for (let k = drum.first; k < drum.last; k++) {
    // Start just outside the drum. Further out, the end bays look through a wing.
    const probe = (a, y) => cast(polar(14.5, a, floor + y), polar(0, a, floor + y))
    const three = lights(k)
    for (const [a, b] of three) {
      const m = (a + b) / 2
      const pane = probe(m, 1.2)
      assert.equal(pane.code, GLASS)
      close(pane.r, drum.glass, .012)
      close(probe(m, transom[0] + .1).r, 13.89, .02)
      close(probe(m, 3.7).r, drum.r, .012)
      count++
    }
    for (let i = 0; i < 2; i++) close(probe((three[i][1] + three[i + 1][0]) / 2, 1.2).r, drum.r - .02, .012)
  }
  assert.equal(count, 72)
})

test('roof levels, screens, plenums and stacks agree with separate lidar modes', () => {
  for (const [p, y, tolerance] of [
    [at(8, -9), 36.34, .06], [at(46, -5), 36.36, .06], [at(12.6, -11.5), 36.43, .1], [at(-9, 1), 36.41, .06],
    [at(11.65, -9), 39.93, .06], [at(34.75, -9), 39.93, .06], [at(23.2, -10), 39.94, .06], [at(23, -22.2), 39.93, .06],
    [T(-24, 30), 32.08, .06], [T(-27, 12), 32.08, .06], [T(-20, 24.35), 36.78, .06], [T(-32.1, 15), 36.78, .06],
    [T(-13.4, 17), 35.55, .06], [at(40, 14), 18.64, .06], [at(40, 25.4), 18.9, .06], [at(12, -12.3 + .02), 36.39, .2],
  ]) close(down(p).y, y, tolerance, 'roof')
  for (const [u, v] of [[16.03, -14], [16.03, -8.5], [30.42, -14], [30.42, -8.5]]) assert.ok(down(at(u, v)).y > 41.9)
  for (const [u, v] of [[-19.15, 10.55], [-19.15, 17], [-7.62, 10.55], [-7.62, 17]]) assert.ok(down(T(u, v)).y > 37.2)
})

test('punched windows are open to their panes on all measured facades', () => {
  const sides = [
    [n => at(plan.step - n[0], plan.north - 9 * n[1], n[2]), plan.northWindows, [floors[2], floors[4], floors[5]]],
    [n => at(plan.west + n[0], plan.court + 9 * n[1], n[2]), plan.southWindows, [floors[3], floors[4], floors[5]]],
    [n => at(plan.east + 9 * n[1], plan.court - n[0], n[2]), plan.endWindows, floors.slice(1)],
    [n => T(plan.tWest - 9 * n[1], plan.tNorth + n[0], n[2]), plan.turnWestWindows, floors.slice(1, 5)],
    [n => T(plan.tCourt + 9 * n[1], plan.tSouth - n[0], n[2]), plan.turnEastWindows, floors.slice(1, 5)],
    [n => T(plan.tWest + n[0], plan.tStep + 9 * n[1], n[2]), plan.turnSouthWindows, floors.slice(1, 5)],
  ]
  let n = 0
  for (const [q, list, levels] of sides) for (const x of list) for (const floor of levels) {
    const y = floor + 1.5
    const hit = cast(q([x, 1, y]), q([x, -.1, y]))
    assert.equal(hit.code, GLASS, `${n} at ${x}, ${y}`)
    close(hit.distance, 9.245, .015)
    const wall = cast(q([x + 1.2, 1, y]), q([x + 1.2, -.1, y]))
    close(wall.distance, 9, .06)
    n++
  }
  assert.ok(n > 150)
})

test('visible faces point outwards from every side and from above', () => {
  const targets = []
  for (let i = 0; i < 150; i++) {
    const a = i * Math.PI * 2 / 150 + .013
    for (const y of [16.1, 19.8, 24.7, 26.4, 29.4, 31.6, 33.7, 36, 38.7])
      targets.push([at(12 + 95 * Math.cos(a), 95 * Math.sin(a), y + 3), at(6 + 11 * Math.cos(a), 11 * Math.sin(a), y)])
  }
  for (let u = -32; u < 53; u += 1.37) for (let v = -23; v < 47; v += 1.41) targets.push([at(u, v, 90), at(u, v, 14.8)])
  for (const [mesh, share] of [[model, .001], [distant, .001]]) {
    let wrong = 0, count = 0
    const samples = []
    for (const [a, b] of targets) {
      const hit = cast(a, b, mesh)
      if (!hit) continue
      count++
      if (hit.face.normal.dot(ray.ray.direction) > .001) {
        wrong++
        if (samples.length < 6) samples.push([hit.u.toFixed(2), hit.v.toFixed(2), hit.y.toFixed(2)].join())
      }
    }
    assert.ok(count > 2500, String(count))
    assert.ok(wrong <= count * share, `${wrong} reversed of ${count}: ${samples.join(' | ')}`)
  }
})

test('walls and columns pass below the finished ground without a gap', () => {
  for (const ring of [plan.mainPlan, plan.turnPlan.map(p => turned(...p)), plan.annexPlan]) for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (len < 1.5) continue
    for (let d = .8; d < len - .5; d += 2.6) {
      const p = [a[0] + (b[0] - a[0]) * d / len, a[1] + (b[1] - a[1]) * d / len]
      // The perimeter runs clockwise or anticlockwise. Test the outer side only.
      const n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]
      const inside = q => sites.surveys['401'].groundWalls.some(w => contains(w, q))
      const out = inside([p[0] + n[0] * .8, p[1] + n[1] * .8]) ? -1 : 1
      const eye = [p[0] + n[0] * out * .8, p[1] + n[1] * out * .8]
      if (inside(eye)) continue
      const ground = world.surface(...place(reinesGrid, ...eye))
      const hit = cast(at(...eye, ground + .02), at(...p, ground + .02), model, .5)
      assert.ok(hit, `gap below ${p.map(x => x.toFixed(2))} at ${ground.toFixed(2)}`)
    }
  }
  for (const k of columns) {
    const a = columnAt(k)
    close(cast(polar(24, a, 14.4), polar(20, a, 14.4)).r, 22.25, .02)
    close(cast(polar(24, a, 17.9), polar(20, a, 17.9)).r, 22.25, .02)
  }
})
function contains(ring, [x, z]) {
  let odd = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j]
    if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) odd = !odd
  }
  return odd
}

test('the portico is walkable between its columns while wings and lobby are solid', () => {
  for (let k = -3; k < 3; k++) {
    const a = columnAt(k + .5)
    for (const r of [16.2, 18, 20, 21.8, 23.5]) {
      const [x, z] = place(reinesGrid, r * Math.cos(a), r * Math.sin(a))
      assert.ok(world.free(x, z, .42), `${k} ${r}`)
      close(world.deck(x, z), plan.plaza, .02)
    }
    const eye = plan.plaza + 1.66
    assert.equal(cast(polar(26, a + .02, eye), polar(storefront + .2, a + .02, eye)), undefined)
    const head = cast(polar(18, a, plan.plaza + .1), polar(18, a, 24))
    close(head.y, canopy.ceiling, .02)
  }
  for (const [u, v] of [[0, -8], [20, -10], [40, 12], turned(-15, 25)])
    assert.equal(world.obstacle(...place(reinesGrid, u, v)).building.c, '401')
  // Open court behind the splayed bay.
  for (const [u, v] of [[14, 14], [22, 6], [18, 30]]) assert.ok(world.free(...place(reinesGrid, u, v), .5))
})

test('stair landings are open to the outside and lie half a storey above the floors', () => {
  const c = plan.nose
  for (const [centre, dir, levels, shift] of [[c.main, -Math.PI / 3, floors.slice(1, 5), 0], [c.turned, 150 * Math.PI / 180, floors.slice(1, 4), 1]]) {
    const q = (r, y) => (shift ? T : at)(centre[0] + r * Math.cos(dir), centre[1] + r * Math.sin(dir), y)
    for (const floor of levels) {
      close(cast(q(6, floor + 1.6), q(0, floor + 1.6)).distance, 6 - c.r - .04, .03)
      const opening = cast(q(6, floor + landing + 1.9), q(-1, floor + landing + 1.9))
      assert.ok(!opening || opening.distance > 6 - c.r + .5, `blocked landing at ${floor}`)
      const slab = cast(q(1.1, floor + landing + 1.5), q(1.1, floor))
      close(slab.y, floor + landing, .05)
    }
  }
  assert.ok(edge < landing && lintel > floors[5] + 1.9)
})

test('distant and nearby models keep the same outline, roofs and openings', () => {
  let differences = 0, count = 0
  for (let u = -31; u < 52; u += 2.17) for (let v = -22; v < 46; v += 2.03) {
    const a = down(at(u, v)), b = down(at(u, v), distant)
    if (!a && !b) continue
    count++
    if (!a || !b || Math.abs(a.y - b.y) > .16) differences++
  }
  assert.ok(differences / count < .015, `${differences} of ${count}`)
  for (const i of [-2, 0, 3]) {
    const [a, b] = lights(i)[1], m = (a + b) / 2, y = floors[4] + 1
    close(cast(polar(30, m, y), polar(0, m, y), distant).r, drum.glass, .012)
  }
})

test('clear storefront panes close the lobby and join both wing walls', () => {
  const a = turnEnd(storefront), b = mainEnd(storefront)
  for (let i = 1; i < 60; i++) {
    const t = a + (b - a) * i / 60
    const y = plan.plaza + 1.9
    const pane = cast(polar(18, t, y), polar(9, t, y), panes)
    const metal = cast(polar(18, t, y), polar(13.6, t, y))
    assert.ok(pane || metal, `open storefront at ${t}`)
    // Flat panes follow chords. The widest, 11.2 degrees, rises .068 m
    // and each pane is set back a further .02 m.
    if (pane) close(pane.r, storefront - .044, .046)
  }
  assert.ok(turn < 0)
})
