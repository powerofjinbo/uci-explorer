import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules, createCampus } from './load.mjs'
const [
  { Campus },
  { surveys, metric, plan, engineeringGrid, icsGrid, isebGrid, ehGrid, scienceGrid, pavilionGrid, outlineAt },
  { fold, folded, pitch, levels },
  { quadSteps, stairAxis },
  { hallSteps, lotLevel, westSteps, isebSoil },
  { vault },
  { contourField },
  { treeGround },
  { entranceStairs, rampLow, rampHigh, rampTurn },
  { avenue, treeLine, star },
  { drum, glassRadius, ocular, reference },
  { ellipse, wallRz, axisV, center, westCut },
] = await modules('world/campus', 'world/surveySites', 'world/isebPlan', 'world/engineeringSite',
  'world/isebSite', 'world/calitRoof', 'world/terrainGrid', 'world/trees', 'world/pavilionSite',
  'world/scienceSite', 'world/sciencePlan', 'world/pavilionPlan')
const world = createCampus(Campus)
function close(a, b, tolerance = .001) {
  assert.ok(Math.abs(a-b) < tolerance, a + ' differs from ' + b)
}
test('the rebuilt buildings share their surveyed plans with labels and map polygons', () => {
  for (const [code, roof, floors] of [['200',14.488,1],['201',38.398,7],['202',28.115,4],
        ['210',21.112,3],['211',32.263,5],['212',13.757,1],['213',32.264,5],
        ['214',27.383,5],['215',24.121,3],
        ['302',21.966,4],['303',44.58,9],['305',17.116,1],
        ['308',33.842,5],['314',36.535,6],['325',40.522,4],['419',40.314,6],['520',30.434,6],['605',16.911,3]]) {
    const b = world.byNumber.get(code)
    const survey = surveys[code]
    close(b.base + b.h, roof)
    assert.equal(b.levels, floors)
    assert.deepEqual(b.p, outlineAt(survey.axis,survey.outline))
    const [u,v] = metric(survey.axis,b.x,b.z)
    const [x,z] = survey.label ?? [0,0]
    close(u,x)
    close(v,z)
    assert.equal(b.rooftop, undefined)
    for (let j = 0; j < b.p.length; j += 2) {
      const [p,q] = metric(survey.axis,b.p[j],b.p[j+1])
      close(p,survey.outline[j/2][0])
      close(q,survey.outline[j/2][1])
    }
  }
})
test('overhangs leave the pedestrian courts and through passages open', () => {
  for (const [axis,points] of [
    [scienceGrid,[[-47,0],[-35.1,1.2],[-21,0],[0,0],[17,-.1],[26,1.4],[37,.1],[49,0]]],
    [pavilionGrid,[[-32,2.6],[-25,5],[21,12.7],[29.4,3.8]]],
    [icsGrid,[[-23.3,0],[-15,0],[0,0],[15,0],[23.3,0]]],
    [ehGrid,[[6.7,0],[15,-2.4],[20,-2]]],
    [isebGrid,[[-36,-12],[-21,-12.6],[-10,-11.7],[1,-12.8]]],
  ]) {
    for (const [u,v] of points) {
      const [x,z] = plan(axis,u,v)
      assert.ok(world.free(x,z,.27), [u,v]+' obstructed')
    }
  }
  assert.equal(world.obstacle(...plan(scienceGrid,15.8,6)).building.c,'520')
  assert.equal(world.obstacle(...plan(pavilionGrid,-2.1,22.5)).building.c,'605')
  assert.equal(world.obstacle(...plan(icsGrid,16,9)).building.c,'302')
  assert.equal(world.obstacle(...plan(ehGrid,12.1,-14.4)).building.c,'308')
  assert.equal(world.obstacle(...plan(isebGrid,-35,4.1)).building.c,'419')
})
test('folded wall normals, structural floors and Calit2 barrel vault retain their survey controls', () => {
  assert.equal(folded.length,8)
  for (let i = 0; i < 8; i+=2) {
    const [x,z] = folded[i], [p,q] = folded[i+1]
    close(x,fold)
    close(q-z,pitch)
    close(Math.atan2(p-x,q-z),Math.PI/12,.001)
  }
  for (let j=1;j<levels.length;j++) close(levels[j]-levels[j-1],4.267)
  close(vault(0),39.235)
  close(vault(8.04),40.5,.021)
  close(vault(16),39.26,.02)
})
test('the west stairs, amphitheatre walk and Engineering Plaza meet the measured landings', () => {
  function check(axis,steps,point) {
    for (const [p,q,h,t,n] of steps) {
      const [a,b] = point(p)
      let previous = h
      assert.ok(Number.isFinite(world.deck(...plan(axis,a,b))))
      for(let j=0;j<n;j++){
        const [x,z] = plan(axis,...point(p+(q-p)*(j+.5)/n))
        const y = world.deck(x,z)
        close(y,h+(t-h)*(j+(t>h?1:0))/n,.006)
        assert.ok(Math.abs(y-previous)<.19)
        previous=y
      }
    }
  }
  check(engineeringGrid,quadSteps,v=>[stairAxis,v])
  check(isebGrid,hallSteps,u=>[u,-16.37])
  check(isebGrid,[westSteps],u=>[u,-12.55])
  for(const [v,y] of [[38.02,8.674],[41.9,9.57],[44.87,10.212]]) {
    close(world.deck(...plan(engineeringGrid,stairAxis,v)),y,.096)
  }
  for (const [u,v] of [[-97,3],[-83,7],[-79,23]]){
    close(world.deck(...plan(isebGrid,u,v)),lotLevel(u,v))
  }
})
test('the rotunda, oculus, angled west wall and lecture drum follow their measured profiles', () => {
  assert.equal(ocular.length,33)
  for (const [x,z] of ocular) close(Math.hypot(x,z),glassRadius)
  assert.equal(reference.filter(([x,z])=>Math.abs(Math.hypot(x,z)-drum)<.0001).length,66)
  const view=world.byNumber.get('520')
  assert.deepEqual(view.holes[0],outlineAt(scienceGrid,ocular))
  const [x,z]=ellipse(Math.PI/2)
  close(x,center)
  close(z-axisV,wallRz)
  close(westCut(-1.047),-31.73)
  close(westCut(-8.963),-34.998,.002)
  const deck=(u,v)=>world.deck(...plan(scienceGrid,u,v))
  close(deck(-42,0),3.759)
  close(deck(0,0),4.384)
  close(deck(26.943,0),3.495)
  close(deck(star,0),5.998)
  for (const t of [-1.473,-.893,0,.731,1.47]){
    const r=10.91
    assert.ok(world.blockedAt(...plan(scienceGrid,r*Math.cos(t),r*Math.sin(t)),4.11))
    assert.ok(!world.blockedAt(...plan(scienceGrid,-r*Math.cos(t),r*Math.sin(t)),4.31))
  }
  for(const u of avenue)for(const sign of [-1,1]){
    const [x,z]=plan(scienceGrid,u,treeLine*sign)
    assert.equal(world.data.trees.filter(([a,b])=>Math.hypot(x-a,z-b)<.08).length,1)
  }
})

