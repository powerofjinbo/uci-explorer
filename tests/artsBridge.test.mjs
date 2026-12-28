import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},sites,bridge,material,{artsBridge},{musicMediaCourt}]=await modules(
  'world/campus','world/surveySites','world/artsBridgeSite','world/mesh','world/artsBridge','world/musicMediaCourt')
const {artsEnd,humanitiesEnd,artsBridgeID,artsAxis,artsGrade,artsArch}=bridge
const w=createCampus(Campus)
const span=w.bridges.find(b=>b.id===artsBridgeID)
const point=(v,d=0)=>sites.plan(sites.beallGrid,artsAxis(v)+d,v)
const close=(x,y,e=.00001)=>assert.ok(Math.abs(x-y)<e,`expected ${y} ± ${e}, found ${x}`)
const batch=new material.Batch()
artsBridge(batch)
const mesh=batch.mesh(new MeshBasicMaterial())
const down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,20)
function floor(v,d,y=1,target=mesh){
  const [x,z]=point(v,d)
  down.ray.origin.set(x,y,z)
  const hit=down.intersectObject(target,false)[0]
  assert.ok(hit,`missing surface at ${v}, ${d}`)
  return hit.point.y
}

test('the measured Arts span relocates both connected graph nodes without changing direction',()=>{
  close(span.len,52,.001)
  close(span.w,3.50)
  for(const [i,v] of [[0,humanitiesEnd],[2,artsEnd]]){
    const [x,z]=point(v)
    close(span.p[i],x)
    close(span.p[i+1],z)
    close(span.height(i?span.len:0),i?-.79:-.122)
    const at=w.data.paths.filter(line=>!line.bridge&&line.k==='walk'&&
      [0,line.p.length-2].some(k=>line.p[k]===x&&line.p[k+1]===z))
    assert.equal(at.length,1)
  }
  close(artsAxis(61.12),-55.116,.001)
  close(artsAxis(113.12),-55.031,.001)
  close(artsArch(87),2.46469)
  assert.ok(artsArch(87)-artsGrade(87)>2.84)
  close(artsGrade(82.5),-.49)
  close(artsGrade(105),-.17)
})

test('the brick walk and both portals connect at the survey heights above the road',()=>{
  const b=new material.Batch()
  musicMediaCourt(b)
  const approaches=b.mesh(new MeshBasicMaterial())
  let previous=-.79
  for(let v=60.38;v<127.48;v+=.095){
    for(const r of [-1.19,0,1.19]){
      const [x,z]=point(v,r)
      const h=v<artsEnd?-.79:artsGrade(v)
      close(w.deck(x,z,previous),h)
      const y=floor(v,r,h+.54,v<artsEnd?approaches:mesh)
      close(y,h,.009)
      assert.ok(y>w.surface(x,z)+.04,`exposed terrain near ${v}`)
      assert.ok(!w.blockedAt(x,z,h,.19))
    }
    previous=w.deck(...point(v),previous)
  }
  for(const v of [71,74,77.38,80,82]){
    for(const r of [-1.33,0,1.33]){
      const xz=point(v,r),road=w.ground(...xz)
      close(w.deck(...xz,road),road)
      close(w.deck(...xz,undefined,artsGrade(v)-.18),road)
      assert.ok(artsGrade(v)-road>6.28)
      assert.equal(w.blockedAt(...xz,road),false)
    }
  }
  const [x,z]=sites.plan(sites.beallGrid,-55.82,60.12)
  down.ray.origin.set(x,-5,z)
  const beneath=down.intersectObject(approaches,false)[0].point.y
  close(beneath,-7.032,.001)
  close(w.deck(x,z,-7),beneath,.00001)
  close(w.deck(x,z,undefined,-4),beneath,.00001)
  for(const sign of [-1,1]){
    assert.equal(w.blockedAt(...point(86,1.49*sign),artsGrade(86)),true)
    assert.equal(w.blockedAt(...point(61.05,2.48*sign),-.79),true)
  }
})

test('light wells, paired bows and open overhead grilles have separate silhouettes',()=>{
  const geometry=mesh.geometry
  for(const a of Object.values(geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  for(const s of [-1,1]){
    close(floor(87,1.802*s,6),artsArch(87)+.042,.023)
    close(floor(61.05,2.48*s,6),3.807,.01)
    close(floor(humanitiesEnd,2.48*s,6),4.417,.01)
    close(floor(61.05,.678*s,6),2.84,.01)
    close(floor(humanitiesEnd,.678*s,6),3.52,.01)
  }
  close(floor(61.415,.201,6),artsGrade(61.415),.01)
  close(floor(113.619,.201,6),artsGrade(113.619),.01)
})

test('the Humanities sign faces people leaving the span and leaves headroom below',()=>{
  const [x,z]=point(humanitiesEnd+1)
  const dir=new Vector3(-sites.beallGrid.s,0,sites.beallGrid.c)
  const ray=new Raycaster(new Vector3(x,2.64,z),dir,0,1.22)
  const hits=ray.intersectObject(mesh,false)
  assert.ok(hits.length>0)
  close(hits[0].distance,1.1025,.006)
  ray.ray.origin.y=2.52
  assert.equal(ray.intersectObject(mesh,false).length,0)
})
