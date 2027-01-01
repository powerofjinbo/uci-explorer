import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Scene,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{Walkway},{Motion,still},{WalkTo},{plan,plazaGrid:grid},
  {Batch,GLASS},{Section},{plazaTowers,stairPoint},{plazaTower},{arcade},{wingB},{plazaCourt}] =
  await modules('world/campus','sim/walkway','sim/motion','sim/walkTo','world/surveySites',
    'world/mesh','world/construction','world/plazaStairPlan','world/plazaTower',
    'world/plazaArcade','world/plazaPlan','world/plazaCourt')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const approaches=[[14.5,-13],[-4.474,39.02],[21.511,12.513],[56.18,34.766]]
const entries=[4.9,7.675,6.439,6.519],steps=[138,74,129,104]
function point(u,v,y){
  const [x,z]=plan(grid,u,v)
  return {x,z,y:y??world.deck(x,z)}
}
const at=(q,u,v,y=q.y)=>point(...stairPoint(q,u,v),y)
const close=(a,b,e=.003)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
const material=new MeshBasicMaterial()
const paving=new Batch()
plazaCourt(paving)
const court=paving.mesh(material)
function ray(mesh,a,b){
  const v=new Vector3(a.x,a.y,a.z)
  const dir=new Vector3(b.x,b.y,b.z).sub(v),d=dir.length()
  return new Raycaster(v,dir.normalize(),0,d).intersectObject(mesh,false)[0]
}
function check(mesh,p){
  const {x,z,y}=p
  close(ray(mesh,{x,z,y:y+.123},{x,z,y:y-.145})?.point.y,y)
  assert.ok(!ray(mesh,{x,z,y:y+.041},{x,z,y:y+2.017}),'headroom at '+[x,y,z])
  close(world.deck(x,z,y),y)
  assert.ok(world.free(x,z,.535)&&walk.free(x,z,.337))
  assert.ok(!world.blockedAt(x,z,y,.308))
  assert.ok(world.surface(x,z)+.013<y)
}

test('four steel towers meet their own paving and have 445 open, supported treads',()=>{
  for(const [i,t] of plazaTowers.entries()){
    const g=new Batch()
    plazaTower(new Section(g,grid),t,true)
    const mesh=g.mesh(material)
    const first=[-3,-1,-2,-1][i]
    assert.equal(t.turns[0].k,first)
    assert.equal(t.turns.at(-1).k,[20,12,20,16][i])
    let count=0
    for(const q of t.turns){
      const y=q.k===first?entries[i]:7.948+1.016*q.k
      close(q.y,y)
      const center=q.bridge?1.52:1.6935
      const p=at(q,-center,-center)
      check(q.first?court:mesh,p)
      close(world.deck(p.x,p.z,undefined,y+.197),y)
      if(q.last)continue
      const n=q.k===first?[6,2,3,8][i]:6
      const rise=(7.948+1.016*(q.k+1)-y)/n
      assert.ok(rise>=.133&&rise<.18)
      for(let j=0;j<n;j++){
        const u=q.start+(q.end-q.start)*(j+.5)/n
        const step=at(q,u,-1.6935,y+(j+1)*rise)
        check(mesh,step)
        close(world.deck(step.x,step.z,step.y-rise),step.y)
        assert.ok(world.blockedAt(...plan(grid,...stairPoint(q,u,-2.383)),step.y,.239))
        count++
      }
    }
    assert.equal(count,steps[i])
  }
})

test('the grade return stays open underneath the upper bridges and closed fire doors',()=>{
  for(const t of plazaTowers){
    const g=new Batch()
    plazaTower(new Section(g,grid),t,true)
    const mesh=g.mesh(material)
    const zero=t.turns.find(q=>q.k===0)
    const bridge=(q,w,h=0)=>at(q,-1.402,w,q.y+h)
    assert.equal(zero.bridge,false)
    assert.ok(!ray(mesh,bridge(zero,-3,.33),bridge(zero,-3,-.33)))
    for(const q of t.turns.filter(q=>q.k>0&&q.k%4===0)){
      for(const w of [-2.15,-2.62,-3.091])check(mesh,bridge(q,w))
      const {x,z}=bridge(q,-3.555)
      assert.ok(world.blockedAt(x,z,q.y,.239))
      const hit=ray(mesh,bridge(q,-3.096,1.516),bridge(q,-3.807,1.516))
      if(q.k===20)assert.ok(!hit)
      else{
        assert.equal(g.surface[hit.face.a],GLASS)
        close(hit.distance,3.702-.077-.03-3.096)
      }
      const corner=at(q,-2.219,-2.419)
      assert.ok(world.blockedAt(corner.x,corner.z,q.y,.12))
    }
  }
})

