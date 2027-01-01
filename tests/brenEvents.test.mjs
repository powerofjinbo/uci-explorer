import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [sites,mesh,{Inscriptions},{brenEvents},hall,roof,entries,letters,walls,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/brenEvents','world/brenEventsPlan','world/brenEventsRoof',
  'world/brenEventsEntries','world/brenEventsLetters','world/brenEventsWalls','world/campus')
const {brenEventsGrid:grid,plan,surveys}=sites,level=hall.brenEventsLevels
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
brenEvents(solid,new Inscriptions(),film)
brenEvents(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const both=[near,far]

function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+note)
}
// Directions and points are written as (u,v,y) in the grid of the building.
function hits(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)
}
const ray=(...q)=>hits(...q)[0]
function down(u,v,top=40,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+[u,v])
  return hit.point.y
}
const up=(u,v,from,model=near)=>ray(u,v,from,[0,1,0],model)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const ids=m=>Array.from(m.geometry.getAttribute('finish').array)

test('all flat roofs, folds and parapets keep the levels of the laser survey in both meshes',()=>{
  for(const m of both){
    for(const u of [-30.5,-14,4])close(down(u,-2.45,12.62,m),roof.brenEventsDeckHeight(u,-2.45),.01)
    // Two of the six low points of the draining deck, below the solar rows.
    close(down(-14,-16,12.4,m),11.993,.02)
    close(down(4,11,12.4,m),12.01,.02)
    for(const v of [-28,24])close(down(18,v,40,m),12.36,.01)
    close(down(10,40,40,m),6.86,.01)
    for(const v of [-37,-43])close(down(26,v,40,m),7.666+.0192*v,.02)
    for(const v of [-35.5,30.6])close(down(-20,v,40,m),3.745,.01)
    close(down(-50,-8,40,m),.644-.0193*50,.02)
    for(const v of [-20,-15,12,20,28.5,40])close(down(39,v,40,m),hall.brenEventsLowRoof(v),.03,'low roof '+v)
    close(down(-20,-37.3,40,m),4.14)
    close(down(10,49.45,40,m),7.16)
    close(down(18,28.55,40,m),12.82)
    close(down(-58.35,-6,40,m),.32)
  }
})
test('the three vaults are the circular arcs fitted to the laser returns',()=>{
  const {north,south,east}=hall.brenEventsVaults
  for(const m of both)for(const [arc,side,at] of [[north,-1,'u'],[south,1,'u'],[east,1,'v']])for(const deg of [35,50,65,82]){
    const a=deg*Math.PI/180,off=side*Math.cos(a),q=arc.centre+off*(arc.r+2),y=arc.y+Math.sin(a)*(arc.r+2)
    const hit=at==='u'?ray(-14.4,q,y,[0,-Math.sin(a),-off],m):ray(q,-3.1,y,[-off,-Math.sin(a),0],m)
    close(hit.distance,2,m===near?.03:.07,'vault '+[at,side,deg])
  }
  // Laps of the end vault photographed beside the south tower.
  const laps=roof.vaultLaps(hall.brenEventsTowers.north[1],hall.brenEventsTowers.south[0]).reverse()
  for(const [i,v] of [17.1,15.2,13.23,11.3,9.45].entries())close(laps[i+1],v,.12)
})
test('entrance floors, soffits and glazing have their surveyed recesses',()=>{
  for(const m of both){
    for(const [u,v] of [[23.3,45.6],[38.7,24.5],[36,-29.2]]){
      close(down(u,v,1,m),level.door,.01)
      close(up(u+.6,v+.6,0,m),level.soffit,.01)
    }
    for(const [u,v,d,front,depth] of [[23.3,50,[0,0,-1],46.53,2.41],[43,24.6,[-1,0,0],39.59,2.05],[43,-29.2,[-1,0,0],36.87,2.05]]){
      const off=Math.abs((d[0]?u:v)-front)
      close(ray(u,v,3,d,m).distance,off,.01,'fascia')
      // Head of the doors, the lowest rail that runs across every recess.
      close(ray(u,v,.45,d,m).distance,off+depth,.03,'door head')
    }
  }
})
test('double doors follow the photographed two-metre module between the jambs',()=>{
  for(const q of Object.values(entries.brenEventsFronts)){
    const [a,b]=q.glass,l=Math.hypot(b[0]-a[0],b[1]-a[1])
    assert.ok(Math.abs(q.stops.at(-1)-l)<.01)
    for(const i of q.doors)assert.ok(q.stops[i+1]-q.stops[i]>1.95,'a pair of doors is two metres wide')
    assert.ok(q.stops.every((x,i)=>!i||x>q.stops[i-1]))
  }
  assert.equal(entries.brenEventsFronts.east.doors.length,4)
  const d=entries.brenEventsDoor
  assert.ok(d.head-level.door>2.3&&d.head-level.door<2.6)
})
test('nearby panes are clear and lead to rooms, distant panes are one opaque sheet',()=>{
  // Twenty door leaves, clerestories, sidelights, ticket and corner windows.
  assert.ok(ids(glazing).length>300&&ids(glazing).every(x=>x===mesh.GLASS))
  assert.equal(ids(near).includes(mesh.GLASS),false)
  assert.ok(ids(far).filter(x=>x===mesh.GLASS).length>60)
  // Through the clerestory of the East Entrance into the lobby.
  const pane=ray(22.2,50,1.1,[0,0,-1],glazing),room=ray(22.2,50,1.1,[0,0,-1],near)
  assert.ok(room.distance-pane.distance>4,'depth behind the glass '+(room.distance-pane.distance))
})
test('the lower level is open below the south strip and the ticket wing',()=>{
  const {back}=hall.brenEventsUndercroft
  for(const m of both){
    for(const [u,v] of [[-17,30],[-26,29],[0,30],[4.2,40]])close(up(u,v,-8,m),level.undercroft,.01)
    // Between the piers. The first bay is behind the outside stair.
    for(const u of [-26.3,-17.6,-9])for(const y of [-7.4,-5.2])close(ray(u,46,y,[0,0,-1],m).distance,46-back,.02,'clear bay')
    // Through its open west end, between the pier and the arena wall.
    assert.ok(ray(-50,29,-7,[1,0,0],m).distance>50)
  }
})
test('light wells, the slot below the west gable and the court stay open',()=>{
  for(const m of both){
    for(const [a,b] of hall.brenEventsPorch.wells)close(down(28.6,(a+b)/2,20,m),level.court,.01)
    // The court has no roof and no slab of its own: its paving is terrain.
    for(const [u,v] of [[37,0],[33,-10],[41,8]])assert.equal(ray(u,v,20,[0,-1,0],m),undefined,'covered court at '+[u,v])
  }
})
test('the gable slot is a real recess and not a painted band',()=>{
  for(const m of both){
    close(ray(-50,-4,9,[1,0,0],m).distance,50-40.17,.01)
    close(ray(-50,-4,5.4,[1,0,0],m).distance,50-38.85,.02)
    close(ray(-50,-30,3,[1,0,0],m).distance,50-39.72,.02)
  }
})
test('raised names stand off the two photographed fascias and the third stays blank',()=>{
  const {east,northeast}=letters.brenEventsNames
  assert.deepEqual([...east,...northeast].map(q=>q.text),['BREN EVENTS CENTER','East Entrance','BREN EVENTS CENTER','Northeast Entrance'])
  assert.throws(()=>letters.brenEventsTextWidth('Qq'),RangeError)
  const width=q=>q.length/letters.brenEventsTextWidth(q.text)
  // The upright stroke of each first letter, then the wall just before it.
  const [E,N]=[east[0],northeast[0]]
  close(ray(18.24+E.from+3*width(E),50,E.y+.12,[0,0,-1]).point.y,E.y+.12)
  close(ray(18.24+E.from+3*width(E),50,E.y+.12,[0,0,-1]).distance,50-46.53-.065,.004)
  close(ray(18.24+E.from-.1,50,E.y+.12,[0,0,-1]).distance,50-46.53,.004)
  close(ray(45,28.42-N.from-3*width(N),N.y+.12,[-1,0,0]).distance,45-39.59-.065,.004)
  for(let v=-34;v<-24;v+=.23)for(const y of [2.05,2.45,2.6])
    assert.ok(ray(45,v,y,[-1,0,0]).distance>45-36.87-.02,'unknown lettering at '+[v,y])
})
test('five ticket windows open below the rounded hood',()=>{
  const q=walls.ticketWindows,h=walls.ticketHood
  for(let i=0;i<q.count;i++){
    const u=q.first+q.width/2+i*q.pitch
    assert.ok(ray(u,53,-.3,[0,0,-1]).distance>53-49.55+1,'window '+i)
    close(ray(u,53,.8,[0,0,-1]).distance,53-h.front,.01)
  }
  close(ray(q.first+q.width+.16,53,-.3,[0,0,-1]).distance,53-49.55,.01)
})
test('694 solar modules lie in the measured rows at the measured height and tilt',()=>{
  const {pitch,first,tilt,y}=hall.brenEventsSolar
  let count=0
  for(const g of first.keys())for(const [,,,n] of hall.brenEventsRuns(g))count+=n
  assert.equal(count,694)
  const cells=near.geometry.getAttribute('finish'),n=near.geometry.getAttribute('normal')
  let vertices=0
  for(let i=0;i<cells.count;i++)if(cells.getX(i)===mesh.SOLAR){
    vertices++
    close(n.getY(i),Math.cos(tilt),1e-4)
  }
  assert.equal(vertices,694*4)
  for(const m of both)for(const u of first)for(const i of [0,4,5])close(down(u+i*pitch,8.3,40,m),y,.05)
})
test('rounded corners carry shared normals',()=>{
  // Outer corner of the south lobe, on both sides of its middle joint.
  const c=[39.88,46.48],r=3.05
  for(const deg of [12,38,71]){
    const a=deg*Math.PI/180,hit=ray(c[0]+6*Math.cos(a),c[1]+6*Math.sin(a),2.6,[-Math.cos(a),0,-Math.sin(a)])
    close(hit.distance,6-r,.02)
    const n=near.geometry.getAttribute('normal'),k=[hit.face.a,hit.face.b,hit.face.c].map(i=>new Vector3().fromBufferAttribute(n,i))
    assert.ok(k.some(x=>x.angleTo(k[0])>.02),'flat facet')
  }
})
const campus=createCampus(Campus)
test('the campus record, map polygon and collisions follow the registered survey',()=>{
  const b=campus.byNumber.get('901'),at=(u,v)=>plan(grid,u,v)
  close(b.base+b.h,12.28)
  close(b.base,level.yard)
  assert.equal(b.levels,3)
  assert.deepEqual(b.p,sites.outlineAt(grid,hall.brenEventsOutline))
  for(const [u,v] of [[-17.6,30],[-26,28.5],[3.3,41],[23.3,45.6],[38.7,24.5],[36,-29.2],[28.2,1],[36,0]])
    assert.ok(campus.free(...at(u,v),.3),[u,v]+' obstructed')
  for(const [u,v] of [[0,0],[10,42],[36,38],[36,14],[36,-18],[26,-40],[-50,-6]])
    assert.equal(campus.obstacle(...at(u,v))?.building.c,'901','no wall at '+[u,v])
})
test('no wall leaves a gap above the terrain',()=>{
  const e=hall.brenEventsWing.slice(11,-2)
  let samples=0
  for(const path of [e,hall.brenEventsSouthLobe,hall.brenEventsMiddleLobe,hall.brenEventsNorthLobe,[...hall.brenEventsNorthWing.slice(12,-1),[12.51,-37.5]],
    hall.brenEventsStrip.slice(0,2),hall.brenEventsDock])for(let i=1;i<path.length;i++){
    const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],k=Math.max(1,Math.round(l/1.5))
    for(let j=0;j<k;j++){
      const t=(j+.5)/k,u=a[0]+(b[0]-a[0])*t+n[0]*.15,v=a[1]+(b[1]-a[1])*t+n[1]*.15,y=campus.surface(...plan(grid,u,v))
      const hit=ray(u,v,y+.04,[-n[0],0,-n[1]],far)
      assert.ok(hit&&hit.distance<.6,'open foot at '+[u,v,y])
      samples++
    }
  }
  assert.ok(samples>120)
})
test('every surface met from outside faces the observer',()=>{
  for(const [m,step] of [[near,15],[far,6]])for(const [y,h] of [[2.8,0],[14,-.12],[9,-.05],[-6,.02]])for(let deg=0;deg<360;deg+=step){
    // The ground is only this low on the lawn, west and south-west.
    if(y<0&&(deg<105||deg>185))continue
    const a=deg*Math.PI/180,o=[-8+95*Math.cos(a),2+95*Math.sin(a)]
    for(const w of [-.22,-.09,0,.13,.24]){
      const hit=ray(...o,y+95*-h*.6,[-Math.cos(a+w),h,-Math.sin(a+w)],m)
      if(!hit)continue
      const d=new Vector3(grid.c*-Math.cos(a+w)+grid.s*Math.sin(a+w),h,grid.s*-Math.cos(a+w)-grid.c*Math.sin(a+w))
      assert.ok(hit.face.normal.dot(d)<1e-6,'reversed face from '+[deg,w,y,hit.point.y])
    }
  }
})
test('the registered site follows the measured outline and leaves the undercroft walkable',()=>{
  const site=surveys['901']
  assert.equal(site.axis,grid)
  close(site.base,level.yard)
  let area=0
  const p=site.outline
  for(let i=0;i<p.length;i++){const [a,b]=[p[i],p[(i+1)%p.length]];area+=(a[0]*b[1]-b[0]*a[1])/2}
  assert.ok(Math.abs(area)>6200&&Math.abs(area)<7400,'outline area '+area)
  const inside=(u,v,ring)=>{
    let odd=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++)
      if((ring[i][1]>v)!==(ring[j][1]>v)&&u<(ring[j][0]-ring[i][0])*(v-ring[i][1])/(ring[j][1]-ring[i][1])+ring[i][0])odd=!odd
    return odd
  }
  const blocked=(u,v)=>site.groundWalls.some(r=>inside(u,v,r))
  for(const [u,v] of [[-17.6,30],[-26,28],[3.4,40],[23.3,45.4],[38.6,24.5],[36,-29],[28.4,0],[37,0]])assert.equal(blocked(u,v),false,'blocked at '+[u,v])
  for(const [u,v] of [[0,0],[10,40],[40,36],[40,14],[36,-17],[26,-40],[-50,-6],[-30.6,32.1]])assert.equal(blocked(u,v),true,'open at '+[u,v])
})
test('meshes contain finite vertices and stay within their triangle budgets',()=>{
  for(const [m,limit] of [[near,60000],[far,6000],[glazing,1000]]){
    for(const k of ['position','normal'])assert.ok(Array.from(m.geometry.attributes[k].array).every(Number.isFinite))
    assert.ok(m.geometry.index.count/3<limit,m.geometry.index.count/3+' triangles')
  }
})
