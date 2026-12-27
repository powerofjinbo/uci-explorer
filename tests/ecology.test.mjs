import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{ecologyOne},{oneCourt},oneRoof,oneSite,
       {ecologyII},{ecologyCourt},eco,walk,vault,{behavior},{behaviorCourt},gateway,
       gatewaySite,{treeGround}] = await modules(
  'world/campus','world/surveySites','world/mesh','world/craft',
  'world/ecologyOne','world/ecologyOneCourt','world/ecologyOneRoof','world/ecologyOneSite',
  'world/ecologyII','world/ecologyCourt','world/ecologySite','world/ecologyWalk',
  'world/ecologyPlan','world/behavior','world/behaviorCourt','world/behaviorPlan',
  'world/behaviorSite','world/trees')
const {ecologyOneGrid:one,ecologyGrid:two,behaviorGrid:arch,plan,metric}=sites
const world=createCampus(Campus)
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
const words=new Inscriptions()
for(const build of [ecologyOne,ecologyII,behavior]){
  build(solid,words,film)
  build(distant)
}
for(const build of [oneCourt,ecologyCourt,behaviorCourt])build(solid,[])
const mat=new MeshBasicMaterial({side:DoubleSide})
const scene=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
function close(a,b,tolerance=.004){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b)
}
function ray(grid,x,z,y,dir,model=scene) {
  const [a,b]=plan(grid,x,z)
  const [u,h,v]=dir
  const d=new Vector3(grid.c*u-grid.s*v,h,grid.s*u+grid.c*v).normalize()
  const caster=new Raycaster(new Vector3(a,y,b),d)
  return caster.intersectObject(model,false)[0]
}
function down(grid,x,z,top=39,model=scene){
  const hit=ray(grid,x,z,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+x+', '+z)
  return hit.point.y
}
function finish(hit){
  return hit.object.geometry.getAttribute('finish').getX(hit.face.a)
}
test('the western terraces, lecture skylight and inclined monitor survive the distant mesh',()=>{
  for(const m of [scene,far]){
    close(down(one,-11,39,29,m),12.862)
    close(down(one,-6.1,47,29,m),16.948)
    for(const r of [0,.741,1.763,2.156]){
      close(down(one,12.411+r,42.981,20,m),oneRoof.lanternHeight(r),.051)
    }
    for(const z of [48.61,49.773,51.97]){
      close(down(one,38.727,z,26,m),oneRoof.roofGlass(38.727,z),.023)
    }
  }
})

test('the 101 passage has a floor, clear headroom, and an overhead slab',()=>{
  for(const [x,z] of [[2.51,33.81],[3.16,42.771],[18.979,42.11]]){
    close(down(one,x,z,9.82),8.62,.029)
    const lintel=ray(one,x,z,9.82,[0,1,0])
    assert.ok(lintel && lintel.point.y>11.7&&lintel.point.y<12.91)
    assert.ok(world.surface(...plan(one,x,z))<8.59)
  }
})
test('the return ramp grades meet at one landing and diverge towards the street',()=>{
  for(const u of [4.194,9.927,16.711,18.737])for(const back of [false,true]){
    const z=back?68.912:67.263
    const actual=oneSite.southRun(u,back)
    close(down(one,u,z,11.873),actual,.015)
    close(world.deck(...plan(one,u,z)),actual,.015)
  }
})

