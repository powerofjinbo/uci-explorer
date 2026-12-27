import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,{mstb},p,mesh,{Inscriptions},roof,pv]=await modules('world/surveySites','world/mstb',
  'world/mstbPlan','world/mesh','world/craft','world/mstbRoof','world/mstbSolar')
const grid=sites.mstbGrid
const {halfU,halfV,longWall,shortWall,mainPorch,sidePorch,trellis,floor}=p
const point=(u,y,v)=>{
  const [x,z]=sites.plan(grid,u,v)
  return new Vector3(x,y,z)
}
function build(detail){
  const batch=new mesh.Batch()
  mstb(batch,detail?new Inscriptions():undefined)
  const model=batch.mesh(new MeshBasicMaterial())
  const normals=batch.normals
  const cast=(start,aim)=>{
    const a=point(...start),b=point(...aim)
    const hit=new Raycaster(a,b.sub(a).normalize()).intersectObject(model,false)[0]
    assert.ok(hit,'miss from '+start+' toward '+aim)
    const [u,v]=sites.metric(grid,hit.point.x,hit.point.z)
    return {u,v,y:hit.point.y,finish:model.geometry.getAttribute('finish').getX(hit.face.a)}
  }
  return {batch,normals,cast,down:(u,v)=>cast([u,44,v],[u,0,v])}
}
const near=build(true),far=build(false)
const close=(actual,value,eps=.002)=>assert.ok(Math.abs(actual-value)<eps,actual+' vs '+value)

test('415 is fitted to the measured faces, recesses and exterior door openings',()=>{
  const original={id:171550883,c:'415',base:16.48,h:10.33,p:[],rooftop:[[0]]}
  const entry=sites.registerBuilding(original)
  assert.equal(entry.axis,grid)
  assert.equal(original.levels,2)
  assert.equal(original.x,-156.58)
  assert.equal(original.z,431.074)
  assert.equal(original.rooftop,undefined)
  assert.equal(entry.groundWalls[0].length,entry.outline.length+16)
  assert.ok(entry.groundWalls[0].some(([x,z])=>Math.abs(x-shortWall+p.doorDepth)<1e-5&&z===p.doorHalf))
  for(const {batch,normals} of [near,far]){
    assert.ok(batch.pos.every(Number.isFinite))
    for(let i=0;i<normals.length;i+=3)
      assert.ok(Math.hypot(normals[i],normals[i+1],normals[i+2])>.99)
  }
  assert.ok(far.batch.idx.length<.42*near.batch.idx.length)
})

test('both detail levels preserve two storeys, setbacks, window sills and all four external double doors',()=>{
  for(const {cast} of [near,far]){
    for(const k of [-1,1]){
      const side=(z,y)=>cast([k*(halfU+1),y,z],[0,y,z])
      for(const v of [...p.endRun,...p.endRun.map(x=>-x)]){
        const glass=side(v+.28,22.661)
        close(k*glass.u,halfU-.208)
        assert.equal(glass.finish,mesh.STUDY_GLASS)
        const low=side(v+.349,18.4)
        close(k*low.u,halfU-.13)
        assert.equal(low.finish,mesh.DISPLAY_GLASS)
      }
      close(k*side(.417,17.89).u,shortWall-p.doorDepth)
      for(const sign of [-1,1])for(const x of [...p.longRun,...p.cornerRun,p.centreOfWing]){
        const u=k*x+.27
        const face=x===p.centreOfWing?longWall:halfV
        const ray=y=>cast([u,y,sign*(halfV+1)],[u,y,0])
        close(sign*ray(18.453).v,face-.13)
        close(sign*ray(22.683).v,face-.208)
        close(sign*ray(25.08).v,face)
      }
      const u=k*p.doorCentre+.36
      const leaf=cast([u,18,-20],[u,18,0])
      close(leaf.v,-longWall+p.doorDepth)
      assert.equal(leaf.finish,mesh.DISPLAY_GLASS)
    }
  }
  assert.ok(near.batch.surface.includes(mesh.LIGHT))
  const words=near.batch.pos,finish=near.batch.surface
  let visible=0
  for(let i=0;i<finish.length;i++)if(finish[i]===mesh.BRONZE&&words[3*i+1]>25.4)visible++
  assert.ok(visible>1200)
})

test('the canopies and both runs of seven pairs of piers have separate heights and clear passages',()=>{
  for(const {cast,down} of [near,far]){
    close(down(1.106,mainPorch.face+.036).y,mainPorch.top)
    for(const k of [-1,1]){
      close(down(k*(sidePorch.face-.023),.206).y,sidePorch.top)
      for(const x of trellis.cols)for(const z of [trellis.near,trellis.far]){
        close(down(k*x,z).y,trellis.top)
        const face=cast([k*x,floor+1.213,z-1],[k*x,floor+1.213,z])
        close(face.v,z-.619/2)
      }
      const v=(trellis.far+trellis.near)/2
      const h=cast([k*trellis.cols[2],17.7,v],[k*trellis.cols[2],24,v])
      close(h.y,trellis.soffit)
    }
  }
})

test('the membrane, all 24 solar rows, upper screen and two raised sheets agree in both meshes',()=>{
  assert.equal(pv.racks.length,24)
  for(const {down} of [near,far]){
    for(const {a,b,v} of pv.racks)for(const delta of [-.68,.65]){
      const h=down(a+(b-a)*.316,v+delta)
      assert.equal(h.finish,mesh.SOLAR)
      close(h.y,pv.rackHeight(delta))
    }
    for(const [x,z] of [[-15.808,-9.79],[-8.53,-13.73],[26.62,-.27],[2.217,15.91]]){
      const h=down(x,z)
      close(h.y,roof.mstbRoofHeight(x,z))
      assert.equal(h.finish,mesh.MEMBRANE)
    }
    close(down(.11,-9.022).y,p.screenTop)
    close(down(-1.857,1.81).y,29.095)
    close(down(5.944,1.81).y,28.956)
    for(const [u,v] of p.mstbOutline)close(down(u,v).y,p.cap)
  }
})
