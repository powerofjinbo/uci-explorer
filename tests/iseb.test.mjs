import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [sites,mesh,{Inscriptions},{iseb},n,site,{Campus},grading,{isebCourt},{study:t}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/iseb','world/isebPlan','world/isebSite','world/campus',
  'world/isebApron','world/isebCourt','world/isebStudy')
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

test('all 22 south window stacks have transparent recessed lights and four projecting shelves',()=>{
  const pitch=(n.east-n.west)/24
  for(let k=0;k<24;k++){
    const u=n.west+(k+.821)*pitch
    if(k===14||k===15){
      assert.equal(ray(glazing,u,n.south+1,20.233,[0,0,-1],1.56),undefined)
      continue
    }
    const hit=ray(glazing,u,n.south+1,20.233,[0,0,-1],1.6)
    close(hit.distance,1.286)
    for(const y of n.levels.slice(1,5)){
      // Highest course of trays was picked repeatedly at 34.45 m.
      for(const m of [near,far])close(roof(m,u,n.south+.394,y+3.423),y+3.01)
    }
  }
})

test('the south panel texture and fold pitch change at the central joint',()=>{
  for(const y of [19.84,34.32]){
    const panel=(u)=>ray(near,n.west+u,n.south+1,y,[0,0,-1],1.562)
    assert.equal(material(panel(.267)),mesh.PERFORATED_STEEL)
    assert.equal(material(panel(2.031)),mesh.SANDSTONE)
  }
  const lower=ray(near,n.west+.283,n.south+1,19.43,[0,0,-1],1.562)
  const upper=ray(near,n.west+.283,n.south+1,34.79,[0,0,-1],1.562)
  assert.ok(lower.face.normal.y<-.02&&upper.face.normal.y>.02)
})

test('the seven office fins per floor are open sheets framed in metal',()=>{
  const d=(-21.641-n.annexBack)/9
  for(let i=1;i<=8;i++){
    const z=n.annexBack+i*d
    const fin=(sign)=>ray(glazing,n.annexLeft-.394,z-.39*sign,29.233,[0,0,sign],.64)
    if(i===1)assert.equal(fin(1),undefined)
    else for(const sign of [-1,1]){
      close(fin(sign).distance,.39)
      assert.equal(material(fin(sign)),mesh.ALLOY_SCREEN)
    }
  }
})

test('independent roof controls retain intake returns, cooling branches and the two heights of ducting',()=>{
  for(const m of [near,far]){
    for(const [u,v,h] of [[16.7,5.541,43.347],[11.711,-2.842,43.644],[7.656,-4.401,43.117],
      [12.813,6.534,42.524],[-6.351,-4.684,43.545],[2.637,-4.723,43.552]])close(roof(m,u,v),h,.064)
  }
})

test('offset east stair connects the exterior route with the open segment of gallery guard',()=>{
  const e=n.eastExit,lower=-13.91,upper=-15.69
  let previous=n.slab
  function walk(u,v,want,probe=true){
    const h=level(u,v,previous)
    close(h,want)
    assert.ok(Math.abs(h-previous)<.174)
    assert.equal(blocked(u,v,h),false,'unexpected barrier at '+[u,v,h])
    assert.ok(campus.free(...plan(grid,u,v),.47),'outside landing '+[u,v])
    if(probe)close(roof(near,u,v,h+.233),h,.012)
    previous=h
  }
  walk(29.318,lower,n.slab)
  for(let i=0;i<14;i++)walk(e.lower+.269*(i+.5),lower,n.slab+4.267*(i+1)/26)
  for(let j=0;j<=8;j++)walk(34.651,lower+(upper-lower)*j/8,e.mid)
  for(let i=0;i<12;i++)walk(e.hiTurn-.267*(i+.5),upper,e.mid+4.267*(i+1)/26)
  for(const u of [30.342,29.932,29.685,29.328,28.866])walk(u,upper,18.639,u!==29.932)
  assert.equal(ray(glazing,30.34,upper,19.42,[-1,0,0],1.326),undefined)
  assert.equal(material(ray(glazing,30.34,-14.326,19.42,[-1,0,0],1.326)),mesh.RAIL_GLASS)
  assert.equal(blocked(32.498,-14.841,16.243),true)
  assert.equal(blocked(35.122,-14.37,e.mid),true)
  for(const u of [30.926,32.387,34.632]){
    const grade=level(u,upper,n.slab)
    close(roof(near,u,upper,grade+.321),grade)
    assert.ok(ray(near,u,upper,grade+.19,[0,1,0]).point.y-grade>2)
  }
})

test('upper east fire stair lands at the same two elevations as its western counterpart',()=>{
  for(let i=0;i<13;i++){
    const x=28.374+3.335*(i+.5)/13
    close(roof(near,x,-17.521,21.039),18.639+2.1335*(i+1)/13)
    close(roof(near,x,-15.676,23.126),20.7725+2.1335*(13-i)/13)
  }
})

test('arcade base and square piers follow the surveyed fall along both north corners',()=>{
  for(const u of [4.548,6.846,8.912,9.732,13.52,17.128,23.132,27.752,29.282]){
    const h=level(u,-34.637)
    close(roof(near,u,-34.637,16.5),h)
    close(roof(far,u,-34.637,16.5),h)
  }
  for(const v of [-32.882,-27.405,-25.602,-23.488,-19.973]){
    close(roof(near,29.934,v,15.273),level(29.934,v))
  }
  for(const u of n.officeBase.columns){
    assert.equal(blocked(u,-35.178,13.62),true)
    assert.equal(blocked(u,-34.472,13.62),false)
  }
  close(level(3.93,-34.513),14.354)
  close(level(30.821,-34.513),13.087)
})

