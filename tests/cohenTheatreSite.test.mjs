import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{cohenTheatreCourt},site,hall,{includes}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/cohenTheatreCourt','world/cohenTheatreSite',
  'world/cohenTheatrePlan','world/plazaSite')
const {cohenTheatreGrid:grid,plan,metric}=sites
const world=createCampus(Campus),batch=new mesh.Batch()
cohenTheatreCourt(batch)
const court=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
function close(a,b,tolerance,where=''){
  assert.ok(Math.abs(a-b)<=tolerance,a+' differs from '+b+' '+where)
}
function hit(u,v,top){
  const [x,z]=plan(grid,u,v)
  return new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0)).intersectObject(court,false)[0]
}
const level=(u,v)=>site.cohenTheatreLevel(...plan(grid,u,v))
const soil=(u,v)=>world.surface(...plan(grid,u,v))
const under=(u,v,raw=soil(u,v))=>site.underCohenTheatre(...plan(grid,u,v),raw)
const blocked=(u,v)=>site.cohenTheatreBlocks.some(b=>includes(b.path,u,v))
function* inside(step){
  for(let u=-22.55;u<-8;u+=step)for(let v=-15.8;v<18;v+=step)
    if(!includes(hall.theatrePath,u,v)&&!blocked(u,v)&&level(u,v)!==undefined)yield [u,v]
}

