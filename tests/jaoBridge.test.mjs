import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'
const [{Campus,distance,bearing},{plan,metric},p,s,{jaoBridge},{Batch,CYCLE_PATH},
  {Motion,still},{Walkway},{WalkTo}]=await modules(
  'world/campus','world/surveySites','world/jaoBridgePlan','world/jaoBridgeSite',
  'world/jaoBridge','world/mesh','sim/motion','sim/walkway','sim/walkTo')
const w=createCampus(Campus)
const batch=new Batch()
jaoBridge(batch,w)
const model=new Mesh(batch.geo(),new MeshBasicMaterial())
const at=(u,v)=>plan(p.jaoGrid,u,v)
const point=(u,v,y)=>{
  const [x,z]=at(u,v)
  return {x,z,y:w.deck(x,z,y)}
}
const low=(v,d=0)=>point(p.pathAxis(v)+d,v,-8)
const high=(u,d=0)=>point(u,p.mallMiddle(u)+d,0)
const ray=(a,b)=>{
  const o=new Vector3(a.x,a.y,a.z),d=new Vector3(b.x,b.y,b.z).sub(o)
  const len=d.length()
  return new Raycaster(o,d.normalize(),0,len).intersectObject(model,false)
}
const lift=(q,h)=>({...q,y:q.y+h})
const near=(actual,expected,tolerance=.003)=>assert.ok(Math.abs(actual-expected)<tolerance,
  actual.toFixed(4)+' differs from '+expected.toFixed(4))

test('the park approach tracks the western asphalt edge all the way to the garden',()=>{
  // Cross-sections with clean grass-to-pavement intensity changes in 3DEP.
  // Stations 41–45 are under a crown on the east side of the path.
  const west=[[24,-2.593],[28,-2.601],[31,-2.607],[33,-2.498],[35,-2.351],
    [37,-2.133],[39,-1.745],[41,-1.439],[43,-1.282],[45,-1.024],[47,-.590]]
  const finish=model.geometry.getAttribute('finish')
  for(const [v,edge] of west){
    near(p.pathAxis(v)-p.pathHalf(v),edge,.172)
    for(const fraction of [-.943,0,.943]){
      const q=low(v===47?46.962:v,fraction*p.pathHalf(v))
      const hit=ray(lift(q,.13),lift(q,-.17)).find(h=>finish.getX(h.face.a)===CYCLE_PATH)
      assert.ok(hit,'continuous rideable lane at '+v)
      near(hit.uv.x,fraction,.017)
      near(hit.uv.y,v,.041)
    }
  }
  const stem=w.data.paths.find(q=>q.k==='bike'&&q.p[0]===-22.7&&q.p[1]===-243.55)
  for(const v of [16,21,25,28,31,35,39,43,47]){
    const {x,z}=low(v)
    const i=stem.p.findIndex((a,j)=>!(j%2)&&Math.hypot(x-a,z-stem.p[j+1])<.005)
    assert.ok(i>=0,'pathfinder centre at '+v)
    near(stem.widths[i/2],2*p.pathHalf(v))
  }
})

test('the surveyed ramps pass below a continuous crowned Ring Mall deck',()=>{
  for(const path of [low,high]){
    const [a,b]=path===low?[-32.1,32.1]:[-20,28.8]
    for(const dir of [1,-1]){
      for(const d of [-.89,0,.89]){
        let prev
        for(let i=0;i<=640;i++){
          const t=(dir>0?i:640-i)/640,q=path(a+t*(b-a),d)
          const h=w.deck(q.x,q.z,prev)
          near(h,q.y)
          if(prev!==undefined)near(h,prev,.115)
          assert.ok(w.free(q.x,q.z,1.15)&&!w.blockedAt(q.x,q.z,h,.817))
          if(i>25&&i<605)assert.ok(w.surface(q.x,q.z)<h-.013)
          prev=h
        }
      }
    }
  }
  const a=low(-12),b=low(12)
  near(a.y,-8.53,.028)
  near(b.y,-8.16,.028)
  near(high(0).y,-.774,.028)
  const q=low(0)
  assert.ok(w.deck(q.x,q.z)-q.y>7.4)
  near(w.deck(q.x,q.z,undefined,q.y+.212),q.y)
  near(w.deck(q.x,q.z,q.y),q.y)
  assert.equal(s.jaoBridgeLevel(-30,-203),undefined)
  assert.equal(s.underJaoBridge(-30,-203,5),5)
})

