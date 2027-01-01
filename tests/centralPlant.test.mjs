import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{centralPlantModels:models},
  {plantIds:ids,banks,southBank,gableHeight,shedHeight,hall,flue},
  {plantCourt,continuations},{plantGrade},{mains}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/centralPlant',
  'world/centralPlantPlan','world/centralPlantCourt','world/centralPlantSite','world/chillerTankPlan')
const {centralPlantGrid:g,chillerTankGrid,metric,plan}=sites
const world=createCampus(Campus),xy=(u,v)=>plan(g,u,v)
const close=(a,b,d=.013)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b)
const visible=new MeshBasicMaterial({side:FrontSide})
const film=new mesh.Batch()
const make=detail=>{
  const b=new mesh.Batch()
  for(const draw of Object.values(models))draw(b,detail?new Inscriptions():undefined,detail?film:undefined)
  if(detail)plantCourt(b)
  assert.ok(b.pos.every(Number.isFinite))
  const normal=b.normals
  for(let i=0;i<normal.length;i+=3)
    assert.ok(Math.hypot(normal[i],normal[i+1],normal[i+2])>.97)
  return b.mesh(visible)
}
const near=make(true),far=make(false)
const ray=(m,u,v,y,a=0,h=-1,b=0)=>{
  const [x,z]=xy(u,v)
  const r=new Raycaster(new Vector3(x,y,z),new Vector3(g.c*a-g.s*b,h,g.s*a+g.c*b))
  const hit=r.intersectObject(m,false)[0]
  if(!hit)return
  const {point:p,face:f,object}=hit
  const [U,V]=metric(g,p.x,p.z)
  return {u:U,v:V,y:p.y,mode:object.geometry.getAttribute('finish').getX(f.a)}
}

test('all five 902 footprints keep separate roof datums and both levels of detail',()=>{
  const pieces=world.data.buildings.filter(b=>b.c==='902')
  assert.deepEqual(pieces.map(b=>b.id).sort(),Object.values(ids).sort())
  for(const b of pieces)assert.ok(models[b.id])
  assert.ok(near.geometry.index.count<3*45000)
  assert.ok(far.geometry.index.count<near.geometry.index.count*.35)
  for(const m of [near,far]){
    for(const u of [-23.262,-15.721,-6.685])
      close(ray(m,u,-36.076,30).y,shedHeight(u,-36.076),.036)
    for(const v of [36.608,42.442,47.124,53.977])
      close(ray(m,2.594,v,30).y,gableHeight(v),.03)
    close(ray(m,flue.u,flue.v,30).y,14.383)
    close(ray(m,flue.u+1.026,flue.v,30).y,flue.top)
    close(ray(m,-18.378,4.617,15).y,2.724)
  }
})

test('fourteen open rims retain separate blades, recessed decks and eight mesh guards',()=>{
  let n=0
  const screen=film.mesh(visible)
  for(const b of [...banks,southBank])for(const u of b.x)for(const v of b.v){
    n++
    for(const m of [near,far]){
      // Sample between two radial guard rails, then below the guard.
      const theta=Math.PI/24
      close(ray(m,u+(b.r-.024)*Math.cos(theta),v+(b.r-.024)*Math.sin(theta),14).y,b.cap)
      close(ray(m,u+.423,v,b.cap-.226).y,b.centre,.109)
    }
    const hit=ray(screen,u+.687,v+.704,14)
    if(b.guard){
      assert.equal(hit.mode,mesh.ALLOY_SCREEN)
      assert.ok(hit.y>b.cap&&hit.y<b.cap+.37)
    }else assert.equal(hit,undefined)
  }
  assert.equal(n,14)
  for(const [u,v,y] of [[10.784,-43,9.01],[27.327,-19.322,9.01],[20.816,-30.806,9.59],[26.844,39.244,10.04],[26.844,39.02,10.687]])
    close(ray(near,u,v,20).y,y,.025)
})

test('the precast quarter-rounds face the street and cast into the glass, with solid sheet metal on the additions',()=>{
  const w=(hall[3]-hall[2]-.728)/8
  const v=hall[2]+.364+2.5*w
  for(const m of [near,far]){
    const edge=ray(m,-31,v+w*.5-.427,1.154,1,0,0)
    assert.equal(edge.mode,mesh.FORMED)
    close(edge.u,hall[0]+.364-.467)
    assert.equal(ray(m,-31,v+.75,.273,1,0,0).mode,mesh.GLASS)
    assert.equal(ray(m,-4.73,59,.08,0,0,-1).mode,mesh.STANDING_SEAM)
    assert.equal(ray(m,-21.514,-29.15,-2.3,0,0,-1).mode,mesh.STANDING_SEAM)
  }
})

test('asphalt, concrete and the upper drive meet the rendered grade without turf above them',()=>{
  for(const [u,v,datum] of [[-31.128,-7.37,-5.89],[-20,-27,-5.88],[-30.1,47,-5.77],
      [-4,58.948,-5.7],[2.432,-12.11,-5.859],[9.461,-17.113,-1.571],[26.221,30.07,1.502],
      [21.205,50.341,1.58],[2.313,18.426,-1.54],[10.071,57.95,-5.72],[11.223,59.042,1.679]]){
    const p=xy(u,v),y=plantGrade.level(u,v)
    close(y,datum,.071)
    close(world.deck(...p),y)
    close(ray(near,u,v,y+.14).y,y)
    assert.ok(world.surface(...p)<y-.004,[u,v].join(','))
    assert.ok(!world.blockedAt(...p,y,.19),[u,v].join(','))
  }
  for(const [x,z] of world.data.trees){
    const [u,v]=metric(g,x,z)
    assert.ok(u<=-1.07||u>12||v<=-50.81||v>34.41)
  }
  assert.equal(world.blockedAt(...xy(6.67,-12.143),-5.81,.24),true)
  assert.equal(world.blockedAt(...xy(-23.702,40.43),-5.81,.24),true)
  assert.equal(world.blockedAt(...xy(-22.342,39.94),-5.81,.24),false)
})

test('the two jackets beside 900 start on the flanges and clear the sloping pavement',()=>{
  for(const [i,route] of continuations.entries()){
    const [x,z,h]=mains[i].at(-1)
    const [u,v]=metric(g,...plan(chillerTankGrid,x,z))
    close(route[0][0],u)
    close(route[0][1],v)
    close(route[0][2],h)
    for(const [x,z,y] of route.slice(2,-1)){
      assert.ok(y-.92>plantGrade.level(x,z),[x,z,y].join(','))
      close(ray(near,x,z,y+.21).y,y,.081)
    }
  }
})
