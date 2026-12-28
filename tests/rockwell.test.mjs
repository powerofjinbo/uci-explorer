import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,m,{Inscriptions},plan,stair,{rockwellCenter},{recRoofY}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/rockwellPlan','world/rockwellStairPlan',
  'world/rockwell','world/rockwellRoof',
)
const {recU,recV,floor,second,third,parapet}=plan
const axis=sites.rockwellGrid
const point=(u,y,v)=>{
  const [x,z]=sites.plan(axis,u,v)
  return new Vector3(x,y,z)
}
function build(detail){
  const g=new m.Batch()
  rockwellCenter(g,detail?new Inscriptions():undefined)
  const mesh=g.mesh(new MeshBasicMaterial()),surface=mesh.geometry.getAttribute('finish')
  const cast=(a,b)=>{
    const origin=point(...a)
    const hit=new Raycaster(origin,point(...b).sub(origin).normalize()).intersectObject(mesh,false)[0]
    assert.ok(hit,'miss '+a+' towards '+b)
    const [u,v]=sites.metric(axis,hit.point.x,hit.point.z)
    return {u,v,y:hit.point.y,finish:surface.getX(hit.face.a)}
  }
  return {g,cast,down:(u,v,y=40)=>cast([u,y,v],[u,0,v])}
}
const near=build(true),far=build(false)
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)

test('the office building registers by id and keeps its recessed ground-floor entrances',()=>{
  const b={c:'311',id:158053291,rooftop:[[1]],p:[]}
  const item=sites.registerBuilding(b)
  assert.equal(item.axis,axis)
  assert.equal(sites.surveys['311'],undefined)
  assert.equal(b.levels,3)
  assert.equal(b.rooftop,undefined)
  close(b.base,floor)
  close(b.base+b.h,parapet)
  close(b.x,206.384)
  close(b.z,224.635)
  for(const x of plan.groundDoors)
    assert.ok(item.groundWalls[0].some(([u,v])=>u===x-plan.doorWidth/2&&v===plan.recess-plan.doorSet))
  for(const {g} of [near,far]){
    assert.ok(g.pos.every(Number.isFinite))
    const n=g.normals
    for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99)
  }
  assert.ok(near.g.surface.includes(m.LIGHT))
  assert.ok(near.g.surface.includes(m.BRONZE))
  assert.ok(far.g.idx.length<near.g.idx.length*.44)
})

test('both office meshes retain the rear windows, end windows, actual corridors and railings',()=>{
  for(const {cast} of [near,far]){
    for(const deck of [floor,second,third]){
      for(const x of plan.backBays){
        const r=cast([x+.243,deck+1.787,-7],[x+.243,deck+1.787,0])
        close(r.v,-recV+.148)
        assert.equal(r.finish,m.STUDY_GLASS)
      }
      for(const sign of [-1,1])for(const z of plan.endBays){
        const x=sign*(recU+.13)
        const hit=cast([x,deck+1.774,z+.255],[0,deck+1.774,z+.255])
        close(hit.u,sign*(recU-.148))
      }
    }
    for(const x of plan.groundDoors){
      const hit=cast([x+.062,13.473,5.956],[x+.062,13.473,0])
      close(hit.v,plan.recess-plan.doorSet)
    }
    for(const deck of [second,third]){
      const xs=deck===third?[...plan.courtBays,12.275]:plan.courtBays
      for(const x of xs){
        const ray=h=>cast([x+.125,deck+h,6.04],[x+.125,deck+h,0])
        assert.ok(ray(1.697).v<recV-1.715)
        assert.ok(ray(1.041).v>recV-.195)
      }
    }
  }
})

test('the five external flights connect the three floors in either direction',()=>{
  let prev=stair.stepIn
  const samples=[]
  for(const [x,z,a,length,width,y,h,n] of stair.treadRise){
    close(y,prev)
    assert.ok(width>1.5)
    for(let i=0;i<n;i++){
      const d=length*(i+.5)/n,u=x+Math.cos(a)*d,v=z+Math.sin(a)*d
      const top=y+(i+1)*(h-y)/n
      close(stair.stairLevel(u,v,prev),top)
      for(const {down} of [near,far])close(down(u,v,top+.55).y,top)
      samples.push([u,v,top])
      prev=top
    }
  }
  close(prev,stair.stepOut)
  assert.equal(samples.length,50)
  for(const [u,v,h] of samples.reverse()){
    close(stair.stairLevel(u,v,prev),h)
    prev=h
  }
  // Same point on two return landings. Pass below the upper deck or
  // walk back towards its end depending on the last supported height.
  close(stair.stairLevel(16.25,4.753,stair.stepMid),stair.stepMid)
  close(stair.stairLevel(16.25,4.753,stair.stepOut),stair.stepOut)
  close(stair.stairLevel(16.25,4.753,undefined,18.3),stair.stepMid)
  assert.equal(stair.stairLevel(20.396,6.51,floor),undefined)
  assert.equal(stair.stairLevel(1,1),undefined)
})

test('the parapet surrounds the sloping membrane and two offset higher roofs at both distances',()=>{
  for(const {down} of [near,far]){
    for(const [x,z] of [[-14.12,2.17],[14.18,-2.31],[5.437,-2.451]])
      close(down(x,z).y,recRoofY(x,z),.01)
    close(down(-4.683,-1.545).y,27.395)
    close(down(7.851,1.264).y,28.047)
    close(down(2.681,5.487).y,parapet)
    close(down(-18.816,1.393).y,21.073)
    // Samples at the long courtyard duct and opposite return.
    for(const [u,v] of [[7.668,3.794],[4.65,5.135],[12.978,4.611]])
      close(down(u,v).y,27.069,.031)
    close(down(-7.972,-.138).y,27.121,.031)
  }
})
