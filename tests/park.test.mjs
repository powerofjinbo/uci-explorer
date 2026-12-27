import {test} from 'node:test'
import assert from 'node:assert/strict'
import {modules,createCampus} from './load.mjs'

const [{Campus,fromAngle},{Walkway},{Batch},{parkFurniture},{parkBays,parkSeats,parkLamps},{ringSection}]=await modules(
  'world/campus','sim/walkway','world/mesh','world/parkFurniture','world/parkSurvey','world/innerRing')
const world=createCampus(Campus)
const seats=[]
parkFurniture(world,new Batch(),seats)
const paths=world.data.paths.filter(p=>p.park)
const walk=new Walkway(world,[],seats,parkLamps.map(([x,z])=>({x,z})))

test('park centerlines have finite survey widths and keep all approaches connected',()=>{
  assert.equal(paths.length,19)
  assert.equal(paths.filter(p=>p.k==='inner').length,1)
  const coord=(p,i)=>p[i]+','+p[i+1]
  const graph=new Map()
  for (const {p,w,widths} of paths){
    if(widths)assert.equal(widths.length*2,p.length)
    for(let i=0;i<p.length;i+=2){
      const v=widths?widths[i>>1]:w
      assert.ok(v>1&&v<9&&Number.isFinite(p[i]+p[i+1]))
      const node=coord(p,i)
      if(!graph.has(node))graph.set(node,new Set())
      if(i){
        const prev=coord(p,i-2)
        assert.notEqual(prev,node)
        graph.get(prev).add(node)
        graph.get(node).add(prev)
      }
    }
  }
  const queue=[graph.keys().next().value]
  while(queue.length){
    const key=queue.pop()
    if(!graph.has(key))continue
    queue.push(...graph.get(key))
    graph.delete(key)
  }
  assert.equal(graph.size,0)
})

test('a walker can make an unbroken lap of both the pedestrian lane and the centerline',()=>{
  const {p,widths}=paths.find(p=>p.k==='inner')
  assert.deepEqual(p.slice(-2),p.slice(0,2))
  let s=0
  const collisions=[]
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const l=Math.hypot(dx,dz),n=Math.ceil(l/.25)
    for(let j=0;j<n;j++){
      const t=j/n,at=s+l*t
      const {white,gold,outside}=ringSection(at)
      const half=.5*(widths[i/2-1]*(1-t)+widths[i/2]*t)
      assert.ok(white>outside+1&&gold>white+1&&gold<half)
      for(const offset of [0,(white+outside)*.5]){
        const a=x+t*dx-offset*dz/l,b=z+t*dz+offset*dx/l
        if(!walk.free(a,b,.292)||!world.free(a,b,.319))collisions.push([+at.toFixed(2),+a.toFixed(2),+b.toFixed(2)])
      }
    }
    s+=l
  }
  assert.ok(Math.abs(s-892)<1)
  assert.deepEqual(collisions,[])
})

test('lamp bases are solid and each park bench has a clear dismount on its facing side',()=>{
  assert.equal(parkLamps.length,42)
  for(const [x,z]of parkLamps)assert.equal(walk.free(x,z),false)
  assert.equal(parkBays.length,19)
  assert.equal(seats.length,parkSeats.length)
  const blocked=[]
  for(const [i,seat] of seats.entries()){
    assert.equal(walk.free(seat.x,seat.z),false)
    assert.ok(Math.abs(world.deck(seat.x,seat.z,seat.y)-seat.y)<.14)
    const f=fromAngle(seat.yaw)
    let p=seat
    for(let j=1;j<=20;j++){
      const r=j*.05,x=seat.x+f.x*r,z=seat.z+f.z*r
      if(!walk.free(x,z,.269,p)||!world.free(x,z,.286)){
        blocked.push([i,r])
        break
      }
      p={x,z}
    }
    if(!walk.free(p.x,p.z))blocked.push([i,'front'])
  }
  assert.deepEqual(blocked,[])
})