test('both portals are open in the rendered mesh at walking and riding eye heights',()=>{
  assert.ok(batch.pos.every(Number.isFinite)&&batch.normals.every(Number.isFinite))
  for(const dir of [-1,1]){
    for(const shift of [-.76,0,.76]){
      for(const height of [1.66,1.74,2.37]){
        const a=lift(low(-22*dir,shift),height),b=lift(low(22*dir,shift),height)
        assert.equal(ray(a,b).length,0)
      }
    }
  }
  for(let v=-10;v<=11;v+=.85){
    const q=low(v)
    const crown=ray(lift(q,1.68),lift(q,10))[0]
    assert.ok(crown)
    near(crown.point.y,p.soffit(p.pathAxis(v),v),.011)
    assert.ok(crown.point.y-q.y>3.44)
    near(ray(lift(q,2),lift(q,-1))[0].point.y,q.y)
    // Directly beneath a coping the downward ray first meets the guard.
    const hits=ray(lift(q,12),lift(q,3))
    assert.ok(hits.some(r=>Math.abs(r.point.y-w.deck(q.x,q.z))<.004))
  }
})

test('guards stop transverse traffic only on the upper walk and the haunches limit headroom',()=>{
  for(const u of [-15,-6,-2,0,2,6,15]){
    for(const side of [-1,1]){
      const v=p.jaoEdge(u,side)
      const [x,z]=at(u,v)
      assert.ok(w.blockedAt(x,z,w.deck(x,z)))
      assert.ok(s.jaoBridgeCameraHit(x,z,p.wallTop(u)-.13))
      assert.ok(!s.jaoBridgeCameraHit(x,z,p.wallTop(u)+.36))
      const q=point(u,v-.91*side,0)
      assert.ok(!w.blockedAt(q.x,q.z,q.y))
      if(Math.abs(u)<3)assert.ok(!w.blockedAt(x,z,w.deck(x,z,-8)))
    }
  }
  for(const u of [-5.04,5.04]){
    const q=point(u,0,-8)
    assert.ok(w.blockedAt(q.x,q.z,q.y))
    assert.ok(s.jaoBridgeCameraHit(q.x,q.z,q.y+1.83))
    const h=point(u,0)
    assert.ok(!w.blockedAt(h.x,h.z,h.y))
    assert.ok(!s.jaoBridgeCameraHit(h.x,h.z,h.y+1.8))
  }
})

test('walkers and bikes keep their floor both ways, including a mode change inside the vault',()=>{
  const m=new Motion(w),camera=new PerspectiveCamera()
  // The avatar paints a canvas logo in browsers. Keep the real camera,
  // physics and route planner while omitting only the costume in Node.
  m.character={root:new Scene(),pose(){}}
  m.walkway=new Walkway(w,[],[],[])
  for(const path of [low,high]){
    for(const dir of [-1,1]){
      const from=path(dir*(path===low?-25:-15)),to=path(dir*(path===low?25:15))
      for(const mode of ['walk','bike']){
        m.teleport({...from,yaw:bearing(from,to),pitch:.075,mode})
        m.immersive=mode==='walk'
        const input={...still(),forward:1,fast:true}
        let done=false
        for(let i=0;i<1300;i++){
          if(distance(m,to)<.292){done=true;break}
          m.step(input,1/80)
          const [u,v]=metric(p.jaoGrid,m.x,m.z)
          if(path===low)near(m.y,p.pathY(v),.081)
          else near(m.y,p.mallY(u,.5),.071)
          if(i%23===1){
            m.place(camera,1.42)
            const {x,y,z}=camera.position
            assert.ok(!s.jaoBridgeCameraHit(x,z,y))
            assert.ok(!ray({x,y,z},lift(m,1.47)).length)
          }
        }
        assert.ok(done,mode+' missed '+JSON.stringify(to))
      }
    }
  }
  const q=low(0)
  m.teleport({...q,yaw:0,pitch:.23,mode:'walk'})
  near(m.y,q.y)
  for(const mode of ['bike','walk','bike']){
    assert.ok(m.change(mode))
    near(m.y,q.y)
    m.immersive=false
    for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
      for(const pitch of [.12,.52,.936]){
        m.yaw=yaw;m.pitch=pitch
        m.place(camera,1.4)
        const {x,y,z}=camera.position
        assert.ok(y<p.soffit(...metric(p.jaoGrid,x,z))-.091)
        assert.equal(ray({x,y,z},lift(m,1.46)).length,0)
      }
    }
  }
})

