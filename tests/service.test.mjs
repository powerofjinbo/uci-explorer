import {test} from 'node:test'
import {checkPaving} from './paving.mjs'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},site,{studentCenter},ground,{studentApproach},finish,trees,planting,delivery]=await modules(
  'world/campus','world/surveySites','world/studentCenter','world/studentDockGrade',
  'world/studentApproach','world/mesh','world/studentDockTrees','world/studentDockBeds','world/studentDelivery')
const w=createCampus(Campus)
const grid=site.studentMainGrid,point=(u,v)=>site.plan(grid,u,v)
const batch=new finish.Batch()
studentCenter(batch,{put(){}})
studentApproach(batch,w)
const mesh=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
const ray=new Raycaster()
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}, tolerance ${t}`)

function surface(u,v,y,dir=[0,-1,0]){
  const [x,z]=point(u,v)
  const [dx,dy,dz]=dir
  ray.set(new Vector3(x,y,z),new Vector3(dx*grid.c-dz*grid.s,dy,dx*grid.s+dz*grid.c))
  const h=ray.intersectObject(mesh,false)[0]
  assert.ok(h,`No hit at ${u},${v},${y}`)
  return {p:site.metric(grid,h.point.x,h.point.z),y:h.point.y,m:mesh.geometry.attributes.finish.getX(h.face.a)}
}

test('the whole loading yard clears the terrain, including the drain and the doors',()=>{
  let total=0
  for(let u=-14;u<=42;u+=.1847)for(let v=-51;v< -5;v+=.1816){
    const y=ground.loadingSurface(u,v)
    if(y===undefined)continue
    const p=point(u,v)
    close(w.deck(...p),y)
    assert.ok(w.surface(...p)<y-.078,`Terrain ridge at ${u},${v}`)
    total++
  }
  assert.ok(total>45000)
  for(const [x,z] of [[.458,-44.304],[1.22,-29.285],[12.224,-21.057],[29.531,-27.462],
    [-3.842,-12.37],[31.191,-18.004],[11.47,-10.758],[17.231,-10.941],[22.126,-11.022],
    [3.248,-8.291],[6.57,-6.481],[15.113,-8.97],[25.114,-8.72],[30.188,-12.834],[37.417,-25.1]]){
    const y=ground.loadingSurface(x,z)
    close(surface(x,z,y+.088).y,y,.017)
  }
})

test('each point on the service plan coincides with a real face within two centimetres',()=>{
  const {count}=checkPaving(mesh,(x,z)=>site.metric(grid,x,z),ground.loadingSurface,
    [-32.54,41.756,-52,-5.069],.0813,.02)
  assert.ok(count>250000)
})

test('the last full strip reaches the curb before the driveway flares',()=>{
  for(const z of [-45.23,-43.916,-40.59,-38.938,-36.733,-35.661]){
    for(const x of [4.907,5.376,5.903]){
      const y=ground.driveGrade(x,z),hit=surface(x,z,y+.125)
      assert.equal(hit.m,finish.ASPHALT)
      close(hit.y,y,.018)
    }
  }
})

test('the bookstore spans the lower court with three bearings and a recessed ground floor',()=>{
  const open=(u,v)=>w.obstacle(...point(u,v),0)===undefined
  for(const z of [-28.023,-18.577]){
    for(const x of [31.72,32.558,33.13,36.87,41.22])assert.ok(open(x,z))
    assert.ok(!open(42.263,z))
    close(surface(38.923,z,-2.27,[0,1,0]).y,-.984)
    close(surface(30.34,z,2.981,[1,0,0]).p[0],32.245,.016)
    close(surface(36.677,z,-3.246,[1,0,0]).p[0],41.756,.066)
    assert.ok(ground.belowShop(34.08,z)-ground.belowShop(32.4,z)>.132)
  }
  for(const z of ground.canopies){
    assert.ok(!open(32.539,z))
    close(surface(31.737,z,-2.744,[1,0,0]).p[0],32.3055)
  }
  for(const [x,z] of [[-13.291,-9.245],[6.24,-6.25],[21.681,-5.67]]){
    assert.ok(open(x,z))
    assert.ok(!open(x,z+2.806))
  }
})

test('the level-one auditorium follows the rounded wall above it',()=>{
  const x=-13.583,z=-41.186,v=Math.SQRT1_2
  const r=(p)=>Math.hypot(p[0]-x,p[1]-z)
  for(const y of [-2.213,1.362]){
    const {p}=surface(x+1.77,z-1.77,y,[-v,0,v])
    close(r(p),1.516,.015)
  }
  assert.ok(w.obstacle(...point(x+v*1.327,z-v*1.327),0))
  assert.equal(w.obstacle(...point(x+v*1.612,z-v*1.612),0),undefined)
})

test('the low sill, seven treads and two sloped runs are part of the ground model',()=>{
  const {left,right,back,count}=ground.frontSteps
  close(w.deck(...point(1.608,-7.998)),-5.711)
  assert.equal(count,7)
  for(let j=0;j<count;j++){
    const u=left+(right-left)*(j+.5)/count,v=back+.73
    const h=ground.lowApron+(ground.serviceFloor-ground.lowApron)*(j+1)/count
    close(w.deck(...point(u,v)),h)
    close(surface(u,v,h+.104).y,h)
  }
  const p=ground.dockRamp
  for(let j=1;j<p.length;j++){
    const [x,a]=p[j-1],[u,b]=p[j],slope=(b-a)/(u-x)
    assert.ok(slope>=0&&slope<.08)
    assert.equal(slope>.05,j===2||j===4)
  }
})

test('inventory stems stay on their own planting strips and outside the access drive',()=>{
  const list=w.data.trees,n=list.length
  trees.dockTrees(list)
  assert.equal(list.length,n)
  assert.equal(trees.columnRow.length,11)
  assert.equal(trees.ficusRow.length,19)
  for(const [x,z,h] of [...trees.columnRow,...trees.ficusRow,trees.entryFig]){
    assert.equal(ground.loadingSurface(x,z),undefined)
    const top=planting.bedHeight(x,z)
    const [a,b]=point(x,z)
    const p=list.filter(([u,v])=>Math.hypot(a-u,b-v)<.028)
    assert.equal(p.length,1)
    close(w.deck(a,b),top)
    close(p[0][2]+top,h)
  }
  for(const {matrix,track,axle} of [...delivery.fleetLayout(true),...delivery.fleetLayout(false)]){
    for(const u of [-track,track])for(const v of [-axle,axle]){
      const p=new Vector3(u,0,v).applyMatrix4(matrix)
      close(p.y,w.deck(p.x,p.z)-.012,.007)
    }
  }
})