test('the building keeps its map identity, closed walls and open eaves',()=>{
  const b=world.data.buildings.filter(b=>b.c==='713')
  assert.equal(b.length,1)
  assert.equal(b[0].id,158053307)
  const free=(u,v)=>world.free(...plan(grid,u,v),.35)
  for(const [u,v] of [[17.5,2],[17,7],[6,10.5]])assert.ok(free(u,v),'blocked under the eaves at '+[u,v])
  for(const [u,v] of [[-12,0],[5,3],[-6,8],[5,-10],[21,12.5]])assert.ok(!free(u,v),'open wall at '+[u,v])
})
test('treads fall to the sidewalk in the seven measured steps',async()=>{
  // Strongest mode of the laser returns inside each slab.
  for(const [u,v,y] of [[-10,7.2,-3.58],[-12,9.4,-3.73],[-10,10.7,-3.86],[-13,11.9,-4],[-11.5,13,-4.15],
    [-12.8,14.2,-4.26],[-15,15.4,-4.36],[-12,16.7,-4.48],[-19,7.4,-3.67]]){
    close(level(u,v),y,.03,'at '+[u,v])
    close(hit(u,v,y+.5).point.y,y,.03,'drawn at '+[u,v])
  }
  const levels=[site.landingLevel(-10),...site.treads.map(t=>t.y),site.sidewalk]
  for(let i=1;i<levels.length;i++){
    const step=levels[i-1]-levels[i]
    assert.ok(step>.09&&step<.17,'riser '+i+' is '+step)
  }
  // The finished sidewalk now belongs to Trevor Court. The terrain
  // beneath it is deliberately cut down to avoid z-fighting.
  const [{trevorCourt}]=await modules('world/trevorCourt')
  const exterior=new mesh.Batch()
  trevorCourt(exterior)
  const sidewalk=exterior.mesh(new MeshBasicMaterial())
  const [x,z]=plan(grid,-12,18.4)
  const drawn=new Raycaster(new Vector3(x,-4.4,z),new Vector3(0,-1,0)).intersectObject(sidewalk,false)[0].point.y
  close(site.sidewalk,drawn,.04,'sidewalk')
  close(world.deck(x,z),drawn,.006,'finished grade')
  assert.ok(drawn>soil(-12,18.4),'terrain covers sidewalk')
})
test('drawn ground faces upwards at the level used for walking',()=>{
  const normal=court.geometry.getAttribute('normal')
  let n=0
  for(const [u,v] of inside(.71)){
    const y=level(u,v),p=hit(u,v,y+.09)
    if(!p||Math.abs(p.point.y-y)>.004)continue
    assert.ok(normal.getY(p.face.a)>.99,'inverted at '+[u,v])
    n++
  }
  assert.ok(n>250,'only '+n+' samples')
  // No slab lies on another one, which would shimmer.
  for(const [u,v] of inside(.53)){
    const owners=site.slabs.filter(s=>includes(s.path,u,v))
    assert.equal(owners.length,1,owners.map(s=>s.id)+' at '+[u,v])
  }
})
test('a clear route leads from the sidewalk to the south doors',()=>{
  // Bar E closes the straight line, so the walk bends around its west end.
  const {southDoor}=hall,route=[[-14,18.4],[-14,16.6],[-14,15.4],[-13,14.2],[-12.4,13],[-12,11.8],[-12,10.6],
    [-11.2,9.4],[(southDoor.a+southDoor.b)/2,6]]
  let last=site.sidewalk
  for(let i=1;i<route.length;i++)for(let k=0;k<=30;k++){
    const [u,v]=[0,1].map(j=>route[i-1][j]+(route[i][j]-route[i-1][j])*k/30)
    const y=level(u,v)??site.sidewalk
    for(const [a,b] of [[0,0],[.45,0],[-.45,0],[0,.45],[0,-.3]])assert.ok(!blocked(u+a,v+b),'blocked at '+[u,v])
    assert.ok(Math.abs(y-last)<.17,'step of '+(y-last)+' at '+[u,v])
    last=y
  }
  close(last,hall.floor,.03,'threshold')
})
test('terrain stays below the finished floors and is untouched farther out',()=>{
  for(const [u,v] of inside(.37))assert.ok(under(u,v)<level(u,v)-.15,'soil at '+[u,v])
  // Sample the edges where terrain triangles reach across a riser.
  for(const {path,level:own} of site.slabs)for(let i=0;i<path.length;i++){
    const [a,b]=[path[i],path[(i+1)%path.length]]
    for(const t of [.1,.5,.9]){
      const u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
      if(!includes(hall.theatrePath,u,v))assert.ok(under(u,v)<own(u,v)-.02,'edge at '+[u,v])
    }
  }
  for(let v=-15;v<10;v+=1.3)assert.ok(under(17,v)<=hall.lane+.03,'the lane is buried at '+v)
  for(const [u,v] of [[-12,21],[-20,24],[-30,20],[-24.6,3],[-26,-8],[28,0],[0,20],[10,-20]])
    assert.equal(under(u,v,-1.234),-1.234,'terrain changed at '+[u,v])
  assert.equal(site.underCohenTheatre(0,0,7),7)
  assert.equal(site.cohenTheatreLevel(0,0),undefined)
})
test('the forecourt keeps off the street, its walks and both neighbours',()=>{
  const shapes=site.slabs.map(s=>s.path).concat(site.cohenTheatreBlocks.map(b=>b.path))
  const others=world.data.buildings.filter(b=>b.c==='711'||b.c==='723')
  assert.equal(others.length,2)
  const samples=shapes.flatMap(path=>path.flatMap((p,i)=>{
    const q=path[(i+1)%path.length]
    return [0,.25,.5,.75].map(t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
  }))
  for(const b of others){
    const ring=[]
    for(let i=0;i<b.p.length;i+=2)ring.push(metric(grid,b.p[i],b.p[i+1]))
    for(const [u,v] of samples){
      // The old map draws 711 about 1.8 m too far south, over the red court.
      if(b.c==='711'&&v<hall.north)continue
      assert.ok(!includes(ring,u,v),b.c+' overlaps at '+[u,v])
    }
  }
  let roads=0
  for(const {k,w,p} of world.data.paths)for(let i=2;i<p.length;i+=2){
    const a=metric(grid,p[i-2],p[i-1]),b=metric(grid,p[i],p[i+1])
    if(Math.min(a[0],b[0])>40||Math.max(a[0],b[0])<-60||Math.min(a[1],b[1])>45||Math.max(a[1],b[1])<-30)continue
    if(k==='street')roads++
    for(const [u,v] of samples){
      const l=(b[0]-a[0])**2+(b[1]-a[1])**2||1
      const t=Math.max(0,Math.min(1,((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/l))
      const d=Math.hypot(u-a[0]-(b[0]-a[0])*t,v-a[1]-(b[1]-a[1])*t)
      assert.ok(d>w/2-(k==='street'?0:.1),k+' covered at '+[u.toFixed(2),v.toFixed(2)])
    }
  }
  assert.ok(roads>0)
})
test('red bars, curb and planters keep their photographed height',()=>{
  assert.equal(site.bars.length,7)
  assert.deepEqual(site.bars.filter(b=>b.lamp).map(b=>b.id),['C','D','F'])
  for(const b of site.bars){
    const u=(b.a+b.b)/2+.09,v=(b.v+b.d)/2
    close(hit(u,v,0).point.y,b.foot+.46,.004,'bar '+b.id)
    assert.ok(blocked(u,v))
    // The foot meets the ground in front of it, or is sunk into the bed.
    const y=level(u,b.d+.06)??site.sidewalk
    assert.ok(b.foot-.22<y&&b.foot+.46>y+.3,'bar '+b.id+' over '+y)
  }
  close(hit(-20,8.2,0).point.y,site.curb.top,.004)
  close(hit(-26.3,14.5,0).point.y,site.planter.top,.004)
  close(hit(-28,14.2,0).point.y,site.planter.soil,.004)
  // The annex planter can be left to the neighbouring site.
  const alone=new mesh.Batch()
  cohenTheatreCourt(alone,false)
  assert.ok(alone.pos.length<batch.pos.length)
  assert.deepEqual(site.plantingBeds.map(b=>b.id),['hedge bed','upper bed','lower bed','street bed','annex planter'])
  for(const b of site.plantingBeds){
    const [u,v]=b.path.reduce(([a,c],[p,q])=>[a+p/b.path.length,c+q/b.path.length],[0,0])
    assert.ok(Number.isFinite(b.level(u,v)))
  }
})
