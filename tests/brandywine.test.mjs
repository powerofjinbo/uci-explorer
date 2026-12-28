import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [m,p,sites,arch,c,sign]=await modules('world/mesh','world/brandywinePlan','world/surveySites',
  'world/brandywine','world/craft','world/brandywineSign')
const origin=sites.brandywineGrid
const frame=sites.pivot(origin,0,0,p.podiumTurn)
const at=(a,y,b)=>{const [x,z]=sites.plan(frame,a,b);return new Vector3(x,y,z)}
const mat=new MeshBasicMaterial()
const near=new m.Batch(),far=new m.Batch(),film=new m.Batch(),text=new c.Inscriptions()
arch.brandywine(near,text,film)
arch.brandywine(far)
const closeMesh=near.mesh(mat),farMesh=far.mesh(mat),clearMesh=film.mesh(mat)
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,'expected '+b+' ± '+t+', got '+a)
function hit(mesh,start,end){
  const target=end.clone().sub(start)
  return new Raycaster(start,target.clone().normalize(),.001,target.length()).intersectObject(mesh,false)
}
function vertical(mesh,a,b,lo=21,hi=9){
  return hit(mesh,at(a,lo,b),at(a,hi,b))[0]?.point.y
}
function face(mesh,t,y,from=2,to=-6){
  const spot=n=>{const [a,b]=p.onBevel(t,n);return at(a,y,b)}
  return hit(mesh,spot(from),spot(to)).map(h=>from+Math.sign(to-from)*h.distance)
}

test('Brandywine is registered by OSM ID on the unrotated tower grid',()=>{
  const b={id:781126068,c:'',x:0,z:0,rooftop:[[1,2,3]]}
  const shape=sites.registerBuilding(b)
  assert.equal(shape.axis,origin)
  assert.deepEqual([b.x,b.z,b.levels],[335.18,44.62,7])
  assert.equal(b.rooftop,undefined)
  close(b.h+b.base,36.33)
  assert.equal(shape.groundWalls,p.brandywineWalls)
  assert.equal(sites.registerBuilding({id:781125197,c:''}),undefined)
  const [x,y,z]=at(p.west,0,27.13).toArray()
  close(x,297.552,.009)
  close(y,0)
  close(z,64.206,.009)
})

test('solid geometry and double-sided film have finite coordinates and unit normals',()=>{
  for(const batch of [near,far,film]){
    const n=batch.normals
    assert.ok(batch.pos.every(Number.isFinite))
    assert.ok(batch.uv.every(Number.isFinite))
    for(let i=0;i<n.length;i+=3)close(Math.hypot(n[i],n[i+1],n[i+2]),1)
    assert.ok(batch.idx.length>300)
  }
  assert.ok(near.idx.length>far.idx.length*1.6)
})

test('the chamfered concrete fascia stands in front of the market glazing',()=>{
  for(const mesh of [closeMesh,farMesh]){
    close(face(mesh,5.34,15.427)[0],0)
    close(vertical(mesh,...p.onBevel(5.34,-.47),12,15),p.soffit)
    close(vertical(mesh,...p.onBevel(5.34,-.73),17,14),p.terrace)
  }
  close(face(clearMesh,3.48,11.49)[0],-p.shopSetback)
  close(face(clearMesh,3.48,11.49,-5,1)[0],-p.shopSetback)
  assert.equal(face(closeMesh,3.48,11.49,1,-3.5).length,0)
  const p1=at(-15.77,11.487,34.881),p2=at(-15.77,11.487,27.221)
  const hitDoor=hit(clearMesh,p1,p2)[0]
  assert.ok(hitDoor.distance>2.3&&hitDoor.distance<3.1)
})

test('ten raised channel letters, including the oversailing E, survive the LOD switch',()=>{
  assert.equal(sign.brandLetters,'BRANDYWINE')
  for(const mesh of [closeMesh,farMesh]){
    const g=mesh.geometry,finish=g.getAttribute('finish'),position=g.getAttribute('position')
    const logo=sites.pivot(frame,...p.bevelA,p.bevelTurn)
    const intervals=[]
    for(let i=0;i<g.index.count;i+=3){
      const triangle=[i,i+1,i+2].map(j=>g.index.getX(j))
      if(finish.getX(triangle[0])!==m.LIGHT)continue
      const projected=triangle.map(j=>sites.metric(logo,position.getX(j),position.getZ(j)))
      if(projected.some(([,v])=>Math.abs(v-.159)>.0001))continue
      const ts=projected.map(([t])=>t)
      intervals.push([Math.min(...ts),Math.max(...ts)])
    }
    intervals.sort(([a],[b])=>a-b)
    let groups=0,end=-Infinity
    for(const [a,b] of intervals){
      if(a>end+.001)groups++
      end=Math.max(end,b)
    }
    assert.equal(groups,10)
    close(end,sign.brandRight)
    close(intervals[0][0],sign.brandRight-sign.brandWidth)
    close(face(mesh,end-.06,14.324,.189,.151)[0],.159)

  }
})

test('upper commons, northern roof and descending garden have distinct elevations',()=>{
  for(const mesh of [closeMesh,farMesh]){
    close(vertical(mesh,-24,.1),p.terrace)
    close(vertical(mesh,-16,6.11),p.upperRoof)
    close(vertical(mesh,13,-33.1),p.upperRoof)
    for(const a of [-10.123,.73,10,17.82,26.392])
      close(vertical(mesh,a,p.gardenFront(a)-1.33),p.gardenY(a))
  }
})

test('each circular opening cuts through both the roof and dining hall ceiling',()=>{
  assert.equal(p.wells.length,6)
  for(const [a,b] of p.wells)for(const t of [-.681,.174,.603]){
    close(vertical(clearMesh,a+t,b,16.3,14),p.terrace+.243)
    close(vertical(clearMesh,a+t,b,14,16.3),p.terrace+.243)
    close(vertical(closeMesh,a+t,b,16.3,14),p.soffit+.22)
    close(vertical(closeMesh,a+t,b,13.98,16.3),p.soffit+.219)
    close(vertical(farMesh,a+t,b,16.3,14),p.terrace+.259)
  }
})

test('the service stair is backed by concrete through both levels of detail',()=>{
  const {a,end,north,south}=p.sideStair
  for(const mesh of [closeMesh,farMesh]){
    for(const h of [12.841,14.993,15.392]){
      for(const x of [a+.309,end-2.181,end-.147]){
        const side=hit(mesh,at(x,h,north+1.303),at(x,h,north-.056))
        close(side.at(-1)?.distance,1.303)
      }
      const b=(north+south)*.5
      close(hit(mesh,at(a+.356,h,b),at(a-.052,h,b)).at(-1)?.distance,.356)
    }
  }
})
