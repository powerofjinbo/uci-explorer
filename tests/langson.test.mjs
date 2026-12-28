import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [plan,{library},{Batch,SMOKED_GLASS,EXPOSED,PRECAST,PANTILES},{Inscriptions},t,{Campus}]=
  await modules('world/libraryPlan','world/libraries','world/mesh','world/craft','world/terraces','world/campus')
const {langson:l,libraryPlace,libraryLocal,langsonEntries,libraryLevel,galleryY}=plan
const near=new Batch(),far=new Batch(),glass=new Batch()
library(near,true,new Inscriptions(),glass)
library(far,true)
const mat=new MeshBasicMaterial()
const hall=near.mesh(mat),distant=far.mesh(mat),panes=glass.mesh(mat)
const world=createCampus(Campus)
const close=(x,y,e=.003)=>assert.ok(Math.abs(x-y)<e,x+' differs from '+y)
const place=(x,z)=>libraryPlace(l,x,z)
function ray(mesh,u,v,y,du,dv,dy){
  const [x,z]=t.via(u,v)
  const way=new Vector3(t.gateway.c*du-t.gateway.s*dv,dy,t.gateway.s*du+t.gateway.c*dv)
  const hit=new Raycaster(new Vector3(x,y,z),way).intersectObject(mesh,false)[0]
  if(!hit)return
  const [a,b]=t.toAxis(t.gateway,hit.point.x,hit.point.z)
  return {uv:libraryLocal(l,a,b),y:hit.point.y,m:mesh.geometry.attributes.finish.getX(hit.face.a)}
}
const top=(mesh,u,v,y=26)=>ray(mesh,u,v,y,0,0,-1)
function panel(mesh,side,x,y){
  const heading=l.angle+side*Math.PI/2,a=Math.cos(heading),b=Math.sin(heading)
  return ray(mesh,l.u+x*a-38*b,l.v+x*b+38*a,y,b,-a,0)
}

test('only the loading face has the four wide window stacks',()=>{
  for(let k=0;k<4;k++){
    const n=[36,24,36,24][k]
    let glassCount=0
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*l.pitch
      const f=panel(panes,k,x,12.7)
      const depth=Math.abs(f?.uv[1-k%2]??0)
      if(depth>=(k%2?30:20))glassCount++
      if(k>0){
        assert.equal(f.m,SMOKED_GLASS)
        const edge=panel(hall,k,x+.577,12.7)
        assert.equal(edge.m,EXPOSED)
        assert.ok(Math.abs(edge.uv[1-k%2])>depth+.105)
      }else if(![7,12,23,28].includes(j)){
        assert.equal(panel(hall,k,x,12.7).m,PRECAST)
      }
    }
    assert.equal(glassCount,k===0?4:n)
  }
})

test('the two hipped tile roofs have the measured ridges, slope and eaves at both distances',()=>{
  for(const mesh of [hall,distant])for(const sign of [-1,1]){
    for(const [x,z] of [[3.7,-1],[-6.96,11.05],[4,-15.32]]){
      const h=top(mesh,...place(sign*13.77687+x,z))
      assert.equal(h.m,PANTILES)
      close(h.y,22.98338-.168631*Math.max(Math.abs(x),Math.abs(z)-6.93904))
    }
    close(top(mesh,...place(0,12.09)).y,20.774)
    close(top(mesh,...place(0,11.35)).y,17.7845,.002)
  }
})

test('the recessed upper windows leave the cast fourth-storey piers visible on all sides',()=>{
  for(const mesh of [hall,distant])for(const side of [0,1,2,3]){
    const depth=x=>Math.abs(panel(mesh,side,x,19.293).uv[1-side%2])
    const nose=side%2?25.998:19.102
    close(depth(.012),nose-.817)
    close(depth(.5*l.pitch),nose-1.574)
    const h=panel(mesh,side,.277,18.789)
    close(Math.abs(h.uv[1-side%2]),side%2?31.536:21.222)
  }
})

test('both plaza flights have matching physical treads, upper landings and unobstructed gallery routes',()=>{
  for(const e of langsonEntries){
    const [a,b,y,h,n]=t.approachGrade(e)
    let previous=y
    for(let j=0;j<n;j++){
      const u=e.u+1.143,v=a+(b-a)*(j+.5)/n,[x,z]=t.via(u,v)
      const level=world.deck(x,z,previous)
      close(level,y+(j+1)*(h-y)/n)
      close(top(hall,u,v,7.7).y,level)
      assert.equal(world.obstacle(x,z,.215,level),undefined)
      previous=level
    }
    for(const offset of [.181,.438,.867]){
      const u=e.u+.792,v=b+offset
      close(world.deck(...t.via(u,v),galleryY),galleryY)
      close(top(hall,u,v,7.726).y,galleryY)
    }
  }
  for(const sign of [-1,1])for(let j=-10;j<=10;j++){
    for(const [u,v] of [place(3.27*j,22.96*sign),place(33.062*sign,2.28*j)]){
      const [x,z]=t.via(u,v)
      close(world.deck(x,z,galleryY),galleryY)
      assert.equal(world.obstacle(x,z,.217,galleryY),undefined)
      close(top(hall,u,v,7.608).y,galleryY)
      assert.equal(libraryLevel(u,v,2.16),undefined)
      assert.equal(libraryLevel(u,v,6.23,4.2),undefined)
    }
  }
})

test('the dogleg descends continuously to the garden, with a usable lower arcade beneath',()=>{
  let previous=galleryY
  for(const [u,v,y] of [[202,67.52,5.86],[207.5,68.16,5.85],[207.51,70.9,5.56],
    [207.546,74.28,5.314],[210.42,74.996,5.17],[214.9,76.89,4.9],[222.25,79.879,4.463]]){
    const level=world.deck(...t.via(u,v),previous)
    close(level,y,.044)
    close(top(hall,u,v,7).y,level)
    previous=level
  }
  const [x,z]=t.via(...place(-32.92,-8.34))
  assert.ok(world.deck(x,z,1.76)<4.95)
})

test('the library retains valid triangles and an economical silhouette',()=>{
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
  assert.ok(far.idx.length<near.idx.length*.32)
})
