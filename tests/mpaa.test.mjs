import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [m,{Section},{mpaa},{mpaaGrid:grid,metric,plan},{Campus},site,{mpaaCourt}]=await modules(
  'world/mesh','world/construction','world/mpaa','world/surveySites','world/campus','world/mpaaSite','world/mpaaCourt')
const world=createCampus(Campus),g=new m.Batch(),film=new m.Batch(),distant=new m.Batch(),court=new m.Batch()
mpaa(g,undefined,film)
mpaa(distant)
mpaaCourt(court)
const s=new Section(g,grid)
const material=new MeshBasicMaterial()
const [near,glass,far,paving]=[g,film,distant,court].map(b=>b.mesh(material))
const at=(u,v,y)=>new Vector3(...s.at(u,y,v))
const xy=(u,v)=>plan(grid,u,v)
const level=(u,v)=>world.deck(...xy(u,v))
function ray(mesh,a,b){
  const origin=at(...a),dir=at(...b).sub(origin)
  return new Raycaster(origin,dir.clone().normalize(),0,dir.length()).intersectObject(mesh,false)[0]
}
const top=(mesh,u,v)=>ray(mesh,[u,v,30],[u,v,3])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const close=(actual,expected,epsilon=.001)=>assert.ok(Math.abs(actual-expected)<epsilon,
  `expected ${expected} ± ${epsilon}, got ${actual}`)

test('MPAA shares the four-storey stepped footprint and recessed door with navigation',()=>{
  const b=world.byNumber.get('2')
  assert.match(b.n,/Multipurpose Academic/)
  assert.equal(b.levels,4)
  assert.equal(b.rooftop,undefined)
  close(b.base,7.17)
  close(b.base+b.h,23.64)
  const obstacle=(u,v)=>world.obstacle(...xy(u,v),.005)?.building?.c
  for(const [u,v] of [[-28,2.83],[-6,5.79],[0,8.8],[4,8.445],[13,11.82],[22,16.04]]){
    assert.equal(obstacle(u,v-.03),'2')
    assert.equal(obstacle(u,v+.03),undefined)
  }
  assert.equal(obstacle(27.21,4),'2')
  assert.equal(obstacle(27.28,4),undefined)
  const [x,z]=metric(grid,b.p[4],b.p[5])
  close(x,27.24)
  close(z,16.04)
})

test('near and distant roof falls, high parapets and lower projections agree',()=>{
  for(const mesh of [near,far]){
    for(const [x,z,y] of [[-30,-.8,23.658],[-15,-1,23.51],[1,5,23.659],
      [22.34,14.5,23.855],[-21,2.74,24.745],[-4,2.75,24.745],[17.033,9.21,24.745],
      [24,16,24.745],[-5,5.68,24.045],[2,8.71,24.045],[12,11.74,24.045]]){
      close(top(mesh,x,z),y,.006)
    }
    assert.equal(top(mesh,-15,4),undefined)
    assert.equal(top(mesh,12,13),undefined)
  }
})

test('the open plant screen, ducts, fan tray and small western unit are separate structures',()=>{
  for(const mesh of [near,far]){
    close(top(mesh,-12.2,1.35),27.19)
    close(top(mesh,-9.84,-3.79),26.14)
    close(top(mesh,7.1,-4),27.097)
    close(top(mesh,5.91,-.26),26.225)
    close(top(mesh,8.43,-.35),26.515,.018)
    assert.ok(top(mesh,-6,-3)<23.6)
    assert.ok(top(mesh,12,-2)<23.6)
  }
  for(const [x,z] of [[-2.91,-3.115],[-2.91,-4.53],[-2.91,-5.955],[-1.51,-3.825],[-1.51,-5.235]]){
    close(top(near,x,z),27.177)
  }
})

test('paired brick piers separate real panes from the shaded rooms on four floors',()=>{
  for(const y of [8.32,13.11,17.22,21.42]){
    const a=[-32.82,3.2,y],b=[-32.82,2.3,y]
    assert.equal(ray(near,a,b),undefined)
    const pane=ray(glass,a,b)
    close(pane.distance,.554)
    close(ray(far,a,b).distance,pane.distance)
    assert.ok(ray(near,a,[-32.82,-.3,y]))
    assert.equal(finish(pane),y>10?m.COATED_GLASS:m.GLASS)
  }
  const pier=ray(near,[-31.12,3.15,17.25],[-31.12,2.2,17.25])
  close(pier.distance,.32)
  assert.equal(finish(pier),m.BOND)
  assert.equal(ray(glass,[-31.12,3.15,17.25],[-31.12,2.2,17.25]),undefined)
  close(ray(glass,[28,11.33,13.2],[26,11.33,13.2]).distance,.944)
  assert.equal(ray(glass,[16,13.2,14.8],[18,13.2,14.8]),undefined)
})

