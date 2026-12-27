import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules, createCampus } from './load.mjs'
const [
  { Campus },
  { surveys, metric, plan, engineeringGrid, icsGrid, isebGrid, ehGrid, outlineAt },
  { fold, folded, pitch, levels },
  { quadSteps, stairAxis },
  { hallSteps, lotLevel, westSteps, isebSoil },
  { vault },
  { contourField },
  { treeGround },
] = await modules('world/campus', 'world/surveySites', 'world/isebPlan', 'world/engineeringSite',
  'world/isebSite', 'world/calitRoof', 'world/terrainGrid', 'world/trees')
const world = createCampus(Campus)
function close(a, b, tolerance = .001) {
  assert.ok(Math.abs(a-b) < tolerance, a + ' differs from ' + b)
}
test('the seven engineering buildings share their surveyed plans with labels and map polygons', () => {
  for (const [code, roof, floors] of [['302',21.966,4],['303',44.58,9],['305',17.116,1],
        ['308',33.842,5],['314',36.535,6],['325',40.522,4],['419',40.314,6]]) {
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
    [icsGrid,[[-23.3,0],[-15,0],[0,0],[15,0],[23.3,0]]],
    [ehGrid,[[6.7,0],[15,-2.4],[20,-2]]],
    [isebGrid,[[-36,-12],[-21,-12.6],[-10,-11.7],[1,-12.8]]],
  ]) {
    for (const [u,v] of points) {
      const [x,z] = plan(axis,u,v)
      assert.ok(world.free(x,z,.27), [u,v]+' obstructed')
    }
  }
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
