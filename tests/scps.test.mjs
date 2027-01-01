import assert from 'node:assert/strict'
import test from 'node:test'
import { DoubleSide,MeshBasicMaterial,Raycaster,Vector3 } from 'three'
import { createCampus,modules } from './load.mjs'

const [{ Campus },{ scpsGrid,plan },{ Walkway },{ createBuildings },parking]=await modules(
  'world/campus','world/surveySites','sim/walkway','world/buildings','world/scpsPlan'
)
const {scpsId,levels}=parking
const campus=createCampus(Campus),building=campus.byId.get(scpsId)
const walkway=new Walkway(campus,[],[],[])
const map=(u,v)=>plan(scpsGrid,u,v)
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
      if(Math.abs(y-h)>.131)risers++
      h=y
    }
  }
  return {h,risers}
}
function traverse(points,h){
  return walk(points.map(([u,v])=>at(u,v)),h)
}

test('SCPS keeps the two Peltason approaches one storey below both vehicle gates',()=>{
  assert.equal(building.n,'Student Center Parking Structure (SCPS)')
  assert.equal(building.levels,5)
  near(building.base,-8.664)
  near(building.base+building.h,9.17)
  const low=[[-36.4,31.5],[-36.29,22.48],[-36.04,-17.26],[-36.1,-26.92],[-36.22,-31.48]]
  const h=traverse(low,-8.131).h
  near(h,-8.12,.13)
  near(traverse(low.reverse(),h).h,-8.16,.123)
  near(traverse([[-36.3,30.1],[-36.3,20]],-8.17).h,levels[0])
  near(traverse([[-36.05,-30.69],[-36.05,-19]],-8.1).h,levels[0])
  for(const [u,x] of [[8.53,8.53],[12.62,12.62],[18.8,18.8],[22.41,22.41],[26.04,25.63]])
    near(traverse([[u,38.22],[x,28.62],[x,20.67]],campus.deck(...map(u,38.22))).h,levels[1])
  for(const v of [-22.68,-18.48,-14.78])
    near(traverse([[58.22,v],[43.78,v]],-5.691).h,levels[1])
  for(const [u,v,i] of [[-36,-29.46,0],[-36,27.85,0],[22.36,27.87,1],[54.64,-18.41,1]]){
    assert.ok(campus.free(...map(u,v),.535))
    for(const h of levels)assert.equal(campus.blockedAt(...map(u,v),h,.302),h!==levels[i])
  }
})

// Both sides of the kiosk lead to the outer apron. The lateral walk
// runs between booth and pier, then behind the lift under its bridges.
test('SCPS keeps a level pedestrian link between the two sides of the entry court',()=>{
  const route=[[8.58,32.95],[25.61,32.95],[25.61,29.49],[39.27,29.49]]
  near(traverse(route,-5.66).h,-5.66,.079)
  near(traverse(route.reverse(),-5.65).h,-5.774,.026)
  for(const p of [[16.21,30.2],[16.26,35.07],[10.24,34.26],[28.51,34.17],[24.14,29.24],[36.56,39.67]])
    assert.ok(!campus.free(...map(...p),.213))
  const from=at(25.63,32.85,levels[1]),to=at(39.71,32.91,campus.ground(...map(39.71,32.91)))
  const path=walkway.route(from,to)
  assert.ok(path?.length>=2)
  near(walk([from,...path],levels[1]).h,to.y)
})

test('SCPS Pereira steps gain two more risers as the sidewalk climbs',()=>{
  for(const [x,n] of [[29.83,3],[32.71,4],[34.27,5]]){
    const a=parking.lipBack(x)-.098,b=parking.lipEnd(x)-.041
    const up=traverse([[x,a],[x,b]],levels[1])
    assert.equal(up.risers,n)
    near(up.h,levels[1]+n*.137)
    const down=traverse([[x,b],[x,a]],up.h)
    assert.equal(down.risers,n)
    near(down.h,levels[1])
  }
  const side=traverse([[29.45,37.68],[28.19,37.68]],levels[1])
  assert.equal(side.risers,3)
})

const stair=[]
for(let i=0;i<3;i++)stair.push([31.85,34.88],[36.64,34.88],[36.64,37.01],[31.85,37.01])
test('SCPS projecting stair follows 56 risers up and down around the centre web',()=>{
  const up=traverse(stair,levels[1])
  near(up.h,levels[4])
  assert.equal(up.risers,56)
  const down=traverse([...stair].reverse(),up.h)
  near(down.h,levels[1])
  assert.equal(down.risers,56)
  assert.ok(!campus.free(...map(34.75,35.94),.192))
  assert.ok(campus.blockedAt(...map(33.04,37.01),levels[1]))
  assert.ok(campus.blockedAt(...map(33.04,34.88),levels[4]))
  for(const level of levels.slice(1))near(campus.deck(...map(31.85,33.08),undefined,level+.23),level)
})
test('SCPS stair taps retain intermediate turns when two endpoints share a map position',()=>{
  for(const [i,j,n] of [[1,4,56],[4,1,56],[2,4,36],[3,2,18]]){
    const a=at(31.85,34.88,levels[i]),b=at(31.85,34.88,levels[j])
    const path=walkway.route(a,b)
    assert.ok(path?.length>3)
    const end=walk([a,...path],a.y)
    assert.equal(end.risers,n)
    near(end.h,b.y)
  }
})

