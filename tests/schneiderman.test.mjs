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
    const under=ray(.4,-19.32,11,[0,1,0],m),above=fromAbove(.4,-19.32,m)
    close(above.point.y-under.point.y,.148,.01)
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
