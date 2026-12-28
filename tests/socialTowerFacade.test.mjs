import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,design,plan,{Batch,GLASS},{socialTower},{Inscriptions}]=await modules('world/surveySites',
  'world/socialPlan','world/socialTowerPlan','world/mesh','world/socialTower','world/craft')
const {socialGrid:g,metric}=site,{bay,floor,shades}=design
const near=new Batch(),far=new Batch()
socialTower(near,new Inscriptions())
socialTower(far)
const mat=new MeshBasicMaterial(),hall=near.mesh(mat),distant=far.mesh(mat),both=[hall,distant]
const close=(x,y,epsilon=.004)=>assert.ok(Math.abs(x-y)<epsilon,x+' differs from '+y)
// Front faces only, so a panel wound the wrong way is a miss.
function rays(u,y,v,du,dy,dv,mesh=hall){
  const [x,z]=site.plan(g,u,v)
  const way=new Vector3(g.c*du-g.s*dv,dy,g.s*du+g.c*dv)
  return new Raycaster(new Vector3(x,y,z),way).intersectObject(mesh,false).map(({point,face})=>{
    const [u,v]=metric(g,point.x,point.z)
    return {u,v,y:point.y,finish:mesh.geometry.attributes.finish.getX(face.a)}
  })
}
const wall=(u,y,side,mesh)=>{const h=rays(u,y,side*14,0,0,-side,mesh)[0];return {...h,v:h.v*side}}
const mid=k=>(k-17.5)*bay

test('thirty-six windows stand between thirty-five blades in each of five courses, front and back',()=>{
  for(const mesh of both)for(const side of [1,-1])for(const h of shades){
    for(const k of [0,1,9,17,18,26,35]){
      const pane=wall(mid(k),h-1,side,mesh)
      close(pane.v,9.11)
      assert.equal(pane.finish,GLASS)
    }
    for(const k of [-17,-8,0,5,17])close(wall(k*bay,h-1,side,mesh).v,9.85)
  }
})

test('the glass lies .74 behind the blades and level with the panel beneath it',()=>{
  const c=plan.course
  assert.ok(c.fin-c.glass>.68&&c.fin-c.glass<.8)
  for(const mesh of both){
    close(wall(mid(5),shades[2]-1.8,1,mesh).v,9.135)
    close(wall(mid(5),shades[2]-2.03,1,mesh).v,9.14,.02)
  }
})

test('every hood is a thin slab that falls outwards and ends at the measured lip',()=>{
  for(const mesh of both)for(const side of [1,-1])for(const h of shades){
    const top=v=>rays(mid(4),h+.55,side*v,0,-1,0,mesh)[0]
    close(top(10).y,h-.0148)
    assert.ok(top(9.7).y>top(10.2).y+.04)
    close(rays(mid(4),h-.8,side*10.2,0,1,0,mesh)[0].y,h-.25)
    const beyond=rays(mid(4),h+.55,side*10.4,0,-1,0,mesh)[0]
    assert.ok(!beyond||beyond.y<floor+.01)
  }
  // Close up, a flat rib joins each blade to the lip of its hood.
  close(rays(3*bay+.12,shades[1]-.8,10.1,0,1,0)[0].y,shades[1]-.31)
  close(rays(3*bay+.12,shades[1]-.8,10.1,0,1,0,distant)[0].y,shades[1]-.25)
})

test('the panels lean back from foot to head at both levels of detail',()=>{
  for(const mesh of both)for(const side of [1,-1])for(let j=0;j<5;j++){
    const foot=shades[j]-3.81+.62
    close(wall(mid(12),foot+.02,side,mesh).v,9.36,.01)
    close(wall(mid(12),shades[j]-2.02,side,mesh).v,9.14,.01)
  }
})

test('dark notches between tapered piers separate every hood from the panel above',()=>{
  for(const h of shades){
    close(wall(mid(20),h+.45,1,hall).v,8.86)
    close(wall(2*bay,h+.45,1,hall).v,9.36,.012)
    close(wall(mid(20),h+.45,1,distant).v,8.86)
  }
})

test('thin cheeks close each course against the cores without covering the end window',()=>{
  for(const mesh of both)for(const side of [1,-1])for(const end of [1,-1])for(const h of shades){
    close(wall(end*27.68,h-1,side,mesh).v,9.88)
    close(rays(end*27.68,h+.9,side*9.6,0,-1,0,mesh)[0].y,h+.51)
    close(wall(end*26.9,h-1,side,mesh).v,9.11)
  }
})

test('the deck storey is set back two metres, with one wide opening on the centre line',()=>{
  const d=plan.colonnade
  for(const mesh of both)for(const side of [1,-1]){
    for(const k of [0,6,16,19,29,35]){
      const light=wall(mid(k),12.6,side,mesh)
      close(light.v,d.glass)
      assert.equal(light.finish,GLASS)
      close(wall(mid(k),floor+.2,side,mesh).v,d.wall)
      close(wall(mid(k)+.55,12.6,side,mesh).v,d.wall)
    }
    close(wall(5*bay,12.6,side,mesh).v,d.rib)
    // The first survey had put doors at the eighth bays; those are windows.
    close(wall(mid(25),floor+.2,side,mesh).v,d.wall)
    const door=wall(.4,floor+.5,side,mesh)
    assert.ok(door.v<7.03&&door.v>d.glass-.01)
    // The soffit covers the walk and the shadow gap above it stays open.
    close(rays(mid(8),12.6,side*8,0,1,0,mesh)[0].y,14.75)
    close(wall(mid(8),14.8,side,mesh).v,9.34)
    close(wall(mid(8),15,side,mesh).v,9.03)
  }
})
