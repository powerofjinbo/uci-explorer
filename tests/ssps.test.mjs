import assert from 'node:assert/strict'
import test from 'node:test'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{plan,sspsGrid},{Walkway},{createBuildings},parking,{sspsSpan},{Guide}]=await modules(
  'world/campus','world/surveySites','sim/walkway','world/buildings','world/sspsPlan','world/sspsPaths','content/guide'
)
const {e,w,sspsId,turns,stairPoint,level,flightX,footZ,footY,spanX,spanY}=parking
const campus=createCampus(Campus),garage=campus.byId.get(sspsId)
const walker=new Walkway(campus,[],[],[])
const map=(u,v)=>plan(sspsGrid,u,v)
function at([u,v],y){
  const [x,z]=map(u,v)
  return {x,z,y}
}
function near(a,b,tolerance=.003){
  assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b} by more than ${tolerance}`)
}
function walk(points,h){
  let steps=0
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.069)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=campus.deck(x,z,h)
      const label=`at (${x.toFixed(2)},${z.toFixed(2)}) from ${h.toFixed(3)} to ${y.toFixed(3)}`
      assert.ok(campus.free(x,z,.535),'wall '+label)
      assert.ok(walker.free(x,z,.337),'furniture '+label)
      assert.ok(!campus.blockedAt(x,z,y,.308),'guard '+label)
      assert.ok(campus.surface(x,z)<y+.024,'soil '+label)
      assert.ok(Math.abs(y-h)<.229,'jump '+label)
      if(Math.abs(y-h)>.134)steps++
      h=y
    }
  }
  return {h,steps}
}
const traverse=(points,h,q)=>walk(points.map(p=>at(q?q.point(...p):p)),h)
function tap(a,b,minimum){
  const path=walker.route(a,b)
  assert.ok(path&&path.length>=minimum,`No route between heights ${a.y} and ${b.y}`)
  const result=walk([a,...path],a.y)
  near(result.h,b.y,.18)
  return result.steps
}

test('Stanford splits at the kiosk with three open lanes on the lowest floor',()=>{
  assert.equal(garage.n,'Social Science Parking Structure')
  assert.equal(garage.levels,7)
  near(garage.base,1.17)
  near(garage.h+garage.base,21.288)
  const paths=campus.data.paths.filter(sspsSpan)
  assert.equal(paths.length,2)
  for(const p of paths)assert.ok(p.bridge&&!campus.bridges.some(b=>b.p===p.p))
  near(traverse([[-82,7.7],[-78,9],[-76,10.2],[-72.1,12.5],[-69,13.77],[-61,13.77]],.92,w).h,1.17)
  near(traverse([[-83,-.17],[-76,3.2],[-67,3.51],[-53,3.51]],.84,w).h,1.17)
  near(traverse([[-65,-4.25],[-72.56,-4.25],[-76.31,-6.15],[-76.76,-16.76]],1.17,w).h,.276,.06)
  for(const v of [3.74,8.21,13.78]){
    const p=map(...w.point(-69.31,v))
    assert.ok(campus.free(...p,.63))
    for(const h of level)assert.equal(campus.blockedAt(...p,h),h!==level[0])
  }
  assert.ok(!campus.free(...map(...w.point(-70,11)),.18))
})

for(const [j,s] of turns.entries()){
  const name=j?'MPAA':'Stanford'
  const p=(x,v)=>stairPoint(s,x,v)
  test(`SSPS ${name} stair visits six half landings and all seven decks both ways`,()=>{
    const run=[]
    for(let i=0;i<6;i++)run.push(p(1,-1.31),p(1,4.05),p(s.width-1,4.05),p(s.width-1,-1.31))
    const up=traverse(run,level[0]),down=traverse([...run].reverse(),up.h)
    assert.equal(up.steps,120)
    assert.equal(down.steps,120)
    near(up.h,level[6],.165)
    near(down.h,level[0])
    assert.ok(!campus.free(...map(...p(s.width/2,1.45)),.06))
    for(const h of level)near(campus.deck(...map(...p(1,-1.31)),undefined,h+.19),h,.16)
    for(const [i,k] of [[0,2],[5,2],[3,6],[6,1]]){
      const a=at(p(1,-1.14),level[i]),b=at(p(1,-1.14),level[k])
      assert.equal(tap(a,b,4),20*Math.abs(i-k))
    }
  })
}
test('The end walks meet different half landings above the planting beds',()=>{
  const west=[[-77.47,25.62],[-69.42,25.62],[-69.42,28.92],[-67.15,28.92],[-67.15,23.46]]
  const east=[[75.86,25.45],[73.01,25.45],[70.93,25.45],[70.93,24.12],[65.43,24.12]]
  near(traverse(west,3.132,w).h,level[0])
  near(traverse(west.reverse(),level[0],w).h,3.132)
  near(traverse(east,5.23,e).h,level[2])
  near(traverse(east.reverse(),level[2],e).h,5.23,.15)
})
test('The two central ramps rise and descend one storey per run through the joint',()=>{
  for(const [q,path] of [[w,[[-55,2],[-5.8,2]]],[e,[[8.5,1],[63.2,1]]]]){
    for(let i=0;i<6;i++){
      const up=traverse(path,level[i],q)
      near(up.h,i<5?level[i+1]:q===w?20.86:20.87,.046)
      near(traverse([...path].reverse(),up.h,q).h,level[i],.03)
    }
  }
})

test('Pereira crossings keep the lower walk, MPAA ramp and stair taps continuous',()=>{
  const foot=[[-25.89,footZ(-25.89)],[8.13,footZ(8.13)],[10.82,37.19]]
  const street=[[flightX,37.59],[flightX,44.39],[-14,44.39],[spanX(43.88),43.88],[spanX(30),30],[-12.65,27.46]]
  const ramp=[[7.185,26.14],[7.185,33.28],[7.185,36.51],[8.38,36.51],[10.82,37.19]]
  const vehicle=[[-.53,46.33],[-.53,37.24],[-.53,29.14],[-.53,18.4]]
  const a=traverse(foot,4.22),b=traverse(street,footY(flightX)),c=traverse(ramp,level[1])
  near(a.h,4.871,.044)
  near(c.h,a.h)
  near(traverse(foot.reverse(),a.h).h,4.22,.042)
  near(traverse(ramp.reverse(),c.h).h,level[1])
  assert.equal(b.steps,14)
  assert.equal(traverse(street.reverse(),b.h).steps,14)
  near(traverse(vehicle,6.62).h,level[2])
  near(traverse(vehicle.reverse(),level[2]).h,6.62,.08)
  const u=spanX(37.36),v=footZ(u),top=at([u,v],spanY(v)),bottom=at([u,v],footY(u))
  assert.equal(tap(top,bottom,3),14)
  assert.equal(tap(bottom,top,3),14)
  for(const x of [u,-.55,3.83]){
    const p=map(x,footZ(x)),h=campus.deck(...p,4)
    near(h,footY(x),.018)
    near(campus.deck(...p,undefined,h+.18),h)
    assert.ok(campus.deck(...p,7)-h>2.64)
  }
})

test('The underpass shoulders and MPAA access stay free of the upper bank',()=>{
  for(const u of [-2.63,-2.29,-.92,.62,2.1,4.97,5.38]){
    for(let v=34.54;v<39.42;v+=.09){
      assert.ok(campus.surface(...map(u,v))<footY(u)+.035)
    }
  }
  for(const u of [6.53,7.21,7.82]){
    for(let v=29.79;v<35.72;v+=.09){
      const p=map(u,v)
      assert.ok(campus.surface(...p)<campus.deck(...p,4.39)-.066)
    }
  }
  for(const [q,a,b] of [[w,-63.1,-8.2],[e,11,65.6]]){
    for(const v of [-25.58,q.south-.47]){
      for(let u=a;u<b;u+=.18)assert.ok(campus.surface(...map(...q.point(u,v)))<level[0]-.044)
    }
  }
})

test('Leaving the lower pavement reaches the bank and abutments, never the roof of the passage',()=>{
  for(const u of [flightX-1.06,flightX+1.06]){
    assert.ok(campus.blockedAt(...map(u,38.09),footY(u)))
    assert.ok(!campus.blockedAt(...map(u,footZ(u)),footY(u)))
  }
  for(const u of [spanX(37.21),-1.92,-.53,4.79]){
    for(const v of [34.96,35.21,35.49,38.69,38.99]){
      const p=map(u,v),h=campus.deck(...p,footY(u))
      near(h,campus.surface(...p))
      near(campus.deck(...p,undefined,h+.19),h)
      assert.ok(campus.deck(...p,7)-h>2.35)
      assert.ok(!campus.blockedAt(...p,h,.22))
    }
    for(const v of [34.45,39.53]){
      const p=map(u,v)
      assert.ok(campus.blockedAt(...p,footY(u)))
      assert.ok(!campus.blockedAt(...p,campus.deck(...p,7)))
    }
  }
})

test('The SSPS directory arrival is on the pedestrian crossing beside the lift',()=>{
  const place=new Guide(campus).get('b-'+sspsId)
  assert.equal(place?.building?.id,sspsId)
  const {x,z}=place.entry
  near(x,472.49,.31)
  near(z,-136.61,.31)
  const y=campus.deck(x,z)
  near(y,6.422)
  const points=[{x,z},at([spanX(43.88),43.88]),at([spanX(30),30]),at([-12.65,27.46])]
  near(walk(points,y).h,7.57,.087)
})

test('Both mesh tiers preserve inclined solar rows, open slots and passage headroom',()=>{
  const original=campus.data.buildings
  campus.data.buildings=[garage]
  const material=new MeshBasicMaterial({side:DoubleSide})
  const group=createBuildings(campus,material,false)
  campus.data.buildings=original
  const model=group.children.find(o=>o.name==='Buildings')
  const ray=new Raycaster()
  for(const [k,geometry] of [model.geometry,model.userData.far].entries()){
    model.geometry=geometry
    assert.ok(geometry.index.count/3<(k?9600:24500))
    function cast([a,b],h,d=-1){
      const [x,z]=map(a,b)
      ray.set(new Vector3(x,h,z),new Vector3(0,d,0))
      return ray.intersectObject(model,false)[0]?.point.y
    }
    for(const [q,u,v,h] of [[w,-44,-15,26.16],[w,-35,-3,26.69],[w,-33,22,26.10],
      [e,50,-18,26.43],[e,18,1,26.36],[e,27,22,26.125],[null,2,-16,26.22],
      [null,.52,3,26.13],[null,2,18,26.41],[w,-37.1,-10.41,21.01],
      [e,52,-10.67,20.73],[e,46,8.77,20.04],[w,-38,8.78,19.1]]){
      near(cast(q?q.point(u,v):[u,v],32),h,.165)
    }
    for(const a of [-13.33,-1,3.75]){
      const p=[a,footZ(a)],low=footY(a),high=campus.deck(...map(...p),7)
      near(cast(p,low+.69),low,.02)
      near(cast(p,high+.57),high,.023)
      assert.ok(cast(p,low+.17,1)-low>2.23)
    }
    for(const [q,u,v,y] of [[w,-69.27,8.5,1.17],[e,34,2,12.8],[w,-33,2,5.72]]){
      const p=q.point(u,v),h=campus.deck(...map(...p),y)
      near(cast(p,h+.62),h,.04)
      assert.ok(cast(p,h+.58,1)-h>2)
    }
  }
})
