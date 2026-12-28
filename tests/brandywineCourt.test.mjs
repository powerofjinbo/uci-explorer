import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [m,p,w,sites,site,ground,garden]=await modules('world/mesh','world/brandywinePlan','world/brandywineCourt',
  'world/surveySites','world/brandywineSite','world/brandywineForecourt','world/brandywineGardenPlan')
const {brandywineLevel:level,brandywineObstacle:blocked,underBrandywine:cut,diningGrid:grid}=site
const pos=(a,b)=>sites.plan(grid,a,b)
const batch=new m.Batch(),film=new m.Batch()
w.brandywineCourt(batch,film)
const mesh=batch.mesh(new MeshBasicMaterial())
function down(a,b,y=18) {
  const [x,z]=pos(a,b)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y
}
const close=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,'got '+a+', expected '+b+' ± '+d)

test('all 31 western stair treads and both landings follow the same profile as the walking surface',()=>{
  let count=0
  for(const {a,end,lo,hi,steps} of p.flights){
    for(let i=0;i<steps;i++){
      const t=a+(end-a)*(i+.5)/steps
      const y=lo+(hi-lo)*(i+1)/steps
      close(level(...pos(t,0)),y)
      close(down(t,0),y)
      assert.equal(blocked(...pos(t,0),y),false)
      assert.equal(blocked(...pos(t,p.stairRight-.1),y),true)
      count++
    }
  }
  assert.equal(count,31)
  for(const [a,b] of ground.landings)close(level(...pos((a+b)/2,0)),down((a+b)/2,0))
  let previous=10.917
  for(let i=0;i<=270;i++){
    const at=pos(-40+i*.064,0)
    const y=level(...at,previous,previous+.241)
    assert.ok(Math.abs(y-previous)<.17)
    assert.ok(!blocked(...at,y))
    previous=y
  }
  close(previous,p.terrace)
})

test('the skewed south steps and east ramp remain traversable without a change of floor',()=>{
  const {left,right,run}=ground.shortFlight
  for(const a of [left+.54,right-.54]){
    for(let i=0;i<3;i++){
      const b=ground.stepLine(a)+(i+.5)*run/3,y=ground.entryStep(i+1)
      close(level(...pos(a,b)),y)
      close(down(a,b),y)
      assert.equal(blocked(...pos(a,b),y),false)
    }
  }
  let previous
  for(let i=0;i<=340;i++){
    const a=-11.73+i*.125,b=p.gardenFront(a)+5.197
    const y=level(...pos(a,b),previous)
    assert.ok(Number.isFinite(y))
    if(previous!==undefined)assert.ok(Math.abs(y-previous)<.076,'ramp at '+a)
    assert.ok(!blocked(...pos(a,b),y))
    previous=y
  }
})

test('both entrance leaves admit a visitor and leave the glazed sidelights solid',()=>{
  for(let depth=-1.061;depth<1.22;depth+=.076) {
    const market=p.onBevel(.078+p.marketDoor-.453,-p.shopSetback-depth)
    const hall=p.hallPoint(p.hallDoor-.451,-depth)
    for(const [a,b] of [market,hall]){
      const at=pos(a,b)
      assert.ok(!blocked(...at,p.diningFloor))
      close(level(...at,p.diningFloor),p.diningFloor,.097)
      close(level(...at,p.terrace),p.terrace)
      assert.ok(level(...at,p.terrace,p.terrace-.1)<11)
    }
  }
  assert.equal(blocked(...pos(...p.shopB),p.diningFloor),true)
  assert.equal(blocked(...pos(...p.onBevel(3.6,-p.shopSetback)),p.diningFloor),true)
  assert.equal(blocked(...pos(...p.hallPoint(p.hallDoor+.523,0)),p.diningFloor),true)
})

test('terrain excavation remains local and never lifts the raw mesh',()=>{
  const n=batch.normals
  for(let i=0;i<n.length;i+=3)close(Math.hypot(n[i],n[i+1],n[i+2]),1)
  for(const {a,b,c} of ground.lowerGrade.faces){
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3
    const y=(a[1]+b[1]+c[1])/3
    close(ground.lowerGrade.level(x,z),y)
    const at=pos(x,z)
    assert.ok(cut(...at,20)<=y-.022)
    assert.equal(cut(...at,7.64),7.64)
  }
  assert.equal(level(102,0),undefined)
  assert.equal(cut(102,0,12.42),12.42)
  assert.equal(blocked(102,0,12.42),false)
})

