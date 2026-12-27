import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{croul},hall,roof,glass]=await modules(
  'world/surveySites','world/mesh','world/craft','world/croul','world/croulPlan',
  'world/croulRoof','world/croulGlass')
const {croulGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
croul(solid,new Inscriptions(),film)
croul(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
function close(a,b,tolerance=.006){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b)
}
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(u,v,top=45,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('the inner guard glass sits behind the curtain wall with no daylight gap at the gallery',()=>{
  const finishIds=glazing.geometry.getAttribute('finish')
  const pane=Array.from(finishIds.array)
  assert.equal(pane[0],mesh.RAIL_GLASS)
  assert.ok(pane.filter(x=>x===mesh.RAIL_GLASS).length>=8*36)
  assert.ok(pane.lastIndexOf(mesh.RAIL_GLASS)<pane.indexOf(mesh.SMOKED_GLASS))
  for(let u=9;u<20.9;u+=.247)for(const y of [15.4,17.071,20.523,24.917,25.391]){
    const p=ray(u,3.877,y,[0,0,-1])
    assert.ok(p&&p.distance<2.359,'open gallery at '+[u,y])
  }
})
test('low wings, piers, plant shelter, drum and lantern keep separate roof levels in both meshes',()=>{
  for(const m of [near,far]){
    close(down(-12,15.5,45,m),hall.flat,.03)
    close(down(7.7,16,45,m),hall.namePier.well)
    close(down(-20,-3,45,m),hall.stairTower.roof)
    close(down(15,10,45,m),roof.lobbyRoof(10),.02)
    close(down(21.9,-1,45,m),hall.drum.roof)
    close(down(17.4,-13.8,45,m),hall.ledge)
    close(down(19.95,-6.05,45,m),roof.lantern.ridge,.13)
  }
})
test('the shelter follows one shallow arc with its crown near the middle',()=>{
  for(const v of [-9.7,-4.4,.5,5.1,10.6]){
    close(down(4.3,v),roof.shelterY(v),.04)
    close(down(4.3,v,45,far),roof.shelterY(v),.25)
  }
  assert.ok(down(4.3,.5)-down(4.3,10.6)>.8)
})
test('windows sit in block recesses, and the east bays are much deeper',()=>{
  const {south,east}=hall
  for(const m of [near,far]){
    const pane=ray(-20.81,24,16.3,[0,0,-1],m),wall=ray(-16.5,24,16.3,[0,0,-1],m)
    assert.equal(finish(pane),mesh.GLASS)
    assert.equal(finish(wall),mesh.PLINTH_BLOCK)
    close(24-pane.distance,south-.32,.01)
    close(24-wall.distance,south,.01)
    const deep=ray(31,-5.03,20.5,[-1,0,0],m)
    assert.equal(finish(deep),mesh.GLASS)
    close(31-deep.distance,east-.855,.01)
  }
})
test('the cantilevered eave has a thin edge and a raised soffit',()=>{
  close(down(-10,20.8,40),hall.eave,.03)
  const under=ray(-10,20.8,24.6,[0,1,0]).point.y
  assert.ok(under>=hall.soffit-.01&&under<hall.soffit+.06)
  assert.ok(ray(-10,20.8,24.6,[0,1,0],far).point.y>25.8)
})
test('the lobby glazing is clear nearby and opaque in the distant mesh',()=>{
  const pane=ray(13.8,22,19,[0,0,-1],glazing)
  close(22-pane.distance,hall.glassV-.06,.01)
  assert.equal(finish(pane),mesh.SMOKED_GLASS)
  const beyond=ray(13.8,22,19,[0,0,-1])
  assert.ok(beyond.distance>pane.distance+1,'a solid surface blocks the lobby glass')
  const block=ray(13.8,22,19,[0,0,-1],far)
  assert.equal(finish(block),mesh.GLASS)
  close(22-block.distance,hall.glassV-.06,.01)
})
test('the bronze marquee covers both pairs of entrance doors',()=>{
  for(const [a,b] of glass.entrances){
    assert.ok(a>glass.canopy.a&&b<glass.canopy.b)
    const [u,v]=hall.onGlass((a+b)/2+.17,1.3)
    for(const m of [near,far])close(down(u,v,20,m),18.17,.07)
    assert.ok(ray(u,v,14.8,[0,1,0]).point.y>17.2)
  }
})
test('registration uses the wall foot and leaves the east slot open',()=>{
  const survey=sites.surveys['417']
  assert.equal(survey.axis,grid)
  assert.deepEqual(survey.groundWalls,[hall.croulOutline])
  const us=hall.croulOutline.map(p=>p[0]),vs=hall.croulOutline.map(p=>p[1])
  // Overhangs extend about 1.45 m beyond the ground-level collision line.
  assert.ok(Math.min(...vs)>hall.eaves.n+1.4)
  assert.ok(Math.max(...vs)<=hall.namePier.d&&Math.min(...us)===hall.stairTower.a)
  assert.ok(survey.top>=roof.lantern.ridge)
})
