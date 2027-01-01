import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus,distance,bearing},{plan,metric},p,{healthBridge},{Batch},{Motion,still},
  {Walkway},{Pathfinder},{Navigation}]=await modules('world/campus','world/surveySites',
  'world/studentHealthBridgePlan','world/studentHealthBridge','world/mesh','sim/motion',
  'sim/walkway','sim/pathfinder','sim/navigation')
const w=createCampus(Campus)
const layers=[true,false].map(detail=>{
  const g=new Batch()
  healthBridge(g,detail)
  return g.mesh(new MeshBasicMaterial())
})
const at=(u,v)=>plan(p.dceGrid,u,v)
function point(u,v,below=false){
  const [x,z]=at(u,v)
  return {x,z,y:below?w.ground(x,z):w.deck(x,z)}
}
const floor=(u,v)=>point(u,v,true)
const position=(u,v,y)=>{const [x,z]=at(u,v);return {x,z,y}}
const close=(actual,expected,d=.003)=>assert.ok(Math.abs(actual-expected)<d,
  `Expected ${expected} within ${d}, got ${actual}`)
function ray(mesh,a,b){
  const o=new Vector3(a.x,a.y,a.z),dir=new Vector3(b.x,b.y,b.z).sub(o),len=dir.length()
  return new Raycaster(o,dir.normalize(),0,len).intersectObject(mesh,false)[0]
}
function top(mesh,u,v,y,above=.29){
  return ray(mesh,position(u,v,y+above),position(u,v,y-.41))?.point.y
}
const upper=u=>point(u,p.dceCenter(u))
const paths=[
  [floor(6.98,-8),floor(5.56,10)],[floor(12.8,-8),floor(11.4,10)],
  [floor(24.95,-8),floor(22.8,10)],[floor(32.68,-8),floor(30.78,7)],
]

test('the arched top chord, sloping pavement and both measured lips survive the LOD change',()=>{
  const b=w.bridges.find(b=>b.id===1196280279)
  assert.ok(b)
  close(b.w,3.496)
  close(b.len,41.811)
  close(b.height(0),14.628)
  close(b.height(b.len),14.479)
  for(const [x,y] of [[2.379,14.50],[5.38,14.701],[9.94,14.972],[17.924,15.284],
    [22.927,15.34],[28.769,15.243],[36.752,14.954],[43.549,14.643]]){
    const q=upper(x)
    close(q.y,y,.016)
    close(b.height(b.len*(p.eastLip-x)/(p.eastLip-p.westLip)),q.y)
    const v=p.dceCenter(x)
    for(const layer of layers){
      close(top(layer,x,v,q.y),q.y,.008)
      const chord=Math.max(15.16359+.157266*x-.00340852*x*x,y+1.114)
      for(const sign of [-1,1])close(top(layer,x,v+sign*1.748,chord),chord,.067)
    }
    for(const sign of [-1,1]){
      const loc=at(x,v+sign*1.666)
      assert.ok(w.blockedAt(...loc,q.y,.239))
      assert.ok(!w.blockedAt(...loc,w.ground(...loc),.239))
      assert.ok(p.dceCameraHit(...loc,q.y+.879))
      assert.ok(!w.blockedAt(...at(x,v+.856*sign),q.y,.239))
    }
  }
})

test('west switchback, steps and CE1 connections have continuous, two-way pedestrian grades',()=>{
  const ramp=[[-3.32,11.63],[-3.32,-8.94],[1.041,-8.94],[1.041,1.111]]
  const stairs=[[-3.32,11.63],[.388,11.63],[.388,1.111]]
  const span=[[2.05,1.074],[43.84,.429],[44.93,.428]]
  const north=[[44.93,-11.881],[47.1,-13.48]],south=[[44.93,7.75],[45.82,9.438]]
  for(const west of [stairs,ramp])for(const east of [north,south]){
    const pts=[[-10,10.71],[-6.23,10.57],[-5.13,11.63],...west,...span,...east].map(([x,z])=>point(x,z))
    const limit=west===ramp&&east===south?.049:.209
    walk(pts,limit)
    walk(pts.reverse(),limit)
  }
  for(const f of [p.westStair,...p.eastStairs]){
    for(let j=0;j<f.steps;j++){
      const z=f.z+f.run*Math.sin(f.angle)*(j+.5)/f.steps
      const q=point(f.x,z),y=f.low+(f.high-f.low)*(j+1)/f.steps
      close(q.y,y)
      assert.ok(w.surface(q.x,q.z)<y-.013)
      for(const side of [-1,1])assert.ok(w.blockedAt(...at(f.x+side*(f.half-.099),z),y))
      for(const layer of layers)close(top(layer,f.x,z,y),y,.006)
    }
  }
  for(const [x,z] of [[-3.23,8.92],[-3.19,-7.63],[-.98,-9.08],[1.02,-3.908],[.527,1.17],
    [44.78,-4.981],[44.833,-7.826],[44.862,-11.105],[45.63,8.294]]){
    const q=point(x,z)
    assert.ok(w.surface(q.x,q.z)<q.y-.013)
    for(const layer of layers)close(top(layer,x,z,q.y),q.y,.009)
  }
})