test('tap-to-walk can enter, stop inside and leave through the other mouth in either direction',()=>{
  const m=new Motion(w)
  m.immersive=true
  m.walkway=new Walkway(w,[],[],[])
  const walk=new WalkTo(m.walkway,new Scene())
  for(const dir of [-1,1]){
    m.lookAt(low(dir*-23),low(dir*23))
    for(const dest of [low(1.25),low(dir*23)]){
      assert.ok(walk.start(m,dest))
      for(let i=0;i<900&&walk.active;i++){
        const keys=still()
        assert.notEqual(walk.steer(m,keys,1/24,true),'stalled')
        for(let j=0;j<4;j++)m.step(keys,1/96)
      }
      assert.ok(distance(m,dest)<.28)
      near(m.y,dest.y,.05)
    }
  }
})

test('the campus route keeps arrows on the selected walk and can replan from inside the arch',async()=>{
  const [{Pathfinder},{Navigation}]=await modules('sim/pathfinder','sim/navigation')
  const finder=new Pathfinder(w)
  for(const [from,to,below] of [
    [low(-30),low(30),true],[low(30),low(-30),true],[low(-4),low(23),true],
    [low(-23),low(4),true],[high(-16),high(23),false],[high(23),high(-16),false],
  ]){
    const route=finder.find(from,to)
    assert.ok(route?.length)
    let y=from.y
    for(let j=1;j<route.length;j++){
      const a=route[j-1],b=route[j],n=Math.ceil(distance(a,b)/.128)
      for(let i=0;i<=n;i++){
        const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
        const height=w.deck(x,z,y)
        near(height,y,.168)
        assert.equal(height< -7,below)
        assert.ok(!w.blockedAt(x,z,height,.301))
        y=height
      }
      near(w.deck(b.x,b.z,b.y),y,.045)
    }
    near(y,to.y,.05)
  }
  const m=new Motion(w),nav=new Navigation(w,new Scene(),m.carts)
  nav.finder=finder
  for(const [from,to] of [[low(2),high(5)],[high(5),low(2)],[low(0),high(0)],[high(0),low(0)]]){
    m.lookAt(from,to)
    m.y=from.y
    nav.set(m,{entry:to})
    nav.follow(m)
    assert.ok(nav.following)
    near(nav.marker.position.y,to.y)
    assert.equal(nav.update(m,.02),undefined)
    let arrived=false
    for(let i=0;i<800&&!arrived;i++){
      const keys=still()
      assert.notEqual(nav.control(m,keys,1/16),'stalled')
      for(let j=0;j<4;j++)m.step(keys,1/64)
      arrived=Boolean(nav.update(m,1/16))
    }
    assert.ok(arrived)
    near(m.y,to.y,.4)
  }
})

test('the signed lamp lies outside the clear lane and both verges follow the one-metre grid',()=>{
  const lamp=p.signLamp
  const y=w.ground(lamp.x,lamp.z)
  assert.ok(w.blockedAt(lamp.x,lamp.z,y))
  assert.ok(!w.blockedAt(lamp.x-1.3,lamp.z,y))
  const head=ray({x:lamp.x,y:y+5,z:lamp.z},{x:lamp.x,y:y+.723,z:lamp.z})[0]
  near(head.point.y,y+3.845,.013)
  for(const [u,v] of [[14,14],[-15,16],[-11,-8],[-3,36.9],[3,41.14],[.176,42.1]]){
    const [x,z]=at(u,v)
    const y=w.ground(x,z),q={x,z,y}
    const floor=ray(lift(q,.61),lift(q,-.17))
    assert.ok(floor.some(hit=>Math.abs(hit.point.y-y-.017)<.009))
  }
})


test('the two cast arches follow separate surveyed curves and clear the central 2.4 m',()=>{
  for(const [side,west,centre,east] of [[-1,-5.65,-4.22,-5.23],[1,-5.47,-4.18,-5.38]]){
    for(const [u,y] of [[-4,west],[0,centre],[4,east]]){
      near(p.rim(u,side),y,.079)
      const [x,z]=at(u,p.mouth(u,side)-side*.08)
      const q={x,z,y}
      near(ray(lift(q,.526),lift(q,-.723))[0].point.y,y,.093)
    }
  }
  for(let v=-10.9;v<12;v+=.1)for(let i=-12;i<=12;i++){
    const q=low(v,i*.1)
    assert.ok(p.soffit(p.pathAxis(v)+i*.1,v)-q.y>3.25)
  }
})

test('the northeast concrete lip reaches the last two bright returns before it dives into turf',()=>{
  for(const [u,y] of [[6.468,-7.545],[6.523,-7.85]]){
    const [x,z]=at(u,p.mouth(u,-1)+.271)
    const q={x,y,z}
    const hit=ray(lift(q,.37),lift(q,-.74))[0]
    near(hit.point.y,y,.024)
  }
})