test('terrain triangles stay below the arcade, its east return and every new drive-side panel',()=>{
  const cut=(x,z,h)=>{
    const [u,v]=plan(grid,x,z)
    const under=campus.surface(u,v)
    assert.ok(under<=h-.016,'soil '+under+' overlaps floor '+h+' at '+[x,z])
  }
  const e=n.eastExit,b=n.officeBase
  for(let x=3.073;x<30.831;x+=.161){
    for(let z=b.backZ+.006;z<b.rear;z+=.154)cut(x,z,grading.northPassage(x))
  }
  for(let z=b.rear+.013;z<b.east;z+=.126){
    for(let x=b.right+.01;x<30.833;x+=.133)cut(x,z,grading.eastLanding(z))
  }
  for(let x=e.lower+.01;x<e.end;x+=.111){
    for(let z=e.north+.014;z<e.outer;z+=.102)cut(x,z,grading.eastApron(x))
  }
  const g=new mesh.Batch()
  isebCourt(g,[])
  const slabs=g.mesh(opaque)
  let area=0
  for(const {a,b,c,det} of grading.apron.faces){
    assert.ok(det<0,'upward-facing surface')
    area-=det*.5
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3
    cut(x,z,h)
    if(x>e.lower&&x<e.end&&z>=e.outer&&z<e.south) {
      close(grading.apron.level(x,z),h)
      continue
    }
    close(level(x,z,h),h)
    close(roof(slabs,x,z,h+.024),h,.013)
  }
  close(area,299.098575,.0001)
  const sides=grading.apron.edges.map(({a,b})=>[a.join(','),b.join(',')].sort().join('/'))
  assert.equal(new Set(sides).size,sides.length,'no doubled apron skirts')
})

test('all four north risers continue across the shaded colonnade without a gap',()=>{
  const g=new mesh.Batch()
  isebCourt(g,[])
  const outside=g.mesh(opaque)
  for(const v of [-40.47,-38.21,-35.466,-34.327]){
    const model=v<n.officeBase.backZ?outside:near
    let h=14.354
    for(let i=0;i<grading.northRisers;i++){
      const u=.5*(grading.northNose(i)+grading.northNose(i+1))
      const t=level(u,v,h)
      close(t,grading.northTread(i+1))
      assert.ok(h-t<.17&&h-t>.132)
      assert.equal(blocked(u,v,t),false)
      close(roof(model,u,v,t+.149),t)
      h=t
    }
  }
  assert.equal(blocked(8.11,-41.56,14.2),true)
  assert.equal(blocked(8.11,-35.936,14.2),true)
})

test('the six office trees stand in recessed soil with the table aisle clear',()=>{
  const batch=new mesh.Batch(),trees=[]
  isebCourt(batch,[])
  site.isebTrees(trees)
  const hardscape=batch.mesh(opaque)
  const wells=new Set()
  for(const [x,z] of trees){
    const [u,v]=sites.metric(grid,x,z)
    if(u<t.west||u>t.east||v>t.south||v<grading.northLimit)continue
    const left=t.centres.find(a=>Math.abs(a-u)<t.half-.31)
    const row=t.rows.find(b=>Math.abs(b-v)<t.depth-.31)
    assert.ok(Number.isFinite(left+row))
    wells.add(left+','+row)
    close(site.isebSoil(x,z),t.soil)
    close(level(u,v),t.soil)
    const hit=ray(hardscape,u,v,t.y+.55,[0,-1,0])
    close(hit.point.y,t.soil)
    assert.equal(material(hit),mesh.MULCH)
  }
  assert.equal(wells.size,6)
  const box=t.bed,u=(box.left+box.right)/2
  for(const v of [-40.02,-34.34,-28.21]){
    assert.equal(blocked(u,v,box.soil),true)
    close(roof(hardscape,u,v,box.lip),box.soil)
    close(site.isebSoil(...plan(grid,u,v)),box.soil)
  }
  for(const [a,b] of t.tables){
    assert.equal(blocked(a,b,t.y),true)
    close(roof(hardscape,a,b,t.y+1.03),level(a,b)+.7655)
  }
  for(let v=grading.northLimit+.011;v<t.south;v+=.103){
    for(const a of [-6.517,-2.037,2.426]){
      assert.equal(blocked(a,v,t.y),false)
      assert.ok(level(a,v)>14.27&&level(a,v)<14.36)
    }
  }
  for(const v of [-41.55,-37.613,-31.019,-26.048,-22.426]){
    for(const a of [-10.736,-6.517,-2.037,2.426])close(roof(hardscape,a,v,14.53),level(a,v))
  }
  close(level(-10.77,-41.61),14.174)
  close(level(-6.52,-24.772),14.278)
  for(let a=t.west+.006;a<t.east;a+=.189){
    for(let b=grading.northLimit+.011;b<t.south;b+=.198){
      assert.ok(campus.surface(...plan(grid,a,b))<level(a,b)-.016)
    }
  }
})
