import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {checkPaving} from './paving.mjs'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,{Batch},S,{bioThreeCourt},{bioThree},P,{bankPlants}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/bioThreeSite',
  'world/bioThreeCourt','world/bioThree','world/bioThreePlan','world/flowerBanks')
const world=createCampus(Campus)
const grid=sites.bioThreeEastGrid
const at=(u,v)=>sites.plan(grid,u,v)
const y=(u,v)=>world.deck(...at(u,v))
const close=(v,t,tol=.001)=>assert.ok(Math.abs(v-t)<tol,v+' differs from '+t)
const {hallField,flights,treadXs}=S

test('both lecture entries, side door, laboratory and upper porch have exposed thresholds',()=>{
  for(const u of [27.8,36.05])for(const dx of [-.771,0,.771])
    close(y(u+dx,P.hall.back-.1),P.hallFloor-.009)
  close(y(P.passage.back+.1,-28.2),flights.lip)
  const centre=P.east.n+(P.cornerPair[0][0]+P.cornerPair[0][1])/2
  close(y(P.east.e+.151,centre),5.771)
  close(y(45.58,15.74),7.594)
  close(y(33.45,14.27),7.612)
  close(y(47.9,-2.4),P.terrace.top)
  for(const v of [-30.42,-28.2,-25.51,-23.72]){
    let p=y(treadXs[0]-.131,v)
    for(const x of treadXs){
      const q=y(x+.021,v)
      close(q-p,(flights.landing-flights.lip)/flights.count,.005)
      p=q
    }
    close(p,flights.landing,.004)
  }
})

test('the north edge meets the actual rotated library pavement over its entire length',()=>{
  const cuts=S.portalEdge
  let max=0,uMax
  for(let u=cuts[0]+.015;u<cuts.at(-1)-.015;u+=.01){
    const v=S.libraryEdge(u)
    const dy=Math.abs(y(u,v-.005)-y(u,v+.005))
    if(dy>max){max=dy;uMax=u}
  }
  assert.ok(max<.0013,'height difference '+max+' at '+uMax)
})

test('Ring Mall, the terrace and the new landings match the pedestrian surface without soil breaking through',()=>{
  const g=new Batch()
  bioThreeCourt(g)
  bioThree(g)
  const mesh=g.mesh(new MeshBasicMaterial())
  assert.ok(g.pos.every(Number.isFinite))
  const report=checkPaving(mesh,(x,z)=>sites.metric(grid,x,z),(u,v)=>hallField.level(u,v),
    [10,80,-42,27],.097,.003,.000092)
  assert.ok(report.count>180000)
  let sampled=0
  for(const {a,b,c} of hallField.faces){
    for(let i=0;i<9;i++)for(let j=0;j<9-i;j++){
      const p=(i+.374)/9,q=(j+.263)/9
      const [u,h,v]=a.map((x,k)=>x*(1-p-q)+b[k]*p+c[k]*q)
      const point=at(u,v)
      assert.ok(world.surface(...point)<h-.016,'terrain at '+[u,h,v])
      close(y(u,v),h)
      sampled++
    }
  }
  assert.ok(sampled>47000)
})

test('trees clear the side stair and both planted bands sit on the finished grade',()=>{
  let count=0
  for(const [x,z] of world.data.trees){
    const [u,v]=sites.metric(grid,x,z)
    assert.ok(!(u>44.41&&u<49.42&&v>-30.8&&v<-23.52))
    assert.ok(!(u>14&&u<45&&v>-40.54&&v<-34.2))
  }
  for(const p of bankPlants){
    const [u,v]=sites.metric(grid,p.x,p.z)
    const h=hallField.level(u,v)
    if(h===undefined)continue
    close(p.base,h)
    count++
  }
  assert.ok(count>133)
})
