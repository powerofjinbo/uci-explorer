import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{engineeringHall},p,roof]=await modules(
  'world/surveySites','world/mesh','world/craft','world/engineeringHall',
  'world/engineeringHallPlan','world/engineeringHallRoof')
const {ehGrid:grid,ehShell,surveys,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
engineeringHall(solid,new Inscriptions(),film)
engineeringHall(distant)
const both=new MeshBasicMaterial({side:DoubleSide}),outer=new MeshBasicMaterial({side:FrontSide})
const near=solid.mesh(both),far=distant.mesh(both)
const close=(a,b,e=.005,m='')=>assert.ok(Math.abs(a-b)<e,m+' '+a+' differs from '+b)
function ray(u,y,v,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(u,v,m=near,h=45)=>ray(u,h,v,[0,-1,0],m)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
// Look at a face from `d` metres outside, at a local distance along it.
function look(f,x,y,d,model){
  const [u,v,t]=f.at,c=Math.cos(t),s=Math.sin(t)
  return ray(u+c*x-s*d,y,v+s*x+c*d,[s,0,-c],model)
}

test('the registered axis, levels and interface stay unchanged beneath the refitted walls',()=>{
  close(grid.x,143.54)
  close(grid.z,250.5)
  close(grid.angle,-.66193,1e-9)
  assert.equal(surveys['308'].axis,grid)
  assert.equal(surveys['308'].levels,5)
  assert.equal(p.floors.length,surveys['308'].levels+1)
  // Every registered corner has a modelled one, apart from the new slot.
  for(const [u,v] of ehShell.slice(1,11))
    assert.ok(p.hallShell.some(([a,b])=>Math.hypot(a-u,b-v)<.05),u+','+v)
  assert.equal(engineeringHall.length,3)
})

test('each elevation lies on its fitted plane in both detail levels',()=>{
  for(const m of [near,far])for(const f of p.faces){
    if(f.length<1.5)continue
    // Use solid wall just above the top row, clear of joints and flutes.
    const x=f.windows.length>1?(f.windows[0]+f.windows[1])/2:f.length*.6
    close(look(f,x,32.7,1.1,m).distance,1.1,.02,f.name)
  }
})

test('the window rhythm fitted to lidar and photographs has real reveals near and far',()=>{
  const count=Object.fromEntries(p.faces.filter(f=>f.windows.length).map(f=>[f.name,f.windows.length]))
  assert.deepEqual(count,{north:13,west:1,courtNorth:11,courtEast:10,south:7,notch:2,street:9,end:3})
  let openings=0
  for(const f of p.faces)for(const [j,x] of f.windows.entries())for(const [i,[sill,head]] of p.windowRows.entries()){
    if(i<f.first||f.name==='courtEast'&&i===0&&j===0)continue
    openings++
    for(const m of [near,far]){
      const hit=look(f,x+.3,sill+1.1,.9,m)
      assert.equal(finish(hit),mesh.GLASS,f.name+' '+j+' '+i)
      close(hit.distance,1.15,.004,f.name)
      // The openings end at the surveyed sill, head and jamb.
      for(const [a,b] of [[0,head+.12],[p.openingWidth/2+.06,sill+1.1]])
        assert.ok(look(f,x+a,b,.9,m).distance<.91,f.name+' edge')
    }
  }
  // Three rows on the north and end walls, four elsewhere, less the court
  // bay that is replaced by the passage opening.
  assert.equal(openings,3*(13+3)+4*(1+11+10+7+2+9)-1)
})

test('second-level bays group the columns 2-3-3-3-2 above and below the drip canopy',()=>{
  const f=p.faces[0],bays=p.storefront()
  assert.deepEqual(bays.map(b=>b.columns.length),[2,3,3,3,2])
  for(const m of [near,far]){
    for(const b of bays)for(const x of b.columns)for(const y of [17.4,12.6]){
      const hit=look(f,x+.3,y,1,m)
      assert.equal(finish(hit),mesh.GLASS)
      close(hit.distance,1.25,.004)
    }
    for(const x of [7,24,47])close(ray(p.slotU-x,20,p.north-.9,[0,-1,0],m).point.y,15.5,.03)
    // The canopy ends short of both corners.
    assert.ok(!(ray(p.slotU-5.8,20,p.north-.9,[0,-1,0],m)?.point.y>12))
  }
})

test('roof planes fall continuously to the court and rise towards Ring Road',()=>{
  const points=[[-10,-18.6],[-40,-14],[-1.8,-9],[-10,-.2],[4,22],[20,26],[12,20],[27,12],[10,31]]
  for(const m of [near,far]){
    for(const [u,v] of points)close(down(u,v,m),p.roofY(u,v),.03,u+','+v)
    for(const [u,v] of [[-20,-20.05],[-20,1.68],[2.91,20],[29.71,10],[12,35.45]])close(down(u,v,m),roof.parapetTop)
    for(const plant of p.plants)close(down((plant.u0+plant.u1)/2+.13,plant.v0+1.1,m),plant.y,.06)
    close(down(-28.2,-4.5,m),38.79,.08)
    // The cross plenum and both trunks reach the same top edge.
    for(const [u,v,y] of [[-30.5,-13.7,35.79],[-28.4,-12.2,35.66],[-26.8,-9.7,35.66],[-24,-8.4,35.68]])close(down(u,v,m),y,.06)
  }
  close(p.northFall(-20)-p.northFall(-5),.31,.01)
  assert.ok(p.eastFall(29)-p.eastFall(7)>.4)
})

test('no visible surface is wound away from the outside',()=>{
  for(const [batch,least] of [[solid,.985],[distant,.97]]){
    const seen=batch.mesh(both),drawn=batch.mesh(outer)
    let same=0,total=0
    for(const [u,v,y] of [[48,-44,13],[60,30,26],[0,-60,14],[-70,-6,18],[-30,40,16],[20,62,30],[29,-23,12]])
      for(const [a,b,h] of [[0,-19,17],[14,-16,20],[14,-16,37],[24,-6,13],[29,10,15],[27,32,17],[-20,0,14],[2,20,18],[-43,-8,24],[-43,-15,20],[12,34,22],[-25,-20,30],[20,-2,17]]){
        const d=[a-u,h-y,b-v],x=ray(u,y,v,d,seen),z=ray(u,y,v,d,drawn)
        if(!x)continue
        total++
        same+=z&&Math.abs(x.distance-z.distance)<.03?1:0
      }
    assert.ok(total>60&&same/total>=least,same+' of '+total)
  }
})

test('both versions are finite and the distant one keeps a restrained budget',()=>{
  for(const g of [solid,film,distant]){
    assert.ok(g.pos.every(Number.isFinite)&&g.uv.every(Number.isFinite))
    assert.equal(g.pos.length,g.normals.length)
  }
  const n=solid.idx.length/3,f=distant.idx.length/3
  assert.ok(n<65000&&f<5400&&f<n*.1,'near '+n+', far '+f)
})
