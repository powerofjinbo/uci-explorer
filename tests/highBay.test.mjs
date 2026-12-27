import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{highBay},p,{roofY}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/highBay','world/highBayPlan','world/highBayRoof')
const grid=sites.highBayGrid
const make=detail=>{
  const batch=new mesh.Batch()
  highBay(batch,detail?new Inscriptions():undefined)
  return batch.mesh(new MeshBasicMaterial())
}
const near=make(true),far=make(false)
const close=(a,b,t=.004)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
function ray(model,u,y,v,[dx,dy,dz]){
  const [x,z]=sites.plan(grid,u,v)
  const d=new Vector3(dx*grid.c-dz*grid.s,dy,dx*grid.s+dz*grid.c)
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(m,u,v,y=30)=>ray(m,u,y,v,[0,-1,0])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('404 uses the high wall line for its roof and preserves the separate west enclosure',()=>{
  const b={id:158053308,c:'404',rooftop:[[]]}
  const survey=sites.registerBuilding(b)
  assert.equal(survey.axis,grid)
  assert.equal(survey.groundWalls,p.highBayWalls)
  assert.equal(b.rooftop,undefined)
  close(b.base,11.78)
  close(b.h+b.base,19.96)
  assert.deepEqual(b.p,sites.outlineAt(grid,p.highBayOutline))
  for(const m of [near,far]){
    assert.equal(down(m,18,-8.4),undefined)
    assert.equal(down(m,-15.7,-6),undefined)
    close(down(m,-17.38,-6),16.325)
    close(down(m,-13.4,.8),15.667)
    close(down(m,-13.39,7.33),16.03,.06)
    close(down(m,-20.05,7.33),15.35,.01)
  }
})

test('the three pitches rise from the same drain in both meshes',()=>{
  for(const m of [near,far]){
    for(const [u,v,y] of [[-9,-6,19.88],[1.11,-10.24,19.64],[21,-3,20.07],[2,9,20.07]]){
      close(down(m,u,v),roofY(u,v),.018)
      close(down(m,u,v),y,.026)
    }
    close(down(m,18,-5.84),20.38,.01)
    close(down(m,9.84,-.42),21.1925)
    close(down(m,-8.08,.81),21.1,.03)
  }
  const pad=ray(near,-4,30,2.2,[0,-1,0])
  assert.equal(finish(pad),mesh.MEMBRANE)
  close(pad.point.y,roofY(-4,2.2)+.014,.002)
})

test('the pair of doors and tall rolling shutter have independent heads and reveals',()=>{
  for(const m of [near,far]){
    const face=(u,y)=>ray(m,u,y,-14,[0,0,1])
    close(face(-2.7,15.078).distance,3.35,.015)
    close(face(-7.8,12.48).distance,3.34)
    assert.equal(finish(face(-7.94,13.31)),mesh.GLASS)
    assert.equal(finish(face(-7.94,14.71)),mesh.PLINTH_BLOCK)
    close(face(-4.7,13).distance,2.96)
    close(ray(m,-2,13,-10.84,[0,1,0]).point.y,16.66)
    close(ray(m,-8,13,-10.84,[0,1,0]).point.y,14.02)
  }
})

test('the short exterior flight follows the upper and lower landings',()=>{
  const {a,b,v,d,low,high,n}=p.highBaySteps
  const step=(b-a)/(n-1)
  for(const m of [near,far]){
    for(let i=0;i<n;i++){
      close(down(m,a+(i+.45)*step,(v+d)/2),low+(i+1)*(high-low)/n)
    }
    const upper=ray(m,15.03,14.71,13,[0,0,-1])
    close(upper.distance,2.22)
    assert.equal(finish(upper),mesh.ALUMINUM)
  }
})