test('all thirty outside risers and both sloped runs meet the ALP plaza levels', () => {
  const deck=(u,v)=>world.deck(...plan(pavilionGrid,u,v))
  let total=0
  for(const stair of entranceStairs){
    const y=(x)=>deck(...plan(stair.frame,x,(stair.left+stair.right)*.5))
    const [a,b,c,d]=stair.run
    close(y((b+c)*.5),stair.levels[1])
    for(const [i,start,end] of [[0,a,b],[1,c,d]]){
      const n=stair.count[i],h=stair.levels[i]
      const rise=(stair.levels[i+1]-h)/n
      for(let j=0;j<n;j++){
        close(y(start+(j+.5)*(end-start)/n),h+(j+1)*rise)
        total++
      }
    }
  }
  assert.equal(total,30)
  const mid=([x,z],[u,v])=>[(u+x)*.5,(z+v)*.5]
  const [a,c,d,b]=rampLow.ring,[,e,g,f]=rampHigh.ring
  const landing=mid(c,d)
  for (const t of [rampTurn,rampLow]) close(t.grade(...landing),.889)
  for (const t of [rampTurn,rampHigh]) close(t.grade(...mid(d,e)),.889)
  for(const [start,end] of [[mid(a,b),landing],[mid(d,e),mid(f,g)]]){
    const [x,z]=start
    let prev=-1
    for(let j=1;j<=32;j++){
      const y=deck(x+(end[0]-x)*j/33,z+(end[1]-z)*j/33)
      assert.ok(y>prev && (prev<0||y-prev<.035))
      prev=y
    }
  }
})

test('near-field vegetation uses the same centimetre terrain as the GPU or the top of its planter', () => {
  const field=contourField(world).contours.value.image
  assert.equal(field.data,world.substrate)
  assert.notEqual(field.data,world.relief)
  let beds = 0
  for(const t of world.data.trees){
    const [x,z] = t
    const soil = isebSoil(x,z)
    if (soil != null) {
      close(treeGround(t,world),soil)
      beds++
    }
    if(x>=-201&&x<=-39&&z>248&&z<389){
      const i=Math.floor(x),j=Math.floor(z)
      const k=(j-world.top)*field.width+i-world.left
      close(world.surface(i,j),field.data[k]*.01)
    }
  }
  assert.ok(beds>=5)
})
