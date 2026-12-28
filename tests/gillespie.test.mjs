import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{gillespie},p]=await modules(
  'world/surveySites','world/mesh','world/craft','world/gillespie','world/gillespiePlan')
const {gillespieGrid:grid,plan,surveys}=sites
const {west,east,north,south,step,bay,bayWidth,block}=p
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
gillespie(solid,new Inscriptions(),film)
gillespie(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),glazing=film.mesh(mat),far=distant.mesh(mat)
const both=[near,far]

function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+note)
}
function hits(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)
}
function down(u,v,top=40,model=near){
  const hit=hits(u,v,top,[0,-1,0],model)[0]
  assert.ok(hit,'no surface at '+[u,v])
  return hit.point.y
}
// The four elevations seen from outside. t runs to the right and `at` gives
// the depth of the first surface behind (-) or in front of (+) the wall.
const sides={
  lane:{length:east-west,ray:t=>[west+t,south+3,[0,0,-1]]},
  walk:{length:east-west,ray:t=>[east-t,north-3,[0,0,1]]},
  west:{length:south-north,ray:t=>[west-3,north+t,[1,0,0]]},
  east:{length:south-north,ray:t=>[east+3,south-t,[-1,0,0]]},
}
const look=(side,t,y,model=near)=>{const [u,v,d]=sides[side].ray(t);return hits(u,v,y,d,model)}
const depth=(...q)=>{const hit=look(...q)[0];return hit?3-hit.distance:-99}
const laneAt=u=>u-west,walkAt=u=>east-u
const inside=(list,u,y)=>list.some(o=>u>o.a-.06&&u<o.b+.06&&y>o.lo-.03&&y<o.hi+.03)