function walk(points,limit,level){
  let y=points[0].y
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],n=Math.ceil(distance(a,b)/.08)
    for(let i=1;i<=n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      const h=w.deck(x,z,y)
      close(h,y,limit)
      if(level==='ground')close(h,w.ground(x,z))
      assert.ok(w.free(x,z,.47)&&!w.blockedAt(x,z,h,.268),`Passage at ${[x,z,h]}`)
      y=h
    }
    close(y,w.deck(b.x,b.z,b.y),.037)
  }
}

test('the independent sidewalks and two carriageways stay below the clear span',()=>{
  for(const [a,b] of paths){
    walk([a,b],.045,'ground')
    walk([b,a],.045,'ground')
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,floor=w.ground(x,z),h=w.deck(x,z)
    assert.ok(h-floor>4.8)
    close(w.deck(x,z,undefined,h-.32),floor)
    for(const layer of layers){
      const crown=ray(layer,{x,z,y:floor+1.66},{x,z,y:h+.224})
      assert.ok(crown&&crown.point.y-floor>4.55)
      assert.ok(crown.point.y<=h-.152&&crown.point.y>h-.473)
    }
  }
  for(const [x,z] of w.data.trees){
    const [u,v]=metric(p.dceGrid,x,z)
    if(u< -5||u>47||v< -11||v>13)continue
    assert.equal(p.span.level(u,v)??p.approach.level(u,v),undefined,'trunk on deck or landing')
  }
})

test('walkers and bikes retain their floor both ways and when reloading or changing mode below the deck',()=>{
  const m=new Motion(w),camera=new PerspectiveCamera()
  m.character={root:new Scene(),pose(){}}
  m.walkway=new Walkway(w,[],[],[])
  for(const [a,b] of [...paths,[upper(2.73),upper(43.135)]])for(const [from,to] of [[a,b],[b,a]]){
    for(const mode of ['walk','bike']){
      m.teleport({...from,yaw:bearing(from,to),pitch:.075,mode})
      m.immersive=mode==='walk'
      for(let i=0;i<1250&&distance(m,to)>.224;i++){
        m.step({...still(),forward:1,fast:true},1/80)
        close(m.y,from.y>13?w.deck(m.x,m.z):w.ground(m.x,m.z),.008)
      }
      assert.ok(distance(m,to)<.24,`${mode} stalled en route to ${[to.x,to.z]}`)
    }
  }
  for(const a of [floor(6.33,.875),floor(31.61,.75)]){
    m.teleport({...a,yaw:0,pitch:.05,mode:'walk'})
    close(m.y,a.y)
    for(const mode of ['bike','walk']){
      assert.ok(m.change(mode))
      close(m.y,a.y)
      m.immersive=false
      for(const pitch of [.05,.585,.94])for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
        m.yaw=yaw
        m.pitch=pitch
        m.place(camera,1.4)
        const {x,z,y}=camera.position
        assert.ok(!p.dceCameraHit(x,z,y))
        const hit=ray(layers[0],camera.position,{...a,y:a.y+1.661})
        assert.ok(!hit,`Blocked camera at ${[x,z,y]} by ${hit?.point.toArray()}`)
      }
    }
  }
})

test('both lower sidewalk edges work in either direction without taking the stairs or changing levels',()=>{
  const finder=new Pathfinder(w)
  for(const [a,b] of [paths[0],[floor(32.8,-9),floor(27.4,8)],
    [floor(6.089,0),floor(5.8,10)],[floor(31.6,.291),floor(32.919,-9)]]){
    for(const [from,to] of [[a,b],[b,a]]){
      const points=finder.find(from,to)
      assert.ok(points?.length)
      walk([{...from},...points.slice(1)],.115,'ground')
      const length=points.slice(1).reduce((d,pt,i)=>d+distance(points[i],pt),0)
      assert.ok(length<distance(from,to)+5.17)
    }
  }
  const m=new Motion(w),nav=new Navigation(w,new Scene(),m.carts)
  m.walkway=new Walkway(w,[],[],[])
  m.immersive=true
  nav.finder=finder
  for(const [a,b] of [[floor(6,0),point(6,0)],[floor(31.6,.21),point(31.6,.21)],
    [point(-3.33,9),point(1,-4)]]){
    for(const [from,to] of [[a,b],[b,a]]){
      m.teleport({...from,yaw:bearing(from,to),pitch:.07,mode:'walk'})
      nav.set(m,{entry:to})
      nav.follow(m)
      assert.ok(nav.following)
      assert.equal(nav.update(m,.02),undefined)
      close(nav.marker.position.y,to.y)
      let arrived=false
      for(let i=0;i<1100&&!arrived;i++){
        const input=still()
        assert.notEqual(nav.control(m,input,1/16),'stalled')
        for(let j=0;j<4;j++){
          const h=m.y
          m.step(input,1/64)
          close(m.y,h,.333)
        }
        arrived=Boolean(nav.update(m,1/16))
      }
      assert.ok(arrived)
      close(m.y,to.y,.412)
    }
  }
})
