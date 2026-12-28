import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{createBuildings},mesh,{Inscriptions},{artTechnology}]=await modules(
  'world/campus','world/buildings','world/mesh','world/craft','world/artTechnology')
const campus=createCampus(Campus)
// The scene builder, limited to this building.
const only=Object.create(campus,{data:{value:{...campus.data,buildings:campus.data.buildings.filter(b=>b.c==='727')}}})
const group=createBuildings(only,new MeshBasicMaterial(),false)

test('the scene builds the surveyed model once, with its own near, far and glazing meshes',()=>{
  const near=new mesh.Batch(),film=new mesh.Batch(),far=new mesh.Batch()
  artTechnology(near,new Inscriptions(),film)
  artTechnology(far)
  const buildings=group.children.filter(m=>m.name==='Buildings')
  assert.equal(buildings.length,1)
  const {userData}=buildings[0],count=q=>(q.attributes??q.geometry.attributes).position.count
  assert.equal(count(userData.full),near.pos.length/3)
  assert.equal(count(userData.far),far.pos.length/3)
  assert.ok(userData.precise)
  assert.ok(far.idx.length<near.idx.length*.2)
})
test('repeated builds are identical, so a daylight bake keeps its texel order',()=>{
  const [a,b]=[0,1].map(()=>{const g=new mesh.Batch();artTechnology(g,new Inscriptions(),new mesh.Batch());return g})
  assert.deepEqual(a.pos,b.pos)
  assert.deepEqual(a.idx,b.idx)
  assert.deepEqual(a.surface,b.surface)
})
test('the wall foot is buried and every entrance is within one step of the terrain',async()=>{
  const [sites,art]=await modules('world/surveySites','world/artTechnologyPlan')
  const ground=(u,v)=>campus.ground(...sites.plan(sites.artTechnologyGrid,u,v))
  for(let u=-31;u<=34.5;u+=.5)for(const v of [-7.6,9.7])assert.ok(ground(u,v)>art.foot+.15,'floating wall at '+[u,v,ground(u,v)])
  for(const [u,v,y] of [[-27.8,10,art.towerDoor.floor],[-31.4,2.3,art.westDoor.edge],[-17.8,9.6,art.washroom.edge],[-4.65,-7.6,art.northDoor.edge],
    ...art.arcade.bays.map(([a,b],i)=>[(a+b)/2,9.6,art.arcade.edge[i]])]){
    const step=y-ground(u,v)
    assert.ok(step>-.09&&step<.2,'step of '+step.toFixed(3)+' at '+[u,v])
  }
  // No terrain shows through the paving of the arcade and the recesses.
  const g=new mesh.Batch()
  artTechnology(g)
  const model=g.mesh(new MeshBasicMaterial()),spots=[[-29.9,2.3],[-17.8,8.4],[-4.6,-6.4],[-22.4,6.5],[-23.3,8.4],[-24.1,8.2],[-22.4,4.2],[28.1,5],[28.3,8.3],[29.5,2],[33.5,8.3],[33.5,1.5]]
  for(let u=-5.9;u<20.3;u+=.55)for(const v of [8.12,8.5,8.9])spots.push([u,v])
  for(const [u,v] of spots){
    const [x,z]=sites.plan(sites.artTechnologyGrid,u,v)
    const hit=new Raycaster(new Vector3(x,.4,z),new Vector3(0,-1,0)).intersectObject(model,false)[0]
    assert.ok(hit&&hit.point.y>campus.surface(x,z)-.002,'terrain above the paving at '+[u,v,hit?.point.y,campus.surface(x,z)])
  }
})
