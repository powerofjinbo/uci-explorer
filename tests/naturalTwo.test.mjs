import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [site,p,mesh,craft,{naturalSciences},{Campus}]=await modules(
  'world/surveySites','world/naturalPlan','world/mesh','world/craft','world/naturalSciences','world/campus')
const near=new mesh.Batch(),film=new mesh.Batch(),far=new mesh.Batch()
const names=new craft.Inscriptions()
naturalSciences(near,names,film)
naturalSciences(far)
const material=new MeshBasicMaterial(),room=near.mesh(material),glass=film.mesh(material)
const world=createCampus(Campus),grid=site.naturalGrid
const portal=p.doorAngle
const close=(x,y,eps=.002)=>assert.ok(Math.abs(x-y)<eps,'got '+x+' expected '+y)
const plan=(q)=>site.plan(grid,...q)
const radial=(d,t)=>plan(p.polar(d,t))
function cast(m,at,y,dir){
  const [x,z]=at
  return new Raycaster(new Vector3(x,y,z),new Vector3(...dir).normalize())
    .intersectObject(m,false)[0]
}
const down=(d,t,y,m=room)=>cast(m,radial(d,t),y,[0,-1,0])?.point.y
const facing=(m,d,t,y,sign=-1)=>{
  const a=grid.angle+t*Math.PI/180
  return cast(m,radial(d,t),y,[sign*Math.cos(a),0,sign*Math.sin(a)])
}
const finish=h=>h.object.geometry.attributes.finish.getX(h.face.a)

test('the lobby follows the glass radius and module at the site and both ceiling plans',()=>{
  for(const r of [9.7755,9.7798,9.7834])close(p.drum,r,.005)
  close(p.moduleAngle,5.265)
  close(portal,-20.855)
  close(p.landingR,6.277)
  const [a,b]=p.entryPanes.map(i=>p.lobbyGlass[i])
  close(Math.hypot(a[0]-b[0],a[1]-b[1]),1.795,.002)
  assert.ok(names.items.find(w=>w.text==='NATURAL SCIENCES II'))
})

test('an open pair of entrance doors leads into the double-height lobby from Ring Road',()=>{
  for(const q of [-1.9,0,1.9]){
    const t=portal+q
    for(const d of [11.02,10.4,9.77,9.43,8.91,7.14,6.83]){
      assert.ok(!world.obstacle(...radial(d,t),.24))
    }
    for(const m of [room,glass])
      assert.ok((facing(m,11,t,p.ground+1)?.distance??Infinity)>2.86,'door blocked '+t)
    close(down(7.87,t,p.second+.54),p.ground,.005)
    close(down(5.86,t,p.second+.54),p.second,.005)
    close(down(7.87,t,p.third+.54),p.third,.005)
  }
  close(down(7.918,-50,p.second+.54),p.second,.005)
  close(down(7.918,-50,p.second-.66),p.ground,.005)
})

test('vision lights, lobby guard and awning read from either side',()=>{
  for(const y of [13.47,17.9,22.62,27.29]){
    const t=-9.03
    const a=facing(glass,10.2,t,y),b=facing(glass,9.09,t,y,1)
    close(a.distance+b.distance,1.11,.0001)
    assert.equal(finish(a),y<16?mesh.GLASS:mesh.COATED_GLASS)
    close(10.2-a.distance,p.drum,.026)
    assert.ok(a.face.normal.dot(b.face.normal)<-.999)
  }
  const guard=facing(glass,5.81,-14.7,p.second+.613,1)
  assert.equal(finish(guard),mesh.RAIL_GLASS)
  close(guard.distance+5.81,p.landingR,.012)
  const x=radial(12.513,-12.43)
  const top=cast(glass,x,17.2,[0,-1,0]),bottom=cast(glass,x,13.2,[0,1,0])
  close(top.point.y,16.405,.018)
  close(top.point.y,bottom.point.y)
  assert.ok(top.face.normal.dot(bottom.face.normal)<-.999)
})

test('the glazed and solid meshes have finite normals and no zero-area faces',()=>{
  for(const batch of [near,film,far]){
    const idx=batch.idx,xyz=batch.pos,n=batch.normals
    assert.ok(xyz.length&&xyz.every(Number.isFinite))
    for(let i=0;i<n.length;i+=3)
      assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.992)
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    for(let i=0;i<idx.length;i+=3){
      a.fromArray(xyz,3*idx[i])
      b.fromArray(xyz,3*idx[i+1]).sub(a)
      c.fromArray(xyz,3*idx[i+2]).sub(a)
      assert.ok(b.cross(c).lengthSq()>1e-16,'degenerate triangle '+i/3)
    }
  }
})

