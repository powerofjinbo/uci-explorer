import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {checkPaving} from './paving.mjs'
import {createCampus,modules} from './load.mjs'

const [sites,{Campus},{Batch},H,{herklotzCourt},K,L,{bankPlants}]=await modules(
  'world/surveySites','world/campus','world/mesh','world/herklotzSite','world/herklotzCourt',
  'world/kriegerSite','world/humanitiesHallSite','world/flowerBanks')
const w=createCampus(Campus)
const at=(u,v)=>sites.plan(sites.kriegerGrid,u,v)
const br=(u,v)=>sites.plan(sites.bonneyGrid,u,v)
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)

test('the three common edges across Humanities Plaza agree at every grade break',()=>{
  for(const [a,b,v] of [[-50,-23.25,29.6],[-23.25,-4.88,29.6],[-4.88,45,28.8]]){
    for(let u=a+.00641;u<b;u+=.033){
      const x=at(u,v-.001),z=at(u,v+.001)
      const y=K.kriegerLevel(...x),t=L.humanitiesHallLevel(...z)
      close(y,t)
      close(w.deck(...x),y)
      close(w.deck(...z),t)
    }
  }
})

test('the bridge and the paving under it continue into the two different landings',()=>{
  for(const u of [-15.84,-11.92]){
    let h=2.193,low=-1.62
    for(let v=9.72;v<38.7;v+=.054){
      const p=at(u,v)
      const top=w.deck(...p,h),bottom=w.deck(...p,low)
      close(top,h,.015)
      close(bottom,low,.056)
      assert.ok(top-bottom>3.72)
      close(w.deck(...p,h,1.91),bottom)
      close(w.deck(...p),bottom)
      h=top
      low=bottom
    }
  }
})

test('the Herklotz path reaches the actual rotated north edge of the Science Library',()=>{
  for(let u=5.151;u<28.32;u+=.01){
    const v=H.join(u)
    close(w.deck(...br(u,v-.005)),w.deck(...br(u,v+.005)),.0012)
  }
  close(w.deck(...br(7.49,17.083)),4.015,.012)
  const g=new Batch()
  herklotzCourt(g)
  const mesh=g.mesh(new MeshBasicMaterial())
  const report=checkPaving(mesh,(x,z)=>sites.metric(sites.bonneyGrid,x,z),
    (u,v)=>H.entrance.level(u,v),[5,28.5,17,39.5],.091,.003,.000074)
  assert.ok(report.count>47000)
  for(const {a,b,c} of H.entrance.faces){
    for(let i=0;i<13;i++)for(let j=0;j<13-i;j++){
      const u=(i+.287)/13,v=(j+.35)/13
      const [x,y,z]=a.map((q,k)=>q*(1-u-v)+b[k]*u+c[k]*v)
      const p=br(x,z)
      assert.ok(w.surface(...p)<y-.014)
      close(w.deck(...p),y)
    }
  }
})

test('surveyed tree holes, understorey and entrance slopes have matching soil heights',()=>{
  const roots=w.data.trees.map(([x,z])=>sites.metric(sites.kriegerGrid,x,z))
  for(const u of [-26.54,-20.775])for(const v of [49.06,56.57,64.08]){
    assert.equal(roots.filter(([x,z])=>Math.hypot(u-x,v-z)<.42).length,1)
  }
  const {u,v,inside,soil}=K.kriegerTreeWell
  assert.equal(roots.filter(([x,z])=>Math.hypot(u-x,v-z)<inside).length,1)
  const inWell=bankPlants.filter(p=>{
    const [x,z]=sites.metric(sites.kriegerGrid,p.x,p.z)
    return Math.hypot(u-x,v-z)<inside
  })
  assert.ok(inWell.length>15)
  for(const p of inWell)close(p.base,soil)
  let n=0
  for(const p of bankPlants){
    const [x,z]=sites.metric(sites.bonneyGrid,p.x,p.z)
    const h=H.entrance.level(x,z)
    if(h===undefined)continue
    close(p.base,h)
    n++
  }
  assert.ok(n>50)
})
