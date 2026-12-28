import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [sites,mesh,{Inscriptions},{iseb},n,site,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/iseb','world/isebPlan','world/isebSite','world/campus')
const {isebGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch(),words=new Inscriptions()
iseb(solid,words,film)
iseb(distant)
const opaque=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(opaque),far=distant.mesh(opaque),glazing=film.mesh(new MeshBasicMaterial())
function close(a,b,tol=.006){
  assert.ok(Math.abs(a-b)<tol,a+' vs '+b+' ± '+tol)
}
function ray(m,u,v,y,[a,h,b],limit=Infinity){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d,0,limit).intersectObject(m,false)[0]
}
const roof=(m,u,v,top=50)=>ray(m,u,v,top,[0,-1,0])?.point.y
const material=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('surveyed west screen reveals, exposed underside and four piers survive distance changes',()=>{
  for(const m of [near,far])for(let j=0;j<4;j++){
    const v=n.foldStart+j*n.pitch
    for(const t of [.099,.484,.795]){
      const hit=ray(m,n.fold-2,v+t*n.pitch,25,[1,0,0])
      close(hit.distance,2+n.foldDepth*t)
      assert.equal(material(hit),mesh.SANDSTONE)
      const soffit=ray(m,n.fold+n.foldDepth*(t+.06),v+t*n.pitch,16,[0,1,0])
      close(soffit.point.y,18.623)
      assert.ok(soffit.face.normal.y<-.99)
    }
    const pier=ray(m,n.fold-1,v+.29*n.pitch,15.83,[1,0,0])
    close(pier.distance,n.west-2.354-.257-n.fold+1)
  }
})

test('the two office escape roofs have flat landings either side of a 2.03 m rake',()=>{
  for(const m of [near,far])for(const [start,z,dir] of [[-.074,-19.905,1],[33.52,-16.744,-1]]){
    for(const [x,y] of [[.613,37.158],[1.716,37.158],[3.4785,38.1745],[4.882,39.03],[5.203,39.191]]){
      close(roof(m,start+dir*x,z),y,.014)
    }
  }
  for(const m of [near,far])close(roof(m,-42.62,15.427),40.064)
})

test('six staggered two-sided panes leave an open gap above each west stair flight',()=>{
  for(const [v,rise] of [[.784,0],[1.969,.341],[2.87,.834],[3.77,1.322],[4.58,1.81],[5.83,2.1335]]){
    const y=n.levels[2]+rise
    for(const sign of [-1,1]){
      const hit=(m,h)=>ray(m,n.stairFront-.047-sign*.361,n.lastFold+v,h,[sign,0,0],.5)
      close(hit(glazing,y+.737).distance,.361)
      close(hit(far,y+.737).distance,.361)
      assert.equal(hit(glazing,y+3.501),undefined)
      assert.equal(hit(far,y+3.501),undefined)
      assert.equal(hit(glazing,y-1.981),undefined)
    }
  }
})

test('escape landings connect via cast steps with a continuous soffit',()=>{
  for(const m of [near,far]){
    close(roof(m,.73,-19.45,21.1),20.7725)
    close(roof(m,5.786,-19.45,23.15),22.906)
    // Rise of the flight returning to floor two over the recessed doors.
    const a=ray(m,2.34,-20.401,15.14,[0,1,0])
    close(a.point.y,20.7725-(2.34+.074-1.811)*2.1335/3.335-.246)
    assert.ok(a.face.normal.y<-.83)
  }
  for(let k=0;k<13;k++){
    const u=1.811-.074+3.335*(k+.55)/13
    close(roof(near,u,-18.86,23.16),20.7725+2.1335*(k+1)/13)
  }
})

test('cast letters and mixed-case second lines occur on both elevations',()=>{
  assert.deepEqual(words.items.filter(p=>p.text==='Interdisciplinary Science and Engineering')
    .map(p=>p.roll),[-Math.PI/2,0])
  assert.equal(words.items.filter(p=>p.text.length===1).map(p=>p.text).join(''),'EMERGENCY')
  const finish=solid.mesh(opaque).geometry.getAttribute('finish')
  const heights=[],pos=solid.pos
  for(let i=0;i<finish.count;i++)if(finish.getX(i)===mesh.BURNISHED)heights.push(pos[3*i+1])
  assert.ok(heights.length>500)
  close(Math.min(...heights),22.875,.024)
  close(Math.max(...heights),39.085,.019)
})

const {isebExtraLevel,isebDeck,isebObstacle,forecourt,hallSteps}=site
const level=(u,v,last,ceiling)=>isebExtraLevel(...plan(grid,u,v),last,ceiling)??isebDeck(u,v)
const blocked=(u,v,h)=>isebObstacle(...plan(grid,u,v),h)
const campus=createCampus(Campus)

test('four return treads and 22 steps connect the court and upper doors at walking height',()=>{
  let previous=forecourt
  for(let i=0;i<=139;i++){
    const u=-6.116+i*.101,v=-16.368,h=level(u,v,previous)
    assert.ok(Math.abs(h-previous)<.177)
    assert.equal(blocked(u,v,h),false,'blocked at '+u)
    assert.ok(campus.free(...plan(grid,u,v),.47))
    if(i%4===0&&u>hallSteps[0][0])close(roof(near,u,v,h+.331),h,.011)
    previous=h
  }
  close(previous,18.639)
  assert.ok(blocked(3.427,-13.74,previous))
  assert.ok(blocked(1.42,-14.958,17.52))
  for(let k=0;k<4;k++){
    const v=n.entry.side+(2.5-k)*n.entry.returnRun
    const target=forecourt+(k+1)*(.627/4)
    close(isebDeck(-3.491,v),target)
    close(roof(near,-3.491,v,target+.128),target)
  }
})

test('a pedestrian can walk underneath the stair to the service doors without changing floors',()=>{
  for(let k=0;k<38;k++){
    const u=4.87,v=-10.79-.18*k
    close(level(u,v,forecourt),forecourt)
    close(level(u,v,18.639),18.639)
    close(level(u,v,forecourt,15.78),forecourt)
    assert.equal(blocked(u,v,forecourt),false)
    assert.ok(campus.free(...plan(grid,u,v),.47))
  }
  assert.ok(blocked(-.1,-16.77,forecourt))
  assert.equal(blocked(2.145,-16.77,forecourt),false)
  const stair=ray(near,2.145,-16.77,14.4,[0,1,0])
  close(stair.point.y,14.974+3.665*(2.145+2.761)/6.473-.291)
  for(const m of [near,far]){
    const service=ray(m,4.632,-13.902,15.873,[0,0,-1],5)
    assert.ok(service.distance>3.96&&service.distance<4.14)
  }
})

test('the open outer glass doors lead to a separate pair inside the lobby',()=>{
  for(let k=0;k<31;k++){
    const u=5.273+k*.191,v=-11.638
    assert.ok(campus.free(...plan(grid,u,v),.47))
    const h=level(u,v,forecourt)
    close(h,u<n.entry.door?forecourt:n.slab)
    assert.equal(blocked(u,v,h),false)
  }
  assert.equal(campus.free(...plan(grid,12.32,-11.624),.47),false)
  for(const m of [near,far,glazing]){
    assert.equal(ray(m,6.344,-11.512,15.876,[1,0,0],4.659),undefined)
  }
  const leaf=ray(glazing,6.344,-11.315,16.004,[1,0,0])
  close(leaf.distance,n.entry.vestibule-6.344-.048)
  const rail=ray(glazing,1.972,-16.883,18.021,[0,0,1])
  assert.equal(material(rail),mesh.RAIL_GLASS)
})

test('the fourth-storey cross terrace is open and the upper bridges are glazed on both sides',()=>{
  for(const m of [near,far,glazing]){
    assert.equal(ray(m,3.719,-13.401,28.892,[1,0,0],26.5),undefined)
  }
  for(const direction of [-1,1]){
    const v=-13.405,x=direction<0?14.56:5.54
    const front=ray(glazing,x,v,33.663,[direction,0,0],12)
    const back=ray(glazing,9.163,v,33.663,[direction,0,0],6)
    assert.equal(material(front),mesh.COATED_GLASS)
    assert.equal(material(back),mesh.COATED_GLASS)
  }
})