const [grades,{naturalTwoCourt}]=await modules('world/naturalTwoSite','world/naturalTwoCourt')
const {naturalTwoLevel:level,naturalTwoObstacle:blocked,underNaturalTwo:cut,naturalPads}=grades
const floor=new mesh.Batch()
naturalTwoCourt(floor)
const paving=floor.mesh(material)

function walk(path,start=p.ground,step=.071,r=.24){
  let previous=start,worst=0
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i]
    const n=Math.max(1,Math.ceil(Math.hypot(u-a,v-b)/step))
    for(let j=0;j<=n;j++){
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n,pt=plan([x,z])
      const y=level(...pt,previous,previous+.233)
      assert.ok(Number.isFinite(y),'gap at '+[x,z,previous])
      assert.ok(!world.obstacle(...pt,r,y),'wall at '+[x,z,y])
      assert.ok(!blocked(...pt,y,r),'rail at '+[x,z,y])
      worst=Math.max(worst,Math.abs(y-previous))
      previous=y
    }
  }
  assert.ok(worst<.18,'step of '+worst)
  return previous
}
const roundPath=points=>points.map(([d,t])=>p.polar(d,t))
const flights=roundPath([[14.06,-50.8],[14.06,-58],[14.06,-63],[14.06,-68],[14.06,-74],
  [14.06,-80.25],[15.533,-80.25],[15.533,-75],[15.533,-67],[15.533,-62],
  [15.533,-56],[15.533,-52.13],[14.06,-52.13],[14.06,-50.8]])
const southwest=[[20.49,26.49],[20.49,32.62],[22.57,32.62],[22.57,26.49],[20.49,26.49]]
const repeat=row=>Array.from({length:4},()=>row).flat()
test('both return stairs run from first floor to terrace and back, including all half-landings',()=>{
  for(const step of [.044,.106,.207])for(const route of [repeat(flights),repeat(southwest)]){
    close(walk(route,p.ground,step),p.terrace)
    close(walk(route.toReversed(),p.terrace,step),p.ground)
  }
  close(walk([[18.883,26.32],[20.491,26.32]]),p.ground)
  const approach=roundPath([[12.8,portal],[12.8,-30],[12.27,-38],[12.3,-45],[13.1,-48],[14.06,-51]])
  close(walk(approach),p.ground)
})

test('each curved landing is open to its own lobby with clearance at the doors',()=>{
  const a=p.landingAngle
  close(walk(roundPath([[13.043,portal],[8,portal],[4,portal],[2,portal]])),p.ground)
  for(const [index,y] of p.levels.entries()){
    if(index===0)continue
    close(walk(roundPath([[14.06,-51.35],[13.48,a],[11,a],[9.118,a],[index===4?9.13:5,a]]),y),y)
    const hit=facing(room,10.67,a,y+1.25)
    assert.ok(!hit||hit.distance>1.83,'door blocked on floor '+(index+1))
  }
  const station=radial(p.drum+.391,p.bearing(...p.entryStation))
  assert.ok(blocked(...station,p.ground))
  assert.ok(!blocked(...station,p.second))
  assert.ok(blocked(...radial(p.drum,-5),p.ground))
  assert.ok(blocked(...radial(p.landingR,-9),p.second))
  assert.ok(!blocked(...radial(p.landingR,-9),p.ground))
  assert.ok(blocked(...radial(16.38,-68),p.third))
  assert.ok(blocked(...radial(p.stair.split,-65),p.third+1))
  assert.ok(blocked(...plan([21.62,29]),p.third))
})

test('the four attached aprons agree with their grade field and end at the edges of the building',()=>{
  for(const [u,v] of [[6.8,6.21],[10.23,8.2],[18.91,26.107],[-42.713,-9],p.polar(12.08,-7.6)]){
    const [x,z]=plan([u,v]),y=level(x,z)
    close(cast(paving,[x,z],y+1,[0,-1,0]).point.y,y,.01)
    assert.ok(cut(x,z,22)<y-.019)
  }
  assert.equal(level(...radial(13.22,portal)),undefined)
  assert.equal(level(...plan([9,8.82])),undefined)
  assert.equal(level(0,0),undefined)
  assert.equal(cut(0,0,4),4)
  assert.equal(blocked(0,0,12),false)
  // Each supporting post of the triangulated terrain stays below
  // the corresponding finished plane, including at the stepped edges.
  for(const {a,b,c} of naturalPads.faces){
    const [u,y,v]=a.map((x,i)=>(x+b[i]+c[i])/3)
    const [x,z]=plan([u,v]),i=Math.floor(x),j=Math.floor(z),dx=x-i,dz=z-j
    const e=cut(i+1,j,20),s=cut(i,j+1,20)
    const h=dx+dz<=1?cut(i,j,20)*(1-dx-dz)+e*dx+s*dz:
      cut(i+1,j+1,20)*(dx+dz-1)+e*(1-dz)+s*(1-dx)
    assert.ok(h<y-.027&&h>11.26)
  }
})