test('the outline follows the laser walls and is registered for the map and for collisions',()=>{
  close(east-west,73.64)
  close(south-north,15.707)
  const site=surveys['728']
  assert.equal(site.axis,grid)
  assert.equal(site.outline,p.gillespieOutline)
  // The low platform must not become a wall of full height.
  assert.equal(site.groundWalls.length,1)
  assert.equal(site.top,p.copingHigh)
})
test('both roofs, the step and the cross walls match the survey in both meshes',()=>{
  for(const m of both){
    for(const u of [-30,-22,-10,-5,8])for(const v of [-5.5,-1,4,6.5])close(down(u,v,40,m),7.818+.0243*v,.004)
    for(const u of [16,22,29,35])for(const v of [-5.5,-1,4,6.5])close(down(u,v,40,m),6.72+.0267*v,.004)
    for(const [u,y] of [[-16.9,8.35],[1.7,8.28],[25.4,7.19],[step-.2,8.41]])close(down(u,-2,40,m),y)
  }
  close(p.copingHigh-p.copingLow,1.1176)
})
test('outer copings fall towards the roof on every edge',()=>{
  const edges=[[u=>[-8,south-u],8.42],[u=>[-8,north+u],8.42],[u=>[west+u,1],8.42],[u=>[20,south-u],7.3024],[u=>[20,north+u],7.3024],[u=>[east-u,1],7.3024]]
  for(const m of both)for(const [at,top] of edges){
    close(down(...at(-.02),40,m),top,.008)
    close(down(...at(.4),40,m),top-.13,.008)
  }
})
test('paired bands stand proud on one pitch around all four sides of both meshes',()=>{
  for(const m of both)for(const [name,s] of Object.entries(sides))for(const f of [.055,.31,.62,.93]){
    const t=f*s.length+.03,u=name==='lane'?west+t:name==='walk'?east-t:name==='west'?west:east
    const list=name==='lane'?p.southOpenings:name==='walk'?p.northOpenings:[]
    const [first,last]=u<step?p.highPairs:p.lowPairs
    for(let k=first;k<=last;k++)for(const lo of p.bandPair(k)){
      for(const [y,off] of [[lo+.03,p.bandProud],[lo-.05,0]]){
        if(inside(list,u,y)||inside(list,u,y+.1)||name==='west'&&y>5.9&&y<7)continue
        const d=depth(name,t,y,m)
        // The platform and the lantern stand in front of some courses.
        if(d>.05)continue
        close(d,off,.002,name+' '+[t,y])
      }
    }
  }
  assert.equal(p.highPairs[1]-p.highPairs[0]+1,8)
})
test('each wall is one sheet without coincident faces',()=>{
  for(const m of both)for(const [name,s] of Object.entries(sides))for(const f of [.043,.27,.505,.77,.957])for(const y of [-.3,1.7,2.72,3.9,5.8,6.55,7.6,7.95]){
    if(y>7.2&&(name==='east'||name==='lane'&&west+f*s.length>step||name==='walk'&&east-f*s.length<step===false))continue
    const list=look(name,f*s.length,y,m).filter(h=>h.distance<3.6)
    for(let i=1;i<list.length;i++)assert.ok(list[i].distance-list[i-1].distance>.0015,'coincident faces at '+[name,f,y])
  }
})
test('the surveyed bays of the lane are open and the blank bays are masonry',()=>{
  const y=(p.ribbonSill+p.ribbonHead)/2
  for(let k=0;k<=13;k++){
    const t=laneAt(bay(k)+bayWidth/2-.3),open=[0,1,4,5,6].includes(k)
    assert.equal(depth('lane',t,y)<-.5,open,'bay '+k)
    if(open)close(3-look('lane',t,y,glazing)[0].distance,-.19,.002)
    close(depth('lane',t,y,far),open?-.19:0,.002)
  }
  // Openings are 8.5 blocks wide on 11 block centres, as in the photograph.
  close(bayWidth,3.4544)
  close(bay(1)-bay(0),4.4704)
  close(bay(0)-west,3.4544)
  close(p.ribbonSill,4.714)
  close(p.ribbonHead,5.6284)
})
test('north entrances and tall windows have depth and lead to rooms',()=>{
  for(const o of p.northOpenings){
    const t=walkAt(o.a+.35),y=o.lo+.8
    close(3-look('walk',t,y,glazing)[0].distance,-.19,.002)
    assert.ok(look('walk',t,y)[0].distance>3.6,'no room behind '+o.kind)
  }
  close(down(5,north+1.6,1.5),p.floorHigh)
  close(down(18.5,south-1.6,1.5),p.floorLow)
})
test('two low lane bays are masonry recesses whose bands continue on the back wall',()=>{
  close(p.lowHead,2.0725,.001)
  for(const m of both)for(const k of [5,6]){
    const t=laneAt(bay(k)+.31)
    for(const y of [1.9,1.2,.7])close(depth('lane',t,y,m),-block,.002)
    for(const pair of [6,7])for(const lo of p.bandPair(pair))close(depth('lane',t,lo+.05,m),p.bandProud-block,.002)
    close(depth('lane',t,2.2,m),0,.002)
    close(down(bay(k)+.1,south-.2,1.5,m),p.floorLane)
  }
  for(const m of both)close(down(-4,8.9,1,m),p.platform.top)
})
test('blue steel doors stand in tall and low openings of the lane and close them',()=>{
  const o=p.laneDoors
  close(o.b-o.a,2.04)
  close(p.doorHead,3.1902,.001)
  for(const m of both){
    for(const y of [.5,1.5,2.4,3])close(depth('lane',laneAt(o.a+.3),y,m),-block,.002)
    close(depth('lane',laneAt(o.a+.3),3.3,m),0,.002)
    close(depth('lane',laneAt(bay(11)+1),.4,m),-block,.002)
  }
  // The light bar covers the meeting stiles and ends above the leaves.
  close(depth('lane',laneAt((o.a+o.b)/2),1.9),.05-block,.002)
  close(depth('lane',laneAt((o.a+o.b)/2),2.3),-block,.002)
})
test('the block bond starts with the joints measured beside the corner',()=>{
  const joint=(side,t,y)=>{
    const {uv}=look(side,t,y)[0],row=uv.y/.1016+.036
    const cell=uv.x/.3048+.5*(((Math.floor(row)%2)+2)%2)
    return {off:Math.abs(cell-Math.round(cell)),row}
  }
  const deep=south-north
  for(const k of [0,1,2])for(let c=0;c<4;c++){
    const y=p.bandPair(k)[1]-(c+.5)*p.course,phase=c%2
    // Whole blocks first on the lane, half blocks first on the end wall.
    close(joint('lane',(phase?2.5:2)*block,y).off,0,.01,'lane '+[k,c])
    close(joint('west',deep-(phase?18:18.5)*block,y).off,0,.01,'end '+[k,c])
    close(joint('lane',2*block,y).row%1,.5,.02)
  }
})
test('both names and the street number are raised beside the south-west corner',()=>{
  // Four raised samples on an 8 by 12 grid confirm a letter.
  const inked=(side,a,b,line)=>{
    let n=0
    for(let i=0;i<8;i++)for(let j=0;j<12;j++){
      const y=line.y+p.letterHeight*(j+.5)/12
      if(Math.abs(depth(side,a+(b-a)*(i+.5)/8,y)-p.letterDepth)<.002&&++n>3)return true
    }
    return false
  }
  const deep=south-north
  for(const line of p.signLines){
    assert.equal(line.at.length,line.text.length)
    for(const [i,[l,r]] of line.at.entries())for(const [side,start] of [['lane',line.start],['west',deep-line.start-line.length]])
      assert.ok(inked(side,start+l,start+r,line),'missing '+line.text[i]+' on '+side)
    // The wall is bare between the words and in the far mesh.
    close(depth('lane',line.start-.1,line.y+.15),0,.002)
    close(depth('lane',line.start+.04,line.y+.15,far),0,.002)
  }
  const y=p.numerals.y+.012
  const number=side=>{
    let n=0
    for(let i=0;i<60;i++){
      const t=p.numerals.at[0][1]-(p.numerals.at[0][1]-p.numerals.at[2][2])*i/60
      if(depth(side,side==='west'?deep-t:t,y)>.015)n++
    }
    return n
  }
  assert.ok(number('west')>8)
  assert.equal(number('lane'),0)
})
test('nothing overhangs the lane or the north walk, as in the photograph and aerials',()=>{
  for(const m of both)for(let u=west+.7;u<east;u+=1.37){
    if(Math.abs(u-p.laneLight.u)<.3)continue
    for(const v of [south+.13,north-.13]){
      const hit=hits(u,v,9,[0,-1,0],m)[0]
      assert.ok(!hit||v>0&&u>p.platform.a&&u<p.platform.b&&hit.point.y<0,'overhang at '+[u,v,hit?.point.y])
    }
  }
})
test('no surface shows its back to an observer outside',()=>{
  const normal=new Vector3()
  const facing=(h,d)=>normal.copy(h.face.normal).dot(d)
  for(const m of both){
    for(const [name,s] of Object.entries(sides))for(let i=0;i<34;i++)for(let j=0;j<11;j++){
      const [u,v,d]=s.ray((i+.37)/34*s.length)
      const slant=[d[0]+(d[2]?.31:0),-.12,d[2]+(d[0]?.31:0)],[a,h,b]=slant
      const ray=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
      const hit=hits(u,v,-.3+j*.86,slant,m)[0]
      if(hit)assert.ok(facing(hit,ray)<1e-6,'back face at '+[name,i,j])
    }
    for(let i=0;i<40;i++)for(let j=0;j<10;j++){
      const hit=hits(west+(i+.4)/40*(east-west),north+(j+.6)/10*(south-north),40,[0,-1,0],m)[0]
      assert.ok(hit&&hit.face.normal.y>0,'open roof at '+[i,j])
    }
  }
})
test('panes are clear and separate nearby, opaque in the far mesh, within triangle budgets',()=>{
  const ids=m=>Array.from(m.geometry.getAttribute('finish').array)
  assert.ok(ids(glazing).every(x=>x===mesh.GLASS))
  assert.equal(ids(near).includes(mesh.GLASS),false)
  const ribbons=p.southOpenings.filter(o=>o.kind==='ribbon').length
  assert.equal(ribbons,5)
  assert.equal(ids(far).filter(x=>x===mesh.GLASS).length,4*(ribbons+p.northOpenings.length))
  for(const [m,limit] of [[near,16000],[far,1700],[glazing,60]]){
    assert.ok(Array.from(m.geometry.attributes.position.array).every(Number.isFinite))
    assert.ok(m.geometry.index.count/3<limit,m.geometry.index.count/3+' triangles')
  }
})
