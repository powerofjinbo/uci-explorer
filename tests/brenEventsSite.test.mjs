import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},{brenEventsGrid:grid,plan},{Batch},{Inscriptions},{brenEvents},{brenEventsCourt},site]=
  await modules('world/campus','world/surveySites','world/mesh','world/craft','world/brenEvents','world/brenEventsCourt','world/brenEventsSite')
const world=createCampus(Campus)
const xy=(u,v)=>plan(grid,u,v)
const detail=new Batch()
brenEvents(detail,new Inscriptions())
brenEventsCourt(detail)
const model=detail.mesh(new MeshBasicMaterial({side:DoubleSide}))
function ray(u,v,y,dy=-1){
  const [x,z]=xy(u,v)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,dy,0)).intersectObject(model,false)[0]?.point.y
}
const close=(a,b,d=.005,n='')=>assert.ok(Math.abs(a-b)<d,n+' '+a+' should be '+b)

function walk(route,start){
  let y=start
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[l,r]=route[i]
    const count=Math.ceil(Math.hypot(l-a,r-b)/.11)
    for(let j=0;j<=count;j++){
      const u=a+(l-a)*j/count,v=b+(r-b)*j/count
      const p=xy(u,v),h=world.deck(...p,y)
      const at=[u,v,h].join(', ')
      assert.ok(world.free(...p,.47)&&!world.blockedAt(...p,h,.24),'blocked '+at)
      close(h,y,.21,at)
      y=h
    }
  }
  return y
}

test('all three flights meet their landings, with a level turn over the two support piers',()=>{
  for(const [u,v,z,y,h] of [[-34,35.95,42.15,-9.03,-5.58],[-37.81,42.15,35.95,-5.58,-2.08],
    [6,-39.6,-46.3,-5.66,-2.5]]){
    // Twenty treads between the first and last riser of each flight.
    for(let i=0;i<20;i++){
      const w=v+(z-v)*(i+.5)/20
      const tread=y+(h-y)*(i+1)/21
      close(ray(u,w,tread+.5),tread)
      close(world.deck(...xy(u,w)),tread)
    }
  }
  const outside=[[-33.96,28.9],[-33.96,43.75],[-37.77,43.75],[-37.77,33.19]]
  close(walk(outside,-8.96),-2.08)
  close(walk(outside.reverse(),-2.08),-8.96)
  const inside=[[6,-51],[6,-38.11]]
  close(walk(inside,-2.61),-5.66)
  close(walk(inside.reverse(),-5.66),-2.59,.03)
})

test('only the walls, low end of the stair and piers interrupt the open lower level',()=>{
  close(walk([[-43,29],[-34,29],[3.36,29],[3.36,47.9]],-8.96),-8.96)
  for(const [u,v,top,low] of [[-34.12,33.53,-2.08,-8.981],[-36.3,44.29,-5.58,-8.91]]){
    const p=xy(u,v)
    close(world.deck(...p),top)
    close(world.deck(...p,undefined,-7),low,.02)
    close(world.deck(...p,-9),low,.02)
    close(ray(u,v,-7,1),top-.28)
    assert.ok(!world.blockedAt(...p,low))
  }
  for(const u of [-38.25,-33.7]){
    const p=xy(u,43.75)
    assert.ok(world.blockedAt(...p,-9))
    assert.ok(!world.blockedAt(...p,-5.58))
  }
  assert.ok(world.blockedAt(...xy(-33.88,38.33),-9.03))
  assert.ok(world.blockedAt(...xy(-37.8,32.55),-2.08))
})

test('ticket corner, service doors and light well stay seated against the terrain',()=>{
  for(const [u,v] of [[6.63,50.58],[7.56,50.58],[16.1,52.27],[-48.391,11.24],
    [-54.73,8.83],[36.5,8.51],[6,-38.95],[6,-48.16],[-25.32,30.31],[-23.34,39.13]]){
    const p=xy(u,v),y=world.deck(...p)
    close(ray(u,v,y+.63),y,.008,String([u,v]))
    assert.ok(world.surface(...p)<y-.011,'terrain showing at '+[u,v])
  }
  for(const v of [50,54,58.2,60.24,63.2,67.63,71]){
    const p=xy(site.brink,v),h=site.wallCap(v)
    assert.ok(world.obstacle(...p,.22))
    close(ray(site.brink,v,h+.4),h)
    assert.ok(world.deck(...xy(site.brink+.34,v))<h-.88)
  }
  const lawn=world.deck(...xy(6.67,50.02)),windows=world.deck(...xy(7.48,50.02))
  close(windows-lawn,6.54,.12)
})

test('the pedestrian approaches reach all three recessed entrances without a step',()=>{
  for(const [a,b] of [[ [23.31,60.6],[23.31,44.8] ],[ [51.67,24.72],[38.18,24.72] ],
    [ [51.38,-30.3],[35.49,-30.3] ]]){
    close(walk([a,b],world.deck(...xy(...a))),-2.06)
  }
})
