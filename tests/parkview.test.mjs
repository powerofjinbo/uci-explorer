import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{parkview},p,{parkviewRoofY,roofLights}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/parkview','world/parkviewPlan','world/parkviewRoof')
const grid=sites.parkviewGrid
function make(detail){
  const batch=new mesh.Batch()
  parkview(batch,detail?new Inscriptions():undefined)
  return batch.mesh(new MeshBasicMaterial())
}
const near=make(true),far=make(false)
const close=(a,b,t=.004)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
function ray(model,u,y,v,[dx,dy,dz]){
  const [x,z]=sites.plan(grid,u,v)
  const d=new Vector3(dx*grid.c-dz*grid.s,dy,dx*grid.s+dz*grid.c)
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(m,u,v)=>ray(m,u,30,v,[0,-1,0])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('403 has three stepped fronts, a recessed entry and open forecourts',()=>{
  const b={id:157979872,c:'403',rooftop:[[]]}
  const survey=sites.registerBuilding(b)
  assert.equal(survey.axis,grid)
  assert.deepEqual(survey.groundWalls,[p.parkviewWalls])
  assert.equal(b.rooftop,undefined)
  close(b.base,5.805)
  close(b.h+b.base,12.136)
  assert.equal(b.levels,1)
  assert.deepEqual(b.p,sites.outlineAt(grid,p.parkviewOutline))
  assert.ok(p.parkviewWalls.some(([u,v])=>u===p.entrance.a&&v===p.entrance.v))
  for(const m of [near,far]){
    m.geometry.computeBoundingBox()
    assert.ok(m.geometry.boundingBox.max.y<=survey.top)
    assert.equal(down(m,-13,-7),undefined)
    assert.equal(down(m,2,-15),undefined)
    for(const w of p.wings)close(down(m,w.a-1,w.v+1),w.canopy.y+.002)
    close(down(m,14.93,-13.03),9.036)
  }
})

test('403 roof meshes agree over the long slope, counterfall, four domes and stepped parapet',()=>{
  for(const m of [near,far]){
    for(const [u,v] of [[-17,1],[-4,0],[0,5],[5,-8],[12,0],[14.48,0],[16.62,1.8]])
      close(down(m,u,v),parkviewRoofY(u,v))
    for(const [u,v,,y] of roofLights)close(down(m,u,v),y)
    close(down(m,8,-12.61),14.6545)
    close(down(m,-4,-5.37),13.6595)
    close(down(m,-16,-1.51),13.6595)
  }
})

test('the tall windows, return window and all six doors are recessed in their own wall',()=>{
  for(const m of [near,far]){
    for(const w of p.wings){
      const face=u=>ray(m,u,w.sill+1.47,w.front-1.1,[0,0,1])
      const window=face(w.glass[0]+.25),block=face(w.glass[1]+.69)
      assert.equal(finish(block),mesh.PLINTH_BLOCK)
      assert.equal(finish(window),mesh.GLASS)
      close(block.distance,1.1)
      close(window.distance,1.284)
    }
    const side=ray(m,p.lower.a-1,7.192,-8.44,[1,0,0])
    assert.equal(finish(side),mesh.GLASS)
    close(side.distance,1.184)
    for(const [i,{u,v,y}] of p.parkviewDoors.entries()){
      const leaf=i%2?ray(m,u-1,y+.74,v+.18,[1,0,0]):ray(m,u+.18,y+.74,v-1,[0,0,1])
      assert.equal(finish(leaf),mesh.ALUMINUM)
      close(leaf.distance,1.09)
    }
  }
})

test('the west and main flights reach their landings at the last riser',()=>{
  for(const {a,b,v,d,low,high,n} of [p.parkviewMainSteps,p.parkviewWestSteps]){
    const run=(d-v)/(n-1),rise=(high-low)/n
    assert.ok(rise<.19&&run>.26)
    for(const m of [near,far])for(let i=0;i<n;i++)
      close(down(m,(a+b)/2,v+(i+.51)*run),low+(i+1)*rise)
  }
})

test('the diamond courses retain their seven-block repeat, with raised lettering on two faces',()=>{
  for(const m of [near,far]){
    const red=(offset,y)=>{
      const hit=ray(m,p.lower.left-offset,y,-14,[0,0,1])
      assert.equal(finish(hit),mesh.PLINTH_BLOCK)
      return m.geometry.getAttribute('color').getX(hit.face.a)
    }
    const dark=red(.04,13.915)
    close(red(.04+2.8448,13.915),dark)
    close(red(.04,13.915-2.8448),dark)
    assert.ok(red(.04+1.4224,13.915)>dark)
  }
  assert.equal(finish(ray(near,11.498,12.854,-14,[0,0,1])),mesh.BRONZE)
  assert.equal(finish(ray(near,-22,12.973,-1.116,[1,0,0])),mesh.BRONZE)
})
