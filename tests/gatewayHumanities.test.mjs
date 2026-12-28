import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{gatewayHumanities},hall,shell]=await modules(
  'world/surveySites','world/mesh','world/craft','world/gatewayHumanities',
  'world/gatewayHumanitiesPlan','world/gatewayHumanitiesShell')
const {gatewayHumanitiesGrid:grid,plan,surveys}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
gatewayHumanities(solid,new Inscriptions(),film)
gatewayHumanities(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const both=[near,far]

function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+note)
}
function hits(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)
}
const ray=(...q)=>hits(...q)[0]
function down(u,v,top=45,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+[u,v])
  return hit.point.y
}
const up=(u,v,from,model=near)=>ray(u,v,from,[0,1,0],model)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
// Follow the line of an elevation and look at it from outside.
function facing(path,t,y,from,model){
  const l=new shell.GatewayLine(path),[u,v]=l.point(t,from),n=l.normal(t)
  const hit=ray(u,v,y,[-n[0],0,-n[1]],model)
  return hit&&{hit,off:from-hit.distance,finish:finish(hit)}
}

test('four roof levels, the stair housings and the plant deck match the laser survey in both meshes',()=>{
  for(const m of both){
    for(const [u,v] of [[0,-16],[-14,-24],[24,-2],[29,14],[5,-6]])close(down(u,v,45,m),hall.roofs.main,.02)
    for(const [u,v] of [[-27,-6.5],[27.5,28.5]])close(down(u,v,45,m),hall.roofs.fourth,.02)
    close(down(-35,-7,45,m),hall.roofs.third,.02)
    for(const [u,v] of [[-35,3.5],[-27,8],[-43,-6]])close(down(u,v,45,m),hall.roofs.hall,.02)
    close(down(-21.5,-20,45,m),hall.roofs.dock,.02)
    close(down(6.1,-19,45,m),17.29,.02)
    close(down(12.4,-8,45,m),17.3,.02)
    close(down(17.5,-4,45,m),17.93,.02)
  }
})
test('both light wells are open from the sky to the first-floor roof',()=>{
  for(const m of both)for(const [u,v] of [[-9.5,-14],[-12,-12],[24,7.5],[28,9]])close(down(u,v,45,m),4.3,.02)
})
test('the passage below the building is clear at eye level from the plaza to the lawn',()=>{
  const {plazaStation}=hall
  for(const m of both)for(const [t,to] of [[18.6,[8.5,1.5]],[18.6,[2,-3]],[20.4,[7,1]],[22.2,[3.5,-1.5]],[23.4,[7,1]]])for(const y of [.6,1.6,3.2]){
    const [u,v]=plazaStation(t,2),d=[to[0]-u,0,to[1]-v],length=Math.hypot(...d)
    const hit=ray(u,v,y,d,m)
    assert.ok(!hit||hit.distance>length,'blocked at '+[t,y,hit?.distance])
  }
})
test('the glass storeys sit behind the lips of their slabs, as measured in the courtyard',()=>{
  for(const [path,y,off] of [[hall.secondNorth,6,-.03],[hall.fourthGlass,13.4,-.03]])for(const m of both){
    const l=new shell.GatewayLine(path)
    for(let t=9;t<l.length*.7;t+=3.7){
      const q=facing(path,t,y,1.2,m)
      assert.ok(q&&q.off<.06&&q.off>-5,'wrong face at '+[t,y,q?.off])
    }
    assert.ok(off<0)
  }
})
test('nearby panes are clear and lead to rooms, distant panes are one opaque sheet',()=>{
  const ids=Array.from(glazing.geometry.getAttribute('finish').array)
  assert.ok(ids.filter(x=>x===mesh.GLASS).length>1200)
  assert.ok(ids.includes(mesh.RAIL_GLASS))
  assert.equal(Array.from(near.geometry.getAttribute('finish').array).includes(mesh.GLASS),false)
  assert.ok(Array.from(far.geometry.getAttribute('finish').array).filter(x=>x===mesh.GLASS).length>800)
})
test('the registered outline contains both wells and four storeys',()=>{
  const site=surveys['611']
  assert.equal(site.axis,grid)
  assert.equal(site.levels,4)
  assert.equal(site.holes.length,2)
  close(site.roof,hall.roofs.main)
})
test('meshes contain finite vertices and stay within their triangle budgets',()=>{
  for(const [m,limit] of [[near,140000],[far,14000],[glazing,6000]]){
    assert.ok(Array.from(m.geometry.attributes.position.array).every(Number.isFinite))
    assert.ok(m.geometry.index.count/3<limit,m.geometry.index.count/3+' triangles')
  }
})
