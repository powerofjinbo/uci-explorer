import assert from 'node:assert/strict'
import test from 'node:test'
import { DoubleSide,MeshBasicMaterial,Raycaster,Vector3 } from 'three'
import { createCampus,modules } from './load.mjs'

const [{ Campus },{ apsGrid,plan },{ Walkway },{ createBuildings },parking]=await modules(
  'world/campus','world/surveySites','sim/walkway','world/buildings','world/apsPlan'
)
const {apsId,levels,stairs}=parking
const campus=createCampus(Campus),building=campus.byId.get(apsId)
const walkway=new Walkway(campus,[],[],[])
const map=(u,v)=>plan(apsGrid,u,v)
function at(u,v,y){
  const [x,z]=map(u,v)
  return {x,z,y}
}
function near(a,b,t=.001){
  assert.ok(Math.abs(a-b)<t,`${a} should be within ${t} of ${b}`)
}
function walk(points,h){
  let risers=0
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.061)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=campus.deck(x,z,h)
      const label=`at (${x.toFixed(2)}, ${z.toFixed(2)}), y=${y.toFixed(3)}`
      assert.ok(campus.free(x,z,.535),`wall ${label}`)
      assert.ok(walkway.free(x,z,.337),`furniture ${label}`)
      assert.ok(!campus.blockedAt(x,z,y,.308),`barrier ${label}`)
      assert.ok(campus.surface(x,z)<y+.03,`ground ${label}`)
      assert.ok(Math.abs(y-h)<.225,`jump from ${h} ${label}`)
      if(Math.abs(y-h)>.135)risers++
      h=y
    }
  }
  return {h,risers}
}
function traverse(points,h){
  return walk(points.map(([u,v])=>at(u,v)),h)
}

test('APS keeps its directory identity and three distinct street levels',()=>{
  assert.equal(building.n,'Anteater Parking Structure')
  assert.equal(building.levels,7)
  near(building.base,13.94)
  near(building.h+building.base,33.39)
  near(traverse([[-45.55,-8.4],[-45.55,-17.65],[-29,-17.65]],17.36).h,17.36)
  near(traverse([[74.12,-6.7],[74.12,-17]],17.46).h,17.36)
  near(traverse([[-48.04,-67.2],[-48.04,-55.4]],13.87).h,13.94)
  near(traverse([[17.44,-67.2],[17.44,-55.4]],13.87).h,13.94)
  near(traverse([[95.22,-57.42],[66,-57.42]],20.55).h,20.78)
  for(const [a,b,h] of [[-45.55,-8.59,17.36],[74.1,-8.59,17.36],[17.44,-65.4,13.94],[84.6,-57.4,20.78]]){
    assert.ok(campus.free(...map(a,b),.53))
    for(const y of levels)assert.equal(campus.blockedAt(...map(a,b),y),y!==h)
  }
  for(const p of [[-44.04,-8.76],[-42,-10],[88,-59.6],[3,-8.3],[49.97,-27.46]])
    assert.ok(!campus.free(...map(...p),.18))
})

for(const stair of stairs){
  const {dir,x,turn,edge,back,front}=stair
  const inner=x-dir*1.02,outer=(turn+edge)/2,mid=(back+front)/2,lane=dir*(front-back)/4
  const name=dir>0?'northeast':'southwest'
  test(`APS ${name} stair follows 114 individual treads both ways`,()=>{
    const route=[]
    for(let i=0;i<6;i++)route.push([inner,mid+lane],[outer,mid+lane],[outer,mid-lane],[inner,mid-lane])
    const up=traverse(route,13.94)
    assert.equal(up.risers,114)
    near(up.h,33.41,.018)
    const down=traverse(route.reverse(),up.h)
    assert.equal(down.risers,114)
    near(down.h,13.94)
    assert.ok(!campus.free(...map((turn+x)/2,mid),.24))
    assert.ok(!campus.free(...map(edge,mid),.24))
    for(const h of levels){
      const click=campus.deck(...map(inner,mid),undefined,h+.21)
      near(click,h,.058)
    }
  })
  test(`APS ${name} stair tap routes keep turns at coincident storeys`,()=>{
    for(const [from,to,rises] of [[0,1,20],[2,0,40],[2,5,56],[6,3,54]]){
      const a=at(inner,mid+lane,levels[from]),b=at(inner,mid+lane,levels[to])
      const path=walkway.route(a,b)
      assert.ok(path?.length>=4)
      const end=walk([a,...path],a.y)
      assert.equal(end.risers,rises)
      near(end.h,b.y,.06)
    }
  })
}

