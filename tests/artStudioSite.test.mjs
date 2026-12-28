import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'
const [{Campus},{Batch,MOWN,BRICK,MULCH},{Inscriptions},grid,p,grade,site,{artStudioCourt},{artStudioPlants},{artStudio}]=await modules(
  'world/campus','world/mesh','world/craft','world/surveySites','world/artStudioPlan','world/artStudioGrade',
  'world/artStudioSite','world/artStudioCourt','world/artStudioGarden','world/artStudio')
const at=(u,v)=>grid.plan(grid.artStudioGrid,u,v)
const {studioField:field,artStudioLevel:level,underArtStudio:under,artStudioObstacle:blocked}=site
const close=(a,b,t=.003)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
const paving=new Batch(),seats=[]
artStudioCourt(paving,seats)
const fixture=new Batch()
artStudio(fixture,new Inscriptions())
const material=new MeshBasicMaterial()
const court=paving.mesh(material),structure=fixture.mesh(material)
function down(mesh,u,v,y){
  const [x,z]=at(u,v)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]?.point.y
}

test('the low colonnade, west path and 720 approaches stay open on the campus map',()=>{
  const world=createCampus(Campus)
  for(const [u,v] of [[-24,-20],[-23,6.9],[-17,8.351],[-2.082,13.421],[0,1.63],[5.99,8.812],[13.39,7.293],
    [9,-10.63],[14.029,-12.442],[18.84,18.192],[20.78,20.126],[36.31,-6.477],[-4.55,18.63]]){
    const [x,z]=at(u,v)
    assert.ok(world.free(x,z,.234),'blocked on campus at '+[u,v])
    assert.ok(Number.isFinite(level(x,z)),'missing grade at '+[u,v])
  }
  for(const [u,v] of [[p.eastPier,p.middleRow],[p.southPier,p.southRow],[-9,-6],[25,-6],[41.89,-22.3]]){
    assert.equal(world.free(...at(u,v),.242),false)
  }
})

test('rendered risers, covered landings and upper doors follow the same walker height',()=>{
  for(const flight of [p.stair,p.rearFlight]){
    const {left,right,base,foot,going,count}=flight
    const u=(left+right)/2
    let y=base
    for(let k=0;k<count;k++){
      const v=foot-going*(k+.5),next=level(...at(u,v),y)
      close(next,base+(k+1)*(p.landing-base)/count)
      close(down(structure,u,v,next+.327),next)
      assert.equal(blocked(...at(u,v),next),false)
      y=next
    }
    close(level(...at(u,foot-going*count-.229),y),p.landing)
  }
  const corner=at(.613,7.409)
  close(level(...corner,p.landing),p.landing)
  close(level(...corner,p.floor),field.level(.613,7.409))
  close(level(...corner,undefined,2.29),field.level(.613,7.409))
  assert.equal(blocked(...at(1.419,7.88),p.floor),false)
  assert.equal(blocked(...at(1.419,7.88),p.landing),true)
  assert.equal(blocked(...at(.36,4.775),p.floor),false)
  assert.equal(blocked(...at(.36,4.775),p.landing),true)
  for(const [u,v,y] of [[19.371,17.159,p.floor],[-17.157,-21.32,p.floor],[-1.911,3.813,p.floor],
    [33.659,-5.959,-1.272],[-4.559,p.stair.foot+.018,p.stair.base],[-4.656,9.47,p.landing]])
    close(level(...at(u,v)),y,.008)
})

test('three side steps and their parallel slope meet the lower court under the bridge',()=>{
  const {rampX,rampZ,rampEnd,rampHeight,westSteps:q,lowerSteps:t}=grade
  for(let k=0;k<q.n;k++){
    const x=q.x+(k+.5)*(q.to-q.x)/q.n
    const h=q.high+(q.low-q.high)*(k+1)/q.n
    close(level(...at(x,8.466)),h)
    close(down(court,x,8.466,h+.243),h)
  }
  for(let i=0;i<=20;i++){
    const x=rampX+(rampEnd-rampX)*i/20,z=rampZ+.65
    close(level(...at(x,z)),rampHeight(x),.003)
    close(down(court,x,z,.14),rampHeight(x))
  }
  for(let i=0;i<t.n;i++){
    const x=(t.l+t.r)/2,z=t.v+(t.to-t.v)*(i+.5)/t.n
    const y=t.low+(t.high-t.low)*(i+1)/t.n
    close(level(...at(x,z),y-.152),y)
    close(down(court,x,z,y+.207),y)
  }
})

test('the two inherited boundary profiles are continuous and the terrain only cuts down',()=>{
  for(let u=grade.west+.01;u<39.6;u+=.076)close(level(...at(u,grade.south)),grade.southY(u),.003)
  for(let v=grade.north+.01;v<grade.south;v+=.076)close(level(...at(grade.west,v)),grade.westY(v),.004)
  for(const face of field.faces){
    const {a,b,c}=face,u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3
    close(field.level(u,v),h,.0001)
    const [x,z]=at(u,v)
    assert.ok(under(x,z,5)<h-.025)
    assert.equal(under(x,z,-14),-14)
    // Check the interpolated one-metre terrain, including triangles
    // straddling two stair treads, against the visible paving surface.
    const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j
    const y=(u,v)=>under(i+u,j+v,8)
    const raw=f+g<1?y(0,0)*(1-f-g)+y(1,0)*f+y(0,1)*g:y(1,1)*(f+g-1)+y(0,1)*(1-f)+y(1,0)*(1-g)
    assert.ok(raw<h-.022,'terrain pierces at '+[u,v,raw,h])
  }
  for(const [u,v] of [[-34,4],[10,25],[18,-33],[41,3],[100,100]]){
    assert.equal(level(...at(u,v)),undefined)
    assert.equal(under(...at(u,v),4),4)
  }
})

test('all fifteen seat anchors, bicycle stands and planted edges sit at measured grades',()=>{
  assert.equal(seats.length,15)
  assert.ok(paving.pos.every(Number.isFinite))
  for(const value of [MOWN,BRICK,MULCH])assert.ok(paving.surface.includes(value))
  for(const {x,y,z,yaw} of seats){
    assert.ok(Number.isFinite(yaw))
    close(level(x,z,p.floor),y,.066)
  }
  for(const [u,v] of site.studioTables)assert.equal(blocked(...at(u,v),p.floor),true)
  const plants=[]
  artStudioPlants(plants)
  assert.ok(plants.length>125)
  for(const {x,z,base} of plants){
    assert.ok(Number.isFinite(base))
    close(level(x,z,base),base)
  }
})
