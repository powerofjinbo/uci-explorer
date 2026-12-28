import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,m,eh,quad,offices,aud,stairs,core,{rockwellLevel,rockwellObstacle,
  underRockwell,rockwellField:field},{rockwellCourt}]=await modules(
  'world/surveySites','world/mesh','world/ehSite','world/engineeringSite','world/rockwellPlan',
  'world/rockwellAuditoriumPlan','world/rockwellStairPlan','world/rockwellCoreGrade',
  'world/rockwellSite','world/rockwellCourt',
)
const {plan,metric,rockwellGrid,ehGrid}=sites
const point=(u,v)=>plan(rockwellGrid,u,v)
const height=(u,v,previous,ceiling)=>rockwellLevel(...point(u,v),previous,ceiling)
const blocked=(u,v,y)=>rockwellObstacle(...point(u,v),y)
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b)
const courtyard=new m.Batch()
rockwellCourt(courtyard)
const mesh=courtyard.mesh(new MeshBasicMaterial())
const down=new Vector3(0,-1,0)
function visible(x,z,grade){
  const ray=new Raycaster(new Vector3(x,grade+.002,z),down,0,.006)
  const hit=ray.intersectObject(mesh,false)[0]
  assert.ok(hit,'no paving at '+[x,grade,z])
  close(hit.point.y,grade,.0001)
}

