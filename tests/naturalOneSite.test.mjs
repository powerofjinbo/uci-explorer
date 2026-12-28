import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'
const [sites,{Campus},{Batch},P,S,{naturalOneCourt}]=await modules(
  'world/surveySites','world/campus','world/mesh','world/naturalOnePlan','world/naturalOneSite','world/naturalOneCourt')
const {frontCourt,stepAt,nosing,width,risers,tread}=S
const grid=sites.naturalOneGrid,at=(x,z)=>sites.plan(grid,x,z)
const world=createCampus(Campus)
const close=(a,b,e=.001)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
const batch=new Batch()
naturalOneCourt(batch)
const mesh=batch.mesh(new MeshBasicMaterial())

test('both approach levels and the curved drive stand clear of the terrain, even at bed corners',()=>{
  const {count}=checkPaving(mesh,(x,z)=>sites.metric(grid,x,z),(u,v)=>frontCourt.level(u,v),
    [33.52,69.1,-4,28.49],.086,.002,.000065)
  assert.ok(count>88000)
  let total=0
  for(const {a,b,c} of frontCourt.faces){
    const distance=(p,q)=>Math.hypot(q[0]-p[0],q[2]-p[2])
    const m=Math.max(6,Math.ceil(Math.max(distance(a,b),distance(b,c),distance(a,c))/.148))
    for(let i=0;i<m;i++)for(let j=0;j+i<m;j++){
      const A=(i+.297)/m,B=(j+.38)/m
      const [u,y,v]=a.map((d,k)=>d*(1-A-B)+b[k]*A+c[k]*B)
      const surface=world.surface(...at(u,v))
      if(surface>y-.018)assert.fail('terrain meets paving at '+[u,v,y,surface])
      close(frontCourt.level(u,v),y)
      total++
    }
  }
  assert.ok(total>300000)
})

test('the five nosings drop to the inclined eastern walk with no step at either end',()=>{
  assert.equal(risers,5)
  for(let j=0;j<9;j++){
    const t=width*(j+.5)/9
    for(let i=0;i<risers;i++){
      const left=world.deck(...at(...stepAt(i*tread-.006,t)))
      const right=world.deck(...at(...stepAt(i*tread+.006,t)))
      close(nosing(i,t),left,.004)
      close(nosing(i+1,t),right,.004)
      assert.ok(left-right>.102&&left-right<.186)
    }
  }
})

test('the seven bollards follow the surveyed drop-off and stand on the pale outer strip',()=>{
  const {u,v,r}=S.dropOff
  assert.equal(S.guards.length,7)
  for(const [x,z] of S.guards){
    close(Math.hypot(x-u,z-v),r+.456)
    const foot=frontCourt.level(x,z)
    assert.ok(foot>10.96&&foot<11.08)
    close(world.deck(...at(x,z)),foot)
  }
})

test('earth is clear of the glazed entrance, the west slot and the bottom stair landing',()=>{
  for(let i=0;i<=64;i++){
    const angle=P.arcStart+(P.arcEnd-P.arcStart)*i/64
    for(const k of [7.8,9.3,11,12.58])
      assert.ok(world.surface(...at(...P.round(k,angle)))<P.entry-.036)
  }
  for(const i of P.doorCells){
    const a=P.arcStart+(P.arcEnd-P.arcStart)*(i+.5)/P.divisions
    close(world.deck(...at(...P.round(P.hall.glass-.25,a))),P.entry,.035)
  }
  close(world.deck(...at(-39.96,5.07)),6.82,.015)
  for(const x of [39.2,41,43,45,47.4])for(const z of [-35.46,-33.8,-32.64])
    assert.ok(world.surface(...at(...P.onWing(x,z)))<6.81)
})

test('no inventory tree grows out of the wall or the rotunda glazing',()=>{
  const trunks=world.data.trees.map(([x,z])=>sites.metric(grid,x,z))
  for(const [x,z] of trunks)assert.ok(Math.hypot(x-P.hall.u,z-P.hall.v)>8.16)
  for(const [x,z] of [[50.345,4.161],[51.921,1.742],[51.092,7.439],[38.732,16.594],[52.248,16.817]]){
    assert.ok(trunks.some(([u,v])=>Math.hypot(u-x,v-z)<.03))
    close(world.deck(...at(x,z)),frontCourt.level(x,z))
  }
})
