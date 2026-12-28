import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [plan,{library},m,{Inscriptions},t,{Campus}]=await modules(
  'world/libraryPlan','world/libraries','world/mesh','world/craft','world/terraces','world/campus')
const {studyHall:s,libraryPlace,libraryLocal,studyEntries,studySlope,studySlopeY,galleryY}=plan
const near=new m.Batch(),far=new m.Batch(),glass=new m.Batch()
library(near,false,new Inscriptions(),glass)
library(far,false)
const mat=new MeshBasicMaterial(),hall=near.mesh(mat),distant=far.mesh(mat),panes=glass.mesh(mat)
const world=createCampus(Campus)
const close=(x,y,e=.003)=>assert.ok(Math.abs(x-y)<e,x+' differs from '+y)
const place=(x,z)=>libraryPlace(s,x,z)
function ray(mesh,u,v,y,du,dv,dy){
  const [x,z]=t.via(u,v)
  const way=new Vector3(t.gateway.c*du-t.gateway.s*dv,dy,t.gateway.s*du+t.gateway.c*dv)
  const hit=new Raycaster(new Vector3(x,y,z),way).intersectObject(mesh,false)[0]
  if(!hit)return
  const [a,b]=t.toAxis(t.gateway,hit.point.x,hit.point.z)
  return {uv:libraryLocal(s,a,b),y:hit.point.y,m:mesh.geometry.attributes.finish.getX(hit.face.a)}
}
const top=(mesh,u,v,y=22)=>ray(mesh,u,v,y,0,0,-1)
function panel(mesh,side,x,y){
  const heading=s.angle+side*Math.PI/2,a=Math.cos(heading),b=Math.sin(heading)
  return ray(mesh,s.u+x*a-29*b,s.v+x*b+29*a,y,b,-a,0)
}

test('there are 28 hoods on each long side and 16 on the short sides, with a rear service wall',()=>{
  for(const side of [0,1,2,3]){
    const n=side%2?16:28,z=side%2?22.006:12.868
    let windows=0
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*1.524
      const head=panel(hall,side,x,13.044)
      close(Math.abs(head.uv[1-side%2]),z+1.104,.016)
      const pane=panel(panes,side,x,9.838)
      if(pane&&Math.abs(pane.uv[1-side%2])>z-1.2){
        windows++
        assert.equal(pane.m,m.SMOKED_GLASS)
      }
    }
    assert.equal(windows,side===2?8:n)
  }
})

test('both detail levels retain the two crests, valley, tile strip and inset equipment well',()=>{
  for(const mesh of [hall,distant]){
    for(const [x,z,h] of [[3,-.61,13.666],[4,-6.221,14.132],[4,9.12,14.234],[-5,-8,13.564],
      [-1.711,-8.64,14.089],[19.957,-4.359,13.993],[5.583,11.187,13.923]]){
      close(top(mesh,...place(x,z)).y,h,.022)
    }
    assert.equal(top(mesh,...place(-7.25,11.19)).m,m.PANTILES)
  }
})

test('ten physical steps and the landing connect the four doors to the upper plaza',()=>{
  const [e]=studyEntries
  const [a,b,y,h,n]=t.approachGrade(e)
  close(e.u,192.263)
  for(const d of [-2.28,-.747,.747,2.28]){
    const u=e.u+d
    let previous=y
    for(let i=0;i<n;i++){
      const v=-a-(b-a)*(i+.5)/n,[x,z]=t.via(u,v)
      const level=world.deck(x,z,previous)
      close(level,y+(i+1)*(h-y)/n)
      close(top(hall,u,v,7.8).y,level)
      assert.equal(world.obstacle(x,z,.174,level),undefined)
      previous=level
    }
    for(const v of [-14.271,-14.63,-14.92,-15.263,-16.54]){
      close(world.deck(...t.via(u,v),previous),galleryY)
      close(top(hall,u,v,7.682).y,galleryY)
    }
  }
})

test('a pedestrian can approach every actual door without entering the glass or the piers',()=>{
  for(const [q,side,stations] of [[s,1,[.5,1.5,2.5,3.5]],[plan.langson,-1,[-4.5,-3.5,3.5,4.5]],
    [plan.langson,1,[-1.5,-.5,.5,1.5]]]){
    const front=q.d/2-q.glassOffset
    const blocked=(x,z)=>!!world.obstacle(...t.via(...libraryPlace(q,x,side*z)),.208,galleryY)
    for(const bay of stations){
      assert.equal(blocked(q.pitch*bay,front+.47),false)
      assert.equal(blocked(q.pitch*bay,front+.12),true)
      assert.equal(blocked(q.pitch*(bay-.5),front+.47),true)
    }
  }
})

test('a recessed pair of lights faces each outer stair aisle',()=>{
  const [e]=studyEntries
  const [a,b,y,h,,half]=t.approachGrade(e)
  for(const side of [-1,1])for(const f of [.298,.835]){
    const light=ray(hall,e.u+side*(half-.41),-a-(b-a)*f,y+.321+(h-y)*f,side,0,0)
    assert.equal(light.m,m.LIGHT)
  }
})

test('a separate eastern ramp descends without steps and leaves the low portico open',()=>{
  const {start,end,v0,v1,low}=studySlope
  let previous=low
  for(let k=0;k<81;k++){
    const u=end+(start-end-1.107)*k/80,v=(v0+v1)/2
    const [x,z]=t.via(u,v),level=world.deck(x,z,previous)
    close(level,studySlopeY(u))
    assert.ok(Math.abs(level-previous)<.026)
    close(top(hall,u-.001,v,7.944).y,level)
    assert.equal(world.obstacle(x,z,.223,level),undefined)
    previous=level
  }
  close(previous,galleryY)
  const [x,z]=t.via(...place(23.35,-4.334))
  assert.ok(world.deck(x,z,1.874)<3.2)
  close(world.deck(x,z,5.86),galleryY)
})

test('the plaza lettering is cast onto the guard to the right of the entrance',()=>{
  const pos=near.pos,surface=near.surface
  let count=0
  for(let i=0;i<surface.length;i++)if(surface[i]===m.BRONZE||surface[i]===m.BURNISHED){
    const [x,z]=t.toAxis(t.gateway,pos[i*3],pos[i*3+2])
    const [u,v]=libraryLocal(s,x,z)
    if(v>15.46&&u>10.29&&u<14.339&&pos[3*i+1]>5.87)count++
  }
  assert.ok(count>1000,count)
})

test('finite, consistently indexed geometry in both detail levels and the glazing batch',()=>{
  for(const b of [near,far,glass]){
    const p=b.pos,j=b.idx
    assert.ok(p.every(Number.isFinite))
    assert.ok(b.normals.every(Number.isFinite))
    const at=i=>new Vector3().fromArray(p,3*j[i])
    for(let i=0;i<j.length;i+=3){
      const a=at(i)
      assert.ok(at(i+1).sub(a).cross(at(i+2).sub(a)).lengthSq()>1e-18)
    }
  }
  assert.ok(far.idx.length<near.idx.length*.27)
})
