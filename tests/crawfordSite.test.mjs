import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},{crawfordHallGrid:grid,plan,metric},{Inscriptions},{Batch},hall,
  {crawfordPavement},{crawfordYard},{aquatics},pool,layout,runs,{grounds},{aquaticsWater}]=await modules(
  'world/campus','world/surveySites','world/craft','world/mesh','world/crawfordHall',
  'world/crawfordApproaches','world/crawfordYard','world/aquatics','world/aquaticsPlan',
  'world/crawfordHallPlan','world/crawfordRuns','world/crawfordGrade','world/water')
const world=createCampus(Campus),solid=new Batch(),film=new Batch(),text=new Inscriptions()
hall.crawfordHall(solid,text,film)
hall.crawfordLink(solid,text)
hall.crawfordSantora(solid,text,film)
crawfordPavement(solid)
crawfordYard(solid,true)
aquatics(solid,text)
const mesh=solid.mesh(new MeshBasicMaterial({side:DoubleSide}))
const xy=(u,v)=>plan(grid,u,v)
const close=(a,b,d=.006,m='')=>assert.ok(Math.abs(a-b)<d,m+' '+a+' versus '+b)
const ray=(u,v,y,dy=-1)=>{
  const [x,z]=xy(u,v)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,dy,0)).intersectObject(mesh,false)[0]?.point.y
}

