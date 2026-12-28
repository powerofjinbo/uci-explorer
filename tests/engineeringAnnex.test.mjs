import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial, Raycaster, Vector3} from 'three'
import {modules, createCampus} from './load.mjs'

const [site,plan,mat,builders,{Inscriptions},{Campus}]=await modules(
  'world/surveySites','world/engineeringAnnexPlan','world/mesh','world/engineeringAnnex','world/craft','world/campus')
const axis=site.engineeringAnnexGrid
const world=(u,v)=>site.plan(axis,u,v)
function ray(mesh,u,y,v,du=0,dy=-1,dv=0){
  const [x,z]=world(u,v)
  const d=new Vector3(axis.c*du-axis.s*dv,dy,axis.s*du+axis.c*dv)
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(mesh,false)[0]
}
const finish=hit=>hit.object.geometry.attributes.finish.getX(hit.face.a)
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`)

test('the detached room blocks movement beyond the 313 map polygon and leaves both paths open',()=>{
  const campus=createCampus(Campus)
  const annex=campus.byId.get(158053283),trailer=campus.byId.get(158053268)
  assert.equal(annex.c,'313')
  assert.equal(trailer.c,'317')
  const at=(u,v)=>campus.obstacle(...world(u,v),.22)?.building
  const east=Math.max(...annex.p.filter((_,i)=>i%2===0))
  assert.ok(world(34.7,4.2)[0]>east+12)
  for(const point of [[34.7,4.2],[17.6,-11.9],[22,-2],[4,7]])assert.equal(at(...point),annex)
  for(const point of [[14.8,-8],[14.8,1],[14.8,10.8],[-10.2,-8.12],[3.7,38]])assert.equal(at(...point),undefined)
  for(const point of [[-12,37],[-1,19],[31,29]])assert.equal(at(...point),trailer)
  assert.deepEqual(annex.p,site.outlineAt(axis,plan.annexPlan))
  assert.deepEqual(trailer.p,site.outlineAt(axis,plan.trailerPlan))
  assert.equal(annex.rooftop,undefined)
})

for(const near of [true,false]){
  const g=new mat.Batch(),film=new mat.Batch(),text=near?new Inscriptions():undefined
  for(const build of [builders.engineeringAnnex,builders.engineeringTrailer])build(g,text,near?film:undefined)
  const mesh=g.mesh(new MeshBasicMaterial())
  test(`${near?'near':'far'} retains the notch, detached roof and stepped membrane slopes`,()=>{
    assert.ok(g.pos.every(Number.isFinite))
    assert.ok(g.normals.every(Number.isFinite))
    assert.ok(mesh.castShadow&&mesh.receiveShadow)
    for(const [u,v,y] of [[-11,3,15.273],[.032,-.22,15.37],[10,-9.76,15.151],
      [26.146,-3.544,14.893],[34.67,4.3,14.767],[17.25,-12.05,14.78],
      [-9,30.78,15.663],[-3,26,15.649],[7,16.8,15.587],[28,33.5,15.561]]){
      const hit=ray(mesh,u,20,v)
      assert.ok(hit,`missing roof at ${u},${v}`)
      assert.equal(finish(hit),mat.MEMBRANE)
      close(hit.point.y,y,.027)
    }
    for(const p of [[-10,-9],[15.1,4],[-3.22,15.4],[-11,20]])assert.equal(ray(mesh,p[0],20,p[1]),undefined)
    for(const [x,z] of plan.roofHatches)close(ray(mesh,x,20,z).point.y,plan.trailerHeight(x,z)+(near?.21:.18))
    for(const u of [2.82,6.09,13.44]){
      close(ray(mesh,u,20,38.3).point.y,15.22,.025)
      assert.equal(ray(mesh,u+.408,20,38.3),undefined)
    }
  })
  if(near)test('the three raised entry paths meet inset glazed doors',()=>{
    const panes=film.mesh(new MeshBasicMaterial())
    for(const [x,v,y,dir,d] of [[8.82,-11,13.4,1,1.779],[23.3,-14,12.9,1,1.53],[4.82,35,13.7,-1,2.061]]){
      const hit=ray(panes,x,y,v,0,0,dir)
      assert.equal(finish(hit),mat.SMOKED_GLASS)
      close(hit.distance,d)
      assert.ok(ray(mesh,x,y,v,0,0,dir).distance>d+.09)
    }
  })
}