test('APS double helix changes levels and keeps the high bay accessible on foot',()=>{
  for(let i=0;i<6;i++){
    const east=traverse([[-30,-17.8],[44,-17.8]],levels[i])
    near(east.h,levels[i+1],.115)
    const back=traverse([[44,-17.8],[-30,-17.8]],east.h)
    near(back.h,levels[i])
    if(i===5)continue
    const west=traverse([[44,-37],[-31,-37]],levels[i])
    near(west.h,levels[i+1])
    near(traverse([[-31,-37],[44,-37]],west.h).h,levels[i])
  }
  assert.ok(campus.blockedAt(...map(37.91,-37),30.323))
  assert.ok(campus.blockedAt(...map(-26.5,-37),13.94))
  assert.ok(campus.blockedAt(...map(37.81,-17),36.22))
  assert.ok(!campus.blockedAt(...map(37.81,-17),33.39))
  const ascent=[[36.3,-34],[36.3,-24]]
  const up=traverse(ascent,33.21)
  assert.equal(up.risers,17)
  near(up.h,36.17,.061)
  const down=traverse(ascent.reverse(),up.h)
  assert.equal(down.risers,17)
  near(down.h,33.2,.056)
  near(traverse([[-29,-17.8],[36.36,-17.8]],33.25).h,36.18,.054)
})

// Intersect the actual mesh in both detail tiers. A solid replacement
// shell would hide the far ramps, canopy supports and stair openings.
test('APS mesh retains the drainage falls, split roof, solar canopy and open bays in both tiers',()=>{
  const original=campus.data.buildings
  campus.data.buildings=[building]
  const material=new MeshBasicMaterial({side:DoubleSide})
  const group=createBuildings(campus,material,false)
  campus.data.buildings=original
  const model=group.children.find(o=>o.name==='Buildings')
  const ray=new Raycaster()
  for(const [k,geom] of [model.geometry,model.userData.far].entries()){
    model.geometry=geom
    assert.ok(geom.attributes.position.count<(k?25000:66000))
    const cast=(a,h,c,dx,dy,dz)=>{
      const [x,z]=map(a,c)
      ray.set(new Vector3(x,h,z),new Vector3(dx,dy,dz))
      return ray.intersectObject(model,false)[0]
    }
    for(const [a,c,y] of [[-15.3,-46.2,32.77],[55.6,-46.2,32.77],[20.5,-37,33.35],[30,-17.4,36.04],
      [3,-64,37.40],[-50.61,-11.88,31.87],[62.14,-68.01,31.86],[36.2,-23,36.17]]){
      near(cast(a,47,c,0,-1,0).point.y,y,.061)
    }
    for(const y of [19.01,22.47,25.91,28.9,32.07]){
      const open=cast(-39.59,y,-7.7,apsGrid.s,0,-apsGrid.c)
      assert.ok(!open||open.distance>2.1)
    }
  }
  material.dispose()
})

test('APS street approaches stay on the outer aprons through the terrain cut',()=>{
  for(const [u,v] of [[74.2,-8.39],[75.2,-8.1],[17.6,-66.2],[-48,-66.2],[86.4,-57.33]]){
    const [x,z]=map(u,v),h=campus.deck(x,z)
    assert.ok(campus.surface(x,z)<h+.008)
    if(v> -10)near(h,17.36,.047)
    if(v< -65)near(h,13.94,.058)
    if(u>85)near(h,20.78,.066)
  }
  for(const [u,v] of [[-54.04,-18.04],[-54.04,-23.06],[20.24,-71.09],[81.95,-70.28],[90.41,-66.94]]){
    const [x,z]=map(u,v)
    const tree=campus.data.trees.find(t=>Math.hypot(t[0]-x,t[1]-z)<.031)
    assert.ok(tree&&tree[4]<7.1&&tree[5]<6.1)
  }
})
