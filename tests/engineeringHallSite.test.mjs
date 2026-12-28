import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,site,bounds,plan,{engineeringHall},{engineeringCourt},{flight},
  {Inscriptions},{Batch},{engineeringBeds,engineeringTrees},{underDeck}]=await modules(
    'world/campus','world/surveySites','world/engineeringHallSite','world/engineeringHallBounds',
    'world/engineeringHallPlan','world/engineeringHall','world/ehCourt','world/plazas',
    'world/craft','world/mesh','world/engineeringBeds','world/terraces')
const {ehGrid:grid}=sites
const world=createCampus(Campus)
const point=(u,v)=>sites.plan(grid,u,v)
const level=(u,v,h)=>world.deck(...point(u,v),h)
const building=(u,v,r=.02)=>world.obstacle(...point(u,v),r)?.building?.c
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`)
const rendered=new Batch()
engineeringHall(rendered,new Inscriptions(),new Batch())
engineeringCourt(rendered,flight)
const model=rendered.mesh(new MeshBasicMaterial())
function surface(u,v,y){
  const [x,z]=point(u,v),ray=new Raycaster(new Vector3(x,y+.101,z),new Vector3(0,-1,0),0,.202)
  const hit=ray.intersectObject(model,false)[0]
  assert.ok(hit,`no tread at ${u},${v},${y}`)
  close(hit.point.y,y,.015)
}

function walk(route,start,maxStep=.191,spacing=.067){
  let h=start??level(...route[0])
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i],n=Math.ceil(Math.hypot(c-a,d-b)/spacing)
    for(let j=1;j<=n;j++){
      const u=a+(c-a)*j/n,v=b+(d-b)*j/n,[x,z]=point(u,v)
      const y=world.deck(x,z,h)
      assert.ok(world.free(x,z,.47)&&!world.blockedAt(x,z,y,.239),`blocked at ${u},${v},${h}`)
      assert.ok(Math.abs(y-h)<=maxStep,`jump ${h} to ${y} at ${u},${v}`)
      h=y
    }
  }
  return h
}

test('the two door pairs face the brick forecourt and the slot clears the curtain wall',()=>{
  const s=sites.surveys['308']
  assert.equal(s.top,plan.crown.rim)
  for(const corner of [[6.41,-20.05],[6.41,-18.95],[8.72,-18.95]])
    assert.ok(s.outline.some(([u,v])=>u===corner[0]&&v===corner[1]))
  assert.equal(building(7.31,-19.684),undefined)
  assert.equal(building(7.31,-18.874),'308')
  for(const v of [-14.76,-18.02]){
    assert.equal(building(19.41,v),'308')
    assert.equal(building(19.57,v),undefined)
    const h=walk([[27,v],[20.064,v]],undefined,.013)
    close(h,plan.floors[0],.038)
    surface(20.064,v,h)
  }
  assert.equal(building(19.62,-16.14),'308')
  assert.equal(building(29,-7),'308')
})

test('the opening follows the masonry arc, its door jambs and both legs of the portal',()=>{
  for(const u of [15.9,17.817,26.5,29.24,31.2,33.4]){
    assert.equal(building(u,plan.greyFace(u)+.12),'308')
    assert.equal(building(u,plan.greyFace(u)-.09),undefined)
  }
  assert.equal(building(20,-2,.27),undefined)
  assert.equal(building(20,-.756),'308')
  const route=[[35.06,-4.58],[30.13,-4.89],[24,-4.51],[20,-3.5],[15,-2.4],[6.7,0],[3.49,3.09],[1.81,3.75]]
  const h=walk(route,undefined,.015)
  close(h,10.885,.004)
  walk([...route].reverse(),h,.015)
  for(const [u,v] of route)surface(u,v,level(u,v))
  assert.equal(building(4.145,6.091),'308')
})

test('a planted divider separates the sloping walk from all fourteen street treads',()=>{
  const route=[[34.835,-1.386],[34.45,-.473],[33.764,.254],[33.764,31.581],[38.26,31.581]]
  walk(route,undefined,.014)
  walk([...route].reverse(),undefined,.014)
  for(const [v,h] of [[3,10.721],[9.77,11.281],[19.75,12.023],[25,12.351],[28.82,12.663]]){
    close(level(33.764,v),h,.003)
    surface(33.764,v,h)
    assert.equal(building(32.216,v),'308')
    assert.equal(building(35.1,v),'308')
  }
  for(const [a,b,lo,hi,n] of site.eastRise){
    for(let j=0;j<n;j++){
      const z=a+(b-a)*(j+.5)/n,y=lo+(hi-lo)*(j+1)/n
      close(level(38.3,z),y)
      surface(38.3,z,y)
    }
  }
  walk([[38.3,-1],[38.3,34.09]])
  for(const t of engineeringTrees.slice(-5)){
    const [u,v]=sites.metric(grid,t[0],t[1])
    assert.ok(u>34.66&&u<36.29&&v>.7&&v<30.11)
    assert.ok(site.planterY.some(y=>Math.abs(level(u,v)-y)<.001))
  }
  const plants=[]
  engineeringBeds(plants,()=>.46)
  for(const p of plants){
    const [u,v]=sites.metric(grid,p.x,p.z)
    if(v>.55&&v<30.33&&u>29.71&&u<36.46)assert.ok(u>34.55||u>32.35&&u<33&&p.base>13.5)
  }
})

test('the court canopy reaches its 12.51 m threshold from the upper walk and the lower treads',()=>{
  const high=[[-25.775,4.4],[-24.12,3.8],[-22.37,2.79],[-19.056,2.293]]
  close(walk(high,undefined,.01),12.51)
  close(walk([[-19.056,7.027],[-19.056,2.293]]),12.51)
  for(const v of [2.213,4.64,5.57,5.782,6.02,6.365,6.921])surface(-19.056,v,level(-19.056,v))
  assert.equal(building(-19.056,1.611),'308')
})

test('both terrace staircases meet the 321 crossing without walking through a brick cheek',()=>{
  const route=[[30.89,38.63],[30.89,30.777],[26.272,30.777],[26.272,36.685],[12.82,36.685]]
  const h=walk(route)
  walk([...route].reverse(),h)
  for(const [u,v] of [[32.14,30.17],[27.54,37.635],[29.72,35.722],[31.93,35.634],[18.3,37.64]])
    assert.equal(building(u,v),'308')
  const {eastFlight:e,southFlight:s,terrace:t}=plan
  assert.equal(e.from,t.edge)
  assert.equal(s.from,t.west)
  for(const v of [35.91,36.78,37.17]){
    close(level(s.to-.005,v),s.low,.001)
    close(level(s.from+.005,v),t.deck)
  }
  for(const u of [29.98,30.517,31.544]){
    close(level(u,e.to+.005),e.low,.001)
    close(level(u,e.from-.005),t.deck)
  }
  for(const [n,y,p] of [[17,e.low,k=>[30.89,e.to+(e.from-e.to)*k]],[15,s.low,k=>[s.to+(s.from-s.to)*k,36.685]]]){
    surface(...p(1-.001),t.deck)
    surface(...p(1+.001),t.deck)
    close(level(...p(0-.001)),y,.008)
    for(let i=0;i<n;i++){
      const [u,v]=p((i+.5)/n),h=y+(15.85-y)*(i+1)/n
      close(level(u,v),h)
      surface(u,v,h)
    }
  }
  surface(26.272,36.685,15.85)
})

test('the rotated steel exit stair takes the correct landing up and down five storeys',()=>{
  const xy=bounds.steelPlan,at=(x,z)=>xy(x,z)
  const route=[at(2.58,2.427)]
  const path=[at(2.58,5.33),route[0]]
  let h=walk(path)
  close(h,plan.exitStair.floors[0])
  for(const z of [2.47,2.93,3.49,4.08])surface(...at(2.58,z),level(...at(2.58,z),h))
  for(const target of plan.exitStair.floors.slice(1)){
    const run=[route.at(-1),at(2.58,.938),at(-2.551,.938),at(-2.551,-.953),at(2.58,-.953)]
    h=walk(run,h,.195,.046)
    close(h,target)
    surface(...run.at(-1),h)
    route.push(...run.slice(1))
  }
  h=walk([...route].reverse(),h,.195,.046)
  close(h,plan.exitStair.floors[0])
  close(walk([...path].reverse(),h),level(...path[0]))
  assert.equal(building(...at(0,0)),'308')
  const [x,z]=point(...at(2.58,-.953))
  close(world.deck(x,z,undefined,16.2),15.71)
  close(world.deck(x,z,29.12,24.82),24.6)
})

test('each control triangle retains terrain clearance and a rotated deck boundary stays upstairs',()=>{
  // Sample just the terrain posts supporting the hall. The two triangle
  // diagonals and centimetre rounding match Campus.surface.
  const posts=new Map()
  const y=(x,z)=>{
    const k=x*8192+z
    if(!posts.has(k))posts.set(k,Math.round(100*underDeck(x,z,world.ground(x,z)))/100)
    return posts.get(k)
  }
  for(const {a,b,c} of site.hallGrade.faces){
    const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3
    const [x,z]=point(u,v),i=Math.floor(x),j=Math.floor(z),p=x-i,q=z-j
    const terrain=p+q<=1?y(i,j)*(1-p-q)+y(i+1,j)*p+y(i,j+1)*q:
      y(i+1,j+1)*(p+q-1)+y(i,j+1)*(1-p)+y(i+1,j)*(1-q)
    assert.ok(terrain<h-.014,`terrain ${terrain} near paving ${h} at ${u},${v}`)
    close(level(u,v,h),h,.012)
  }
  for(const u of [24,32.2])for(const v of [27.6,28,30.4,31.2])
    close(level(u,v),plan.terrace.deck)
})