test('the upper commons connects to the east entries and the stair beside the sloping roof',()=>{
  for(const b of [-2.641,-2.048,-1.556,19.102]){
    const back=b>0?26.6:20.23
    let last=p.terrace,steps=0
    for(let i=0;i<405;i++){
      const a=back+i*.043
      if(a>(b>0?33.061:34.311))break
      const at=pos(a,b),y=level(...at,last,last+.16)
      assert.ok(Number.isFinite(y),'missing grade at '+a+', '+b)
      assert.ok(!blocked(...at,y),'blocked east approach at '+a+', '+b)
      assert.ok(Math.abs(y-last)<.179,'floor skip at '+a+', '+b)
      if(last-y>.107)steps++
      last=y
    }
    assert.equal(steps,b>0?18:16)
  }
  for(const {from,to,y} of p.streetEntries){
    const arm=p.span(from,to)
    const a=(from[0]+to[0])/2-.437*(to[1]-from[1])/arm
    const b=(from[1]+to[1])/2+.437*(to[0]-from[0])/arm
    close(level(...pos(a,b)),y,.083)
    close(down(a,b,y+.5),y,.083)
  }
})

test('the lower terrain has exactly one horizontal face at every west and east stair centre',()=>{
  const numbers=[[-38.757,0],[-29.77,1.237],[21.752,-2.04],[31.777,-2.05],[30.35,19.10],[32.39,19.17]]
  for(const [a,b] of numbers)close(down(a,b),level(...pos(a,b)),.01)
})

test('mulch, boardwalk and seating clear every glazed well in the commons',()=>{
  for(const [a,b] of p.wells){
    for(const [x,z] of p.circle(a,b,.839,11)){
      assert.equal(down(x,z,16.84),undefined)
      assert.ok(blocked(...pos(x,z),p.terrace))
    }
  }
})

test('the winding roof path follows the planted roof and leaves the parapet at pavement level',()=>{
  const line=garden.walkSections
  assert.ok(line.at(-1).distance>84.6&&line.at(-1).distance<85)
  for(const direction of [1,-1]){
    const walk=[...line,{x:p.gardenEast+.13,z:26.97},{x:p.gardenEast+.43,z:26.97}]
    if(direction<0)walk.reverse()
    let previous=direction===1?p.terrace:p.gardenY(p.gardenEast)
    for(const {x,z} of walk){
      const at=pos(x,z),y=level(...at,previous,previous+.17)
      assert.ok(!blocked(...at,y),'blocked at '+x+', '+z)
      assert.ok(Math.abs(y-previous)<.061,'drop at '+x+', '+z+' from '+previous+' to '+y)
      if(x<p.gardenEast-.01){
        close(y,p.gardenY(x)+garden.pathLift,.017)
        // At the two exact end cuts a float32 mesh can round either
        // side of the ray. Probe one centimetre inside each joint.
        const nudge=x===line[0].x?.01:0
        close(down(x+nudge,z+nudge,y+.12),y,.007)
      }
      previous=y
    }
  }
  for(const {x,z} of garden.gardenSeats)assert.ok(blocked(...pos(x,z),p.gardenY(x)))
})

test('the south cross stair has an unobstructed landing and twelve real nosings',()=>{
  const {left,right,start,last,steps}=garden.gardenStair
  const x=(left+right)/2
  let y=p.terrace,n=0
  for(let i=0;i<=126;i++) {
    const z=start-.211+.04*i,at=pos(x,z),h=level(...at,y,y+.17)
    assert.ok(!blocked(...at,h),'blocked at stair '+z)
    assert.ok(Math.abs(y-h)<.17)
    if(z>start&&z<last)assert.ok(blocked(...pos(left+.083,z),h))
    if(y-h>.116)n++
    y=h
  }
  assert.equal(n,steps)
  for(let i=0;i<steps-1;i++){
    const z=(garden.riserB(i)+garden.riserB(i+1))/2
    close(down(x,z),garden.treadY(i+1))
  }
})

