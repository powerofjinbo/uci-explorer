import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{bonney},plan,{Inscriptions}]=await modules(
  'world/surveySites','world/mesh','world/bonney','world/bonneyPlan','world/craft')
const grid=sites.bonneyGrid
const body=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch(),labels=new Inscriptions()
bonney(body,labels,film)
bonney(distant)
const mat=new MeshBasicMaterial()
const near=body.mesh(mat),far=distant.mesh(mat),windows=film.mesh(mat)
function ray(model,u,v,y,[du,h,dv]=[0,-1,0]){
  const [x,z]=sites.plan(grid,u,v)
  const direction=new Vector3(du*grid.c-dv*grid.s,h,du*grid.s+dv*grid.c).normalize()
  return new Raycaster(new Vector3(x,y,z),direction).intersectObject(model,false)[0]
}
function close(a,b,e=.013){
  assert.ok(Math.abs(a-b)<=e,a+' differs from '+b)
}
function top(model,u,v){
  const hit=ray(model,u,v,23)
  assert.ok(hit,'missing surface at '+[u,v])
  return hit.point.y
}
const finish=h=>h.object.geometry.attributes.finish.getX(h.face.a)

test('the two ramps and almost level crown join the lower laboratory membranes',()=>{
  for(const model of [near,far]){
    for(const [u,v,h] of [[-10,-33,8.52],[1,-8,8.52],[-11,29,8.52],[.4,34,8.52],
      [1,3,10.54],[2,6,11.76],[-1,11.85,12.53],[-1,17,12.45],[1,23,9.99]]){
      close(top(model,u,v),h,.13)
    }
    assert.equal(finish(ray(model,-2,8.7,18)),mesh.MEMBRANE)
  }
})

test('the lobby has glass on all three slopes and a lower L-shaped wing',()=>{
  for(const model of [near,far]){
    for(const [u,v] of [[7.6,8.25],[14.58,16.2],[19.54,12.13]]){
      const hit=ray(model,u,v,18)
      assert.equal(finish(hit),mesh.GLASS)
      assert.ok(hit.face.normal.y>.47&&hit.face.normal.y<.8)
    }
    if(model===near)assert.ok(top(near,19.54,11.94)>top(far,19.54,11.94)+.07)
    close(top(model,13,13.4),9.96,.03)
    close(top(model,25,17.8),7.6,.08)
    close(top(model,36,10.2),7.6,.08)
    assert.equal(ray(model,25,9,14),undefined)
    assert.equal(ray(model,11.3,22,14),undefined)
  }
})

test('reading room glazing is transparent close up with an opaque distant fallback',()=>{
  for(const [u,v,d,depth] of [[7.23,19,-1,2.023],[8.12,5,1,2.503]]){
    const dir=[0,0,d]
    const pane=ray(windows,u,v,5.382,dir)
    assert.equal(finish(pane),mesh.SMOKED_GLASS)
    close(pane.distance,depth)
    const distant=ray(far,u,v,5.382,dir)
    assert.equal(finish(distant),mesh.GLASS)
    close(distant.distance,pane.distance)
    const beyond=ray(near,u,v,5.382,dir)
    assert.ok(!beyond||beyond.distance>pane.distance+1.2)
  }
  for(const [u,v] of [[plan.lobby.southDoor,17.16],[plan.lobby.northDoor,7.28]]){
    close(ray(near,u,v,4.75).point.y,4.033)
  }
  assert.ok(labels.items.some(item=>item.text==='1J'))
})

test('the east name panel faces the lawn with canted glazing on each side',()=>{
  const sign=labels.items.find(item=>item.text==='CENTER FOR THE NEUROBIOLOGY')
  close(sign.theta,grid.angle-Math.PI/2)
  close(sign.pose[1],8.052)
  const glyph=ray(near,7,36.266,6.212,[-1,0,0])
  assert.equal(finish(glyph),mesh.BRONZE)
  close(glyph.distance,1.808)
  for(const model of [near,far]){
    const wall=ray(model,7,31.84,6.419,[-1,0,0])
    assert.equal(finish(wall),mesh.SANDED)
    close(wall.distance,1.85)
    for(const v of [27.56,38.4]){
      const high=ray(model,7,v,7.36,[-1,0,0]),low=ray(model,7,v,5.6,[-1,0,0])
      assert.equal(finish(high),mesh.GLASS)
      assert.equal(finish(low),mesh.GLASS)
      assert.ok(high.distance>low.distance+.55)
      assert.ok(high.face.normal.y>.63)
    }
  }
})

test('the service well and the north tank sit below the surrounding roof',()=>{
  for(const model of [near,far]){
    close(top(model,-12.12,-10.78),7.355)
    close(top(model,-14.89,-14.41),7.355)
    close(top(model,-11.213,-11.739),9.302,.051)
    close(top(model,-14.16,-11.32),7.355)
    close(top(model,-13.72,-14.14),8.72,.062)
    for(const x of [-9.74,-8.663])close(top(model,x,-14.014),9.322,.067)
    close(top(model,-12.21,-50.04),6.22)
    assert.ok(top(model,-8.576,-11.5)>8.6)
    assert.ok(top(model,-9.7,-14.26)>9.15)
  }
})

test('the surveyed footprint replaces the coarse outline and inferred rooftop blocks',()=>{
  const lab={id:158053271,c:'512',rooftop:[[0]],p:[],base:4.04,h:5.8}
  const site=sites.registerBuilding(lab)
  assert.equal(site.axis,grid)
  assert.deepEqual(site.groundWalls,plan.bonneyWalls)
  assert.equal(lab.rooftop,undefined)
  close(lab.h+lab.base,8.52)
  close(site.top,12.9)
  assert.ok(lab.p.length>60)
  assert.ok(far.geometry.index.count<near.geometry.index.count*.52)
})

test('covered branches meet a threshold at the north return and at the east wing',()=>{
  for(const model of [near,far]){
    close(ray(model,-5.282,-35.15,4.8).point.y,4.03)
    close(ray(model,35.015,7.288,4.8).point.y,4.015)
    const east=ray(model,35.04,6.55,5.43,[0,0,1])
    assert.equal(finish(east),mesh.GLASS)
  }
})
