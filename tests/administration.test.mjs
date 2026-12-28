import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [{ Batch }, { Inscriptions }, model, plan, deck, precast, terraces, { Section }] = await modules(
  'world/mesh',
  'world/craft',
  'world/administration',
  'world/administrationPlan',
  'world/administrationDeck',
  'world/administrationPrecast',
  'world/terraces',
  'world/construction'
)
const { administration, officeSilhouette, CampusClock } = model
const { office, offsite, officeBalcony, officeBridge, officeDeck, officeStairs, heightOn, toAxis } = terraces
const near = new Batch(),
  far = new Batch(),
  text = new Inscriptions()
administration(near, text)
officeSilhouette(far)
const solid = (g) => g.mesh(new MeshBasicMaterial({ side: DoubleSide }))
const meshes = { near: solid(near), far: solid(far) }
const ray = new Raycaster()
const world = (u, y, v) => {
  const [x, z] = offsite(u, v)
  return new Vector3(x, y, z)
}
// First surface from a point, along a direction given in the office frame.
function hit(mesh, [u, y, v], [a, b, c], reach = 200) {
  const from = world(u, y, v)
  ray.set(from, world(u + a, y + b, v + c).sub(from).normalize())
  ray.far = reach
  const found = ray.intersectObject(mesh, false)[0]
  if (!found) return undefined
  const [p, q] = toAxis(office, found.point.x, found.point.z)
  return { u: p, v: q, y: found.point.y, d: found.distance, finish: found.object.geometry.attributes.finish.getX(found.face.a) }
}
// Every triangle whose bounds touch a box in the office frame. Rays that stay
// inside the box meet exactly the same surfaces as in the complete mesh.
const local = (() => {
  const p = near.pos,
    q = new Float32Array(p.length)
  for (let i = 0; i < p.length; i += 3) {
    const [u, v] = toAxis(office, p[i], p[i + 2])
    q.set([u, p[i + 1], v], i)
  }
  return q
})()
function within(low, high) {
  const mesh = solid(near),
    index = near.idx,
    kept = []
  for (let i = 0; i < index.length; i += 3) {
    let inside = true
    for (let k = 0; k < 3 && inside; k++) {
      const t = [0, 1, 2].map((j) => local[index[i + j] * 3 + k])
      inside = Math.max(...t) >= low[k] && Math.min(...t) <= high[k]
    }
    if (inside) kept.push(index[i], index[i + 1], index[i + 2])
  }
  mesh.geometry.setIndex(kept)
  return mesh
}
const close = (a, b, e, note) => assert.ok(Math.abs(a - b) <= e, `${note ?? ''} ${a} against ${b}`)
const GLASS = 1
const tower = plan.adminTower,
  podium = plan.adminPodium,
  portico = plan.adminPortico,
  house = plan.adminPenthouse