test('the curved entry beds and east tree wells receive their planting on actual grade',async()=>{
  const [planting,approach,plaza]=await modules('world/brandywinePlants','world/brandywineApproach','world/plazaSite')
  const plants=[]
  planting.brandywinePlants(plants)
  const roses=plants.filter(s=>s.flower)
  assert.ok(roses.length>=6)
  for(const s of plants) {
    assert.ok(Number.isFinite(s.base+s.x+s.z+s.w+s.d+s.top))
    assert.ok(s.top>0&&s.top<1.1)
    const [a,b]=sites.metric(grid,s.x,s.z)
    if(s.flower){
      close(ground.lowerGrade.level(a,b),s.base)
      assert.ok(ground.stairBeds.some(p=>plaza.includes(p,a,b)))
    }
    if(s.base>15.4)assert.ok(p.wells.every(([x,z])=>Math.hypot(x-a,z-b)>p.wellEdge+.4*s.w))
    if(a>p.brow&&a<p.gardenEast&&b>p.gardenBack(a)&&b<p.gardenFront(a)&&s.base>12.2)
      assert.equal(garden.gardenPavers.level(a,b),undefined)
  }
  for(const [i,[x,z]] of [[370.52,64.04],[369.18,70.17],[369.43,75.21],[365.06,75.32],
    [372.69,40.78],[377.67,43.69]].entries()){
    const [a,b]=sites.metric(grid,x,z)
    assert.ok(plaza.includes(approach.eastBeds[i],a,b),'tree well '+i)
    const y=ground.lowerGrade.level(a,b)
    close(down(a,b,y+.056),y)
  }
  for(const a of [-40,-37,-35,-34.6,-33,-30,-28,-24,-18.4]){
    const y=level(...pos(a,45.556))
    assert.ok(y>10.41&&y<10.68)
    close(down(a,45.556,y+.05),y)
  }
})

test('the narrow east stair works in both directions beside four separate filter beds',async()=>{
  const [{filters,filterBeds,recess,stairEdge},plants,plaza]=await modules(
    'world/brandywineCascade','world/brandywinePlants','world/plazaSite')
  close(stairEdge,-3.147)
  close(p.eastPorch[1]-stairEdge,2.0784,.001)
  for(const v of [-2.684,-2.039,-1.583]){
    let y=13.132,n=0
    for(let i=0;i<=397;i++){
      const u=35.902-i*.038,pt=pos(u,v)
      const h=level(...pt,y,y+.175)
      assert.ok(Number.isFinite(h)&&Math.abs(h-y)<.17)
      assert.equal(blocked(...pt,h),false)
      if(h>y+.105)n++
      y=h
    }
    assert.equal(n,16)
    close(y,p.terrace)
  }
  // The high centre and low apron straddle a retaining wall which
  // was hidden by the old full-width flight.
  for(const [a,b,y] of [[25.891,-2.038,14.794],[35.104,-2.032,13.132],[28.497,-13.991,12.762]]){
    const grade=level(...pos(a,b))
    close(grade,y,.102)
    close(down(a,b,grade+.086),grade)
  }
  assert.equal(filterBeds.length,4)
  const list=[]
  plants.brandywinePlants(list)
  for(const ring of [...filterBeds,recess]){
    let count=0
    for(const bush of list){
      const [u,v]=sites.metric(grid,bush.x,bush.z)
      if(!plaza.includes(ring,u,v))continue
      count++
      close(bush.base,ground.lowerGrade.level(u,v))
      assert.ok(bush.base<15&&bush.top<1)
    }
    assert.ok(count>1)
  }
  for(const {u,v,h} of filters.slice(1,-1)){
    for(let i=0;i<4;i++){
      const a=(u[i]+u[i+1])/2
      close(level(...pos(a,v)),h[i])
      close(down(a,v,h[i]+.046),h[i])
      assert.ok(blocked(...pos(a,v),h[i]))
      // The wall has a physical upward-facing cap above its soil.
      const coping=down(u[i+1],v,h[i]+.22)
      close(coping,h[i]+.164,.012)
    }
  }
})
