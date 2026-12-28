import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,m,{Inscriptions},p,{rockwellAuditorium}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/rockwellAuditoriumPlan','world/rockwellAuditorium',
)
const axis=sites.auditoriumGrid
const point=(u,y,v)=>{
  const [x,z]=sites.plan(axis,u,v)
  return new Vector3(x,y,z)
}
function build(detail){
  const g=new m.Batch()
  rockwellAuditorium(g,detail?new Inscriptions():undefined)
  const mesh=g.mesh(new MeshBasicMaterial()),finish=mesh.geometry.getAttribute('finish')
  const cast=(a,b)=>{
    const pos=point(...a)
    const hit=new Raycaster(pos,point(...b).sub(pos).normalize()).intersectObject(mesh,false)[0]
    if(!hit)return
    const [u,v]=sites.metric(axis,hit.point.x,hit.point.z)
    return {u,v,y:hit.point.y,finish:finish.getX(hit.face.a)}
  }
  return {g,cast,down:(u,v)=>cast([u,40,v],[u,0,v])}
}
const near=build(true),far=build(false)
const close=(a,b,t=.002)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)

test('two 311 registrations retain separate names, axes, labelled positions and levels',()=>{
  const a={c:'311',id:158053291,n:'Rockwell Engineering Center',p:[]}
  const b={c:'311',id:158053286,n:'McDonnell-Douglas Engineering Auditorium',p:[]}
  const first=sites.registerBuilding(a),second=sites.registerBuilding(b)
  assert.notEqual(first,second)
  assert.equal(first.axis,sites.rockwellGrid)
  assert.equal(second.axis,axis)
  assert.equal(b.levels,1)
  assert.equal(a.levels,3)
  assert.notEqual(a.n,b.n)
  assert.equal(b.x,184.974)
  close(axis.angle-first.axis.angle,.08976,.00001)
  // The shared metal junction follows the skew in both building grids.
  for(const u of [p.towerHeel,13.83,p.towerEnd]){
    const [x,z]=sites.plan(axis,u,p.rearJoint(u))
    const [a,b]=sites.metric(first.axis,x,z)
    close(b,5.62)
    assert.ok(a<.1&&a>-11)
  }
  for(const {g} of [near,far]){
    assert.ok(g.pos.every(Number.isFinite))
    const n=g.normals
    for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99)
  }
  assert.ok(far.g.idx.length<near.g.idx.length*.4)
})

test('the sloping barrel reaches the name arch with two distinct series of open slats',()=>{
  for(const {down} of [near,far]){
    for(const u of [-10.02,-6.508,-2.487,1.557,6.111,8.664]){
      for(const w of [0,2.413,-2.772,5.019]){
        const h=down(u,w)
        close(h.y,p.barrel(u,w),.015)
        assert.equal(h.finish,m.MEMBRANE)
      }
    }
    for(const x of [14.072,19.982]){
      const pitch=p.vaultWidth(x)/5.76
      for(let n=0;n<5;n++){
        const w=n*pitch
        close(down(x,w).y,p.barrel(x,w),.024)
        assert.equal(down(x,w+.53*pitch),undefined)
      }
    }
    for(const w of [-5.811,-1.13,3.767,6.881])
      close(down(p.marquee-.472,w).y,p.barrel(p.marquee-.472,w),.017)
    close(down(14.376,-5.14).y,p.towerTop,.016)
  }
})

test('the glass entrance, bronze lettering, narrow tower window and brick sides survive at street height',()=>{
  for(const {cast} of [near,far]){
    const entrance=(w,y)=>cast([13.188,y,w],[8,y,w])
    for(const w of [1.413,2.214,3.228,4.029]){
      const door=entrance(w,13.327)
      close(door.u,p.doorPlane)
      assert.equal(door.finish,m.DISPLAY_GLASS)
      const transom=entrance(w,16.842)
      assert.equal(transom.finish,m.SMOKED_GLASS)
      close(transom.u,p.lobby-.068)
    }
    close(cast([18.762,16.576,-4.059],[16,16.576,-4.059]).u,p.towerEnd-.148)
    close(cast([3.671,15.437,9],[3.671,15.437,0]).v,p.brickWidth(3.671))
    close(cast([-13.321,13.246,-3.011],[0,13.246,-3.011]).u,p.audBack)
    const jamb=cast([23.66,14.32,5.96],[19,14.32,5.96])
    close(jamb.u,p.canopyPost[1],.007)
  }
  const pos=near.g.pos,finish=near.g.surface
  let letters=0
  for(let i=0;i<finish.length;i++){
    if(finish[i]!==m.BRONZE)continue
    const [u,v]=sites.metric(axis,pos[3*i],pos[3*i+2])
    if(u<p.marquee)continue
    const radial=Math.hypot(v,pos[3*i+1]-p.ridge(p.marquee)+p.radius)
    assert.ok(radial>p.radius-.65&&radial<p.radius-.273)
    letters++
  }
  assert.ok(letters>1000)
})

test('the deep outside slats have end plates below the name arch on both approaches',()=>{
  for(const {cast} of [near,far])for(const k of [-1,1]){
    // The marked ray at the underside of the bow is below the transverse
    // rib but still inside the depth of the slat, beside the open slots.
    const hit=cast([23.591,19.061,k*7.193],[20.387,20.02,k*6.612])
    assert.ok(hit)
    assert.equal(hit.finish,m.ALUMINUM)
    close(hit.u,22.382,.01)
  }
})

test('metal threshold returns bridge the entrance and stage door recesses',()=>{
  for(const {cast} of [near,far]){
    for(const w of [1.584,3.419]){
      const hit=cast([12.072,12.912,w],[12.072,11.96,w])
      close(hit.y,p.audFloor)
      assert.equal(hit.finish,m.ALUMINUM)
    }
    const w=p.brickWidth(-8.152)-.042
    const hit=cast([-8.152,10.921,w],[-8.152,10.12,w])
    close(hit.y,p.stageFloor)
    assert.equal(hit.finish,m.ALUMINUM)
  }
})