test('the public door, rising canopy, small east awning and downlights have clear undersides',()=>{
  const a=[3.51,10.5,8.462],b=[3.51,8.14,8.462]
  assert.equal(ray(near,a,b),undefined)
  close(ray(glass,a,b).distance,2.055)
  close(ray(far,a,b).distance,2.055)
  for(const mesh of [near,far]){
    close(top(mesh,1,9.1),11.477,.004)
    close(top(mesh,1,11.51),11.665,.004)
    close(top(mesh,15.66,13.7),9.128,.004)
    close(top(mesh,16.82,13.7),9.598,.004)
    assert.equal(top(mesh,3.1,11.95),undefined)
  }
  const lens=ray(near,[.637,10.22,9],[.637,10.22,12])
  assert.equal(finish(lens),m.LIGHT)
  close(level(3.51,8.91),7.17)
})

test('both sides of the west retaining wall and the east guard have distinct grades',()=>{
  const blocked=(x,z)=>world.blockedAt(...xy(x,z),level(x,z),.24)
  close(level(-31,4.3),5.837)
  assert.ok(level(-31,6.54)>7)
  assert.ok(blocked(-31,site.edge(-31)))
  assert.ok(!blocked(-31,4.3))
  close(level(22.5,17.46),7.17)
  close(level(22.5,19.75),6.92)
  assert.ok(blocked(22.5,18.862))
  assert.ok(!blocked(22.5,17.46))
  assert.ok(!blocked(22.5,19.75))
  close(top(paving,22.5,18.862),8.193,.006)
})

test('the entire mapped walk from the parking ramp to the terrace clears the building and rails',()=>{
  const route=world.data.paths.filter(p=>p.k==='walk').map(p=>{
    const points=[]
    for(let i=0;i<p.p.length;i+=2)points.push(metric(grid,p.p[i],p.p[i+1]))
    return points
  }).find(points=>points.some(([u,v])=>Math.hypot(u+35.17,v-4.6)<.05))
  assert.ok(route)
  let count=0,prev
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[x,z]=route[i]
    const n=Math.ceil(Math.hypot(x-a,z-b)*10)
    for(let j=0;j<=n;j++){
      const u=a+(x-a)*j/n,v=b+(z-b)*j/n
      if(u< -40.25||u>26.9||v< -3)continue
      const point=xy(u,v),height=world.deck(...point)
      assert.ok(!world.obstacle(...point,.24,height),`wall at ${u}, ${v}`)
      assert.ok(!world.blockedAt(...point,height,.24),`rail at ${u}, ${v}`)
      if(prev!==undefined)assert.ok(Math.abs(height-prev)<.058,`jump at ${u}, ${v}: ${prev} to ${height}`)
      prev=height
      count++
    }
  }
  assert.ok(count>680)
})

test('the metre grid stays below each terrace, bank and shared landing',()=>{
  for(const {a,b,c} of site.pavement.faces){
    for(const [i,j] of [[0,0],[1,0],[0,1],[.333,.333],[.25,.5],[.8,.1]]){
      const [x,y,z]=a.map((p,k)=>p+i*(b[k]-p)+j*(c[k]-p))
      assert.ok(world.surface(...xy(x,z))<y-.015,`terrain at ${x}, ${z}`)
    }
    const [x,y,z]=a.map((p,k)=>(p+b[k]+c[k])/3)
    close(level(x,z),y,.002)
  }
})

test('the partial glazing and distant shell stay within the building geometry budget',()=>{
  assert.ok(g.idx.length/3<13500)
  assert.ok(film.idx.length>300&&film.idx.length/3<400)
  assert.ok(distant.idx.length/3<3600)
  assert.ok(court.idx.length/3<4300)
  for(const batch of [g,film,distant,court]){
    const {pos,normals,idx}=batch
    assert.ok(pos.every(Number.isFinite))
    assert.ok(normals.every(Number.isFinite))
    assert.ok(idx.every(i=>i>=0&&i<pos.length/3))
  }
})

test('the separated canopy clusters leave both the walk and the door approach clear',()=>{
  const stems=world.data.trees.map(([x,z])=>metric(grid,x,z))
  for(const [u,v] of [[-29.76,7.06],[-16.92,8.67],[-5.04,11.75],[3.18,15.18],[14.31,21.2]]){
    assert.equal(stems.filter(([x,z])=>Math.hypot(u-x,v-z)<.05).length,1)
    assert.ok(v>site.edge(u)+.36)
    assert.equal(world.obstacle(...xy(u,v),.24),undefined)
    assert.ok(!world.blockedAt(...xy(u,v),level(u,v)))
  }
})
