import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{lectureHall},plan,{hallGrade}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/lectureHall','world/lectureHallPlan',
  'world/engineeringSite')
const {engineeringGrid:grid}=sites
const batch=new mesh.Batch(),distant=new mesh.Batch()
lectureHall(batch,new Inscriptions())
lectureHall(distant)
const material=new MeshBasicMaterial()
const near=batch.mesh(material),far=distant.mesh(material)
const triangles=m=>m.geometry.index.count/3

function close(a,b,tol=.003,label=''){
  assert.ok(Math.abs(a-b)<=tol,`${label} ${a} differs from ${b} by more than ${tol}`)
}
// Front faces only, in the engineering grid: a reversed sheet is a miss.
function cast(model,u,y,v,dx=0,dy=-1,dz=0){
  const [x,z]=sites.plan(grid,u,v)
  const d=new Vector3(dx*grid.c-dz*grid.s,dy,dx*grid.s+dz*grid.c).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function hit(...a){
  const p=cast(...a)
  assert.ok(p,'No outward face at '+a.slice(1))
  return p
}
const down=(model,u,v,y=30)=>hit(model,u,y,v).point.y
const up=(model,u,v,y)=>hit(model,u,y,v,0,1,0).point.y
// Plan coordinate at which a level ray first meets the building.
const fromMall=(model,u,y,v=75)=>v-hit(model,u,y,v,0,0,-1).distance
const fromWest=(model,v,y,u=-30)=>u+hit(model,u,y,v,1,0,0).distance
const fromEast=(model,v,y,u=45)=>u-hit(model,u,y,v,-1,0,0).distance
const fromRear=(model,u,y,v=15)=>v+hit(model,u,y,v,0,0,1).distance

test('both roofs follow the surveyed falls with no solid block or false parapet',()=>{
  for(const model of [near,far]){
    for(const [u,v]of [[8,36],[15,44],[25,53],[27.5,36],[17,55],[7,45]])
      close(down(model,u,v),plan.roofHeight(u,v),model===near?.01:.045,'main roof '+[u,v])
    // The rear corner is roofed at the deck level, not at the parapet.
    close(down(model,28.6,37),plan.roofHeight(28.6,37),.03)
    for(const [u,v]of [[-8,42],[-6,48],[1,46],[4,41]])close(down(model,u,v),plan.lowHeight(u,v),.03,'low roof '+[u,v])
    // The low deck passes from the eave into the canopy.
    for(const v of [52.3,52.6,52.82,53.1,55])close(down(model,3.5,v),plan.lowDeck,.03,'canopy joint '+v)
    // It drains to the rear, where no vent rises from the lowest point.
    assert.ok(down(model,-1.5,40)<13.76)
    for(const [u,v]of [[-1.86,39.87],[-.9,39.8]])assert.ok(down(model,u,v)<13.85)
  }
  for(const [u,v]of [[17,56.55],[5.27,45],[29.75,36],[24,32.05],[12,32.6]])close(down(near,u,v),plan.capTop,.003,'coping '+[u,v])
  // Tapered insulation spans two thirds of a metre inside the coping.
  for(const [u,v,y]of [[15,56.16,17.32],[5.66,45,17.32],[12,33,17.32],[28.75,46,17.25],[29.36,36,17.25]])
    close(down(near,u,v),y,.03,'cant '+[u,v])
})

test('roof fixtures stand where the aerial photographs show them',()=>{
  const {lowDrain:d}=plan
  // White flashing lies flat on the membrane around a low strainer.
  for(const [u,v]of [[d.u-.5,40.1],[d.u+.5,40.2]]){
    const p=hit(near,u,20,v),c=near.geometry.getAttribute('color')
    close(p.point.y,plan.lowHeight(u,v)+.012,.004)
    assert.ok(c.getY(p.face.a)>.6,'white flashing')
  }
  close(down(near,d.u+.02,d.v+.02),plan.lowHeight(d.u,d.v)+.09,.01)
  close(down(near,plan.lowCap[0]+.02,plan.lowCap[1]+.02),plan.lowHeight(...plan.lowCap)+.24,.01)
  for(const [u,v]of plan.pipes)close(down(near,u+.02,v+.02),plan.roofHeight(u,v)+.22,.01)
  // Both high drains lie on the low side, near the two folds.
  for(const [i,[u,v]]of plan.drains.entries()){
    assert.ok(u>28.3&&Math.abs(v-plan.folds[1-i])<1)
    assert.ok(down(near,u+.02,v+.02)<17.2)
  }
  // The four vents of the earlier model have no counterpart in either source.
  for(const [u,v]of [[6.818,34.28],[7.73,34.31],[27.7,41.786],[27.7,47.754]])
    close(down(near,u,v),plan.roofHeight(u,v),.01)
})

test('the street corner is open to the high ceiling behind one square pier',()=>{
  for(const model of [near,far]){
    close(fromMall(model,5.4,15),plan.front);close(fromWest(model,56.3,15),plan.west)
    close(fromMall(model,5.75,15),plan.front)
    for(const [u,v]of [[7,51],[9,54],[6,54]])close(up(model,u,v,14.6),plan.soffit)
    // Three separate planes, a full module and three quarters inside.
    close(fromMall(model,6.6,15),plan.recess.v,.08);close(fromMall(model,8.4,14.5),plan.recess.v,.08)
    close(fromMall(model,10.2,14.5),plan.recess.v+10.2-plan.recess.a,.12)
    close(fromWest(model,54.6,14.5),plan.recess.u,.08)
    close(fromMall(model,11.98,15),plan.front);close(fromMall(model,12.4,15.9),plan.front)
    // The fascia is flush with the ceiling and has no lower beam.
    close(fromMall(model,8,16.2),plan.front)
    assert.ok(fromMall(model,8,16.13)<54.5)
  }
  assert.ok(plan.front-plan.recess.v>6.6)
})

test('the L-shaped canopy rests on narrow piers and deep inner piers',()=>{
  for(const model of [near,far]){
    for(const [u,v]of plan.piers.slice(0,4)){
      close(fromMall(model,u-.17,12.2,59.85),v+plan.pierWidth/2,.003)
      close(fromMall(model,u,13.3,59.85),plan.canopy.front)
    }
    for(const u of [3.875,7.265,10.655])assert.ok(fromMall(model,u,12.4,59.85)<57,'open bay at '+u)
    for(const [u,v]of [[3.2,55],[8,58],[4,50.8],[-6,51.5]])close(up(model,u,v,12.4),plan.lowSoffit)
    for(const [u,v]of [[-5,52.7],[2.1,57.8],[8,59.5],[5.7,54.5],[7.4,56.2]])close(up(model,u,v,12.4),plan.beam)
    for(const [a,b,c,d]of plan.innerPiers){
      close(fromMall(model,(a+b)/2+.02,12.1,d+.4),d,.003);close(fromWest(model,(c+d)/2,12.6,a-.3),a)
    }
    // The gap between the canopy and the recessed wall rises to the ceiling.
    close(up(model,8.4,54,12),plan.soffit)
  }
  // Concrete feet are 65 mm wider on each side.
  for(const [u,v]of plan.piers.slice(0,4))close(fromMall(near,u-.17,10.6,59.85),v+plan.plinthWidth/2)
})

test('one wall plane joins the smaller room to the tall recess with real door openings',()=>{
  const v=plan.recess.v
  for(const model of [near,far]){
    for(const u of [-11.2,-6.5,-2,1.2,3.6,5.6])assert.ok(Math.abs(fromMall(model,u,12.2,52.3)-v)<.09,'wall at '+u)
    for(const {door:[a,b]}of plan.longWall){
      const u=a+(b-a)*.37,leaf=fromMall(model,u,11.9,52.3)
      close(leaf,v+.004,.012,'door leaf '+u)
      close(leaf,fromMall(model,b+.3,11.9,52.3),.12)
      assert.ok(fromMall(model,b+.3,11.9,52.3)-leaf>.035,'leaf is set back')
      // At least two metres of clear height above the falling pavement.
      const clear=plan.doorHead-.052-hallGrade((a+b)/2,v)
      assert.ok(clear>2&&clear<2.45,String(clear))
    }
    // The pair on the return wall mirrors the pair on the short wall.
    close(fromWest(model,54.4,11.9,9.6),plan.recess.u-.004,.012)
  }
  // The splay carries three glazed cases in a shallow metal frame.
  const H=Math.SQRT1_2,d=(plan.boards[1][0]+plan.boards[1][1])/2
  const u=plan.recess.a+d*H-2*H,z=plan.recess.v+d*H+2*H
  const p=hit(near,u,11.95,z,H,0,-H)
  assert.ok(p.distance>1.85&&p.distance<1.96,String(p.distance))
})

test('white tile crosses mark the fourteen joints of both street facades',()=>{
  const y=plan.belt+.0985
  assert.equal(plan.offsets.length,14)
  close(plan.offsets[13],plan.span-plan.edge,.08)
  for(const [i,x]of plan.offsets.entries()){
    for(const model of [near,far]){
      close(fromMall(model,plan.west+x+.0985,y),plan.front+(model===near?.018:.012),.002)
      close(fromWest(model,plan.front-x-.0985,y),plan.west-(model===near?.018:.012),.002)
    }
    // A real joint separates the tiles in the near model.
    if(i%5===0)assert.ok(fromMall(near,plan.west+x,y)<plan.front+.01)
  }
  // A single and three pairs precede the return beside the rear corner.
  for(const [i,x]of plan.offsets.slice(0,8).entries()){
    const u=fromEast(near,plan.front-x-.0985,y)
    if(i<7)close(u,plan.east+.018)
    else assert.ok(u<plan.east+.005,'No fourth pair in the photograph')
  }
  // The mid-bays and the unseen rear carry no tile.
  for(const x of plan.centres.slice(0,3))assert.ok(fromMall(near,plan.west+x+.0985,y)<plan.front+.005)
  for(const x of [1,3.367,7])assert.ok(fromRear(near,plan.jog.east-x-.0985,y)>plan.jog.rear-.005)
})

test('the projecting rear corner opens at the service level below a separate ledge',()=>{
  const {back,jog,ledge}=plan
  for(const model of [near,far]){
    close(fromRear(model,26,14.5),jog.rear);close(fromEast(model,36,14.5),jog.east)
    close(fromRear(model,29.5,11.8),jog.rear)
    for(const [u,v]of [[28.5,34],[26,36],[25,33]])close(up(model,u,v,11.5),plan.rearSoffit)
    close(fromRear(model,28,11.8),back.v);close(fromEast(model,34,11.8),back.u)
    close(fromRear(model,24.5,11.8),back.b+24.5-back.u)
    for(const [u,v]of [[26,31.6],[30.2,36]])close(down(model,u,v,11.5),ledge.top,.03)
    assert.ok(down(model,27,35,11.5)<7.9)
    // There is headroom for the paired doors below the ledge.
    const floor=down(model,28.5,36,9.5)
    assert.ok(ledge.top-ledge.depth-floor>2.5&&floor>7.2,String(floor))
    close(fromEast(model,45,14.5),plan.east);close(fromRear(model,12,14.5),plan.rear)
  }
})

test('raised serif lettering keeps the photographed widths and positions',()=>{
  const g=near.geometry,p=g.getAttribute('position'),f=g.getAttribute('finish')
  const points=[]
  for(let i=0;i<p.count;i++)if(f.getX(i)===mesh.BRONZE||f.getX(i)===mesh.BURNISHED){
    const [u,v]=sites.metric(grid,p.getX(i),p.getZ(i));points.push([u,p.getY(i),v])
  }
  const span=(a,k)=>[Math.min(...a.map(p=>p[k])),Math.max(...a.map(p=>p[k]))]
  const line=(test,k,centre,{width,y})=>{
    const [a,b]=span(points.filter(p=>test(p)&&p[1]>y-.03&&p[1]<y+plan.signs.height+.03),k)
    close(b-a,width,.05,'width');close((a+b)/2,centre,.03,'centre')
  }
  const mall=p=>p[2]>plan.front-.001&&p[0]>20,west=p=>p[0]<plan.west+.001&&p[2]<55.8,number=p=>p[0]<plan.west+.001&&p[2]>55.8
  for(const row of plan.signs.mall.rows)line(mall,0,plan.signs.mall.u,row)
  for(const row of plan.signs.corner.rows)line(west,2,plan.signs.corner.v,row)
  line(number,2,plan.signs.number.v,plan.signs.number)
  const proud=points.filter(mall).map(p=>p[2]-plan.front)
  close(Math.max(...proud),.026,.002);assert.ok(Math.min(...proud)>.003)
})

test('the trellis stays clear of the route seen in the third photograph',()=>{
  for(const p of plan.panels)close(p.top,13.72)
  for(const u of [-7.4,-6.5,-5.5])for(const y of [11.2,12,12.8])
    assert.ok(fromMall(near,u,y,54.5)<52.5,`${u} ${y}`)
  // Uprights stand on the centres of the four paired joints beside the entry.
  for(const [i,u]of plan.wallPanels.slice(0,4).entries())close(u,plan.west+plan.edge+(i+3)*plan.module-plan.pair/2)
  assert.equal(plan.panels.length,15)
})

test('suggested wall outlines keep the doors, walk and canopy open',()=>{
  const inside=(p,[x,y])=>p.reduce((c,[a,b],i)=>{
    const [d,e]=p[(i+1)%p.length]
    return (b>y)!==(e>y)&&x<a+(y-b)*(d-a)/(e-b)?!c:c
  },false)
  const free=(u,v)=>!plan.lectureHallWalls.some(p=>inside(p,[u,v]))
  for(const {door:[a,b]}of plan.longWall)for(const v of [50.3,51.2,52])assert.ok(free((a+b)/2,v),[a,v].join())
  for(let t=0;t<=1;t+=.05)assert.ok(free(-11+18.2*t,51.5),'walk '+t)
  for(let t=0;t<=1;t+=.05)assert.ok(free(7.2+1.6*t,58.3-7*t),'entry '+t)
  assert.ok(free(27,35)&&!free(26,40)&&!free(-5,45)&&!free(plan.west+.3,56.3))
  for(const p of plan.piers)assert.ok(!free(...p))
})

test('both levels are finite, bounded and share the building outline',()=>{
  for(const [model,limit]of [[near,31000],[far,900]]){
    assert.ok(triangles(model)<limit,String(triangles(model)))
    const p=model.geometry.getAttribute('position')
    let a=Infinity,b=-Infinity,top=-Infinity
    for(let i=0;i<p.count;i++){
      assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)))
      const [u]=sites.metric(grid,p.getX(i),p.getZ(i))
      a=Math.min(a,u);b=Math.max(b,u);top=Math.max(top,p.getY(i))
    }
    assert.ok(a>(model===near?-15.7:-11.5)&&b<30.45)
    close(top,model===near?plan.capTop:plan.cope,.003)
  }
})
