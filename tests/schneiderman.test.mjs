import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [sites,mesh,{schneiderman},p,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/schneiderman','world/schneidermanPlan','world/campus')
const grid=sites.schneidermanGrid
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
const text=[]
schneiderman(solid,{put:(...words)=>text.push(words)},film)
schneiderman(distant)
const material=new MeshBasicMaterial()
const near=solid.mesh(material),glass=film.mesh(material),far=distant.mesh(material)
const close=(a,b,tol=.004)=>assert.ok(Math.abs(a-b)<tol,a+' differs from '+b)
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const at=(u,v)=>sites.plan(grid,u,v)
function ray(u,v,y,[du,dh,dv],m=near){
  const [x,z]=at(u,v)
  const dir=new Vector3(grid.c*du-grid.s*dv,dh,grid.s*du+grid.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),dir).intersectObject(m,false)[0]
}
const fromAbove=(u,v,m=near)=>ray(u,v,30,[0,-1,0],m)
const fromPatio=(u,y,m=near,v=-21)=>ray(u,v,y,[0,0,1],m)

test('the two hips and two main pitches retain measured elevations in both meshes',()=>{
  for(const m of [near,far]){
    for(const [u,v,y] of [[4,1,16.17],[-8,-3,15.49],[.7,-16,15.58],[-3,16,15.58],[8,17.2,15.22]]){
      const hit=fromAbove(u,v,m)
      assert.equal(finish(hit),mesh.PANTILES)
      close(hit.point.y,y,.014)
    }
    close(fromAbove(0,0,m).point.y,16.94,.03)
    close(fromAbove(-3,-9.71,m).point.y,16.55,.08)
    for(const d of [-1,1]){
      const drip=fromAbove(0,d*18.37,m)
      assert.ok(drip.point.y>14.54&&drip.point.y<14.74)
      const lip=fromAbove(0,d*19.385,m)
      close(lip.point.y,14.36,.02)
      assert.equal(finish(lip),mesh.SANDED)
    }
  }
})
test('the sculpted supports flare at the shoulder and fold back to a narrow crest',()=>{
  for(const m of [near,far]){
    const center=p.bay/2
    const valley=fromPatio(center,12.1,m)
    const leaf=fromPatio(center+.304,12.1,m)
    assert.ok(valley.distance-leaf.distance>.31)
    assert.equal(finish(leaf),mesh.SANDED)
    const shoulder=fromPatio(center+.558,13.98,m)
    assert.ok(shoulder.distance<2.1)
    for(const y of [9.8,15.84]){
      const beyond=fromPatio(center+.558,y,m)
      assert.ok(!beyond||beyond.distance>3.04)
    }
    const top=fromAbove(center,-p.long,m)
    close(top.point.y,p.crest,.01)
  }
})
test('the arcade stays open under a thin lip and the recessed lamps face down',()=>{
  for(const m of [near,far]){
    const under=ray(.4,-19.434,11,[0,1,0],m),above=fromAbove(.4,-19.434,m)
    close(above.point.y-under.point.y,.155,.01)
    close(ray(.4,-18.31,11,[0,1,0],m).point.y,p.soffit,.015)
    for(const v of [-17.21,-13,-5,5,10,17.2])for(const d of [-1,1]){
      const hit=ray(10.59*d,v,10,[0,1,0],m)
      close(hit.point.y,p.soffit,.025)
    }
  }
  const spot=ray(.04,-17.45,11,[0,1,0])
  assert.equal(finish(spot),mesh.LIGHT)
})
test('the north vestibule sits behind the glass, with two pairs of doors and a clear name panel',()=>{
  for(const x of [-4.86,-3.9,.34,3.9,4.86]){
    const pane=fromPatio(x,11.32,glass),back=fromPatio(x,11.32)
    assert.ok(pane&&back&&back.distance>pane.distance+2.6)
    assert.equal(finish(pane),mesh.GLASS)
    close(pane.distance,4.91,.03)
    close(pane.distance,fromPatio(x,11.32,far).distance)
  }
  const jamb=fromPatio(-8.1,11.32)
  assert.equal(finish(jamb),mesh.PRECAST)
  assert.ok(fromPatio(0,11.32,glass).distance-jamb.distance>.59)
  assert.equal(finish(fromPatio(.33,13,glass)),mesh.SMOKED_GLASS)
  assert.deepEqual(text.slice(0,4).map(t=>t[2]),['HOWARD','SCHNEIDERMAN','LECTURE','HALL'])
  for(const [[x,y,z],,word,width] of text.slice(0,4)){
    const [u,v]=sites.metric(grid,x,z)
    for(const d of [-1,0,1]){
      const hit=fromPatio(u+d*width/2,y,near,-17.5)
      assert.ok(!hit||hit.distance>17.5+v+.1,word+' intersects a mullion')
    }
  }
})
test('the directory and walkable arcade share the auditorium grid and 26 separate piers',()=>{
  const w=createCampus(Campus),b=w.byNumber.get('501')
  assert.equal(b.id,157979881)
  assert.equal(b.rooftop,undefined)
  assert.deepEqual(b.p,sites.outlineAt(grid,p.schneidermanOutline))
  close(b.base,9.555)
  close(b.base+b.h,16.857)
  assert.equal(p.supports.length,26)
  for(const [x,z] of p.supports)assert.equal(w.obstacle(...at(x,z),.15)?.building?.id,b.id)
  for(const d of [-1,1]){
    for(let u=-10.5;u<10.6;u+=.31)assert.ok(w.free(...at(u,d*17.47),.35))
    for(let v=-17.3;v<17.5;v+=.32)assert.ok(w.free(...at(10.6*d,v),.35))
    assert.ok(w.free(...at(4.36*d,-16.59),.25))
  }
  assert.equal(w.obstacle(...at(0,-16),.05)?.building?.id,b.id)
})

