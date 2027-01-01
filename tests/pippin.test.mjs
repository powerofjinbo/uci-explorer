import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{ Campus }, sites, mesh, { Inscriptions }, { pippin }, { pippinCourt }, p,
  { pippinField, strip, pippinPaths }] = await modules('world/campus', 'world/surveySites', 'world/mesh',
  'world/craft', 'world/pippin', 'world/pippinCourt', 'world/pippinPlan', 'world/pippinSite')
const grid = sites.pippinGrid, pos = (u, v) => sites.plan(grid, u, v)
const world = createCampus(Campus)
const close = (a, b, eps = .012) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b)
const mat = new MeshBasicMaterial()
const far = new mesh.Batch(), near = new mesh.Batch(), court = new mesh.Batch(), film = new mesh.Batch()
const labels = new Inscriptions()
pippin(far)
pippin(near, labels, film)
pippinCourt(court, labels)
const models = [near, far, court, film].map(b => b.mesh(mat))
const [detail, distant, paving, glass] = models
function ray(m, u, v, y, a = 0, h = -1, b = 0) {
  const [x, z] = pos(u, v)
  const dir = new Vector3(a * grid.c - b * grid.s, h, b * grid.c + a * grid.s)
  const hit = new Raycaster(new Vector3(x, y, z), dir).intersectObject(m, false)[0]
  if (!hit) return
  const [U, V] = sites.metric(grid, hit.point.x, hit.point.z)
  return { u: U, v: V, y: hit.point.y, mat: m.geometry.attributes.finish.getX(hit.face.a) }
}

test('Pippin is one storey with two roof decks, a west recess and an open multipurpose patio', () => {
  const b = world.byId.get(p.pippinId)
  assert.equal(b.n, 'Pippin Community Center')
  assert.equal(b.levels, 1)
  close(b.base, 13.128)
  close(b.base + b.h, 24.081)
  assert.equal(b.rooftop, undefined)
  assert.equal(world.obstacle(...pos(-9.677, .51), .23), undefined)
  assert.ok(world.obstacle(...pos(-8.775, .51), .14))
  assert.equal(world.obstacle(...pos(-4.814, -27.924), .23), undefined)
  assert.ok(world.obstacle(...pos(-1.519, -23.84), .12))
  assert.ok(detail.geometry.index.count < 3 * 29000)
  assert.ok(distant.geometry.index.count < detail.geometry.index.count * .18)
  for (const obj of models) {
    const {position,normal} = obj.geometry.attributes
    for (let i = 0; i < normal.count; i++) {
      close(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)), 1)
      assert.ok(Number.isFinite(position.getX(i) + position.getY(i) + position.getZ(i)))
    }
  }
})

test('both models reproduce the white deck break, folded hips, eaves and shaded clerestories', () => {
  for (const m of [detail, distant]) {
    const levels = [[6.482,-27.42,16.914], [6.482,-8.9,17.92], [-6.754,-4.41,19.206],
      [-6.184,-23.916,17.014], [2.44,14.32,22.99], [6.16,20.225,23.073], [14.95,22.54,20.959],
      [-13.545,26.279,17.366], [3.141,30.81,17.821]]
    for (const [u,v,y] of levels) close(ray(m,u,v,30).y,y,.049)
    assert.equal(ray(m,-4.674,-28,30), undefined)
    for (const [z, end, y] of [[11.812, 12.928, 22.021], [17.861, 18.884, 22.119]]) {
      const a = ray(m, 2.771, z - .29, y, 0, 0, 1)
      assert.equal(a.mat, mesh.GLASS)
      close(a.v, end - .024)
      const cap = ray(m, 2.771, z + .441, 30).y
      const bottom = ray(m, 2.771, z + .441, y, 0, 1, 0).y
      close(cap - bottom, .169)
      assert.ok(ray(m, 2.771, z + .441, y).y > 20.7)
    }
  }
})

test('the blue-framed entrance sees through the grille to a separate glass and reception layer', () => {
  const z = .962 + 1.658
  const aperture = ray(glass, -15.91, z, 14.84, 1, 0, 0)
  close(aperture.u, p.pippinLobby.glass)
  assert.equal(aperture.mat, mesh.GLASS)
  assert.ok(ray(detail, -15.91, z, 14.84, 1, 0, 0).u > -5.58)
  assert.ok(ray(detail, -15.91, z, 15.792, 1, 0, 0).u < -11.53)
  assert.ok(labels.items.some(e => e.text === 'PIPPIN'))
  for (let x = -21.233; x < -9.169; x += .282) {
    const uv = pos(x,.962), y = world.deck(...uv)
    assert.ok(world.free(...uv,.288))
    close(ray(paving,x,.962,y+.21).y,y)
    assert.ok(world.surface(...uv) < y - .005)
  }
})

test('the sloped court plays on the same marked surface as its apron, poles, rims and bleachers', () => {
  const area = world.data.areas.find(a => a.id === p.pippinCourtId)
  assert.deepEqual(area.p, sites.outlineAt(grid, strip))
  for (let x = -13.5; x < 15.08; x += 2.083) for (let z = 35.35; z < 52.34; z += 1.631) {
    const y = p.courtSlope(x,z), where = pos(x,z)
    close(world.deck(...where),y)
    close(ray(paving,x,z,y+.22).y,y,.021)
    assert.ok(world.surface(...where) < y - .007)
  }
  for (let j = 0; j < 2; j++) {
    const x = p.goals[j], y = p.courtSlope(x,p.court.v)
    assert.ok(world.obstacle(...pos(x,p.court.v),.12))
    close(ray(paving,x + (j ? -1 : 1) * (2.128 + .228),p.court.v,20).y,y + 3.044,.025)
  }
  for (const [a,b] of p.bleachers) for (let i = 0; i < 3; i++) {
    const x = (a + b) / 2, z = p.firstSeat + i*p.rowDepth
    assert.ok(world.obstacle(...pos(x,z),.18))
    close(ray(paving,x,z,18).y,p.stands(x,i))
  }
  assert.equal(labels.items.filter(e => e.text.includes('RESIDENTS ONLY')).length, 2)
})

test('the two short connections step in opposite directions and both join the bike path', () => {
  for (const {a,v,end,n,width,y,h} of p.shortFlights) {
    for (let i = 0; i <= n; i++) {
      const x = a + width * (i - .5), z = (v + end) / 2, loc = pos(x,z)
      const top = pippinField.level(x,z)
      close(ray(paving,x,z,16).y,top)
      close(world.deck(...loc),top)
      close(top,y+i*h,.022)
      assert.ok(world.free(...loc,.211))
      assert.ok(world.surface(...loc)<top-.008)
    }
  }
  const paths = world.data.paths
  const n = paths.length
  pippinPaths(paths)
  assert.equal(paths.length,n)
  assert.equal(paths.filter(p => p.id === -624107479).length,1)
})
