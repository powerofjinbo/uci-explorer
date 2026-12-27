import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},sites,plan,{studentCenter},{Section},{dohenyCourt},finish,M,{bankPlants}]=
  await modules('world/campus','world/surveySites','world/studentDohenyPlan',
    'world/studentCenter','world/construction','world/studentDohenyCourt','world/mesh',
    'world/mesaSite','world/flowerBanks')
const w=createCampus(Campus)
const g=sites.studentMainGrid,here=(x,z)=>sites.plan(g,x,z)
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`)
const material=new MeshBasicMaterial({side:DoubleSide})

function hit(mesh,position,direction){
  const ray=new Raycaster(new Vector3(...position),new Vector3(...direction))
  return ray.intersectObject(mesh,false)[0]
}

test('the Doheny apron has a stepped rise then a shallow uphill run before the doors',()=>{
  const {a,b,start,end,high,low,n}=plan.dohenySteps
  const batch=new finish.Batch()
  dohenyCourt(new Section(batch,g))
  const mesh=batch.mesh(material)
  assert.equal(n,7)
  for(let i=0;i<n;i++){
    const z=start+(end-start)*i/(n-1)+.082
    const [x,v]=here((a+b)/2,z)
    const {point}=hit(mesh,[x,0,v],[0,-1,0])
    close(point.y,low+(i+1)*(high-low)/n,.022)
  }
  for(const [z,a,b,y] of plan.dohenyRows){
    const p=here((a+b)*.5,z)
    close(w.deck(...p,y),y,.006)
    assert.ok(w.surface(...p)<y)
  }
  assert.equal(plan.dohenyTables.length,11)
  assert.equal(plan.dohenyTables.filter(t=>t[2]).length,2)
  for(const [x,z] of plan.dohenyTables){
    const p=here(x,z)
    const {point}=hit(mesh,[p[0],0,p[1]],[0,-1,0])
    close(point.y-w.deck(...p),.766,.022)
    assert.ok(x-.93>plan.dohenyEdge)
  }
  const lane=here(-92.44,-11.32)
  assert.ok(w.deck(...lane)>-6.74&&w.deck(...lane)<-6.632)
})

test('three recessed blue door pairs carry three projecting oriels on the same axes',()=>{
  const batch=new finish.Batch()
  studentCenter(batch,{put(){}})
  const mesh=batch.mesh(material)
  const finishes=mesh.geometry.attributes.finish.array
  const ray=(u,y)=>{
    const [x,z]=here(-88.714,u)
    const {point,face}=hit(mesh,[x,y,z],[g.c,0,g.s])
    const [d]=sites.metric(g,point.x,point.z)
    return {material:finishes[face.a],x:d}
  }
  assert.equal(plan.dohenyBays.length,3)
  for(const [i,u] of plan.dohenyBays.entries()){
    if(i)close(u-plan.dohenyBays[i-1],8.129)
    for(const sign of [-1,1]){
      const x=u+sign*.442
      const door=ray(x,-4.948),high=ray(x,1.72)
      assert.equal(door.material,finish.HALL_GLASS)
      assert.equal(high.material,finish.GLASS)
      close(door.x,-83.953)
      close(high.x,-84.526)
    }
    assert.equal(ray(u+.48,-2.143).material,finish.CHECK_TILE)
    assert.equal(ray(u-.812,-1.085).material,finish.SANDED)
  }
  assert.equal(ray(-22.667,-6.254).material,finish.PLINTH_BLOCK)
  assert.ok(plan.dohenyPots.every(x=>plan.dohenyBays.every(q=>Math.abs(q-x)>3.47)))
})

test('trained growth follows the turn of the bridge and remains beneath its deck',()=>{
  for(const p of M.mesaSupports.slice(1)){
    const g=sites.pivot(M.mesaGrid,p.u,p.v,p.angle)
    for(const sign of [-1,1]){
      const [x,z]=sites.plan(g,0,sign*(p.out-.499))
      const layers=bankPlants.filter(b=>b.trained&&Math.hypot(b.x-x,b.z-z)<.012)
      assert.equal(layers.filter(b=>!b.elevated).length,1)
      assert.ok(layers.length>=4)
      for(const [i,q] of layers.entries()){
        assert.ok(q.w>p.width&&q.base+q.top<M.mesaGrade(p.u)-.26)
        if(i>0)assert.ok(layers[i-1].base+layers[i-1].top>q.base)
      }
    }
  }
  const near=w.data.trees.map(([x,z,h,,d])=>[...sites.metric(M.mesaGrid,x,z),h,d])
    .filter(([u,v])=>u>78&&u<80.4&&v< -4.5&&v> -6.7)
  assert.equal(near.length,1)
  for(const [u,v,h,d] of near){
    assert.ok(v+d*.52<M.mesaCenter(u)-M.mesaRadius)
    assert.ok(w.ground(...sites.plan(M.mesaGrid,u,v))+h<M.mesaGrade(u))
  }
})
