import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{Section},plan,grade,{antrepreneur}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/construction','world/undergradPlan',
  'world/undergradSite','world/undergradAnt')
const campus=createCampus(Campus)
const material=new MeshBasicMaterial()
function model(builder,grid){
  const near=new mesh.Batch(),far=new mesh.Batch(),film=new mesh.Batch(),labels=[]
  builder(near,{put:(...args)=>labels.push(args)},film)
  builder(far)
  const section=new Section(near,grid)
  const pos=(x,y,z)=>new Vector3(...section.at(x,y,z))
  const cast=(object,start,end)=>{
    const a=pos(...start),d=pos(...end).sub(a)
    return new Raycaster(a,d.clone().normalize(),0,d.length()).intersectObject(object,false)[0]
  }
  const roof=(object,x,z,y=26)=>cast(object,[x,y,z],[x,6,z])?.point.y
  const free=(u,v,r=.235)=>campus.free(...sites.plan(grid,u,v),r)
  return {near:near.mesh(material),far:far.mesh(material),glass:film.idx.length?film.mesh(material):null,cast,roof,free,labels}
}
function close(a,b,tolerance=.002){
  assert.ok(Math.abs(a-b)<tolerance,`${a} should be within ${tolerance} of ${b}`)
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const ant=model(antrepreneur,sites.antGrid)

test('233 has a cross gable, chimney, unequal wings and a lower front canopy at both distances',()=>{
  const b=campus.data.buildings.find(b=>b.id===2465618)
  assert.equal(b.c,'233')
  assert.equal(b.levels,1)
  assert.equal(b.holes.length,1)
  close(b.base,12.035)
  for(const object of [ant.near,ant.far]){
    for(const [x,z,h] of [[-2,3,16.79],[2.52,3.62,16.74],[.3,-4.04,20.47],[4.77,-.58,17.11],
      [1.08,6.12,14.9],[...plan.antReturn(-16,-6.99),15.46],[...plan.antReturn(5,-3.151),16.78],
      [...plan.antReturn(8,.018),15.7],[...plan.antReturn(19.8,4.72),16.16]])
      close(ant.roof(object,x,z),h,.072)
    assert.equal(ant.roof(object,7.1,1.8),undefined)
  }
})

test('paired doors and sidelights are recessed behind the stepped ivory trim',()=>{
  for(const x of [-1.21,-.288,.649,1.384]){
    const look=m=>ant.cast(m,[x,13.13,5.4],[x,13.13,1])
    close(look(ant.glass).distance,1.227)
    close(look(ant.far).distance,1.227)
    assert.ok(look(ant.near).distance>2.5)
  }
  const high=(x,y)=>ant.cast(ant.near,[x,y,6.015],[x,y,3.7])
  for(const x of [-.57,.19,.94])assert.equal(finish(high(x,16.24)),mesh.GLASS)
  assert.equal(finish(high(.19,16.87)),mesh.GLASS)
  assert.equal(finish(high(.94,16.87)),mesh.SANDED)
  assert.equal(ant.labels.map(args=>args[2]).join(' '),'UCI ANTrepreneur Center')
})

test('the two curved flights land at the colonnade, with no grass breaking through the paving',()=>{
  for(const x of [-1.97,.656,2.347]){
    let last=12.035,rises=0
    for(let j=0;j<132;j++){
      const z=7.178+j*.047
      const p=sites.plan(sites.antGrid,x,z)
      const h=grade.antPaving.level(x,z)
      close(campus.deck(...p),h)
      assert.ok(campus.surface(...p)<h-.017)
      if(h-last>.1)rises++
      assert.ok(h-last<.162)
      last=h
    }
    assert.equal(rises,6)
  }
  for(let x=-3;x<10.8;x+=.21){
    assert.ok(ant.free(x,5.55))
    for(let z=4.352;z<7.08;z+=.157){
      const p=sites.plan(sites.antGrid,x,z)
      assert.ok(campus.deck(...p)>campus.surface(...p)+.016)
    }
  }
  assert.ok(ant.free(.19,6.84))
  assert.ok(!ant.free(.19,3.99))
  assert.ok(!ant.free(1.33,6.84))
})
