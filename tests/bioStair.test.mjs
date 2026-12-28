import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3,MeshBasicMaterial} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{mcgaughGrid,plan},{Batch},{bioStairs},stair]=await modules(
  'world/campus','world/surveySites','world/mesh','world/bioStairs','world/bioStairPlan')
const world=createCampus(Campus),batch=new Batch()
bioStairs(batch)
const mesh=batch.mesh(new MeshBasicMaterial())
const at=(x,z)=>plan(mcgaughGrid,x,z)
const down=new Vector3(0,-1,0)
const near=(actual,target,eps,where)=>assert.ok(Math.abs(actual-target)<eps,
  `${where} at ${actual} m, expected ${target} ± ${eps}`)

test('the McGaugh plaza rises in stepped bays and turns the corner below the two planters',()=>{
  assert.equal(stair.steps.length,443)
  assert.equal(stair.steps.filter(s=>s.across).length,19)
  assert.equal(stair.steps.at(-1).level,25)
  // Cuts through the lower apron, staggered landings, return and upper
  // approach. Do not derive the landmarks from the same step function.
  for(const [x,z,y] of [
    [-33.01,-56,5.61],[-33.01,-53,5.91],[-33.01,-49,7.57],[-33.01,-46,8.48],
    [-19.33,-53,6.52],[-19.33,-47,7.73],[-19.33,-43,9.39],
    [-6.22,-53,6.70],[-6.22,-49,7.15],[-6.22,-45,8.51],[-6.22,-39,9.46],
    [-45.3,-44.04,5.51],[-42.16,-44.04,6.00],[-37.08,-44.04,8.47],
  ])near(world.deck(...at(x,z)),y,.022,[x,z])
  for(const [x,z] of [[-7.114,-49.3],[-5.455,-51],[-42,-44.918],[-39,-43.066],
    [-32,-42.15],[-26,-40.95],[-.982,-43.657]]){
    const p=at(x,z)
    assert.ok(world.blockedAt(...p,world.deck(...p),.24),'unprotected edge or post '+[x,z])
  }
})

test('all 443 visible tread centres are above the terrain and match the walkable surface',()=>{
  for(const {left,right,a,b,level} of stair.steps){
    const u=(left+right)/2,v=(a+b)/2,[x,z]=at(u,v)
    // Across a bay, interpolate the two cast corners of the tread.
    const y=(stair.treadY(left,level)+stair.treadY(right,level))/2
    const loc=[u,v,level]
    const hit=new Raycaster(new Vector3(x,y+.085,z),down,0,.20).intersectObject(mesh,false)[0]
    near(hit?.point.y,y,.007,loc)
    near(world.deck(x,z),y,.001,loc)
    assert.ok(world.surface(x,z)<y-.005,'terrain visible on tread '+loc)
    assert.ok(hit.face.normal.y>.999,'non-horizontal nosing or inverted tread '+loc)
  }
})

test('both rail corridors allow ascent and descent without a jump to the platform',()=>{
  function traverse(a,b,n){
    let y=world.deck(...at(...a)),count=0
    for(let i=1;i<=320;i++){
      const u=a[0]+(b[0]-a[0])*i/320,v=a[1]+(b[1]-a[1])*i/320
      const p=at(u,v),h=world.deck(...p,y),d=h-y
      assert.ok(world.free(...p,.33)&&!world.blockedAt(...p,h,.33),'obstructed '+[u,v,h])
      if(Math.abs(d)>.02){
        near(d,Math.sign(n)*.151,.0013,[u,v])
        count++
      }
      y=h
    }
    assert.equal(count,Math.abs(n))
  }
  for(const [a,b,n] of [
    [[-6.28,-57.1],[-6.28,-40.1],25],
    [[-46,-44.04],[-37.03,-44.04],19],
    [[-17.19,-56.14],[-17.19,-39.83],25],
  ]){
    traverse(a,b,n)
    traverse(b,a,-n)
  }
})
