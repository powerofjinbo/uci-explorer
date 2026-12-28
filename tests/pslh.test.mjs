import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [{Campus},sites,{Batch},{Inscriptions},{physicalLecture},plan,link,{lectureCourt},court,mall]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/pslh','world/pslhPlan',
  'world/pslhLink','world/pslhCourt','world/pslhSite','world/croulMall')
const grid=sites.pslhGrid
const local=(x,z)=>sites.metric(grid,x,z)
const world=createCampus(Campus)
const near=new Batch(),far=new Batch(),paving=new Batch()
physicalLecture(near,new Inscriptions())
physicalLecture(far)
lectureCourt(paving)
const mat=new MeshBasicMaterial({side:DoubleSide})
const high=near.mesh(mat),low=far.mesh(mat),floor=paving.mesh(mat)
const close=(a,b,e=.01)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
function cast(object,[u,v],y,[du,dv,dy]){
  const [x,z]=sites.plan(grid,u,v)
  const direction=new Vector3(grid.c*du-grid.s*dv,dy,grid.s*du+grid.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),direction).intersectObject(object,false)[0]
}
function down(mesh,p,y=40){
  const hit=cast(mesh,p,y,[0,0,-1])
  assert.ok(hit,'missing face above '+p)
  return hit.point.y
}

test('the two tangent runs meet the conical roof without a lip or reverse slope',()=>{
  for(const model of [high,low]){
    close(down(model,[.48,1.8]),25.57,.024)
    for(const angle of [-38,0,11.74,49,63,89.7,116]){
      for(const r of [7.61,9.2,11.743])
        close(down(model,plan.arc(angle,r)),28.227-.50075*r,.026)
      close(down(model,plan.arc(angle,12.36)),22.148)
    }
  }
})

test('the nine lecture hall piers follow both tangents and the arc around the elevator',()=>{
  assert.deepEqual(plan.posts,[-5,7.5,20,32.5,45,57.5,70,82.5,95])
  for(const a of plan.posts){
    const q=plan.arc(a,11.995)
    const [x,z]=sites.plan(grid,...q)
    assert.equal(world.free(x,z,.02),false,'walkable pier '+a)
    for(const model of [high,low])assert.ok(down(model,q,18.91)>18)
  }
  for(const a of [13.75,26.25,38.75,51.25,63.75,76.25]){
    const q=plan.arc(a,11.264)
    assert.ok(world.free(...sites.plan(grid,...q),.22))
    const hit=cast(high,q,15.4,[0,0,1])
    assert.ok(hit.point.y>=17.63&&hit.point.y<=17.705)
  }
})

test('all five holes in the link to 413 are open in both detail levels',()=>{
  assert.equal(link.lightBays.length,5)
  for(const model of [high,low])for(const x of link.lightBays){
    const a=plan.linkAngle(x),pt=plan.onLink(x,1.1),d=[-Math.cos(a),Math.sin(a),0]
    const window=cast(model,pt,20.22,d)
    assert.ok(!window||window.distance>2,'infilled opening at '+x)
    close(down(model,plan.onLink(x,0),20.247),19.273)
    close(down(model,plan.onLink(x,0)),22.22)
    const shadow=cast(model,plan.onLink(x,0),15.5,[0,0,1])
    close(shadow.point.y,17.712)
    assert.ok(world.free(...sites.plan(grid,...plan.onLink(x,0)),.183))
  }
})

test('the link parapet does not generate a tree and the three large trees stay by the stairs',()=>{
  const trunks=world.data.trees.map(t=>local(t[0],t[1]))
  const count=(x,z)=>trunks.filter(([u,v])=>Math.hypot(u-x,v-z)<.14).length
  assert.equal(count(8.02,25.03),0)
  assert.equal(count(29.24,8.28),0)
  assert.equal(count(28.24,-4.27),0)
  for(const b of court.beds){
    const offsets=trunks.filter(([x,z])=>x>b.a+1.48&&x<b.b-1.48&&z>b.v+1.48&&z<b.d-1.48)
    assert.equal(offsets.length,1)
    close(world.deck(...sites.plan(grid,...offsets[0])),b.soil)
  }
  for(const [x,z] of [[28.92,10.93],[28.5,-1.37],[27.31,-13.99]])assert.equal(count(x,z),1)
})

test('trunks move into the planters while the measured centres of both crowns stay fixed',()=>{
  function centre(x,z,w,d,yaw,packed){
    const a=((packed&255)-128)*w/512,b=(((packed>>>8)&255)-128)*d/512
    const c=Math.cos(yaw),s=Math.sin(yaw)
    return [x+a*c-b*s,z+a*s+b*c]
  }
  for(const [u,v,...old] of [
    [28.92,10.93,-92.33,259.31,17.27,15.22,3.045,2220709725],
    [28.5,-1.37,-103.78,254.08,12.62,11.35,1.919,2523291769],
  ]){
    const [a,b]=sites.plan(grid,u,v)
    const tree=world.data.trees.find(([x,z])=>Math.hypot(x-a,z-b)<.02)
    assert.ok(tree)
    const [x,z,,,w,d,yaw,,,packed]=tree
    assert.equal(packed>>>16,old[5]>>>16)
    const [p,q]=centre(...old),[s,t]=centre(x,z,w,d,yaw,packed)
    assert.ok(Math.hypot(s-p,t-q)<.03,'displaced tree crown at '+[u,v]+' by '+Math.hypot(s-p,t-q))
  }
})

test('the brick fan and both lower courts sit on their registered levels',()=>{
  const {count}=checkPaving(floor,local,court.gradeAt,[-17,33,-23,24],.097,.004,.00013)
  assert.ok(count>108000)
  for(const p of [[-8.5,-18],[6,-16.7],[9.44,-21.55],[14.1,-9.53],[19,7],[21.5,17.9],[23.6,21]]){
    const y=down(floor,p)
    close(world.deck(...sites.plan(grid,...p)),y,.005)
    assert.ok(world.surface(...sites.plan(grid,...p))<y-.012)
  }
})

test('the last bike stand slab from Croul meets the red header course without a step',()=>{
  for(let u=7.338;u<26.7;u+=.051){
    const p=[u-2.1,court.northEdge+.003]
    const y=down(floor,p)
    close(y,mall.walkGrade(u,mall.bikeCourt.far),.002)
  }
})

test('each end of the upper colonnade stands three steps above the cast paving',()=>{
  for(const p of [[-5,-13.83],[14.65,6.66]]){
    close(down(high,p,16.02),15.215)
    close(world.deck(...sites.plan(grid,...p)),15.215)
  }
  for(let j=0;j<3;j++){
    const r=11.76+j*.326
    for(const p of [[-5,plan.cz-r],[plan.cx+r,6.66]]){
      const y=down(high,p,16.02)
      close(y,15.215-j*(15.215-14.826)/3)
      close(y,world.deck(...sites.plan(grid,...p)))
    }
  }
})
