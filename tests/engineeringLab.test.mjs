import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,p,mat,{engineeringLab},{Inscriptions},{roofLevel},{solarTop}]=await modules(
  'world/surveySites','world/engineeringLabPlan','world/mesh','world/engineeringLab',
  'world/craft','world/engineeringLabRoof','world/engineeringLabYard')
const axis=site.engineeringLabGrid
const near=(a,b,t=.003)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b} ± ${t}`)
function hit(mesh,u,v,y=40,du=0,dv=0,dy=-1){
  const [x,z]=site.plan(axis,u,v)
  const ray=new Raycaster(new Vector3(x,y,z),
    new Vector3(axis.c*du-axis.s*dv,dy,axis.s*du+axis.c*dv).normalize())
  const h=ray.intersectObject(mesh)[0]
  assert.ok(h,`miss at ${[u,v,y]}`)
  return {y:h.point.y,d:h.distance,finish:mesh.geometry.attributes.finish.getX(h.face.a)}
}

test('323 uses the two-storey survey and allows the recessed entrance and service passages',()=>{
  const record=site.surveys['323']
  assert.equal(record.axis,axis)
  assert.equal(record.levels,2)
  near(record.base,11.932)
  near(record.roof,21.834)
  near(record.top,30.392)
  const walls=record.groundWalls
  const contains=(u,v)=>walls.some(ring=>{
    let yes=false
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length]
      if((z>v)!==(b>v)&&u<x+(v-z)*(a-x)/(b-z))yes=!yes
    }
    return yes
  })
  for(const [u,v] of [[-20.5,-17],[20.5,-17],[-32,6],[-30,8],[22,22],[-12,24]])
    assert.equal(contains(u,v),false)
  for(const [u,v] of [[-20.5,-15],[-28,8],[0,0],[-33.4,0],[-27,22],[11,27],[-18.38,-24]])
    assert.equal(contains(u,v),true)
})

for(const detail of [false,true]){
  const g=new mat.Batch(),film=new mat.Batch()
  engineeringLab(g,detail?new Inscriptions():undefined,detail?film:undefined)
  const mesh=g.mesh(new MeshBasicMaterial())
  const lod=detail?'near':'far'
  test(`${lod} roof keeps slopes, penthouse, seven hollow risers and the solar array`,()=>{
    for(const [u,v] of [[-15,-12],[-5,6],[5,12],[15,2],[21,-7],[29,4]]){
      const q=hit(mesh,u,v)
      near(q.y,roofLevel(u,v))
      assert.equal(q.finish,mat.MEMBRANE)
    }
    near(hit(mesh,-12,4).y,22.746,.02)
    near(hit(mesh,20,-18.224).y,21.834)
    for(const [j,v] of p.stacks.entries()){
      const top=j===6?28.72:30.392
      near(hit(mesh,p.stackU+.253,v).y,top)
      near(hit(mesh,p.stackU,v).y,top-.426)
    }
    for(const v of [19.34,23.43,26.9]){
      const q=hit(mesh,-15.504,v)
      near(q.y,solarTop(v))
      assert.equal(q.finish,mat.SOLAR)
    }
    near(hit(mesh,10,29).y,15.90152+.00155*10-.0114*29)
    near(hit(mesh,-32,4).y,16.31088-.04199*32+.00056*4)
    near(hit(mesh,20,24.419).y,20.461)
    near(hit(mesh,34.518,7.959).y,19.1035)
    near(hit(mesh,34.518,9.272).y,19.1035)
    assert.equal(g.pos.every(Number.isFinite),true)
    assert.ok(g.idx.length/3<(detail?53000:11500))
  })
  test(`${lod} north portico, double-height reveal and sill are three-dimensional`,()=>{
    near(hit(mesh,-19.307,-21.151).y,15.51)
    near(hit(mesh,-20.201,-17.316,14).y,p.sill)
    near(hit(mesh,-27.431,-24,15.025,0,1,0).d,24-p.depth)
    const door=hit(mesh,-20.455,-23,12.355,0,1,0)
    assert.ok(door.d>7.15&&door.d<7.58)
    const ribbon=hit(mesh,-9.468,-23,18.04,0,1,0)
    assert.equal(ribbon.finish,mat.GLASS)
    assert.ok(ribbon.d>4.7)
    if(detail){
      near(hit(mesh,-27.431,-24,14.046,0,1,0).d,24-p.depth+.046)
      assert.ok(film.surface.includes(mat.SMOKED_GLASS))
      assert.ok(g.surface.includes(mat.BRONZE))
    }
  })
}
