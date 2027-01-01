import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { modules, createCampus } from './load.mjs'
const [
  { Campus, distance },
  { Motion, still },
  { Walkway },
  { WalkTo },
  { vistas, collectionOf, nearestVista },
  { jaoSites },
  { gateway, physical, onAxis },
  { plazas },
  { Batch },
] = await modules(
  'world/campus',
  'sim/motion',
  'sim/walkway',
  'sim/walkTo',
  'content/vistas',
  'world/jaoPlan',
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

test('the four stone portraits face the camera in their own gallery views',()=>{
  const ids={maGu:'jao-magu',liBai:'jao-li-bai',quYuan:'jao-qu-yuan',laoZi:'jao-lao-zi'}
  for(const s of jaoSites){
    const id=ids[s.id],v=vistas.find(v=>v.id===id)
    assert.ok(v,id)
    const dx=s.x-v.x,dz=s.z-v.z,d=Math.hypot(dx,dz)
    const center=Math.atan2(dx,-dz)
    assert.ok(Math.abs(center-v.yaw)<.005,id+' centreline')
    assert.ok(Math.cos(center-s.angle)>.7,id+' front or three-quarter pose')
    const eye=world.deck(v.x,v.z)+1.66
    const foot=Math.atan2(eye-s.y,d),top=Math.atan2(eye-s.y-s.height,d)
    const half=33*Math.PI/180
    assert.ok(foot<v.pitch+half && top>v.pitch-half,id+' fits the vertical field')
    assert.equal(collectionOf(id),'gardens')
    assert.equal(nearestVista(v),v)
  }
})

test('the view inside Ring Mall starts below the arch and leads out toward the garden',()=>{
  const v=vistas.find(v=>v.id==='jao-vault')
  const m=new Motion(world)
  m.walkway=walkways()
  m.teleport({...v,mode:'walk'})
  assert.ok(world.deck(m.x,m.z)-m.y>7)
  assert.ok(Math.abs(m.y-v.y)<.025)
  const start=m.z
  for(let i=0;i<240;i++){
    const before=m.y
    m.step({...still(),forward:1,fast:true},1/60)
    assert.ok(Math.abs(m.y-before)<.045,'no jump from the lane to the upper walk')
  }
  assert.ok(m.z>start+14,'clear of the south portal')
  assert.ok(Math.abs(world.deck(m.x,m.z)-m.y)<.04)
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
    [physical, [-15.24, -6.44], [-11.385, -17.5]],
    [physical, [-11.385, -17.5], [-15.24, -6.44]],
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
      assert.ok(Math.abs(m.y - world.deck(to.x, to.z)) < 0.18, label + ' wrong level')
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
