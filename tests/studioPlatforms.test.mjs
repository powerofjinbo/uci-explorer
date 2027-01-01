import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,mesh,{studioFour},s,{crossing}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/studioFour','world/studioFourPlan','world/mpsBridgeSite')
const w=createCampus(Campus)
const batch=new mesh.Batch()
studioFour(batch,{put(){}},new mesh.Batch())
const model=batch.mesh(new MeshBasicMaterial())
const down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,1.85)
const at=(u,v)=>sites.plan(sites.studioFourGrid,u,v)
const close=(a,b,e=.004)=>assert.ok(Math.abs(a-b)<e,`${a} should be within ${e} of ${b}`)
function check(u,v){
  const [x,z]=at(u,v)
  const y=w.deck(x,z,0)
  down.ray.origin.set(x,y+.38,z)
  const hit=down.intersectObject(model,false)[0]
  assert.ok(hit,`no landing beneath ${u},${v}`)
  close(hit.point.y,y)
  assert.ok(w.surface(x,z)<y-.01,`terrain above ${u},${v}`)
  assert.ok(!w.blockedAt(x,z,y,.2),`rail through path at ${u},${v}`)
}

test('Studio Four ramp and both flights follow the built treads into the recessed doors',()=>{
  for(let u=19.65;u<23.196;u+=.09)check(u,0)
  for(let v=-8.89;v<=-1.7;v+=.21)check(20.62,v)
  for(const a of [.28,.67,1.15])for(const r of [1.22,2.34,2.57,2.93])
    check(s.curve.u+r*Math.cos(a),s.curve.v+r*Math.sin(a))
  assert.ok(w.blockedAt(...at(s.stair.edge-.07,-6),-.19))
  assert.ok(w.blockedAt(...at(s.stair.edge+.12,s.stair.south-.09),-.14))
})

test('the Mesa bridge forecourt stops flush at the full width of the Studio Four ramp',()=>{
  const {ramp,rampY,stair}=s
  const landing=(u,v)=>crossing.level(...sites.metric(sites.mpsGrid,...at(u,v)))
  for(let u=19.51;u<stair.edge-.18;u+=.09){
    close(landing(u,ramp.end),rampY(ramp.end),1e-6)
    assert.equal(landing(u,ramp.end+.02),undefined)
    for(const direction of [-1,1]){
      let y=direction<0?rampY(ramp.end+.28):landing(u,ramp.end-.28)
      for(let i=-14;i<=14;i++){
        const v=ramp.end+i*.02*direction,xz=at(u,v)
        const expected=v>=ramp.end?rampY(v):landing(u,v)
        assert.ok(Number.isFinite(expected),`missing surface at ${u},${v}`)
        const next=w.deck(...xz,y)
        close(next,expected,1e-6)
        close(y,next,.005)
        assert.ok(w.surface(...xz)<next-.01)
        y=next
      }
    }
  }
})

test('the Studio Four gallery does not close the passage four metres below',()=>{
  for(const u of [-13,-10,-7.95,-4.51,1.66,6.32,10.7]){
    check(u,7.4)
    const xz=at(u,7.4)
    const fromGarden=w.deck(...xz,-3.6)
    assert.ok(fromGarden< -1.5,`snapped up at ${u}`)
    close(w.deck(...xz,undefined,-.5),fromGarden)
  }
  for(const u of s.fins)assert.ok(w.blockedAt(...at(u,8.27),0))
  assert.equal(w.blockedAt(...at(-2.1,8.27),-3.7),false)
  assert.ok(w.blockedAt(...at(-5.1,7.3),-3.7))
  assert.ok(w.blockedAt(...at(-9.55,5.8),-3.7))
})
