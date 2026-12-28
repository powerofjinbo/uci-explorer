import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,design,plan,{Batch},{socialTower},{Inscriptions}]=await modules('world/surveySites',
  'world/socialPlan','world/socialTowerPlan','world/mesh','world/socialTower','world/craft')
const {socialGrid:g}=site,{towerRoof}=design
const near=new Batch(),far=new Batch()
socialTower(near,new Inscriptions())
socialTower(far)
const mat=new MeshBasicMaterial(),hall=near.mesh(mat),distant=far.mesh(mat),both=[hall,distant]
const close=(x,y,epsilon=.004)=>assert.ok(Math.abs(x-y)<epsilon,x+' differs from '+y)
function top(u,v,mesh){
  const [x,z]=site.plan(g,u,v)
  return new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]?.point.y
}

test('the flat roof runs behind one continuous sloping parapet',()=>{
  for(const mesh of both)for(const side of [1,-1]){
    for(const u of [-24.3,-9.2,8.1,25.1]){
      close(top(u,side*8.1,mesh),towerRoof)
      close(top(u,side*8.45,mesh),36.38)
      assert.ok(top(u,side*8.7,mesh)<36.38&&top(u,side*8.7,mesh)>36)
      assert.ok(top(u,side*9.3,mesh)<35.5&&top(u,side*9.3,mesh)>35.3)
    }
    close(top(side*28.2,0,mesh),towerRoof)
    close(top(side*29.05,0,mesh),36.36)
  }
})

test('three cores are open wells and only the southwest one is roofed',()=>{
  for(const mesh of both){
    close(top(30.3,7.5,mesh),towerRoof+.034)
    close(top(32,-5,mesh),towerRoof+.034)
    close(top(-32.4,-7.5,mesh),towerRoof+.034)
    close(top(-31.5,6.1,mesh),38.19)
    // Copings climb a quarter of a metre from the wall to a crest half a
    // metre in, and the notches run up through them: nothing is hit there.
    const {edge,top:crest,slope}=plan.core
    for(const i of [1,-1])for(const j of [1,-1]){
      close(top(i*32.9,j*6.115,mesh),crest)
      close(top(i*(33.566-slope/2),j*6.115,mesh),(edge+crest)/2)
      close(top(i*30.4,j*(9.21-slope/2),mesh),(edge+crest)/2)
      close(top(i*30.4,j*(3.02+slope/2),mesh),(edge+crest)/2)
      close(top(i*33.55,j*6.115,mesh),edge,.02)
      assert.equal(top(i*33.4,j*9.05,mesh),undefined)
      assert.equal(top(i*33.4,j*3.2,mesh),undefined)
    }
  }
})

test('the hood on the southwest core is the highest point of the building',()=>{
  for(const [b,mesh] of [[near,hall],[far,distant]]){
    const {pos}=b
    let high=-99
    for(let i=1;i<pos.length;i+=3)high=Math.max(high,pos[i])
    close(high,39.48)
    close(top(plan.vent.u,plan.vent.v,mesh),39.48)
  }
})

test('the four clay slopes follow the fitted planes up to the plant wells',()=>{
  const {u,v,eave,run,rise}=plan.hip,k=rise/run
  for(const mesh of both){
    for(const side of [1,-1])for(const d of [.6,1.4,2.2]){
      close(top(6.7,side*(v-d),mesh),eave+k*d,.09)
      close(top(side*(u-d),.4,mesh),eave+k*d,.09)
    }
    close(top(15,0,mesh),37.385)
    close(top(-.6,0,mesh),38.39)
  }
})

test('plant stays inside the wells and pipework stays off the clay roof',()=>{
  assert.ok(top(28.95,6.12,hall)>36.5&&top(28.95,-7.55,hall)>36.5)
  close(top(31.6,5.4,hall),36.025,.01)
  assert.ok(top(-30.5,-4.4,hall)>36.6)
  close(top(-.05+.5,-5.9,hall),35.72)
  close(top(28.95,6.12,distant),towerRoof+.034)
})

test('both meshes are finite, free of collapsed faces and suitably light',()=>{
  for(const b of [near,far]){
    const {pos,idx}=b
    assert.ok(pos.every(Number.isFinite)&&b.normals.every(Number.isFinite))
    const p=i=>new Vector3().fromArray(pos,idx[i]*3)
    for(let i=0;i<idx.length;i+=3){
      const a=p(i)
      assert.ok(p(i+1).sub(a).cross(p(i+2).sub(a)).lengthSq()>1e-18)
    }
  }
  assert.ok(near.idx.length/3<26000)
  assert.ok(far.idx.length<near.idx.length*.24)
})
