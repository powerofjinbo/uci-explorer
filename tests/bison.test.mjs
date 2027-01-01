import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [m,{Campus},{Walkway},{Guide},survey,p,site,drive,{bisonModular},{bisonCourt}]=await modules(
  'world/mesh','world/campus','sim/walkway','content/guide','world/surveySites','world/bisonPlan',
  'world/bisonSite','world/bisonDrive','world/bisonModular','world/bisonCourt')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const grid=survey.bisonGrid,at=(u,v)=>survey.plan(grid,u,v)
const level=(u,v)=>world.deck(...at(u,v))
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,[a,b,e].join(' vs '))
const near=new m.Batch(),far=new m.Batch(),street=new m.Batch()
bisonModular(near,undefined,new m.Batch())
bisonModular(far)
bisonCourt(street)
const material=new MeshBasicMaterial()
const [walls,distant,ground]=[near,far,street].map(g=>g.mesh(material))
function ray(mesh,u,v){
  const [x,z]=at(u,v)
  return new Raycaster(new Vector3(x,16,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]
}
function clear(u,v){
  const [x,z]=at(u,v),y=world.deck(x,z)
  assert.ok(world.free(x,z,.239)&&!world.blockedAt(x,z,y,.239)&&walk.free(x,z,.239),'Obstruction at '+[u,v])
  return y
}

test('BIMO, number 515 and the former Bio Sci Admin name lead to one courtyard entrance',()=>{
  const b=world.byNumber.get('515'),guide=new Guide(world)
  assert.equal(b.id,365429816)
  assert.equal(b.n,'Bison Modular')
  assert.equal(b.levels,1)
  close(b.base,9.205)
  close(b.base+b.h,12.825)
  for(const term of ['BIMO','515','Bio Sci Admin','Biological Sciences Administration']){
    const found=guide.query(term)[0]
    assert.equal(found.building.id,b.id)
    assert.deepEqual([found.entry.x,found.entry.z],site.bisonArrival)
  }
  const spur=world.data.paths.filter(t=>t.id===-515)
  assert.equal(spur.length,1)
  assert.deepEqual(spur[0].p.slice(2,4),site.bisonArrival)
  for(let v=1;v<19.5;v+=.143)close(clear(.44,v),site.bisonField.level(.44,v))
})

test('the U-shaped roof projects beyond the wall plane and leaves the central walk open',()=>{
  for(const mesh of [walls,distant]){
    for(const [u,v] of [[-22.264,2],[23.171,-3.38],[4.6,15.409],[.1,-12.952],[-1.893,6.5]]){
      close(ray(mesh,u,v).point.y,13.113)
      assert.equal(world.obstacle(...at(u,v),0),undefined)
    }
    for(const v of [1.54,4.93,12.59,14.31]){
      for(const u of [-3.02,4])assert.equal(world.obstacle(...at(u,v),0)?.building?.id,p.bisonId)
      for(const u of [-1.612,.4,2.552])assert.equal(ray(mesh,u,v),undefined)
    }
    for(const [u,v,h] of [[.43,-8.011,12.833],[-16.73,-9.93,12.462],[12.7,4.98,12.653],[13.16,14.66,12.447]])
      close(ray(mesh,u,v).point.y,h,.006)
    assert.equal(p.machines.length,8)
    for(const [u,v,w,d,h] of p.machines)close(ray(mesh,u+w*.397,v-d*.35).point.y,h)
  }
  assert.ok(near.idx.length/3<2800&&far.idx.length/3<750&&street.idx.length/3<3900)
})

test('all four platforms descend to the measured asphalt or walk in equal rises',()=>{
  assert.deepEqual(p.stairs.map(t=>t.count),[7,4,8,2])
  for(const [j,{count,foot}] of p.stairs.entries()){
    for(const offset of [-.49,0,.49]){
      for(let i=0;i<count;i++){
        const a=clear(...p.landing(j,i*p.tread-.021,offset))
        const b=clear(...p.landing(j,i*p.tread+.021,offset))
        close(a,site.treadY(j,i))
        close(b,site.treadY(j,i+1),.004)
        assert.ok(a-b>.146&&a-b<.184)
      }
    }
    close(level(...p.landing(j,(count-1)*p.tread+.008,0)),foot,.002)
  }
})

test('both side walks turn onto the front path and the lowered crossing has two flush lips',()=>{
  function trace(a,b){
    let prev=clear(...a)
    for(let i=1;i<=72;i++){
      const h=clear(...a.map((x,k)=>x+(b[k]-x)*i/72))
      assert.ok(Math.abs(h-prev)<.043,[a,b,i,h,prev].join(' '))
      prev=h
    }
  }
  trace([-22.17,6.85],[-22.17,15.17])
  trace([-22.17,15.17],[-15.82,15.17])
  trace([-15.82,15.17],[-15.82,17.91])
  trace([23.112,6.84],[23.112,17.393])
  for(const u of [5.869,6.781,7.81]){
    const v=drive.centre(u)
    trace([u,v-4.9],[u,v+4.9])
    close(level(u,v),drive.crown(u))
    assert.ok(level(u,v)>level(u,v-3))
    assert.ok(level(u,v)>level(u,v+3))
  }
})

test('paving and collision agree across the parking apron, ramps, loading spur and curved road',()=>{
  const f=site.bisonField
  const {count}=checkPaving(ground,(x,z)=>survey.metric(grid,x,z),(u,v)=>f.level(u,v),
    [-34.9,121.1,-33.6,61.87],.115,.002,.00006)
  assert.ok(count>200000)
  for(const {a,b,c} of f.faces){
    const [u,y,v]=a.map((q,i)=>(q+b[i]+c[i])/3)
    close(level(u,v),y)
    assert.ok(world.surface(...at(u,v))<y-.018)
  }
})