test('walking up and down through every turn reaches the right storey at repeated coordinates',()=>{
  for(const [i,t] of plazaTowers.entries()){
    const approach=point(...approaches[i])
    const top=at(t.turns.at(-1),-1.402,-3.079)
    for(const [a,b] of [[approach,top],[top,approach]]){
      const m=new Motion(world),nav=new WalkTo(walk,new Scene())
      m.walkway=walk
      m.immersive=true
      m.teleport({...a,yaw:0,pitch:0,mode:'walk'})
      close(m.y,a.y)
      assert.ok(nav.start(m,b))
      let count=0
      for(let j=0;nav.active&&j<1800;j++){
        const keys=still(),h=m.y
        assert.notEqual(nav.steer(m,keys,1/30,false),'stalled')
        m.step(keys,1/30)
        const rise=(m.y-h)*Math.sign(b.y-a.y)
        assert.ok(Math.abs(rise)<.18)
        if(rise>.111)count++
      }
      assert.ok(!nav.active&&Math.hypot(m.x-b.x,m.z-b.z)<.16)
      close(m.y,b.y,.013)
      // The approach from the underpass includes four extra risers.
      assert.equal(count,steps[i]+(i===2?4:0))
    }
  }
})

test('the lower passage stays level until four risers return to the pool apron',()=>{
  for(const u of [15.335,17.577,18.289]){
    const first=9.22-.188*Math.min(1,(u-14.283)/(17.581-14.283))
    for(let k=0;k<=3;k++)check(court,point(u,first+.416*(k-.5),5.348+.473*k/3))
  }
  for(const u of [20.621,22.56]){
    assert.ok(!world.free(...plan(grid,u,7.92),.22))
    check(court,point(u,9.693,5.821))
  }
  for(const u of [21.518,22.742]){
    for(const v of [10.537,11.554,13.621,14.73,16.368,17.274])check(court,point(u,v,5.821))
    for(let k=1;k<=4;k++)check(court,point(u,17.391+.423*(k-.5),5.821+.1545*k))
  }
  for(const u of [20.941,22.102,23.414]){
    for(const v of [17.105,17.856,18.916])assert.ok(world.blockedAt(...plan(grid,u,v),6.17,.14))
  }
  // The retaining wall stops below the flight overhead.
  const [x,z]=plan(grid,24.182,16.782)
  assert.ok(world.blockedAt(x,z,6.439,.23))
  const upper=9.98+2*1.016/6
  close(world.deck(x,z,upper),upper)
  assert.ok(!world.blockedAt(x,z,upper,.23))
})

test('the low retaining step, planting and steel soffits block only at their actual levels',()=>{
  for(const [u,v,h] of [[7.848,-10.558,5.235],[-12.878,35.132,7.675],[65.264,32.232,6.519]]){
    const [x,z]=plan(grid,u,v)
    assert.ok(world.blockedAt(x,z,h,.24))
  }
  close(world.deck(...plan(grid,23.698,18.004),6.13),6.13)
  const [x,z]=plan(grid,26.341,18.432)
  assert.ok(world.blockedAt(x,z,6.439,.24))
  const h=world.deck(x,z,9.47)
  close(h,9.472)
  assert.ok(!world.blockedAt(x,z,h,.24))
})

test('the west arcade has a recessed glazed pair and a separate door beside the stair',()=>{
  const g=new Batch()
  arcade(new Section(g,grid).turn(36.576,6.096),wingB[0])
  const mesh=g.mesh(material)
  for(const [v,glass] of [[5.431,true],[6.322,true],[7.058,true],[10.782,false]]){
    const hit=ray(mesh,point(25.541,v,7.864),point(27.484,v,7.864))
    assert.equal(g.surface[hit.face.a]===GLASS,glass)
    close(hit.distance,26.902-25.541+(glass?.16:-.012))
    for(const u of [25.647,26.05,26.336]){
      const {x,z}=point(u,v)
      assert.ok(world.free(x,z,.273))
      close(world.deck(x,z),6.439)
    }
    assert.ok(!world.free(...plan(grid,26.913,v),.077))
  }
})
