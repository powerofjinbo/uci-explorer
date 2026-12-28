import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{artTechnology},art,steel]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/artTechnology','world/artTechnologyPlan','world/artTechnologySteel')
const {artTechnologyGrid:grid,plan,metric,surveys}=sites
const campus=createCampus(Campus),building=campus.byNumber.get('727')
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
artTechnology(solid,new Inscriptions(),film)
artTechnology(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),both=[near,far]
const close=(a,b,tolerance=.006,note='')=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+note)
function hits([u,v,y],[a,b,h],model=near,reach=Infinity){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d,0,reach).intersectObject(model,false)
}
const ray=(...q)=>hits(...q)[0]
const free=(u,v,r=.24)=>campus.free(...plan(grid,u,v),r)
function inside(ring,x,z){
  let c=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[d,e]=ring[j]
    if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c
  }
  return c
}

test('registration uses the fitted grid, the corrected ground floor and the measured roof',()=>{
  const q=surveys['727']
  assert.equal(q.axis,grid)
  assert.equal(q.levels,3)
  close(q.base,-.78,1e-9)
  close(building.base+building.h,16.93,1e-9)
  close(q.top,20.95,1e-9)
  // The label stands on the building.
  assert.ok(inside(art.artTechnologyOutline,...metric(grid,building.x,building.z)))
  // The outline is simple and agrees with the laser on its overall size.
  const u=art.artTechnologyOutline.map(p=>p[0]),v=art.artTechnologyOutline.map(p=>p[1])
  close(Math.max(...u)-Math.min(...u),65.14,.03)
  close(Math.max(...v)-Math.min(...v),16.22,.03)
})
test('neither the outline nor a wall touches a neighbouring building',()=>{
  const own=art.artTechnologyOutline,edges=r=>r.map((p,i)=>[p,r[(i+1)%r.length]])
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  let checked=0
  for(const b of campus.data.buildings){
    if(b===building||Math.hypot(b.x-building.x,b.z-building.z)>110)continue
    const ring=[]
    for(let i=0;i<b.p.length;i+=2)ring.push(metric(grid,b.p[i],b.p[i+1]))
    checked++
    assert.ok(!ring.some(p=>inside(own,...p))&&!own.some(p=>inside(ring,...p)),'overlap with '+(b.c??b.id))
    for(const [a,c] of edges(own))for(const [d,e] of edges(ring))
      assert.ok(!(cross(a,c,d)*cross(a,c,e)<0&&cross(d,e,a)*cross(d,e,c)<0),'crossing '+(b.c??b.id))
  }
  assert.ok(checked>=3)
})
test('visitors can walk the arcade, enter four recesses and reach the covered yard',()=>{
  for(let u=-5.6;u<20.4;u+=.2)assert.ok(free(u,8.42),'arcade blocked at '+u)
  for(const p of [[-4.6,8.9],[13.4,8.9],[24,8.4],[31,5],[-17.8,8.5],[-4.6,-6.4],[-29.9,2.3],[-23.3,7]])assert.ok(free(...p),'blocked at '+p)
  // Walls, piers and the yard screen are solid.
  for(const p of [[-26,6],[-10,0],[0,-7],[10,4],[1.77,9],[10.9,9],[31,9.05],[34.2,5],[26,2],[29,-3]])assert.ok(!free(...p),'open at '+p)
})
test('the arcade and its last opening into the yard are clear in the model at eye level',()=>{
  for(const m of both){
    for(const y of [.4,.7,1.5])assert.equal(hits([-5.8,8.4,y],[1,0,0],m,27).filter(h=>h.distance<26.2).length,0)
    for(const [a,b] of art.arcade.bays){
      const h=ray([(a+b)/2+.3,20,3],[0,-1,0],m)
      close(20-h.distance,art.arcade.back,.004,'rear wall')
      close(ray([(a+b)/2,8.4,1],[0,0,1],m).point.y,art.arcade.head,m===near?.25:.004)
    }
    // The paving follows the falling court.
    const {back,floor,edge}=art.arcade,t=(8.4-back)/(art.planes.southBlock+.03-back)
    for(const [i,[a,b]] of art.arcade.bays.entries()){
      close(ray([(a+b)/2,8.4,1],[0,0,-1],m).point.y,floor[i]+(edge[i]-floor[i])*t,.004)
      assert.ok(floor[i]>edge[i]&&(floor[i]-edge[i])/(art.planes.southBlock-back)<.12)
    }
  }
})
test('the washroom door hangs in the east jamb and faces the tower',()=>{
  const {b,door,floor}=art.washroom,h=ray([-17.8,(door[0]+door[1])/2+.2,floor+.6],[1,0,0])
  assert.ok(b-(-17.8+h.distance)>.015&&b-(-17.8+h.distance)<.12)
  close(20-ray([-18.6,20,1],[0,-1,0]).distance,art.washroom.back,.004)
  const y=ray([-17.8,8.5,1],[0,0,-1]).point.y
  assert.ok(y<floor&&y>art.washroom.edge)
})
test('five stair flights rise in even risers and meet every landing',()=>{
  const lanes={w:(art.slot.west+art.slot.eastBlock)/2-.65,e:(art.slot.west+art.slot.eastBlock)/2+.7}
  const [first,second]=art.landings,runs=[
    [lanes.w,art.wellFloor.rear,1.3,-1],[lanes.e,1.3,first,1],[lanes.w,first,art.floors[1],-1],[lanes.e,art.floors[1],second,1],[lanes.w,second,art.floors[2],-1]]
  for(const m of both)for(const [k,[u,y0,y1,dir]] of runs.entries()){
    const n=art.risers[k],rise=(y1-y0)/n,foot=dir<0?art.flightHead+art.flightRun*(n-1):art.flightHead
    assert.ok(rise>.13&&rise<.185,'riser '+rise)
    for(let i=0;i<n-1;i++){
      const v=foot+dir*art.flightRun*(i+.5),y=y0+rise*(i+1)
      close(ray([u,v,y+.9],[0,0,-1],m).point.y,y,.004,'tread '+i)
    }
    // Clear height above the middle of each flight.
    const v=foot+dir*art.flightRun*(n-1)/2,y=y0+(y1-y0)*.5
    const over=ray([u,v,y+.6],[0,0,1],m)
    assert.ok(!over||over.distance>1.45,'headroom '+over?.distance)
  }
  for(const m of both){
    for(const y of art.landings)close(ray([-23.1,9.5,y+.5],[0,0,-1],m).point.y,y,.004)
    for(const y of [1.3,art.floors[1],art.floors[2]])close(ray([-23.1,4.4,y+.5],[0,0,-1],m).point.y,y,.004)
  }
})
test('front guards are sheets with real round holes, twelve hundred to each landing',()=>{
  const {front}=art.landing,y=art.landings[1]
  // Scan part of one panel: light passes only through the regular holes.
  let open=0,shut=0
  for(let i=0;i<40;i++)for(let j=0;j<24;j++){
    const h=ray([-23.1+.02*i,12,y+.3+.02*j],[0,-1,0])
    if(h&&12-h.distance>front-.06)shut++
    else open++
  }
  assert.ok(open/(open+shut)>.2&&open/(open+shut)<.34,'open area '+open/(open+shut))
  close(ray([-22.7,12,y+1.08],[0,-1,0]).distance,12-front+.005,.012)
  const code=ray([-22.7,12,y+.5],[0,-1,0],far)
  assert.equal(code.object.geometry.getAttribute('finish').getX(code.face.a),mesh.PERFORATED_STEEL)
})
test('steel canopies keep their measured edges, with a line of light behind the front channel',()=>{
  const c=art.towerCanopy,w=art.westCanopy
  for(const m of both){
    close(ray([-28.2,c.out-.03,12],[0,0,-1],m).point.y,c.top,.01)
    // The flange tips carry the measured edge, the web stands behind them.
    for(const [y,off] of [[.01,0],[.15,.075]]){
      close(ray([-28.2,20,c.top-y],[0,-1,0],m).distance,20-c.out+off,.004)
      close(ray([-45,1,w.top-y],[1,0,0],m).distance,45+w.out+off,.004)
    }
    // The slots are open down to the ground and the deck between is not.
    const q=steel.canopySlot,n=Math.round((c.b-c.a-.04)/q.pitch),step=(c.b-c.a-.04)/n,v=c.out-(q.back+q.front)/2
    for(let i=1;i<n-1;i++){
      assert.ok(!ray([c.a+.02+step*(i+.5),v,4],[0,0,-1],m),'closed slot '+i)
      close(ray([c.a+.02+step*i,v,4],[0,0,-1],m).point.y,c.top-.05,.004)
    }
    close(ray([-28.2,c.out-.5,4],[0,0,-1],m).point.y,c.top-.05,.004)
  }
  // Six feet and nine inches or more below each canopy.
  assert.ok(c.top-c.deep-art.towerDoor.floor>2.9&&w.top-w.deep-art.westDoor.edge>2.6)
})
test('the service yard is roofed but open above its low screen',()=>{
  for(const m of both){
    close(ray([32.3,20,.8],[0,-1,0],m).distance,20-art.planes.southBlock,.004)
    const h=ray([32.3,20,2.6],[0,-1,0],m)
    assert.ok(20-h.distance<art.planes.lowSouth+.01)
    assert.ok(ray([32.3,6,2],[0,0,1],m).point.y>4.2)
    // Wide entrance from the court beside the arcade.
    assert.ok(20-ray([24,20,1],[0,-1,0],m).distance<art.housings.b.south+.01)
    // The slab falls to that entrance and shows its edge to the west.
    close(ray([28.4,8.5,1],[0,0,-1],m).point.y,steel.yardPad(8.5),.004)
    const kerb=ray([25,8.3,-1.4],[1,0,0],m),edge=ray([40,5,steel.yardLevel(5)-.1],[-1,0,0],m),east=h=>h.face.normal.x*grid.c+h.face.normal.z*grid.s
    close(kerb.distance,art.housings.b.east-25,.004)
    close(40-edge.distance,art.yard.east+.01,.004)
    assert.ok(east(kerb)<-.99&&east(edge)>.99,'yard edges face outwards')
  }
})
