import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'
const [{Campus},sites,{Batch},{placement},terrace,{reinesPlaza},site,model,services,{canopies}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/terraces','world/reinesCourt',
  'world/reinesSite','world/reinesPlan','world/reinesYard','world/gardenSites')
const {physical,onAxis}=terrace
const w=createCampus(Campus),g=new Batch(),grid=sites.reinesGrid
const xy=(u,v)=>sites.plan(grid,u,v)
const local=(x,z)=>sites.metric(grid,x,z)
reinesPlaza(g,placement(physical.x,0,physical.z,Math.atan2(physical.s,physical.c)))
const floor=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
const close=(a,b,e=.003)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
const down=(u,v,h=16.4)=>{
  const [x,z]=xy(u,v)
  return new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0)).intersectObject(floor)[0]?.point.y
}

test('the rear court has a clear corner behind the drum, a full floor below the entry',()=>{
  // The old rectangle clipped a corner out of this truck court.
  for(const [u,v] of [[2.9,5.6],[3.6,5.3],[2.8,7.2],[3.4,9.1]]){
    const p=xy(u,v)
    assert.ok(w.free(...p,.19))
    assert.ok(!site.onReinesPlaza(...terrace.toAxis(physical,...p)))
    close(w.deck(...p),9.95,.03)
    close(down(u,v),9.95,.03)
  }
  for(const [u,v] of [[-70.3,19.2],[-50,23.1],[-45.2,30.4],[-65.6,41.2]]){
    const p=onAxis(physical,u,v)
    close(w.deck(...p),model.plaza)
    close(down(...local(...p)),model.plaza,.012)
  }
})

test('the seven radial piers have matching footprints and two downlights apiece',()=>{
  assert.equal(site.columnFeet.length,7)
  assert.equal(site.lightCentres.length,14)
  for(const [i,base] of site.columnFeet.entries()){
    const [a,b]=local(...base),az=model.columnAt(i-3)
    close(Math.hypot(a,b),21.825)
    assert.equal(w.obstacle(...base).building.c,'401')
    for(const [j,r]of [16.4,19.3].entries()){
      const [u,v]=local(...site.lightCentres[2*i+j])
      close(u,r*Math.cos(az))
      close(v,r*Math.sin(az))
      close(w.deck(...site.lightCentres[2*i+j]),14.65)
    }
  }
  for(const [u,v]of canopies){
    const [a,b]=local(...onAxis(physical,u,v))
    close(Math.hypot(a,b),25.64,.32)
    const angle=360+Math.atan2(b,a)*180/Math.PI
    assert.ok(Math.abs(((angle-169)/17.1)%1-.5)<.08)
  }
})

test('both oblique kerbs, the crown, cross steps and west ramp follow the rendered triangles',()=>{
  const {yard,dockSteps}=services
  const {count}=checkPaving(floor,local,(u,v)=>yard.level(u,v),[-1,52,-1,41],.093,.003,.00014)
  assert.ok(count>156000)
  for(let i=0;i<dockSteps.n;i++){
    const u=dockSteps.top+(i+.5)*(dockSteps.bottom-dockSteps.top)/dockSteps.n
    close(w.deck(...xy(u,24.56)),9.95-.1568*(i+1))
    close(down(u,24.56),9.95-.1568*(i+1))
  }
  // Independent class-2 medians on both sides of the grade breaks.
  for(const [u,v,h]of [[4,13,9.96],[13,7,8.91],[17,16,9.06],[22,22,9.13],
    [26.4,17,9.95],[28.9,25.2,9.12],[9,30,9.77],[8.8,38,9.405],[33,34,9.08]]){
    close(w.deck(...xy(u,v)),h,.078)
  }
  for(let u=.037;u<51.654;u+=.309)for(let v=.053;v<40.32;v+=.293){
    const h=yard.level(u,v)
    if(h===undefined)continue
    const p=xy(u,v)
    close(w.deck(...p),h)
    assert.ok(w.surface(...p)<h-.025)
  }
})

test('plant in the annex yard replaces two roof returns, without thinning the south grove',()=>{
  const trunks=w.data.trees.map(t=>local(t[0],t[1]))
  for(const [u,v] of [[39.2,27],[50.4,26.5]]){
    assert.ok(!trunks.some(([x,z])=>Math.hypot(u-x,v-z)<1.29))
    assert.ok(!w.free(...xy(u,v),.16))
  }
  for(const [u,v] of [[29.3,40.6],[21.5,42.6],[34.7,40.3],[47.6,40.7]])
    assert.equal(trunks.filter(([x,z])=>Math.hypot(u-x,v-z)<.18).length,1)
})
