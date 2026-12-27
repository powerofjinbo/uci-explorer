import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {checkPaving} from './paving.mjs'
import {modules,createCampus} from './load.mjs'

const [{Campus},site,plan,stairs,lane,trees,cafe,store,canopy,roof,{Section},finish,
  {bookPaving},{dividers},{streetRooms,roomShader},corner,citrus,{cafeBed},{treeGround},{bookWalls}]=await modules(
  'world/campus','world/surveySites','world/studentMainPlan','world/studentBookApproach',
  'world/studentLaneGrade','world/studentLaneTrees','world/studentCafe','world/studentBookCorner',
  'world/studentRearStreet','world/studentBookRoof','world/construction','world/mesh',
  'world/studentBookPaving','world/studentServiceGate','world/glazing','world/studentCafeReturn',
  'world/studentCitrus','world/studentCafeGarden','world/trees','world/studentBookSteps')
const w=createCampus(Campus),grid=site.studentMainGrid
const coords=(x,z)=>site.plan(grid,x,z)
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b} (tolerance ${t})`)
const field=lane.bookstoreSurface
function mesh(draw){
  const batch=new finish.Batch()
  draw(new Section(batch,grid))
  return batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
}
const court=mesh(bookPaving)
const shop=mesh(t=>{
  store.bookCornerFacade(t,true)
  canopy.rearStreet(t,true)
  roof.bookstoreRoof(t,true)
})
const ray=new Raycaster()
function trace(mesh,x,z,y,dir=[0,-1,0]){
  const [a,b]=coords(x,z),[u,h,v]=dir
  ray.set(new Vector3(a,y,b),new Vector3(u*grid.c-v*grid.s,h,v*grid.c+u*grid.s))
  const hit=ray.intersectObject(mesh,false)[0]
  assert.ok(hit,`No hit near ${x},${z}`)
  return [...site.metric(grid,hit.point.x,hit.point.z),hit.point.y,
    mesh.geometry.attributes.finish.getX(hit.face.a)]
}

test('shop corner follows the plan curve and the upper lite is inset from the fascia',()=>{
  const c=plan.bookCorner
  for(const p of plan.bookArc)close(Math.hypot(p[0]-c.x,p[1]-c.z),c.radius)
  for(let j=2;j<12;j++){
    const a=Math.PI*(j+.5)/28,u=Math.sin(a),v=-Math.cos(a)
    const radius=y=>{
      const [x,z]=trace(shop,c.x+u*8,c.z+v*8,y,[-u,0,-v])
      return Math.hypot(x-c.x,z-c.z)
    }
    close(radius(3.18),c.radius*Math.cos(Math.PI/56),.003)
    close(radius(1.461),radius(3.18)-.132,.003)
    assert.equal(w.obstacle(...coords(c.x+u*5.6,c.z+v*5.6),0),undefined)
    assert.ok(w.obstacle(...coords(c.x+u*4.86,c.z+v*4.86),0))
  }
  close(trace(shop,63.443,-33.67,7)[2],roof.cornerDeck)
})

test('shop drainage has closed roof panels on either side of every valley',()=>{
  // Trace the membrane itself, below the coping and maintenance pads.
  const membrane=mesh(t=>roof.bookstoreRoof(t,false))
  for(let i=1;i<roof.shopDrainage.length;i++){
    const [a,lo]=roof.shopDrainage[i-1],[b,hi]=roof.shopDrainage[i]
    // Beyond the café only the narrow return reaches the curved wall.
    const x=b>plan.hillThreshold?42.231:49.759
    for(const part of [.001,.5,.999]){
      const k=Math.min(part,(plan.hillArc(x)-.02-a)/(b-a))
      const z=a+(b-a)*k
      const h=lo+(hi-lo)*k
      close(roof.shopRoofY(z),h)
      const data=trace(membrane,x,z,7)
      close(data[2],h,.001)
      assert.equal(data[3],finish.MEMBRANE)
    }
  }
  close(trace(shop,69.576,10.673,5)[2],canopy.canopyLine.top,.035)
})

test('perpendicular and diagonal flights reach the same sunken landing',()=>{
  for(const f of stairs.bookFlights){
    const xy=(u,v)=>stairs.flightXY(f,u,v)
    for(const v of [f.l+.228,(f.r+f.l)*.5,f.r-.229]){
      for(let j=0;j<=f.n;j++){
        const u=stairs.nosing(f,j-.5)
        const [x,z]=xy(u,v),y=stairs.stepHeight(f,j)
        close(field(x,z),y,j===f.n?.092:.001)
        close(trace(court,x,z,1)[2],field(x,z))
        assert.equal(w.obstacle(...coords(x,z),0),undefined)
      }
    }
  }
  for(const p of [[65.142,-37.356],[66.879,-35.754],[68.337,-33.376]])
    close(field(...p),stairs.vestibuleY)
})

test('the terrace, lane and both sides of Pereira Drive clear the terrain',()=>{
  let count=0
  for(let x=-32.531;x<89.215;x+=.15441)for(let z=-66.02;z<52.034;z+=.15383){
    const y=field(x,z)
    if(y===undefined)continue
    const p=coords(x,z)
    close(w.deck(...p),y)
    assert.ok(w.surface(...p)<y-.068,`Terrain ridge at ${x}, ${z}`)
    count++
  }
  assert.ok(count>119000)
  for(const [x,z] of dividers)assert.ok(Number.isFinite(field(x,z)))
  for(let x=62;x<78.92;x+=.137)for(let z=-50.72;z< -36.94;z+=.141)
    assert.ok(Number.isFinite(field(x,z)),`No surface near ${x}, ${z}`)
})

test('a face covers each measured paving sample, including both curb returns',()=>{
  const {count}=checkPaving(court,(x,z)=>site.metric(grid,x,z),field,
    [-32.54,89.22,-66.4,52.035],.071295,.002,.000027)
  assert.ok(count>560000)
})

test('the registered street trees keep their canopy heights and do not occupy the stairs',()=>{
  const n=w.data.trees.length
  trees.laneTrees(w.data.trees)
  assert.equal(w.data.trees.length,n)
  for(const row of trees.streetPlanting)for(const [x,z,h] of row){
    const [a,b]=coords(x,z)
    const found=w.data.trees.filter(([u,v])=>Math.hypot(u-a,v-b)<.032)
    assert.equal(found.length,1)
    close(found[0][2]+field(x,z),h)
    for(const f of stairs.bookFlights){
      const u=(x-f.x)*Math.cos(f.a)+(z-f.z)*Math.sin(f.a)
      const v=(z-f.z)*Math.cos(f.a)-(x-f.x)*Math.sin(f.a)
      assert.ok(u<f.low-.33||u>f.high+.33||v<f.l-.33||v>f.r+.33)
    }
  }
})

test('retaining walls close the outside mitres, the coping underside and both ends',()=>{
  const walls=mesh(bookWalls),g=walls.geometry,edges=new Map()
  const p=g.getAttribute('position')
  const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].join(',')
  for(let f=0;f<g.index.count;f+=3){
    for(let k=0;k<3;k++){
      const a=key(g.index.getX(f+k)),b=key(g.index.getX(f+(k+1)%3))
      assert.notEqual(a,b)
      const e=a+'>'+b
      assert.ok(!edges.has(e),'overlap along '+e)
      edges.set(e,b+'>'+a)
    }
  }
  for(const e of edges.values())assert.ok(edges.has(e),'unmatched edge '+e)
  const {turnIn:x,turnV:z,turnHeight}=corner
  // A ray near the outside tip used to fall through the gap between
  // two slabs ending at the wall centreline.
  for(const offset of [.027,.087,.112]){
    const hit=trace(walls,x-offset,z-offset,.7)
    close(hit[2],turnHeight(x,z),.003)
    assert.equal(hit[3],finish.EXPOSED)
  }
})

test('both rows of cafe seats clear the retaining wall and land on concrete',()=>{
  const side=cafe.cafeTables.filter(([x])=>x>plan.hillX)
  assert.equal(side.length,3)
  for(const [x,z] of side){
    const a=cafe.chairAngle(x,z)
    for(const u of [-.885,-.489,.489,.885])for(const v of [-.265,.265]){
      const p=x+u*Math.cos(a)-v*Math.sin(a),q=z+u*Math.sin(a)+v*Math.cos(a)
      assert.ok(p<lane.wallX(q)-.122)
      close(trace(court,p,q,1)[2],field(p,q))
      assert.equal(trace(court,p,q,1)[3],finish.EXPOSED)
    }
  }
})

test('the planter changes sides at the trellis and closes against Ring Mall',()=>{
  const {turnIn,turnV,bedJoin,bedEnd,bedX,rimLine,farLane}=corner
  // Inspect every grid square across the transition from the shopfront
  // to the higher passage, with a separate check of the swept apron.
  let count=0
  for(let x=65.942;x<79.51;x+=.04927)for(let z=50.073;z<=61.76;z+=.04837){
    const y=field(x,z)
    if(y===undefined)continue
    const p=coords(x,z)
    close(w.deck(...p),y)
    assert.ok(w.surface(...p)<y-.071,`Surface protrudes at ${x}, ${z}`)
    count++
  }
  assert.ok(count>54000)
  const result=checkPaving(court,(x,z)=>site.metric(grid,x,z),field,
    [turnIn-.014,79.125,51.91,bedEnd+.117],.05379,.001,.00003)
  assert.ok(result.count>32000)
  for(let z=plan.hillThreshold+.01;z<bedEnd;z+=.0641){
    const start=z<turnV?plan.cafeBound:z<bedJoin?turnIn:bedX
    for(let x=start+.005;x<farLane(z);x+=.0647)assert.ok(Number.isFinite(field(x,z)),`Gap at ${x}, ${z}`)
    assert.ok(Number.isFinite(field(rimLine(z)-.043,z)))
  }
  const joint=mesh(t=>cafeBed(t,w))
  assert.ok(joint.geometry.attributes.position.array.every(Number.isFinite))
  for(let z=52.121;z<bedEnd;z+=.319){
    const a=farLane(z)
    close(trace(joint,a+.001,z,4)[2],field(a,z),.006)
    close(trace(joint,a+2.125,z,4)[2],w.surface(...coords(a+2.125,z))-.041,.028)
  }
})

test('citrus stems retain their surveyed heights and the corner table stays on paving',()=>{
  const n=w.data.trees.length
  citrus.citrusTrees(w.data.trees)
  assert.equal(w.data.trees.length,n)
  assert.equal(citrus.grove.length,8)
  for(const [a,b,h] of citrus.grove){
    const [x,z]=coords(a,b)
    const hits=w.data.trees.filter(([u,v])=>Math.hypot(u-x,v-z)<.027)
    assert.equal(hits.length,1)
    close(treeGround(hits[0],w)+hits[0][2],h)
    assert.ok(treeGround(hits[0],w)>w.surface(x,z))
    if(a>corner.bedX)assert.equal(trace(court,a,b,4)[3],finish.MULCH)
  }
  const [x,z]=cafe.cafeTables.find(([a,b])=>a>corner.turnIn&&a<plan.hillX&&b>52)
  const angle=cafe.chairAngle(x,z)
  for(const i of [-.885,-.489,.489,.885])for(const j of [-.265,.265]){
    const a=x+i*Math.cos(angle)-j*Math.sin(angle),b=z+i*Math.sin(angle)+j*Math.cos(angle)
    assert.ok(b<corner.turnV-.134)
    close(w.deck(...coords(a,b)),plan.hillFloor,.009)
  }
})

test('parallax boxes for the two street rooms enclose their own full runs of glazing',()=>{
  assert.equal(streetRooms.length,2)
  for(const [k,{x,z,width,top}] of streetRooms.entries()){
    const i=k===0?6:8
    const [u,a]=plan.serviceStreet[i],b=plan.serviceStreet[i+1][1]
    const [l,v]=site.metric(grid,x,z)
    close(u,l)
    close((a+b)/2,v)
    assert.ok(width>(b-a)/2)
    assert.ok(top+plan.hillFloor>(k?2.219:2.427))
    assert.ok(roomShader.includes(x.toFixed(5))&&roomShader.includes(z.toFixed(5)))
    const pane=trace(shop,u+1.95,k?42.19:26.129,1.388,[-1,0,0])
    close(pane[0],u-.873)
    assert.equal(pane[3],finish.STUDY_GLASS)
  }
})