function walk(route,initial){
  let y=initial??world.deck(...xy(...route[0]))
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[u,v]=route[i]
    const n=Math.ceil(Math.hypot(a-u,b-v)/.102)
    for(let j=0;j<=n;j++){
      const q=[a+(u-a)*j/n,b+(v-b)*j/n]
      const p=xy(...q),h=world.deck(...p,y)
      close(h,y,.202,'jump at '+q)
      assert.ok(world.free(...p,.47)&&!world.blockedAt(...p,h,.24),'barrier at '+q+' on '+h)
      y=h
    }
  }
  return y
}
const roundTrip=(route,initial)=>{
  const y=initial??world.deck(...xy(...route[0]))
  close(walk(route.slice().reverse(),walk(route,y)),y,.01)
}
test('the connected walk runs from the west apron under the arch and down the east steps',()=>{
  roundTrip([[-49,28.66],[45,28.66]])
  roundTrip([[31.12,28.66],[31.12,-19.128],[-30.7,-19.128],[-30.7,28.66]])
  roundTrip([[24.6,56.361],[24.6,63.12],[7.7,63.12]])
  for(const u of [-5.4,0,5.4]){
    close(world.deck(...xy(u,28.66)),1.3)
    assert.ok(ray(u,28.66,1.31,1)>3.8)
    assert.ok(world.blockedAt(...xy(u,25.341),1.3))
    assert.ok(!world.blockedAt(...xy(u,27.5),1.3))
  }
})
test('the Al Irwin passage stays open below the balcony, including a start inside the recess',()=>{
  const floor=layout.passage.floor
  roundTrip([[-50,15.81],[-19.5,15.81]])
  close(world.deck(...xy(-21.51,15.81)),floor)
  const under=xy(-30.891,15.98)
  close(world.deck(...under),1.3)
  close(world.deck(...under,floor),floor,.013)
  close(world.deck(...under,undefined,-.46),floor,.013)
  close(ray(-30.891,15.98,-1),floor,.013)
  close(ray(-30.891,15.98,-1,1),.97)
  for(let u=-30.9;u< -24.1;u+=.21)for(let v=11.62;v<17.09;v+=.25)
    assert.ok(world.surface(...xy(u,v))< -2.018,'earth penetrating window or door '+[u,v])
  assert.ok(world.obstacle(...xy(-21.3,13.22),.15))
  assert.ok(world.obstacle(...xy(-18.16,15.84),.15))
})
test('both landings at the east door and the switchback to the pool meet their paths',()=>{
  roundTrip([[42,28.2],[39.2,26],[39.2,15.97],[30.8,15.97],[30.8,-22.01],[30.8,-37.22]])
  roundTrip([[31,-6],[35.206,-4.09],[35.206,-16.915],[37.56,-16.915],
    [37.56,-5.137],[42.741,-5.137],[42.741,-11.21],[49.51,-11.21]],-2.662)
  roundTrip([[47.93,-11.058],[41.187,-11.058],[41.187,-19.51],[31.427,-19.51],[31.427,-44.28]])
  assert.ok(world.obstacle(...xy(34.114,-26.668),.221))
  assert.ok(world.obstacle(...xy(36.449,-9.23),.21))
})
test('all six flights have distinct physical treads above the cut back terrain',()=>{
  function check(u,v,expected){
    const p=xy(u,v)
    close(world.deck(...p),expected)
    close(ray(u,v,expected+.24),expected,.011,String([u,v]))
    assert.ok(world.surface(...p)<expected-.012,'ground above step at '+[u,v])
  }
  for(const [sign,f] of runs.flights){
    for(let i=1;i<f.count;i++)check(sign*(f.start+f.tread*(i-.5)),28.274,f.top-(f.top-f.low)*i/f.count)
  }
  for(const r of runs.lowerRuns){
    const steps=runs.cuts(r)
    assert.equal(steps.length,r.n-1)
    for(const {from,to,y} of steps)check(...runs.onRun(r,(r.a+r.b)/2,(from+to)/2),y)
  }
})
test('pool water, deck, two banks of lights and painted footprint use the same axes',()=>{
  const a=world.data.areas.find(z=>z.id===pool.aquaticsId)
  for(const [i,[u,v]] of pool.outline.entries()){
    const [x,z]=metric(grid,a.p[i*2],a.p[i*2+1])
    close(u,x,.011)
    close(v,z,.011)
  }
  const surface=aquaticsWater({},{})
  const {x,y,z}=surface.position
  const [u,v]=metric(grid,x,z)
  close(u,pool.poolU)
  close(v,pool.poolV)
  close(y,pool.water)
  close(surface.rotation.y,-grid.angle)
  close(surface.geometry.parameters.width,64.008)
  close(surface.geometry.parameters.height,22.86)
  for(let i=pool.left+.2;i<pool.right;i+=.267)
    for(let j=pool.north+.2;j<pool.south;j+=.449)
      assert.ok(world.surface(...xy(i,j))<pool.water-.018,'ground above water '+[i,j])
  for(const [u,v] of pool.lampBanks){
    assert.ok(ray(u,v,25)>15)
    assert.ok(world.obstacle(...xy(u,v),.18))
    assert.ok(world.data.trees.every(([x,z])=>Math.hypot(...metric(grid,x,z).map((a,i)=>a-[u,v][i]))>3))
  }
  for(const [u,v] of [[-25,-57.91],[20.2,-31.5],[28.6,-42.851],[-37.942,-40.394]]){
    const y=grounds.level(u,v)
    close(ray(u,v,-1),y)
    assert.ok(world.surface(...xy(u,v))<y-.012)
  }
  assert.ok(ray(pool.bulkhead,-49.71,-1)>pool.water+.303)
})
test('both levels of detail include the stands and all four floating goals within their triangle budgets',()=>{
  for(const detail of [true,false]){
    const b=new Batch()
    aquatics(b,detail?text:undefined)
    assert.ok(b.pos.every(Number.isFinite))
    const n=b.idx.length/3
    assert.ok(n<(detail?19600:6800),n+' triangles')
    const arena=b.mesh(new MeshBasicMaterial({side:DoubleSide}))
    for(const u of [-35.18,-6.31,-2.256,26.36,-17.5,2.19]){
      const [x,z]=xy(u,u===-17.5||u===2.19?-24.6:pool.poolV)
      const hit=new Raycaster(new Vector3(x,12,z),new Vector3(0,-1,0)).intersectObject(arena,false)[0]
      assert.ok(hit&&hit.point.y>pool.water+.85,'no crossbar or row at '+u)
    }
  }
})
