import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,{treeGround},bridge,apron,mall,artsTrees,mallTrees,merage]=await modules(
  'world/campus','world/surveySites','world/trees','world/artsBridgeSite',
  'world/artsBridgeApron','world/humanitiesMallPlan','world/artsTrees','world/mallTrees','world/merageTrees')
const {metric,plan,beallGrid,merageTwoGrid,merageOneGrid}=sites
const world=createCampus(Campus)
const trees=world.data.trees
const inFrame=grid=>trees.map(t=>[...metric(grid,t[0],t[1]),t])
function stem(grid,u,v,r=.018){
  const [x,z]=plan(grid,u,v)
  const matches=trees.filter(t=>Math.hypot(t[0]-x,t[1]-z)<r)
  assert.equal(matches.length,1,`expected a single stem at ${u}, ${v}`)
  return matches[0]
}

test('Arts bridge crowns leave a clear sight line at pedestrian height',()=>{
  let canopies=0
  for(const [u,v,t] of inFrame(beallGrid)){
    if(v<bridge.artsEnd||v>bridge.humanitiesEnd)continue
    const offset=Math.abs(u-bridge.artsAxis(v))
    if(offset>11)continue
    const grade=bridge.artsGrade(v),y=treeGround(t,world)
    if(y+t[2]<grade)continue
    canopies++
    const a=beallGrid.angle-t[6]
    const radius=.5*Math.hypot(Math.cos(a)*t[4],Math.sin(a)*t[5])
    assert.ok(offset-radius>1.56,`crown at ${u}, ${v} crosses deck centre`)
  }
  assert.ok(canopies>=4)
  const pine=trees.find(([x,z])=>x===-166.42&&z===-337.56)
  assert.ok(treeGround(pine,world)+pine[2]<-2.25)
  for(const [u,v] of apron.approachWells)stem(beallGrid,u,v)
})

test('the mall trees sit in their circular recesses with one unoccupied east well',()=>{
  let n=0
  for(const well of [...mall.mallWells,...mall.mallBowls]){
    const {u,v,soil}=well
    if(Math.abs(u-4.66)<.02&&Math.abs(v-17.98)<.03){
      const [x,z]=plan(mall.mallGrid,u,v)
      assert.equal(trees.some(t=>Math.hypot(x-t[0],z-t[1])<.86),false)
      continue
    }
    const t=stem(mall.mallGrid,u,v,.09)
    assert.ok(Math.abs(treeGround(t,world)-soil)<.015,`soil elevation at ${u},${v}`)
    n++
  }
  assert.ok(n>=17)
  const star=inFrame(mall.mallGrid).filter(([u,v])=>Math.hypot(u-mall.star.u,v-mall.star.v)<mall.star.inner)
  assert.equal(star.length,2)
  for(const [,,t] of star)assert.ok(Math.abs(treeGround(t,world)-mall.star.soil)<.01)
})

test('two rows of four Merage grove stems align with the wells and leave the entrance clear',()=>{
  for(const u of [-12.345,-6.216,-.004,6.214])for(const v of [-20.148,-13.495]){
    const t=stem(merageTwoGrid,u,v)
    const y=treeGround(t,world)
    assert.ok(Number.isFinite(y))
    assert.ok(!world.obstacle(t[0],t[1],.14,y+.45))
  }
  const onStairs=inFrame(merageOneGrid)
    .filter(([u,v])=>u> -4.75&&u< -2.4&&v> -15.75&&v< -12.42)
  assert.equal(onStairs.length,0)
  for(const u of [-7.928,.851])stem(merageOneGrid,u,u<0?-14.63:-14.42)
})

test('reapplying the survey preserves corrected stems and adds no duplicates',()=>{
  const copy=trees.map(t=>[...t])
  for(const pass of [merage.meragePlanting,mallTrees.mallTrees,artsTrees.artsTrees])pass(copy)
  assert.equal(copy.length,trees.length)
  copy.forEach((t,i)=>assert.deepEqual(t,trees[i],`tree ${i}`))
})

test('the theatre alley and studio grove have distinct planting centres free of wall geometry',()=>{
  for(const [grid,centres] of [
    [sites.trevorTheatreGrid,[[22.287,-29.715],[22.264,-23.74],[22.155,-18.302],[11.65,-16.15]]],
    [sites.artStudioGrid,[[5.139,16.077],[9.37,13.75],[7.25,-29.25]]],
    [sites.contemporaryGrid,[[-33.55,6.36],[-28.96,3.35],[-25.05,4.98],[-28.55,-.69]]],
  ]){
    for(const [u,v] of centres){
      const t=stem(grid,u,v)
      const y=treeGround(t,world)
      assert.equal(world.obstacle(t[0],t[1],.15,y+.47)?.building,undefined,`obstruction at ${u},${v}`)
    }
  }
  const theatreSteps=inFrame(sites.trevorTheatreGrid).filter(([u,v])=>u>9&&u<11.3&&v< -17&&v> -19.5)
  assert.equal(theatreSteps.length,0)
  const curved=inFrame(sites.studioFourGrid).filter(([u,v])=>u>20&&u<22.95&&v>4.6&&v<7.58)
  assert.equal(curved.length,0)
})