test('the paved triangles and all the planting slopes carry walkers at the rendered level',()=>{
  assert.ok(courtyard.pos.every(Number.isFinite))
  const ns=courtyard.normals
  for(let i=0;i<ns.length;i+=3)assert.ok(Math.hypot(ns[i],ns[i+1],ns[i+2])>.99)
  for(const m0 of [m.TILES,m.MULCH,m.SAIL,m.PERFORATED_STEEL,m.EXPOSED,m.ASPHALT])
    assert.ok(courtyard.surface.includes(m0))
  let area=0
  for(const {a,b,c,det,finish} of field.faces){
    const [u,y,v]=a.map((x,i)=>(x+b[i]+c[i])/3),[x,z]=point(u,v)
    area-=det*.5
    if(finish!=='earth'){
      const dx=((b[1]-a[1])*(c[2]-a[2])-(c[1]-a[1])*(b[2]-a[2]))/det
      const dz=((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/det
      assert.ok(Math.hypot(dx,dz)<.269,'excessive crossfall '+[u,v])
    }
    close(field.level(u,v),y)
    visible(x,z,y)
    assert.equal(eh.ehTop(...metric(ehGrid,x,z)),undefined)
    assert.equal(quad.quadTop(...metric(sites.engineeringGrid,x,z)),undefined)
    if(stairs.stairLevel(u,v)===undefined)close(rockwellLevel(x,z),y)
  }
  assert.ok(area>1600&&area<1700)
  for(const [x,z] of [[0,0],[-41,19],[28,11],[-17,-12],[-4,28],core.atAud(0,0)])
    assert.equal(height(x,z),undefined)
  assert.equal(rockwellLevel(0,0),undefined)
  assert.equal(rockwellObstacle(0,0,12),false)
  assert.equal(underRockwell(0,0,19),19)
})

test('both sets of public doors and the low stage door meet their walks at the correct heights',()=>{
  for(const x of offices.groundDoors){
    for(const z of [offices.recess-offices.doorSet+.001,offices.recess+.001,3.76]){
      close(height(x,z),offices.floor,.031)
      assert.equal(blocked(x,z,offices.floor),false)
    }
  }
  for(let j=0;j<4;j++){
    const w=aud.bigBay+(j+.5)*aud.doorModule/2
    for(const x of [aud.doorPlane+.002,aud.lobby+.009]){
      const p=core.atAud(x,w)
      close(height(...p),aud.audFloor,.034)
      assert.equal(blocked(...p,aud.audFloor),false)
    }
  }
  for(const [x,y] of [[-8.154,aud.stageFloor],[9.974,12.458]]){
    const p=core.atAud(x,aud.brickWidth(x)+.011)
    close(height(...p),y,.043)
    assert.equal(blocked(...p,y),false)
  }
  assert.equal(blocked(-27,20.19,10.31),true)
  assert.equal(blocked(-16,22.76,11.1),true)
})

test('the three flights and plaza land directly on the existing Engineering Hall paving',()=>{
  for(let i=0;i<804;i++){
    const v=-22.1+i*.07
    const x=v<.126?40.32:eh.ehWalk+3.318
    const y=eh.ehTop(x-.001,v)
    assert.ok(Number.isFinite(y))
    close(rockwellLevel(...plan(ehGrid,x+.001,v)),y,.002)
    assert.equal(rockwellLevel(...plan(ehGrid,x-.001,v)),undefined)
  }
  for(const [a,b,low,high,n] of eh.eastRise)for(let i=0;i<n;i++){
    const v=a+(b-a)*(i+.5)/n,expected=low+(high-low)*(i+1)/n
    for(const u of [40.327,41.447,42.411]){
      const [x,z]=plan(ehGrid,u,v)
      close(rockwellLevel(x,z),expected)
      visible(x,z,expected)
    }
  }
})

test('the exterior stair is traversable in both directions including the stacked turn',()=>{
  let previous=height(6.93,8.113)
  const route=[]
  for(const [x,z,a,length,,lo,hi,n] of stairs.treadRise){
    for(let i=0;i<n;i++){
      const u=x+Math.cos(a)*length*(i+.5)/n,v=z+Math.sin(a)*length*(i+.5)/n
      const expected=lo+(hi-lo)*(i+1)/n
      close(height(u,v,previous),expected)
      assert.ok(Math.abs(previous-expected)<.221)
      assert.equal(blocked(u,v,previous),false)
      route.push([u,v,expected])
      previous=expected
    }
  }
  for(const [u,v,y] of route.reverse()){
    close(height(u,v,previous),y)
    assert.equal(blocked(u,v,previous),false)
    previous=y
  }
  for(const [x,z] of [[16.124,7.342],[16.124,6.351],[16.124,5.752],[16.124,4.813]]){
    close(height(x,z,stairs.stepMid),stairs.stepMid)
    assert.equal(blocked(x,z,stairs.stepMid),false)
  }
  close(height(16.08,4.679,stairs.stepOut),stairs.stepOut)
  close(height(16.08,4.679,undefined,18),stairs.stepMid)
  close(height(20.127,6.502,12.55),field.level(20.127,6.502))
  assert.equal(blocked(19.421,8.173,12.584),true)
  assert.equal(blocked(19.421,8.173,18.52),false)
  assert.equal(blocked(16.82,5.786,21.09),true)
  assert.equal(blocked(21.711,6.761,18.993),true)
})

test('eight narrow rear treads climb from the back alley to the upper bicycle court',()=>{
  const [a,b,c,d,lo,hi,n]=core.backSteps
  const x=(a+b)/2
  close(height(x,c-.031),lo)
  close(height(x,d+.031),hi)
  for(let i=0;i<n;i++){
    const v=c+(d-c)*(i+.5)/n,h=lo+(hi-lo)*(i+1)/n
    close(height(x,v),h)
    assert.equal(blocked(x,v,h),false)
    visible(...point(x,v),h)
  }
})

test('centimetre terrain posts stay below the court along the campus mesh diagonal',()=>{
  const at=(x,z)=>Math.round(underRockwell(x,z,31)*100)*.01
  let seen=0
  for(let u=-40.5;u<27;u+=.1543)for(let v=-10.686;v<25.21;v+=.1447){
    const y=field.level(u,v)
    if(y===undefined)continue
    const [x,z]=point(u,v),i=Math.floor(x),j=Math.floor(z),r=x-i,t=z-j
    const q=r+t<=1?at(i,j)*(1-r-t)+at(i+1,j)*r+at(i,j+1)*t:
      at(i+1,j+1)*(r+t-1)+at(i,j+1)*(1-r)+at(i+1,j)*(1-t)
    assert.ok(q<=y-.0239,[u,v,q,y].join(','))
    seen++
  }
  assert.ok(seen>73000)
})
