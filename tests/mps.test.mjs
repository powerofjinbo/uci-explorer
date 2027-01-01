import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCampus,modules} from './load.mjs'

const [{Campus},{mpsGrid,plan,metric},{Walkway},parking]=await modules(
  'world/campus','world/surveySites','sim/walkway','world/mpsPlan'
)
const {mpsId,stairs,levels,landing,atStair,arc,polar}=parking
const campus=createCampus(Campus),building=campus.byId.get(mpsId)
const walkway=new Walkway(campus,[],[],[])
const map=(x,z)=>plan(mpsGrid,x,z)
function at([a,b],y){
  const [x,z]=map(a,b)
  return {x,z,y}
}
function near(a,b,t=.001){
  assert.ok(Math.abs(a-b)<t,`${a} should be within ${t} of ${b}`)
}
function walk(points,h){
  let risers=0
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.063))
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=campus.deck(x,z,h)
      const p=metric(mpsGrid,x,z),q=polar(...p)
      const label=`at ${[x,z,y,...p,...q].map(v=>v.toFixed(3)).join(', ')}`
      assert.ok(campus.free(x,z,.535),`wall ${label}`)
      assert.ok(walkway.free(x,z,.337),`furniture ${label}`)
      assert.ok(!campus.blockedAt(x,z,y,.308),`barrier ${label}`)
      assert.ok(campus.surface(x,z)<y+.034,`ground ${campus.surface(x,z)} ${label}`)
      assert.ok(Math.abs(y-h)<.225,`jump from ${h} ${label}`)
      if(Math.abs(y-h)>.131)risers++
      h=y
    }
  }
  return {h,risers}
}
const traverse=(points,h)=>walk(points.map(p=>at(p)),h)

test('MPS registers five storeys in the curved shell',()=>{
  assert.equal(building.levels,5)
  near(building.base,-8.556)
  near(building.base+building.h,6.814)
  for(const h of levels)near(campus.deck(...map(3.56,17.12),undefined,h+.245),h,.259)
})
for(const [index,s] of stairs.entries()){
  const point=(p,t)=>atStair(s,p,t)
  const trip=[]
  for(let i=0;i<4;i++){
    trip.push(point(1,-1.12),point(1,4.36),point(s.width-1,4.36),point(s.width-1,-1.12))
  }
  test(`MPS tower ${index+1} keeps all 80 treads and both landings walkable in either direction`,()=>{
    const up=traverse(trip,landing(s,0))
    assert.equal(up.risers,80)
    near(up.h,landing(s,4),.18)
    const down=traverse([...trip].reverse(),up.h)
    assert.equal(down.risers,80)
    near(down.h,landing(s,0))
    assert.ok(!campus.free(...map(...point(s.width*.5,2)),.2))
    assert.ok(campus.blockedAt(...map(...point(1,0)),landing(s,4)))
    assert.ok(campus.blockedAt(...map(...point(s.width-1,0)),landing(s,0)))
  })
  test(`MPS tower ${index+1} retains intermediate turns when tapping the same spot on another storey`,()=>{
    for(const [i,j] of [[0,4],[4,0],[1,2],[3,1]]){
      const a=at(point(1,-1.17),landing(s,i)),b=at(point(1,-1.17),landing(s,j))
      const route=walkway.route(a,b)
      assert.ok(route?.length>=4,`${i} to ${j}`)
      const end=walk([a,...route],a.y)
      near(end.h,b.y,.166)
      assert.equal(end.risers,Math.abs(j-i)*20)
    }
  })
}
test('MPS return ramps connect split decks through the open top level',()=>{
  const route=[[9,1],[55,1],[55,-18],[9,-18]].map(([u,v])=>arc(u,v))
  for(let i=0;i<4;i++){
    const up=traverse(route,levels[i])
    assert.equal(up.risers,0)
    near(up.h,levels[i+1],.298)
    const down=traverse([...route].reverse(),up.h)
    near(down.h,levels[i])
    assert.equal(down.risers,0)
  }
})

test('MPS bridge climbs from the third floor, then curves down to the Arts Plaza',()=>{
  const b=campus.bridges.find(b=>b.id===155705065)
  assert.ok(b.len>74)
  const points=[]
  for(let i=0;i<b.p.length;i+=2)points.push({x:b.p[i],z:b.p[i+1]})
  near(b.height(0),levels[2])
  near(b.height(b.len),-.362)
  const up=walk([at([-5.44,26.73]),...points,at([12.97,102.535])],levels[2])
  near(up.h,-.38,.066)
  near(walk([at([12.97,102.535]),...points.reverse(),at([-5.44,26.73])],up.h).h,levels[2])
  for(const z of [57.82,65.39,73.657]){
    const p=[[-12.87,z],[-5.903,z],[.416,z]]
    const street=traverse(p,campus.ground(...map(...p[0])))
    near(street.h,-3.238,.243)
    near(traverse([...p].reverse(),street.h).h,-3.33,.231)
    near(campus.deck(...map(-5.976,z),1.814),z===57.82?1.607:1.93,.104)
  }
})

test('MPS garden and second-storey gallery stay under the level 3 bridge landing',()=>{
  const garden=[[-5.4,26.7],[-5.4,36.6],[-9.3,38.8]]
  const gallery=[[-5.4,26.7],[-5.4,34.2],[-8.64,36.799],[-26.96,55.91]]
  for(const [points,y] of [[garden,levels[0]],[gallery,levels[1]]]){
    const there=traverse(points,y)
    near(there.h,y,.075)
    near(traverse([...points].reverse(),there.h).h,y)
  }
})