test('SCPS north lane connects all five decks without a stair or a jump',()=>{
  for(let i=0;i<4;i++){
    const route=[[36,-19.41],[-31,-19.41]]
    const up=traverse(route,levels[i])
    near(up.h,levels[i+1],.147)
    assert.equal(up.risers,0)
    near(traverse(route.reverse(),up.h).h,levels[i])
    near(traverse([[-31,-19.41],[-31,-2.3],[36,-2.3],[36,-19.41]],up.h).h,levels[i+1],.147)
  }
  near(campus.deck(...map(0,-11.42),2.48),2.49,.084)
  near(campus.deck(...map(0,7.14),3.83),3.747,.02)
  assert.ok(campus.blockedAt(...map(-22.52,-17.8),levels[0]))
  assert.ok(campus.blockedAt(...map(27.5,-17.8),levels[4]))
  assert.ok(!campus.blockedAt(...map(27.5,-17.8),levels[3]))
  assert.ok(!campus.free(...map(10,-10.14),.22))
  near(campus.deck(...map(-45,2.2),3.98),.729)
  near(campus.deck(...map(-52,2.2),3.98),-2.222)
})

test('SCPS keeps the sloped roof banks, open skylight slots and entry headroom in both detail tiers',()=>{
  const original=campus.data.buildings
  campus.data.buildings=[building]
  const material=new MeshBasicMaterial({side:DoubleSide})
  const group=createBuildings(campus,material,false)
  campus.data.buildings=original
  const model=group.children.find(o=>o.name==='Buildings')
  const ray=new Raycaster()
  for(const [k,geom] of [model.geometry,model.userData.far].entries()){
    model.geometry=geom
    assert.ok(geom.attributes.position.count<(k?21500:64500))
    const cast=(a,h,c,dx=0,dy=-1,dz=0)=>{
      const [x,z]=map(a,c)
      ray.set(new Vector3(x,h,z),new Vector3(dx,dy,dz))
      return ray.intersectObject(model,false)[0]
    }
    for(const [a,c,y] of [[2,-31,9.835],[-22,-13.3,8.335],[7,-9.7,9.633],[8,5.83,8.317],
      [21.17,21.02,8.604],[31.23,29.91,7.826],[28.85,33.17,9.175],[19,35.35,-1.306],
      [16.13,30.68,-2.591],[36.67,36.14,2.427],[31.85,32.23,3.924],[-53.31,7.1,-2.222],
      [-44.57,7.36,.729],[2.46,7.25,3.747],[15.94,-11.84,1.576]]){
      near(cast(a,14,c).point.y,y,.091)
    }
    for(const [u,v,h] of [[8.51,22,-5.628],[18.87,29,-5.642],[31.86,31.44,.931],[31.86,31.44,-2.107],
      [34.3,34.82,-4.748],[34.42,37.02,.236],[5.12,-18.07,2.184]]){
      const y=campus.deck(...map(u,v),h)
      near(cast(u,y+.18,v).point.y,y,.059)
      const obstruction=cast(u,y+.12,v,0,1,0)
      assert.ok(!obstruction||obstruction.distance>1.841)
    }
    for(const h of [-4.1,-.44,2.437]){
      const open=cast(18.9,h,28.39,scpsGrid.s,0,-scpsGrid.c)
      assert.ok(!open||open.distance>2.15)
    }
    const gate=cast(57.52,-4.11,-17.65,-scpsGrid.c,0,-scpsGrid.s)
    assert.ok(!gate||gate.distance>4.93)
  }
  material.dispose()
})

test('SCPS retains the ground outside the upper streets and meets both Pereira curb returns',()=>{
  for(const [x,z] of [[-42.21,-30.03],[52.17,23.43],[55.21,1.29],[4.28,28.43],[-36.13,28.45]]){
    const [u,v]=map(x,z)
    assert.ok(campus.ground(u,v)-campus.surface(u,v)<.129)
  }
  const curved=[[26.06,38.22],[27.18,40.31],[29.63,41.76],[33.33,42.39],[35.15,43.16]]
  const start=campus.deck(...map(...curved[0]))
  near(traverse(curved,start).h,-4.861,.094)
  const exit=[[12.7,29.45],[12.7,38.23],[12.26,41.62],[12.04,42.45]]
  const h=traverse(exit,levels[1]).h
  near(h,-6.097,.083)
  near(traverse(exit.reverse(),h).h,levels[1],.086)
  assert.ok(!campus.free(...map(25.19,37.52),.24))
  const island=campus.deck(...map(16.34,33.17))
  near(island-campus.deck(...map(17.8,33.17)),.098,.024)
})
