import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [m,p,w,sites,site,ground]=await modules('world/mesh','world/brandywinePlan','world/brandywineCourt',
  'world/surveySites','world/brandywineSite','world/brandywineForecourt')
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
    const hall=[p.pierEnd[0]+p.hallDoor-.451,p.pierEnd[1]-depth]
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
  assert.equal(blocked(...pos(p.pierEnd[0]+p.hallDoor+.523,p.pierEnd[1]),p.diningFloor),true)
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
