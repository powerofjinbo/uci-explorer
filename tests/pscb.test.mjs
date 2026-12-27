import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{Campus},{pscb,inscription},plan,stairs,roof,wall]=await modules(
  'world/surveySites','world/mesh','world/craft','world/campus','world/pscb','world/pscbPlan',
  'world/pscbStair','world/pscbRoof','world/pscbFacade')
const {pscbGrid:grid}=sites
const batch=new mesh.Batch(),distant=new mesh.Batch()
pscb(batch,new Inscriptions())
pscb(distant)
const material=new MeshBasicMaterial()
const near=batch.mesh(material),far=distant.mesh(material)

function close(a,b,tol=.003){
  assert.ok(Math.abs(a-b)<=tol,`${a} differs from ${b} by more than ${tol}`)
}
function hit(model,u,y,v,dx=0,dy=-1,dz=0){
  const [x,z]=sites.plan(grid,u,v)
  const d=new Vector3(dx*grid.c-dz*grid.s,dy,dx*grid.s+dz*grid.c)
  const p=new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
  assert.ok(p,'No outward face at '+[u,y,v,dx,dy,dz])
  return p
}
const finish=p=>p.object.geometry.getAttribute('finish').getX(p.face.a)
const down=(model,u,v,y=32)=>hit(model,u,y,v).point.y

test('413 registration preserves the open gallery between eleven piers and two service walls',()=>{
  const source=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url),'utf8'))
  const building=source.buildings.find(b=>b.id===158053292)
  const world=new Campus({...source,buildings:[building],paths:[],areas:[],trees:[],extent:[-110,240,80,80]},
    new Int16Array(81**2),new Int16Array(0))
  const b=world.byNumber.get('413')
  assert.equal(b.levels,2)
  close(b.base,14.14)
  close(b.base+b.h,22.796)
  assert.deepEqual(b.p,sites.outlineAt(grid,plan.pscbOutline))
  assert.equal(plan.columns.length,11)
  for(let v=-14;v<16;v+=.23)assert.ok(world.free(...sites.plan(grid,6.39,v),.6),String(v))
  for(const v of plan.columns)assert.equal(world.obstacle(...sites.plan(grid,7.49,v),.12).building.id,b.id)
  for(const v of [-8,4])assert.equal(world.obstacle(...sites.plan(grid,5.4,v),.12).building.id,b.id)
  for(const v of [-10.78,1.09,13.03])assert.ok(world.free(...sites.plan(grid,4.7,v),.33))
})

test('the gallery has five open upper bays, one continuous parapet and ten open ground bays',()=>{
  for(const model of [near,far]){
    for(const [j,v] of plan.columns.entries()){
      close(hit(model,9,15.6,v,-1,0,0).distance,1.2)
      close(hit(model,9,18.37,v+.106,-1,0,0).distance,1.2)
      const upper=hit(model,9,20.29,v,-1,0,0)
      if(j%2)assert.ok(upper.distance>3.25)
      else close(upper.distance,1.2)
      if(j===10)continue
      const z=v+1.438
      assert.ok(hit(model,9,15.76,z,-1,0,0).distance>3.2)
      close(down(model,6.31,z,20.88),18.36)
      close(hit(model,6.31,15.54,z,0,1,0).point.y,17.94)
    }
  }
})

test('the two straight stairs run from raised landings to the same gallery floor',()=>{
  for(const model of [near,far])for(const sign of [-1,1]){
    const v=plan.edge(sign)-sign*.94
    close(down(model,-5.31,v,17.32),14.82)
    let previous=14.82
    for(let j=0;j<21;j++){
      const u=-4.18+(j+.5)*5.97/21
      const top=down(model,u,v,21)
      close(top-previous,3.54/21)
      close(down(model,u,plan.edge(sign)-sign*.073,21),stairs.rake(u))
      previous=top
    }
    close(previous,plan.deck)
    close(down(model,2.8,v,21),plan.deck)
  }
})

test('the rear has eight separate single lights above solid ground-floor walls',()=>{
  assert.equal(wall.windows.length,8)
  for(const model of [near,far])for(const v of wall.windows){
    const glass=hit(model,-10,20.12,v,1,0,0)
    assert.equal(finish(glass),mesh.GLASS)
    close(glass.distance,10+plan.backWall+.241)
    assert.equal(finish(hit(model,-10,16.21,v,1,0,0)),mesh.SANDED)
    assert.equal(finish(hit(model,-10,20.12,v+.96,1,0,0)),mesh.SANDED)
  }
})

test('both roof meshes retain the well, four cabinets, coping, pitched metal and eave',()=>{
  for(const model of [near,far]){
    close(down(model,-6.05,.352),22.796)
    close(down(model,7.726,5),22.68)
    for(const [u,v] of [[-7.33,-4.32],[1.908,8.42],[-4,-13.34],[-1,15.43]]){
      close(down(model,u,v),26.326)
    }
    for(const [u,v] of [[-1.73,-8.15],[-1.32,-4.3],[-1.97,6.55],[-1.75,10.46]]){
      const y=down(model,u,v)
      assert.ok(y>24.44&&y<24.78)
    }
    for(const v of [-11.4,.93,12.71])for(const u of [2.73,4.78,7.22])
      close(down(model,u,v),roof.foldY(u,v),.035)
  }
})

test('service doors and the drinking fountains sit inside separate recesses',()=>{
  const face=hit(near,6.4,15.14,-7.56,-1,0,0)
  const leaf=hit(near,6.4,15.14,-6.75,-1,0,0)
  const basin=hit(near,6.4,14.8,-8.56,-1,0,0)
  close(face.distance,.82)
  close(leaf.distance-face.distance,.094)
  assert.ok(basin.distance>face.distance+.2)
  assert.equal(finish(basin),mesh.ALUMINUM)
})

test('all 33 cast letters stand proud of the court wall, in two distinct rows',()=>{
  const p=batch.pos,n=batch.normals,finishes=batch.surface,j=batch.idx
  const rows=inscription.map(()=>[])
  for(let i=0;i<j.length;i+=3){
    const k=j[i]
    if(finishes[k]!==mesh.BRONZE)continue
    const [x,v]=sites.metric(grid,p[3*k],p[3*k+2])
    if(v>plan.west-.02||n[3*k]*grid.s-n[3*k+2]*grid.c<.999)continue
    const xs=[x,...[j[i+1],j[i+2]].map(q=>sites.metric(grid,p[3*q],p[3*q+2])[0])]
    for(const [r,line] of inscription.entries()){
      if(Math.abs(p[3*k+1]-line.y)<.096)rows[r].push([Math.min(...xs),Math.max(...xs)])
    }
  }
  for(const [i,{width}] of inscription.entries()){
    const spans=rows[i].sort((a,b)=>a[0]-b[0])
    let edge=-Infinity,count=0
    for(const [a,b] of spans){
      if(a>edge+.001)count++
      edge=Math.max(edge,b)
    }
    assert.equal(count,i===0?16:17)
    close(edge-spans[0][0],width,.013)
  }
  assert.ok(batch.pos.every(Number.isFinite)&&distant.pos.every(Number.isFinite))
})