test('both models are finite, with unit normals and a light silhouette', () => {
  for (const g of [near, far]) {
    assert.ok(g.pos.every(Number.isFinite) && g.uv.every(Number.isFinite) && g.col.every(Number.isFinite))
    const n = g.normals
    for (let i = 0; i < n.length; i += 3) close(Math.hypot(n[i], n[i + 1], n[i + 2]), 1, 1e-4, 'normal')
  }
  assert.ok(far.pos.length < near.pos.length * 0.1, 'far budget')
  assert.ok(near.idx.length / 3 < 90000, 'near budget')
})
test('three rows of glass sit behind the fins on all four sides, 42 by 18 bays', () => {
  const [a, b, c, d] = tower.plan
  const rows = tower.sills.map((y) => y + tower.glass / 2)
  const long = (b - a - 2 * tower.corner) / 42,
    short = (d - c - 2 * tower.corner) / 18
  for (const y of rows)
    for (const k of [0, 1, 20, 41]) {
      const u = a + tower.corner + long * (k + 0.5)
      for (const [v, dir, face] of [
        [40, -1, d],
        [-40, 1, c],
      ]) {
        const pane = hit(meshes.near, [u, y, v], [0, 0, dir])
        assert.equal(pane.finish, GLASS)
        close(Math.abs(pane.v - face), tower.recess, 0.05, 'glass depth')
        // The lip beside it reaches the finished face, the joint does not.
        close(hit(meshes.near, [u + long / 2 - 0.095, y, v], [0, 0, dir]).v, face, 0.01, 'lip')
        if (k < 41) assert.ok(Math.abs(hit(meshes.near, [u + long / 2, y, v], [0, 0, dir]).v - face) > 0.2, 'open joint')
        close(Math.abs(hit(meshes.far, [u, y, v], [0, 0, dir]).v - face), 0.2, 0.01, 'far glass')
      }
    }
  for (const y of rows)
    for (const k of [0, 9, 17]) {
      const v = c + tower.corner + short * (k + 0.5)
      for (const [u, dir, face] of [
        [60, -1, b],
        [-60, 1, a],
      ]) {
        const pane = hit(meshes.near, [u, y, v], [dir, 0, 0])
        assert.equal(pane.finish, GLASS)
        close(Math.abs(pane.u - face), tower.recess, 0.05, 'glass depth')
      }
    }
})
test('spandrels lean out to the storey joints and step back beneath them', () => {
  const u = tower.plan[0] + tower.corner + ((tower.plan[1] - tower.plan[0] - 2 * tower.corner) / 42) * 10.5
  const face = tower.plan[3]
  const depth = (y) => face - hit(meshes.near, [u, y, 40], [0, 0, -1]).v
  for (const y of tower.joints) {
    close(depth(y + 0.03), 0.22, 0.03, 'nose')
    close(depth(y - 0.3), 0.32, 0.02, 'panel')
    assert.ok(depth(y + 0.9) > depth(y + 0.3), 'slope')
  }
})
test('the tower floats over a recessed glass storey on seven by four columns', () => {
  const neck = plan.adminNeck
  for (const mesh of [meshes.near, meshes.far]) {
    const lid = hit(mesh, [neck.u[1] + 3.7, 9, 12.2], [0, 1, 0])
    close(lid.y, tower.soffit, 0.02, 'soffit')
    const pane = hit(mesh, [neck.u[1] + 3.1, 8.7, 13], [0, 0, -1])
    assert.equal(pane.finish, GLASS)
    close(pane.v, neck.v[3], 0.05)
    for (const u of neck.u) close(hit(mesh, [u, 8.7, 13], [0, 0, -1]).v, neck.v[3] + 0.25, 0.02, 'column')
    for (const v of neck.v) close(hit(mesh, [-24.4, 8.7, v], [1, 0, 0]).u, neck.u[0] - 0.25, 0.02, 'side column')
    // Beams cross the soffit almost as far as the face.
    close(hit(mesh, [neck.u[3], 9, 12.6], [0, 1, 0]).y, 9.84, 0.02, 'cantilever')
  }
})
test('only the three outer podium faces are glazed; eight returns stay blank', () => {
  const y = 5.5
  for (const mesh of [meshes.near, meshes.far]) {
    const pane = (from, dir) => hit(mesh, from, dir)
    const at = (start, k) => start + podium.module * (k + 0.5)
    const outside = [
      [[at(-20.27, 3), y, -23], [0, 0, 1], 'v', podium.north, 1],
      [[at(-20.27, 3), y, 25.5], [0, 0, -1], 'v', podium.south, -1],
      [[at(5.6, 7), y, 25.5], [0, 0, -1], 'v', podium.south, -1],
      [[38.5, y, at(-9.77, 5)], [-1, 0, 0], 'u', podium.east, -1],
    ]
    for (const [from, dir, key, face, sign] of outside) {
      const p = pane(from, dir)
      assert.ok((p[key] - face) * sign > 0.18, 'recessed opening')
    }
    for (const s of [-1, 1]) {
      const v = s > 0 ? podium.arm[1] : podium.arm[0]
      for (const u of [-32, -26, 27, 33]) close(pane([u, y, v + s * 3], [0, 0, -s]).v, v, 0.02, 'blank arm')
      const u = s > 0 ? podium.wing[1] : podium.wing[0]
      for (const q of [15, 21, -12, -18]) close(pane([u + s * 3, y, q], [-s, 0, 0]).u, u, 0.02, 'blank wing')
    }
  }
})
test('podium fronts are chamfered and run through to square returns', () => {
  for (const mesh of [meshes.near, meshes.far]) {
    const top = (u, v) => hit(mesh, [u, 9, v], [0, -1, 0]).y
    for (const p of [
      [-10, podium.south - 0.15],
      [10, podium.north + 0.15],
      [podium.east - 0.15, 3],
      [podium.west + 0.15, 3],
    ])
      close(top(...p), (podium.face + podium.crest) / 2, 0.02, 'chamfer')
    for (const p of [
      [-28, podium.arm[1] - 0.05],
      [30, podium.arm[0] + 0.05],
      [podium.wing[1] - 0.05, 18],
      [podium.wing[0] + 0.05, -15],
    ])
      close(top(...p), podium.crest, 0.02, 'square return')
    // The cut of the chamfer is closed on the side of the portico.
    close(hit(mesh, [podium.west + 0.27, 7.8, 14], [0, 0, -1]).v, podium.arm[1], 0.01, 'closed end')
  }
})
test('the Ring Mall portico has six open spans, five columns and deep glazing', () => {
  for (const mesh of [meshes.near, meshes.far]) {
    for (const v of portico.columns) close(hit(mesh, [-38, 5.4, v], [1, 0, 0]).u, podium.west, 0.01, 'column face')
    for (let k = -2.5; k <= 2.5; k++) {
      const p = hit(mesh, [-38, 5.4, 1.3 + k * 3.66 + 0.4], [1, 0, 0])
      assert.ok(p.u > portico.glass - 0.25, 'span ' + k + ' ' + p.u)
    }
    close(hit(mesh, [-35, 6.9, 3], [0, 1, 0]).y, portico.beam, 0.01, 'beam')
    close(hit(mesh, [-33, 5, 3], [0, 1, 0]).y, portico.soffit, 0.02, 'soffit')
    // The slanted soffit joins them without a gap.
    const mid = hit(mesh, [-34.4, 5, 3], [0, 1, 0]).y
    assert.ok(mid > portico.soffit && mid < portico.beam)
  }
  close(hit(meshes.near, [-37, 4.25, 8], [1, 0, 0]).u, portico.counter, 0.05, 'timber counter')
})
test('the flag court portal is a centred throat with doors on the left', () => {
  const portal = plan.adminPortal
  close((portal.outer[0] + portal.outer[1]) / 2, portal.middle, 0.01)
  for (const mesh of [meshes.near, meshes.far]) {
    for (const u of [-1.6, 5.4]) close(hit(mesh, [u, 6, 26], [0, 0, -1]).v, podium.south, 0.01, 'jamb')
    const doors = hit(mesh, [0.4, 4.7, 26], [0, 0, -1])
    assert.equal(doors.finish, GLASS)
    close(doors.v, portal.back, 0.12)
    close(hit(mesh, [3.8, 5.8, 26], [0, 0, -1]).v, portal.back, 0.01, 'solid wall')
    close(hit(mesh, [2, 6.8, 23.2], [0, 1, 0]).y, portal.lintel, 0.01, 'lintel')
  }
})
test('visitors keep floor and headroom from the stairs to both lobbies', () => {
  const route = [
    [1.135, 32.2],
    [1.135, 20.61],
    [1.135, 24.79],
    [-22.2, 24.79],
    [-22.2, 14.55],
    [-37.02, 14.55],
    [-37.02, -0.01],
    [-32.93, -0.01],
    [-46.4, -0.01],
  ]
  const level = (u, v) => {
    if (u < officeBridge[1]) return heightOn(officeBridge, u)
    return v > officeStairs[0] ? heightOn(officeStairs, v) : officeDeck
  }
  for (let i = 1; i < route.length; i++) {
    const [a, b] = route[i - 1],
      [c, d] = route[i],
      n = Math.ceil(Math.hypot(c - a, d - b) / 0.45)
    const near = within([Math.min(a, c) - 0.1, 0.3, Math.min(b, d) - 0.1], [Math.max(a, c) + 0.1, 5.6, Math.max(b, d) + 0.1])
    assert.ok(near.geometry.index.count > 0)
    for (let k = 0; k <= n; k++) {
      const u = a + ((c - a) * k) / n,
        v = b + ((d - b) * k) / n,
        y = level(u, v) + 0.04
      assert.ok(hit(near, [u, y, v], [0, -1, 0], 0.07), `floor ${u} ${v}`)
      assert.equal(hit(near, [u, y, v], [0, 1, 0], 1.91), undefined, `headroom ${u} ${v}`)
    }
  }
})
test('guards lean outwards, follow the walking boundary and break at the approaches', () => {
  const guard = plan.adminGuard
  for (const mesh of [meshes.near, meshes.far])
    for (const [u, v, x, z] of officeBalcony) {
      const l = Math.hypot(x - u, z - v),
        a = (x - u) / l,
        b = (z - v) / l,
        at = (t, out, y) => [u + a * t * l - b * out, y, v + b * t * l + a * out]
      close(hit(mesh, at(0.41, 0, 6), [0, -1, 0]).y, guard.rail, 0.01, 'rail')
      const low = hit(mesh, at(0.41, 1.5, 3.44), [b, 0, -a]),
        high = hit(mesh, at(0.41, 1.5, 4.12), [b, 0, -a])
      close(low.d, 1.5 - guard.flare, 0.03, 'flare')
      assert.ok(high.d - low.d > 0.05, 'lean')
    }
  assert.equal(hit(meshes.near, [1.135, 4, 28], [0, 0, -1], 3), undefined, 'stairs stay open')
  assert.equal(hit(meshes.near, [-40.5, 4, 1.2], [1, 0, 0], 3), undefined, 'bridge stays open')
})
test('the name stands in relief on three parapets and is not painted', () => {
  assert.equal(text.items.length, 0)
  const g = new Batch()
  deck.adminLetters(new Section(g, plan.adminGrid))
  const p = g.pos,
    sides = [0, 0, 0]
  for (let i = 0; i < p.length; i += 3) {
    const [u, v] = toAxis(office, p[i], p[i + 2]),
      y = p[i + 1]
    assert.ok(y > 3.6 && y < 4.05, 'letter height ' + y)
    // The leaning face at this height is just behind each point.
    const face = 0.24 - ((y - 3.42) / 0.74) * 0.21
    const [out, side] = u > 27 ? [u - 27.76, 0] : v < -23 ? [-23.75 - v, 1] : [-38.91 - u, 2]
    assert.ok(out - face > -0.01 && out - face < 0.07, `relief ${out - face}`)
    sides[side]++
  }
  assert.ok(sides.every((n) => n > 500), String(sides))
})
test('the tiled skirt, curb and roofs follow the lidar levels', () => {
  for (const mesh of [meshes.near, meshes.far]) {
    const top = (u, v) => hit(mesh, [u, 60, v], [0, -1, 0]).y
    close(top(5, 1.4), house.roof, 0.02, 'flat roof')
    close(top(5, house.curb[3] - 0.2), house.crest, 0.02, 'curb')
    close(top(26.5, 5), tower.roof, 0.02, 'main roof')
    close(top(-22.4, 5), tower.roof, 0.02, 'main roof')
    close(top(30, 10), podium.roof, 0.02, 'podium')
    for (const t of [0.25, 0.75]) {
      const v = house.eave[3] + (house.curb[3] - house.eave[3]) * t
      close(top(5, v), house.edge + (house.slope - house.edge) * t, 0.06, 'tiles')
    }
    let count = 0
    for (const u of plan.adminSkylights.u) for (const v of plan.adminSkylights.v) if (top(u, v) > house.roof + 0.2) count++
    assert.equal(count, 20)
  }
})
test('the penthouse is glazed except for paired solid bays', () => {
  const [a, b] = [house.eave[0] + 0.1, house.eave[1] - 0.1],
    pitch = (b - a - house.column) / 12
  for (const mesh of [meshes.near, meshes.far])
    for (let k = 0; k < 12; k++) {
      const u = a + house.column / 2 + pitch * (k + 0.42)
      const p = hit(mesh, [u, 24.75, house.eave[3] + 1.2], [0, 0, -1])
      assert.equal(p.finish === GLASS, !house.solid.includes(k), 'bay ' + k)
      close(house.eave[3] - p.v, 0.6, 0.1, 'recess')
    }
})
test('the dial stays on the housing and turns with its registration', () => {
  const [u, y, r] = plan.adminClock.dial
  const clock = new CampusClock()
  const [p, q] = toAxis(office, clock.group.position.x, clock.group.position.z)
  close(p, -12.82, 1e-6)
  close(q, 8.247, 1e-6)
  close(clock.group.position.y, 28.43, 1e-9)
  for (const mesh of [meshes.near, meshes.far]) {
    close(hit(mesh, [u + 0.5, y + 0.2, 20], [0, 0, -1]).v, plan.adminClock.plan[3], 0.005, 'housing')
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      const mark = hit(mesh, [u + (r - 0.1) * Math.sin(a), y + (r - 0.1) * Math.cos(a), 20], [0, 0, -1])
      assert.ok(mark.v > plan.adminClock.plan[3] + 0.05, 'mark ' + i)
    }
    close(hit(mesh, [-12, 60, 8.05], [0, -1, 0]).y, plan.adminClock.top, 0.01, 'coping')
  }
  clock.update(195)
  close(clock.group.children[0].rotation.z, (-195 * Math.PI) / 360, 1e-9)
  close(clock.group.children[1].rotation.z, (-195 * Math.PI) / 30, 1e-9)
})
test('outlines run clockwise and inset evenly', () => {
  const area = (p) => p.reduce((s, [u, v], i) => s + u * p[(i + 1) % p.length][1] - v * p[(i + 1) % p.length][0], 0) / 2
  assert.ok(area(plan.adminOutline) < 0)
  const inner = precast.adminInset(plan.adminOutline, 0.5)
  close(inner[0][0], podium.wing[0] + 0.5, 1e-9)
  close(inner[2][1], podium.arm[1] - 0.5, 1e-9)
  close(inner[9][0], podium.west + 0.5, 1e-9)
})
