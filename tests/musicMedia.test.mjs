import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [site,parts,mat,{musicMedia},{Inscriptions},{Campus},{hallRoof}]=await modules(
  'world/surveySites','world/musicMediaPlan','world/mesh','world/musicMedia',
  'world/craft','world/campus','world/musicMediaSmith')
const grid=site.musicMediaGrid
const world=(u,v)=>site.plan(grid,u,v)
const a=new mat.Batch(),b=new mat.Batch(),f=new mat.Batch()
musicMedia(a,new Inscriptions(),f)
musicMedia(b)
const material=new MeshBasicMaterial()
const near=a.mesh(material),far=b.mesh(material),film=f.mesh(material)
const close=(a,b,eps=.008)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
function shot(model,u,y,v,du,dy,dv){
  const [x,z]=world(u,v)
  const dir=new Vector3(grid.c*du-grid.s*dv,dy,grid.s*du+grid.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),dir).intersectObject(model,false)[0]
}
const finish=p=>p.object.geometry.getAttribute('finish').getX(p.face.a)

test('both distances preserve the hipped roof, raised rim, low connector and separate stage roofs',()=>{
  for(const m of [near,far]){
    const down=(u,v)=>shot(m,u,32,v,0,-1,0)?.point.y
    close(down(-13.78,34.344),hallRoof(-13.78,34.344))
    close(down(-16,29.622),hallRoof(-16,29.622))
    close(down(-12.85,26.68),9.971)
    close(down(-31,37),4.74)
    close(down(-43,37),4.99)
    close(down(-49,59),9.039)
    close(down(-20,51),6.122,.03)
    close(down(-6,54),5.502,.03)
    close(down(40,31),6.191)
    close(down(28,35.99),6.211,.04)
    close(down(1,46),1.498,.02)
    close(down(-2.164,44.22),1.472,.02)
    close(down(-41.825,27.939),5.35)
    close(down(25.2,48.2),4.616)
    close(down(38,52),7.148)
    assert.equal(down(32,52),undefined)
  }
})

test('two recessed hall doors remain behind their cantilevers and five fins project over the ticket apertures',()=>{
  for(const u of parts.smithDoors){
    const v=parts.smithFront+parts.doorDepth
    close(20+shot(film,-u-.515,.345,20,0,0,1).distance,v)
    close(20+shot(far,-u-.515,.345,20,0,0,1).distance,v)
    close(shot(near,-u,9,24.535,0,-1,0).point.y,1.889)
    close(shot(far,-u,9,24.535,0,-1,0).point.y,1.788)
  }
  for(const u of [7.297,10.572,13.849,17.125,20.4]){
    const opening=shot(near,-u,.918,20,0,0,1)
    const fin=shot(near,-u,3.711,20,0,0,1)
    close(opening.distance-fin.distance,.618)
    assert.equal(finish(opening),mat.GLASS)
  }
})

test('all three rows of narrow windows return into the curved bond brickwork',()=>{
  for(const u of parts.musicLights){
    const slope=parts.bendSlope(u),scale=Math.hypot(1,slope)
    const panel=(m,y)=>shot(m,u-2*slope/scale,y,parts.musicFront(u)+2/scale,slope,0,-1)
    const brick=panel(near,.62)
    assert.equal(finish(brick),mat.CURVED_BLOCK)
    close(brick.distance,2,.02)
    for(const y of [-5.826,-1.864,2.866]){
      const glass=panel(film,y),simple=panel(far,y)
      assert.equal(finish(glass),mat.SMOKED_GLASS)
      assert.equal(finish(simple),mat.GLASS)
      close(glass.distance,simple.distance)
      close(glass.distance,2.172,.032)
    }
  }
})

test('collision follows the occupied rooms and leaves the porticos and courts open',()=>{
  const campus=createCampus(Campus)
  const building=campus.byId.get(157979871)
  assert.ok(building)
  const hit=(u,v)=>campus.obstacle(...world(u,v),.168)?.building
  for(const [u,v] of [[-11,27],[-37,36],[-49,58],[-15,60],[23,52],[1,45],[45,26],[38,51],[-28.8,30.101],...parts.galleryPosts])
    assert.equal(hit(u,v)?.id,building.id,[u,v].join())
  for(const [u,v] of [[-23.962,26.112],[-28.866,40],[-44,53],[19,35.69],[31.8,49.47],[34.99,30.383]])
    assert.equal(hit(u,v),undefined,[u,v].join())
})

test('bricks maintain their course length around both bends of the road elevation',()=>{
  for(const model of [near,far]){
    const coordinates=model.geometry.getAttribute('uv')
    let previous
    for(let u=-39.89;u< -2;u+=.174){
      const hit=shot(model,u,.611,68,0,0,-1)
      assert.equal(finish(hit),mat.CURVED_BLOCK)
      const along=hit.uv.x/1.5
      if(previous){
        const d=Math.hypot(.174,parts.musicFront(u)-parts.musicFront(u-.174))
        close(previous-along,d,.022)
      }
      previous=along
      assert.ok(Number.isFinite(coordinates.getX(hit.face.a)))
    }
  }
})