test('the east terrace has a cantilever, open rail slots, solid posts and two returns',()=>{
  const {east,south,north,top}=p.balcony
  for(const m of [near,far]){
    for(const [u,v] of [[13.21,0],[10.2,-20],[10.2,20]]){
      close(ray(u,v,12,[0,-1,0],m).point.y,p.grade)
      close(ray(u,v,8,[0,1,0],m).point.y,9.222)
    }
    close(fromAbove(east-.14,15,m).point.y,top)
    for(const v of [south-.15,north+.15])close(fromAbove(9,v,m).point.y,top)
    const opening=ray(east+1,0,10.39,[-1,0,0],m)
    const post=ray(east+1,(south-north)/56,10.39,[-1,0,0],m)
    assert.ok(opening.distance>post.distance+2)
    assert.ok(post.distance<1)
  }
})

test('all sixteen cast capitals project eastward clear of the concrete',()=>{
  const {east,south}=p.balcony
  const clusters=[]
  const {position,finish,normal}=near.geometry.attributes
  const strokes=[],index=near.geometry.index
  for(let i=0;i<index.count;i+=3){
    const first=index.getX(i)
    if(finish.getX(first)!==mesh.BRONZE||normal.getX(first)<.99)continue
    const xs=[0,1,2].map(j=>{
      const k=index.getX(i+j)
      const [u,v]=sites.metric(grid,position.getX(k),position.getZ(k))
      close(u,east+.033)
      return south-v
    })
    strokes.push([Math.min(...xs),Math.max(...xs)])
  }
  strokes.sort((a,b)=>a[0]-b[0])
  for(const [a,b] of strokes){
    if(!clusters.length||a-clusters.at(-1)[1]>.02)clusters.push([a,b])
    else clusters.at(-1)[1]=Math.max(b,clusters.at(-1)[1])
  }
  assert.equal(clusters.length,16)
  assert.ok(clusters[12][0]-clusters[11][1]>.55)
})