test('lab lights, the cut rustication and corner lettering follow the two office elevations',()=>{
  const local=(dx,dz)=>[grid.c*dx-grid.s*dz,0,grid.s*dx+grid.c*dz]
  for(const u of p.labBays){
    for(const i of [0,1,2,3]){
      const h=cast(room,plan([u,p.north-2]),p.sills[i]+1.12,local(0,1))
      assert.equal(finish(h),mesh.GLASS)
      close(h.distance,2.35,.014)
    }
    assert.equal(finish(cast(room,plan([u,p.south+1]),13.33,local(0,-1))),mesh.GRANITE)
  }
  for(let i=0;i<13;i++){
    const y=p.sills[1]+.15+(p.heads[1]-p.sills[1]-.37)*i/12
    close(cast(room,plan([p.east+1,11.71]),y,local(-1,0)).distance,1.026)
    close(cast(room,plan([p.east+1,11.71]),y+.06,local(-1,0)).distance,1)
  }
})

test('the underside of each return stair is a sloping slab below the risers',()=>{
  for(let i=0;i<4;i++)for(const f of [.206,.393,.694,.816]){
    const base=p.levels[i],t=p.stair.spring+(p.stair.far-p.stair.spring)*f
    for(const [q,offset] of [[radial(14.14,t),0],[plan([20.23,27.62+4.1*f]),0],
      [plan([22.46,31.72-4.1*f]),p.halfRise]]){
      const y=base+offset+p.halfRise*f
      const h=cast(room,q,y-1.24,[0,1,0])
      close(h.point.y,y-.298,.004)
      assert.ok(h.face.normal.y<-.72&&h.face.normal.y>-.972)
      close(cast(room,q,y+.56,[0,-1,0]).point.y,base+offset+(1+Math.floor(p.runs*f))*p.riser,.004)
    }
  }
  for(const y of p.levels.slice(1))for(const r of [10.782,11.935,13.088]){
    const h=cast(room,radial(r,-48.95),y-2,[0,1,0])
    assert.equal(finish(h),mesh.LIGHT)
    close(h.point.y,y-.744)
  }
  assert.ok(blocked(...plan(p.landingTable),p.fourth))
  assert.ok(!blocked(...plan(p.landingTable),p.third))
})

test('red-granite setbacks are mitred at the two recessed courtyard corners',()=>{
  for(const [u,sign] of [[p.labEast,1],[p.officeWest,-1]]){
    const [x,z]=plan([u+sign,p.court+1]),[x1,z1]=plan([u,p.court])
    const h=cast(room,[x,z],13.731,[x1-x,0,z1-z])
    assert.equal(finish(h),mesh.GRANITE)
    close(h.distance,Math.SQRT2*1.0425)
  }
  const [x,z]=plan([12.1,8]),[x1,z1]=plan([12.1,6])
  const h=cast(room,[x,z],17.32,[x1-x,0,z1-z])
  assert.equal(finish(h),mesh.GLASS)
  close(h.distance,8-p.court+.35)
})

test('curved copper canopy, court fold and six cantilever lights have two-sided glazing',()=>{
  const sky=(at,y,tolerance=.003)=>{
    const a=cast(glass,at,y+.97,[0,-1,0]),b=cast(glass,at,y-.97,[0,1,0])
    assert.equal(finish(a),mesh.DICHROIC)
    close(a.point.y,y,tolerance)
    close(b.point.y,a.point.y)
    assert.ok(a.face.normal.dot(b.face.normal)<-.999)
  }
  for(const [d,t] of [[9.92,-23.58],[12.08,-51.2],[14.74,-51.2],[15.495,-76.18]])
    sky(radial(d,t),33.927)
  for(const [u,v] of [[7.86,-16.14],[10.4,-16.273],[19.1,-16.01]])sky(plan([u,v]),33.927)
  for(let i=0;i<6;i++)sky(plan([17.987,28.063+(i+.5)*.781]),33.739)
  sky(plan([7.93,7.89]),15.245)
  sky(plan([14.184,6.645]),15.24)
})

test('the cap and lower plenum remain distinct at each of the three exhaust heads',()=>{
  for(const u of [-34.13,-30.632,-27.134]){
    close(cast(room,plan([u+.26,-4.211]),38,[0,-1,0]).point.y,35.189)
    close(cast(room,plan([u+.765,-4.48]),38,[0,-1,0]).point.y,35.175)
    close(cast(room,plan([u-1.346,-4.48]),38,[0,-1,0]).point.y,33.491)
  }
  close(cast(room,plan([-24.964,-10.28]),38,[0,-1,0]).point.y,33.889)
})