test('tree collars meet the paving plane and the trunk actually sits inside each collar',()=>{
  for(const p of oneSite.treeWells){
    const [x,z]=plan(one,p.u,p.v)
    const stem=world.data.trees.find(t=>Math.hypot(t[0]-x,t[1]-z)<.042)
    assert.ok(stem,'missing stem at '+p.u+', '+p.v)
    close(treeGround(stem,world),down(one,p.u+.055,p.v,11),.133)
  }
})
test('two different barrel heights and the single third-storey link agree at both distances',()=>{
  for(const m of [far,scene]){
    for(const [i,x] of [-13.307,35.316].entries()){
      const v=vault.vaults[i]
      close(down(two,x,0,29,m),v.ridge,.066)
      close(down(two,x,4.373,29,m),v.ridge-v.radius+Math.sqrt(v.radius**2-4.373**2),.041)
    }
    close(down(two,11.217,-17.585,27,m),16.061)
    close(ray(two,11.217,-17.585,9.197,[0,1,0],m).point.y,15.347,.028)
  }
})
test('measured stair treads and east planting beds are grounded on their own levels',()=>{
  for(let i=0;i<eco.flightCount-1;i++){
    const z=eco.lip(i)+.214
    close(down(two,-36.554,z,9.15),world.deck(...plan(two,-36.554,z)),.023)
  }
  for(const {x,z,soil} of walk.ecoBeds){
    close(down(two,x,z,7.2),soil)
    close(world.deck(...plan(two,x,z)),soil)
  }
  for(const [x,z] of [[47.394,9.576],[45.286,-8.919]]){
    const tree=world.data.trees.find(t=>Math.hypot(...metric(two,t[0],t[1]).map((n,i)=>n-[x,z][i]))<.08)
    assert.ok(tree)
    close(treeGround(tree,world),down(two,x,z,7.16))
  }
})
test('the rain canopy and roof enclosures sit at three independent elevations',()=>{
  for(const m of [far,scene]){
    close(down(arch,-1.553,14.467,35,m),gateway.southSlope(-1.553,14.467))
    for(const p of gateway.plantRooms)
      close(down(arch,p.a+2.482,p.v+2.2,35,m),p.top,.051)
    close(down(arch,42.667,4.713,36,m),23.233)
    close(down(arch,-44.687,-5.671,36,m),23.233)
  }
})
test('all four exterior landings and intermediate returns clear their next flights',()=>{
  for(const [j,y] of gateway.slab.entries()){
    const t=sites.pivot(arch,-5.72,21.81,gateway.towerT)
    close(down(t,9.364,-3.115,y+.51),y)
    close(down(arch,46.784,-7.416,y+.51),y)
    if(j<3)close(down(t,4.062,-.919,y+2.23),y+1.725)
  }
})
test('the recessed glazed openings, projecting pilasters and clear atrium use distinct geometry',()=>{
  const window=ray(arch,26.948,11.645,16.386,[0,0,-1])
  assert.equal(finish(window),mesh.GLASS)
  close(window.distance,11.645-gateway.se+.217)
  const pilaster=ray(arch,31.262,11.645,15.32,[0,0,-1])
  assert.ok(pilaster.distance<11.645-gateway.se)
  const glass=ray(arch,2.849,9.9,11.141,[0,0,-1],glazing)
  assert.ok(glass&&glass.distance>2&&glass.distance<4.3)
  assert.ok(glazing.geometry.attributes.finish.array.includes(mesh.DICHROIC))
})
test('street ramp, dining terrace, arcade and lawn follow their triangulated surfaces',()=>{
  for(const [x,z] of [[24.263,-13.489],[29.619,-13.571],[35,-13.62],[42.071,-13.846],
                       [45.12,3.127],[5.32,10.216],[25.728,15.583],[33.367,11.422]]){
    const y=gatewaySite.behaviorLevel(x,z)
    close(down(arch,x,z,y+.185),y,.023)
    close(world.deck(...plan(arch,x,z)),y)
    assert.ok(world.surface(...plan(arch,x,z))<y-.006)
  }
  for(const t of world.data.trees){
    const [u,v]=metric(arch,t[0],t[1])
    if(u> -5.6&&u<3.3&&v>=9&&v<21.813)assert.ok(t[2]<17)
  }
})
test('the east wall follows the surveyed arc while each glazed bay stays planar',()=>{
  for(const z of [-4.915,-2.16,.523,3.396,6.732]){
    const wall=ray(arch,46.6,z,14.422,[-1,0,0])
    const pane=ray(arch,46.6,z,12.244,[-1,0,0])
    assert.ok(wall&&pane)
    close(46.6-wall.distance,gateway.diningX(z),.019)
    assert.equal(finish(pane),mesh.GLASS)
    close(pane.distance-wall.distance,.358,.012)
  }
  assert.ok(gateway.diningX(-5.92)-gateway.diningX(6.19)>.837)
  for(const model of [far,scene]){
    close(down(arch,43.631,-7.623,33,model),23.233,.02)
    close(down(arch,-45.248,2.331,33,model),23.233,.02)
    close(down(arch,3.302,15.591,33,model),gateway.southSlope(3.302,15.591))
  }
})
test('the west roof landing closes the two gaps between the stair and the parapet',()=>{
  for(const model of [far,scene]){
    for(const [x,z] of [[-20.812,9.635],[-19.546,9.039],[-21.446,7.301]]){
      close(down(two,x,z,20.58,model),20.14,.03)
    }
  }
})
test('the mall changes crossfall between the north ramp and the dining apron',()=>{
  for(const v of [-17.311,-8.144,-3.645,5.611,11.322]){
    for(const u of [56.576,59.189,62.793]){
      const p=plan(arch,u,v),y=world.deck(...p)
      close(down(arch,u,v,y+.103),y,.012)
      assert.ok(world.surface(...p)<y-.003)
    }
  }
  const diff=(v)=>gatewaySite.behaviorLevel(62,v)-gatewaySite.behaviorLevel(57,v)
  assert.ok(diff(-16.35)>.11&&diff(12.38)<-.05)
  for(const [x,z] of gatewaySite.streetGrates){
    const y=gatewaySite.behaviorLevel(x,z)
    close(down(arch,x+.144,z,y+.16)-y,.017,.012)
  }
})
