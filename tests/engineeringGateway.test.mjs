import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{engineeringGateway},p,roof]=await modules(
  'world/surveySites','world/mesh','world/craft','world/engineeringGateway',
  'world/engineeringGatewayPlan','world/engineeringGatewayRoof')
const {engineeringGatewayGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
engineeringGateway(solid,new Inscriptions(),film)
engineeringGateway(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(new MeshBasicMaterial())
const close=(a,b,e=.005)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
function ray(u,y,v,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(x,z,m=near,h=45)=>ray(x,h,z,[0,-1,0],m)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('the two footprints separate at the 40-foot passage, leaving the walk unobstructed',()=>{
  const b={c:'321',id:158053309,rooftop:1}
  const site=sites.registerBuilding(b)
  assert.equal(site.groundWalls.length,2)
  close(Math.max(...site.groundWalls[0].map(([a])=>a)),p.left)
  close(Math.min(...site.groundWalls[1].map(([a])=>a)),p.right)
  assert.equal(b.rooftop,undefined)
  close(p.right-p.left,12.192)
  for(const m of [near,far])for(const x of [p.left+.49,p.arch,p.right-.49]){
    assert.ok(!ray(x,17.536,20,[0,0,1],m))
    assert.ok(!ray(x,17.536,41,[0,0,-1],m))
  }
})

test('two glass bridge levels are staggered towards the higher terrace',()=>{
  for(const m of [near,far]){
    for(const [z,y] of [[23,p.northHead],[31,p.passageCeiling],[37.35,p.southHead]]){
      close(ray(p.arch+.437,17.957,z,[0,1,0],m).point.y,y,.016)
    }
    for(const [z,y,dir] of [[20.6,22.743,1],[39,22.371,-1],[39,26.427,-1]]){
      const hit=ray(p.arch+.162,y,z,[0,0,dir],m)
      assert.equal(finish(hit),mesh.GLASS)
      assert.ok(hit.distance>2)
    }
  }
})

test('the opposed roof planes, service garage, solar rows and stack rims retain independent heights',()=>{
  assert.equal(roof.vents.length,13)
  for(const m of [near,far]){
    for(const x of [-122,-112,-61,-48])close(down(x,5,m),(x<-100?roof.westShed:roof.eastShed)(x,5))
    close(down(-38,62,m),21.681,.03)
    close(down(-96.012,29.002,m),31.389,.024)
    close(down(-54.682,38.802,m),30.924,.025)
    for(const [x,z] of roof.vents)close(down(x,z,m),33.937,.1)
  }
})

test('each of the open stair cages frames an actual skywell above the flights',()=>{
  for(const m of [near,far])for(const {x,z,cap,base} of p.towers){
    close(down(x+1.09,z+1.156,m),cap)
    close(down(x+3.048,z+3.048,m),base)
    const levels=[1.012,5.084].flatMap(dx=>[1.012,5.084].map(dz=>down(x+dx,z+dz,m,cap-.461)))
    close(Math.max(...levels),cap<27?23.774:27.701)
    assert.equal(new Set(levels.map(h=>h.toFixed(2))).size,4)
  }
})

test('the opposing court wings have deep metal reveals and the Horiba canopy has a stepped glass edge',()=>{
  const hit=ray(-75,23.67,-11.772,[1,0,0])
  assert.equal(finish(hit),mesh.GLASS)
  close(hit.distance,p.courtEast+75+.241)
  close(down(-61.52,72.021,glazing),20.79)
  close(down(-56.72,77.307,glazing),20.79)
  for(const [u,v] of [[-61.52,72.021],[-56.72,77.307]]){
    const up=ray(u,18.71,v,[0,1,0],glazing)
    close(up.point.y,20.774)
    assert.equal(finish(up),mesh.RAIL_GLASS)
  }
  assert.equal(down(-61.52,77.307,glazing),undefined)
  const letter=solid.surface.filter(x=>x===mesh.BRONZE)
  assert.ok(letter.length>300)
})

test('both detail levels are finite and distant geometry keeps a reduced vertex budget',()=>{
  for(const g of [solid,film,distant]){
    assert.ok(g.pos.every(Number.isFinite)&&g.uv.every(Number.isFinite))
    assert.equal(g.pos.length,g.normals.length)
  }
  assert.ok(distant.pos.length<solid.pos.length*.25)
})
