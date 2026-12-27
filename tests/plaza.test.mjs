import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},{plazaGrid:grid,socialLectureGrid:hall,plan},design,site,basin,{Batch},
  {Section},{plazaCourt},{plazaBridge},{planters},{treeGround}] = await modules(
  'world/campus','world/surveySites','world/plazaPlan','world/plazaSite','world/plazaBasin',
  'world/mesh','world/construction','world/plazaCourt','world/plazaBridge','world/plazaGrove','world/trees')
const world = createCampus(Campus)
const point = (x,z) => plan(grid,x,z)
const batch = new Batch()
plazaCourt(batch)
plazaBridge(new Section(batch,grid),true)
const model = batch.mesh(new MeshBasicMaterial({side:DoubleSide}))

function height([x,z],top=10) {
  const ray = new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0))
  return ray.intersectObject(model,false)[0]?.point.y
}
function close(a,b,tolerance=.001){
  assert.ok(Math.abs(a-b)<tolerance, a+' differs from '+b)
}

test('four barrel vaults have three tall ridges and the lower south wing of A',()=>{
  const [a,south,b,east]=[...design.wingA,...design.wingB]
  close(b.u-a.u,36.576)
  close(south.v-a.v,24.384)
  close(east.u-b.u,18.288)
  for(const barrel of [a,south,b,east]){
    close(design.archY(0,barrel),barrel===south?28.193:32.26,.006)
    close(design.archY(-5.929,barrel),design.archY(5.929,barrel))
    assert.ok(design.archY(6.66,barrel)<barrel.ridge-.9)
  }
})

test('three separate bridge decks clear the underpass and the full width of its steps',()=>{
  for(const x of [12.264,16.471,21.323]){
    const p=point(x,12.573)
    for(const top of [16.144,20.197,24.192])close(height(p,top+.243),top)
    close(height(p),5.821)
    close(world.deck(...p),5.821)
    assert.ok(world.free(...p,.175))
  }
  for(let i=0;i<=4;i++){
    const p=point(21.574,17.167+.423*i)
    close(height(p),5.821+.1545*i)
    close(world.deck(...p),height(p))
  }
})

test('the south flight meets the lower plaza and the ramp rises between two capped walls',()=>{
  for(let i=0;i<=8;i++){
    const x=19.286-.486*i
    const p=point(x,31.836)
    const h=site.plazaGrade(x,31.836)
    close(height(p),h)
    close(world.deck(...p),h)
    if(i===0)close(h,site.lowerLevel)
    if(i===8)close(h,site.upperLevel)
  }
  for(const a of [.14,3.62,6.91,9.99]){
    const p=point(...site.rampPoint(0,a))
    close(height(p),site.slopeLevel(a))
    close(world.deck(...p),height(p))
    assert.ok(world.free(...p,.25))
    for(const side of [-1,1]){
      const wall=point(...site.rampPoint(side*site.incline.r,a))
      close(height(wall),site.slopeLevel(a)+1.178,.003)
      assert.equal(world.free(...wall,.1),false)
    }
  }
})

test('the waterline remains above the liner, below the coping and below every weir',()=>{
  close(height(point(18.173,23.294)),basin.floor)
  assert.ok(basin.floor<basin.waterline&&basin.waterline<basin.seat)
  for(let k=0;k<basin.ledges;k++){
    const [x,z]=basin.lip(k,0)
    close(height(point(x-.096,z)),basin.sillTop-k*basin.drop)
    assert.ok(height(point(x-.096,z))>basin.waterline)
  }
  assert.ok(!world.free(...point(18.24,23.27),.18))
  assert.ok(world.free(...point(21.58,23.72),.18))
})

test('upper landing, sloping sidewalk and tree wells meet the same lecture-hall grade',()=>{
  for(const [x,z] of [[-10.051,1.24],[.281,5.951],[3.781,8.425]]){
    const p=plan(hall,x,z)
    close(height(p),design.lectureBase)
    close(world.deck(...p),design.lectureBase)
  }
  for(const x of [-12.492,-9.243,-4.61,-.131,3.093]){
    const p=plan(hall,x,11.21)
    close(height(p),site.slopeOfHall(x))
    close(world.deck(...p),height(p))
  }
  for(const [x,z] of planters)assert.ok(!world.free(...point(x,z),.12))
  for(const [x,z,i] of [[8.66,11.75,0],[11.13,2.92,1]]){
    const p=plan(hall,x,z)
    const tree=world.data.trees.find(([a,b])=>Math.hypot(a-p[0],b-p[1])<.03)
    assert.ok(tree)
    close(treeGround(tree,world),site.lectureBeds[i].soil)
  }
})
