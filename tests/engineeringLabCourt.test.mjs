import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,lab,{engineeringLabCourt},mat]=await modules(
  'world/surveySites','world/engineeringLabSite','world/engineeringLabCourt','world/mesh')
const axis=site.engineeringLabGrid
const world=(u,v)=>site.plan(axis,u,v)
const near=(a,b,t=.003)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b} ± ${t}`)
const floor=(u,v)=>lab.engineeringLabLevel(...world(u,v))
const g=new mat.Batch()
engineeringLabCourt(g)
const mesh=g.mesh(new MeshBasicMaterial())
function cast(u,v,y=36){
  const [x,z]=world(u,v)
  const hit=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]
  assert.ok(hit,`no hit ${u}, ${v}`)
  return {level:hit.point.y,finish:mesh.geometry.attributes.finish.getX(hit.face.a)}
}

test('ELF aligns with Gateway at the high sidewalk, retaining wall and lower apron',()=>{
  for(const [v,h] of [[-34,12.15],[-30.75,12.04],[-27.5,11.96],[-24.25,11.92],
    [-21,11.88],[-17.75,11.93],[-14.5,11.98],[-11.25,12.2],[-8,12.43],[-4.75,12.5],
    [0,12.48],[8.25,12.46],[14.75,12.5],[24.5,12.49],[31,12.5],[42.16,12.5],[42.27,11.35]])
    near(floor(-35.4,v),h)
  for(const [u,y] of [[-33,11.48],[-30,11.65],[-27,11.9],[-24,12.1],[-22,12.19],[-17.3,12.2]])
    near(floor(u,42.27),y)
  assert.equal(floor(-35.401,-16),undefined)
  assert.equal(floor(0,0),undefined)
  assert.equal(floor(21,44),undefined)
  assert.equal(lab.underEngineeringLab(0,0,17),17)
  for(const u of [-20.62,20.62]){
    near(floor(u,-16.76),11.932)
    near(floor(u,-18.336),11.932)
  }
})

test('timber flights give every tread and both landings their actual walkable levels',()=>{
  assert.deepEqual(lab.timber.map(t=>t.count),[10,12,11])
  for(const [j,flight] of lab.timber.entries()){
    const {count,top,low}=flight
    near(floor(flight.first-.023,-20.17),top)
    for(let i=0;i<count;i++){
      const x=lab.nosing(j,i),end=i===count-1?lab.landing(j):lab.nosing(j,i+1)
      const expected=top+(low-top)*(i+1)/count
      for(const k of [.27,.79]){
        const u=x+(end-x)*k
        near(floor(u,-20.17),expected)
        const hit=cast(u,-20.17)
        near(hit.level,expected)
        assert.equal(hit.finish,mat.WOOD)
      }
    }
    near(floor(lab.landing(j)-.041,-19.76),low)
  }
  near(floor(51.442,-20.12),6.946)
})

test('round planter, front walk, test equipment and parking floor stay distinct',()=>{
  const {u,v,r,top,soil}=lab.treeWell
  near(floor(u,v),soil)
  near(cast(u,v).level,soil)
  near(cast(u+r-.08,v).level,top)
  assert.equal(cast(6.358,36.377).finish,mat.ASPHALT)
  assert.equal(cast(-7.315,-30.391).finish,mat.MOWN)
  for(const [x,z] of [[-20.455,-21.74],[-23.34,-20.04],[30.144,-20.791],[7.83,37.68],[33.784,-9.896]])
    near(cast(x,z).level,floor(x,z),.01)
  near(cast(-7.822,34.857).level,15.249)
  near(cast(17.563,26.127).level,22.828)
  assert.ok(g.pos.every(Number.isFinite))
  assert.ok(g.idx.length/3<32000)
})

test('the terrain cut clears sloping surfaces even after centimetre quantisation',()=>{
  const h=(x,z)=>Math.round(100*lab.underEngineeringLab(x,z,128))*.01
  function terrain(x,z){
    const i=Math.floor(x),j=Math.floor(z),p=x-i,q=z-j
    return p+q<=1?h(i,j)*(1-p-q)+h(i+1,j)*p+h(i,j+1)*q:
      h(i+1,j+1)*(p+q-1)+h(i,j+1)*(1-p)+h(i+1,j)*(1-q)
  }
  const p=([u,y,v])=>[...world(u,v),y]
  let overlap=-Infinity
  for(const face of lab.field.faces){
    const vertices=[p(face.a),p(face.b),p(face.c)]
    for(let j=0;j<3;j++){
      const [x,z,y]=vertices[j],[a,b,c]=vertices[(j+1)%3]
      overlap=Math.max(overlap,terrain(x,z)-y)
      for(const [l,r] of [[x,a],[z,b],[x+z,a+b]]){
        for(let k=Math.ceil(Math.min(l,r));k<Math.max(l,r);k++){
          const t=(k-l)/(r-l)
          overlap=Math.max(overlap,terrain(x+(a-x)*t,z+(b-z)*t)-y-(c-y)*t)
        }
      }
    }
  }
  assert.ok(overlap<-.021,`terrain minus paving = ${overlap}`)
})
