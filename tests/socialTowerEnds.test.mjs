import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,design,plan,{Batch},{socialTower},{Inscriptions}]=await modules('world/surveySites',
  'world/socialPlan','world/socialTowerPlan','world/mesh','world/socialTower','world/craft')
const {socialGrid:g,metric}=site,{floor}=design
const near=new Batch(),far=new Batch()
socialTower(near,new Inscriptions())
socialTower(far)
const mat=new MeshBasicMaterial(),hall=near.mesh(mat),distant=far.mesh(mat),both=[hall,distant]
const close=(x,y,epsilon=.004)=>assert.ok(Math.abs(x-y)<epsilon,x+' differs from '+y)
function rays(u,y,v,du,dy,dv,mesh=hall){
  const [x,z]=site.plan(g,u,v)
  const way=new Vector3(g.c*du-g.s*dv,dy,g.s*du+g.c*dv)
  return new Raycaster(new Vector3(x,y,z),way).intersectObject(mesh,false).map(({point})=>{
    const [u,v]=metric(g,point.x,point.z)
    return {u,v,y:point.y}
  })
}
const end=(side,y,v,mesh)=>rays(side*40,y,v,-side,0,0,mesh)[0].u*side

test('four stair cores have plain ends and square notches at both corners',()=>{
  const {u,v,ru,rv,cutU,cutV}=plan.core
  for(const mesh of both)for(const side of [1,-1])for(const dir of [1,-1]){
    close(end(side,20,dir*v,mesh),u+ru)
    close(end(side,20,dir*(v+rv-.1),mesh),u+ru-cutU)
    close(end(side,20,dir*(v-rv+.1),mesh),u+ru-cutU)
    close(rays(side*30,20,dir*14,0,0,-dir,mesh)[0].v*dir,v+rv)
    close(rays(side*33.4,20,dir*14,0,0,-dir,mesh)[0].v*dir,v+rv-cutV)
    // On the long face the inner corner takes the cheeks of the window bays.
    close(rays(side*27.83,20.4,dir*14,0,0,-dir,mesh)[0].v*dir,v+rv-cutV)
    close(rays(side*28,20.4,dir*14,0,0,-dir,mesh)[0].v*dir,v+rv)
  }
})

test('five open galleries link each pair of cores above a deep deck opening',()=>{
  const e=plan.gallery
  for(const mesh of both)for(const side of [1,-1])for(let k=0;k<5;k++){
    const y=16.16+3.81*k
    close(rays(side*27.5,y+1.5,-1.6,0,-1,0,mesh)[0].y,y)
    close(rays(side*27.5,y+1.5,-1.6,0,1,0,mesh)[0].y,y+2.37)
    close(rays(side*28.6,y+.5,-1.6,-side,0,0,mesh)[0].u*side,25.6)
  }
  for(const mesh of both)for(const side of [1,-1]){
    close(rays(side*28,floor+1,-1.6,0,1,0,mesh)[0].y,e.soffit)
    close(rays(side*28,floor+1.2,-1.6,-side,0,0,mesh)[0].u*side,25.6)
  }
})

test('the gallery parapets lean inwards and keep a slot below the handrail',()=>{
  for(const mesh of both)for(const side of [1,-1])for(let k=0;k<5;k++){
    // Between two posts, and clear of the door leaf behind the slot.
    const o=3.81*k,v=-.55
    close(end(side,15.7+o,v,mesh),29.85,.01)
    close(end(side,16.3+o,v,mesh),29.6,.01)
    assert.ok(end(side,15.5+o,v,mesh)>end(side,16.88+o,v,mesh)+.5)
    close(end(side,17.18+o,v,mesh),29.29)
    close(end(side,17.01+o,v,mesh),25.6)
  }
})

test('the outside stair climbs to an opening in the first east gallery',()=>{
  const f=plan.flight,run=(f.foot-f.head)/f.risers,rise=(f.high-f.low)/f.risers
  const top=(u,mesh)=>rays(u,18,2.1,0,-1,0,mesh)[0].y
  for(let k=0;k<f.risers;k++)close(top(f.foot-(k+.6)*run,hall),f.low+(k+1)*rise)
  assert.ok(rise>.15&&rise<.19)
  close(top(33.2,hall),f.low)
  for(const u of [30,31,32])close(top(u,distant),top(u,hall),.2)
  // Nothing bars the way from the head of the stair on to the gallery.
  for(const mesh of both){
    close(end(1,16.9,2.1,mesh),25.6)
    assert.ok(end(-1,16.9,2.1,mesh)>29)
  }
})

test('the raised name is fixed to the deck guard and leaves the far mesh plain',()=>{
  const n={v:6.6,half:1.475,face:36.796}
  const count=b=>{
    const {pos}=b
    let k=0,lo=99,hi=-99,front=0
    for(let i=0;i<pos.length;i+=3){
      const [u,v]=metric(g,pos[i],pos[i+2])
      if(u<36.7)continue
      k++;lo=Math.min(lo,v);hi=Math.max(hi,v);front=Math.max(front,u)
      assert.ok(u>=n.face-.002&&pos[i+1]>floor+.2&&pos[i+1]<floor+.41)
    }
    return {k,lo,hi,front}
  }
  const name=count(near)
  assert.ok(name.k>1000)
  close(name.lo,n.v-n.half,.02)
  close(name.hi,n.v+n.half,.02)
  close(name.front,n.face+.024)
  assert.equal(count(far).k,0)
})
