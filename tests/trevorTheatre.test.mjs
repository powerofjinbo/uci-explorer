import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, FrontSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [sites,mesh,{Inscriptions},{trevorTheatre},hall,crown,screen,foyer,fabric,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/trevorTheatre','world/trevorTheatrePlan',
  'world/trevorTheatreCrown','world/trevorTheatreScreen','world/trevorTheatreFoyer','world/trevorTheatreFabric','world/campus')
const {trevorTheatreGrid:grid,plan,surveys}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
trevorTheatre(solid,new Inscriptions(),film)
trevorTheatre(distant)
const both=new MeshBasicMaterial({side:DoubleSide}),front=new MeshBasicMaterial({side:FrontSide})
const near=solid.mesh(both),far=distant.mesh(both),glazing=film.mesh(both)
const drawn=[solid.mesh(front),distant.mesh(front)]
function close(a,b,tolerance=.006,what=''){
  assert.ok(Math.abs(a-b)<=tolerance,what+' '+a+' differs from '+b)
}
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(u,v,top=30,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
// Dense ray grids only test triangles whose bounds touch the region.
function near2(batch,[a,b,n,f]){
  const m=batch.mesh(both),p=m.geometry.getAttribute('position'),index=m.geometry.index.array,keep=[]
  for(let i=0;i<index.length;i+=3){
    const q=[0,1,2].map(k=>sites.metric(grid,p.getX(index[i+k]),p.getZ(index[i+k])))
    const us=q.map(x=>x[0]),vs=q.map(x=>x[1])
    if(Math.max(...us)>=a&&Math.min(...us)<=b&&Math.max(...vs)>=n&&Math.min(...vs)<=f)keep.push(index[i],index[i+1],index[i+2])
  }
  m.geometry.setIndex(keep)
  return m
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('every vertex, normal and colour is finite and the distant mesh is much lighter',()=>{
  for(const b of [solid,film,distant])for(const list of [b.pos,b.normals,b.col,b.uv])
    assert.ok(list.every(Number.isFinite))
  assert.ok(distant.idx.length<solid.idx.length*.2)
  assert.ok(solid.idx.length/3<60000)
})
test('tapered membranes follow the fitted ridges and hips in both meshes',()=>{
  const spots=[[-21.32,12.4,hall.stagePlanes],[-24,13,hall.stagePlanes],[-17,-6.5,hall.stagePlanes],[-21,18.6,hall.stagePlanes],
    [-5.75,6,hall.housePlanes],[-1.4,10.4,hall.housePlanes],[-8,-5.6,hall.housePlanes],[-3,18.4,hall.housePlanes]]
  for(const m of [near,far])for(const [u,v,planes] of spots)close(down(u,v,30,m),hall.level(planes,u,v),.004)
  // Independent spot levels read from the laser survey, not from the plan.
  for(const m of [near,far]){
    close(down(-21.3,8.9+5,30,m),19.13,.04)
    close(down(-5.8,10,30,m),11.36,.04)
    close(down(6.6,20,30,m),6.83,.04)
    close(down(20,-6,30,m),6.79,.04)
    close(down(-12.4,24.6,30,m),3.83,.03)
    close(down(-12.4,-12.5,30,m),3.83,.03)
    close(down(-5,-10.2,30,m),3.07,.03)
    close(down(8,26.8,30,m),7.63,.03)
  }
})
test('stage and auditorium walls stay on their fitted planes',()=>{
  for(const m of [near,far]){
    close(-40+ray(-40,5,12,[1,0,0],m).distance,hall.stage.w,.002)
    close(40-ray(-21,40,12,[0,0,-1],m).distance,hall.stage.s,.002)
    close(-30+ray(-21,-30,12,[0,0,1],m).distance,hall.stage.n,.002)
    // Start behind the glass screen, above the portico roof.
    close(10-ray(10,6,7.4,[-1,0,0],m).distance,hall.house.e,.002)
    close(26-ray(-5,26,7.4,[0,0,-1],m).distance,hall.house.s,.002)
    close(-13+ray(-5,-13,7.4,[0,0,1],m).distance,hall.house.n,.002)
  }
})
test('both cornices flare outwards slowly before the pale fascia',()=>{
  const k=hall.stageCrown,at=(y,m)=>hall.stage.w-(-40+ray(-40,5,y,[1,0,0],m).distance)
  for(const m of [near,far]){
    close(at(15,m),0,.002)
    close(at(17.75,m),k.out,.02)
    assert.ok(at(16.2,m)<.14&&at(17.3,m)>.5)
  }
  for(const y of [15.8,16.4,16.9,17.3])close(at(y,near),crown.flare(k,y),.02)
  // The crown recedes on a concave curve from the lip to the coping.
  const slope=d=>down(hall.stage.w-d,5)
  close(slope(.6),18.13,.06);close(slope(0),18.32,.06);close(slope(-.52),18.76,.07)
  assert.ok(slope(-.7)-slope(-.4)>2*(slope(-.1)-slope(.2)))
})
test('visible faces are wound outwards for single-sided rendering',()=>{
  for(const m of drawn){
    for(const [u,v] of [[-21,6],[-24,14],[-5,10],[-2,-4],[6,20],[8,-10],[20,-7],[32,-24],[-12.4,24],[-6,-10],[9,26.8],[-14.2,5]])
      assert.ok(ray(u,v,30,[0,-1,0],m),'roof open from above at '+[u,v])
    assert.ok(ray(-20,5,21,[-.93,-.36,0],m),'inner parapet missing')
    // Look up at the slab from the portico floor.
    for(const [u,v] of [[6,9.5],[6,20],[0,23],[4,-11]])assert.ok(ray(u,v,1.5,[0,1,0],m).point.y<=6.3+foyer.coffer.depth+.01)
    const [wall,back]=[ray(10,6,7.4,[-1,0,0],m),ray(-21,40,10,[0,0,-1],m)]
    close(10-wall.distance,hall.house.e,.002);close(40-back.distance,hall.stage.s,.002)
  }
})
test('the glass screen repeats one, two and three modules and stands on paired legs',()=>{
  // Single end bays also absorb the corner posts and are slightly wider.
  for(const [bays,lines,step] of [[hall.southBays,hall.southLines,1.177],[hall.eastBays,hall.eastLines,1.156]])
    bays.forEach((n,i)=>close(Math.abs(lines[i+1]-lines[i])/n,step,n>1?.004:.26))
  for(const m of [near,far]){
    // Posts reach the paving only at the ends of the two-module bays.
    for(const [i,v] of hall.eastLines.entries()){
      if(!i)continue
      const hit=ray(16,v,0,[-1,0,0],m),leg=!!hit&&16-hit.distance>10.9
      assert.equal(leg,[1,2,4,5,7,8].includes(i),'east line '+i)
    }
    assert.ok(!ray(4.6,30,-.8,[0,0,-1],m)||30-ray(4.6,30,-.8,[0,0,-1],m).distance<26)
  }
})
test('near glazing is clear, distant glazing is opaque, and both share one plane',()=>{
  // East of the auditorium one can look right through the open portico.
  assert.ok(ray(6.1,35,3,[0,0,-1],glazing)&&!ray(6.1,35,3,[0,0,-1]))
  const u=.5,y=3
  const pane=ray(u,35,y,[0,0,-1],glazing),beyond=ray(u,35,y,[0,0,-1])
  close(35-beyond.distance,hall.house.s,.002)
  close(35-pane.distance,hall.screen.s-.02,.003)
  assert.equal(finish(pane),mesh.GLASS)
  assert.ok(beyond.distance>pane.distance+1.5,'the portico is hidden behind an opaque pane')
  const block=ray(u,35,y,[0,0,-1],far)
  assert.equal(finish(block),mesh.GLASS)
  close(block.distance,pane.distance,.003)
})
test('coffers follow the column grid and capitals meet the slab',()=>{
  const cell=[9-foyer.coffer.u*4.5,5.95+foyer.coffer.v*4.5]
  assert.ok(ray(...cell,3,[0,1,0]).point.y>6.55)
  close(ray(9-foyer.coffer.u*4,cell[1],3,[0,1,0]).point.y,6.3,.002)
  for(const [u,v] of hall.columns)for(const m of [near,far]){
    const half=y=>1.5-ray(u-1.5,v,y,[1,0,0],m).distance
    close(half(1),hall.shaft/2,.002)
    close(half(6.28),hall.capital/2,.03)
  }
})
test('three raised words keep the photographed spacing on the north wall',()=>{
  const y=hall.lettering.y+hall.lettering.h/2
  const wall=near2(solid,[-27,-13.5,-13.5,-10.3])
  let found=0
  for(let d=.2;d<13;d+=.021){
    const hit=ray(hall.stage.e-d,-13.4,y,[0,0,1],wall),raised=hall.stage.n-(-13.4+hit.distance)
    const inside=hall.lettering.words.some(([,a,b])=>d>=a-.01&&d<=b+.01)
    if(raised>.06){assert.ok(inside,'letter outside its word at '+d);found++}
  }
  assert.ok(found>110)
  const [a,b,c]=hall.lettering.words
  assert.ok(b[1]-a[2]>.4&&c[1]-b[2]>.4)
})
test('open gratings pass vertical rays to the ground while solid decks do not',()=>{
  const count=(u,v,n=60)=>{
    const deck=near2(solid,[u-.1,u+1,v-.1,v+1.2])
    let open=0
    for(let i=0;i<n;i++)if((ray(u+i*.0131,v+i*.0173,.5,[0,-1,0],deck)?.point.y??-9)<-.5)open++
    return open/n
  }
  assert.ok(count(-9.6,23)>.5)
  assert.ok(count(-4,21)>.5)
  assert.ok(count(-7,-15.6)>.5)
  assert.equal(count(-9.8,-12.5),0)
  for(const y of hall.southShelves.levels)close(ray(-10.4,21,y+.3,[0,-1,0],far).point.y,y,.002)
})
test('canopy fabric lies in the fitted inclined plane',()=>{
  for(const m of [near,far])for(const [u,v] of [[15,-1.2],[17,-1],[14,-.6]])
    close(down(u,v,5,m),.018*u-.646*v+1.642,.12)
})
test('registration encloses the walls and leaves the portico open to visitors',()=>{
  const survey=surveys['711'],world=createCampus(Campus),b=world.byNumber.get('711')
  assert.equal(survey.axis,grid)
  assert.equal(b.base,survey.base)
  close(b.base+b.h,19.127,1e-6)
  assert.ok(survey.top>=19.7)
  const inside=(u,v,ring)=>{
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,c]=ring[i],[d,e]=ring[j]
      if(c>v!==e>v&&u<(d-a)*(v-c)/(e-c)+a)hit=!hit
    }
    return hit
  }
  for(const [u,v] of [[-21,6],[-5,6],[5,22],[20,-7],[32,-24],[-12,25],[-6,-12]])assert.ok(inside(u,v,survey.outline),'outline at '+[u,v])
  // Neighbours 713, 712 and 726 begin beyond these limits.
  for(const [u,v] of survey.outline)assert.ok(u>-31.2&&u<43.6&&!(u>21&&v>13))
  for(const [u,v] of [[6.6,20],[6.6,9.6],[6.6,1],[11,-1.7+4],[6,-10.5],[4,25],[-9,24],[-6,-14.91]]){
    const [x,z]=plan(grid,u,v)
    assert.ok(!world.obstacle(x,z,.48),'portico blocked at '+[u,v])
  }
  for(const [u,v] of [[-21,6],[0,6],[3.5,8],[9,15.3],[20,-7],[-12,24],[11.2,15.4],[9,26.9]]){
    const [x,z]=plan(grid,u,v)
    assert.ok(world.obstacle(x,z,.48),'wall is open at '+[u,v])
  }
  // The guide's three plaza stops and a level approach stay clear.
  for(const [x,z] of [[-187,-417],[-183,-412],[-192,-402]])assert.ok(world.free(x,z,1.05),'stop blocked at '+[x,z])
  for(let i=0;i<=40;i++){
    const [x,z]=plan(grid,28.1+(6.6-28.1)*i/40,13.9+(10.6-13.9)*i/40)
    assert.ok(world.free(x,z,.47),'approach blocked at step '+i)
  }
  assert.equal(hall.trevorTheatreFloor(6,12),hall.floorY)
  assert.equal(hall.trevorTheatreFloor(-20,5),undefined)
})
test('mitred corners keep a constant offset around convex and concave corners',()=>{
  const square=[[0,2],[2,2],[2,0],[0,0]]
  assert.deepEqual(square.map((_,i)=>fabric.offset(square,i,.5,true).map(x=>+x.toFixed(6))),[[-.5,2.5],[2.5,2.5],[2.5,-.5],[-.5,-.5]])
  const sides=screen.screenSides
  assert.deepEqual(sides.map(s=>s.lines.length-1),sides.map(s=>s.bays.length))
})
