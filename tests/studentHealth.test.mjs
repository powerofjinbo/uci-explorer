import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},site,{Section},mesh,{studentHealth},land]=await modules(
  'world/campus','world/surveySites','world/construction','world/mesh','world/studentHealth','world/studentHealthSite')
const world=createCampus(Campus)
const close=(a,b,tol=.002)=>assert.ok(Math.abs(a-b)<tol,`${a} should be within ${tol} of ${b}`)
const mat=new MeshBasicMaterial()
function building(builder,grid){
  const g=new mesh.Batch(),coarse=new mesh.Batch(),glazing=new mesh.Batch(),signs=[]
  builder(g,{put:(pose,angle,text,width)=>signs.push({pose,angle,text,width})},glazing)
  builder(coarse)
  const point=new Section(g,grid).at
  const near=g.mesh(mat),far=coarse.mesh(mat),glass=glazing.idx.length?glazing.mesh(mat):null
  function ray(model,start,end){
    const a=new Vector3(...point(...start)),d=new Vector3(...point(...end)).sub(a)
    const max=d.length()
    return new Raycaster(a,d.normalize(),0,max).intersectObject(model,false)[0]
  }
  function samples(points,tolerance){
    for(const [u,v,y] of points){
      const cast=m=>ray(m,[u,22,v],[u,9,v])?.point.y
      close(cast(near),y,tolerance)
      close(cast(far),y,tolerance)
      close(cast(near),cast(far),.092)
    }
  }
  return {near,far,glass,signs,ray,samples}
}
const clinic=building(studentHealth,site.clinicGrid)
const pos=(u,v)=>site.plan(site.clinicGrid,u,v)

test('5 has a recessed portico between independent pairs of concrete piers',()=>{
  const b=world.byNumber.get('5')
  assert.equal(b.id,171550874)
  assert.equal(b.levels,1)
  close(b.base+b.h,11.711)
  assert.equal(b.rooftop,undefined)
  for(const p of [[-21.747,1.163],[-19.58,-7.887],[-19.58,9.797],[-8.56,10.216]])
    assert.ok(world.free(...pos(...p),.229))
  for(const p of [[-22.52,-.013],[-22.56,2.75],[-22.51,-8.215],[-18.25,9.786],[-21.06,.914],[-16.58,11.68]])
    assert.ok(!world.free(...pos(...p),.137))
})

test('roofs of both wings, the high hall, light caps and plant recess follow the sampled elevations',()=>{
  clinic.samples([
    [-21.447,-1.647,13.69],[-16.612,.973,13.81],[-13.401,3.123,13.71],[-22.97,-.38,13.33],
    [-13.73,-18.995,11.132],[-9.062,-20.032,11.291],[-6.231,-20.089,11.13],
    [-6.125,-2.845,11.456],[-14.129,12.661,10.957],
    [8.993,-17.891,11.67],[14.74,-10.041,11.518],[3.09,16.003,11.542],[8.734,18.315,11.715],
    [6.13,4.352,10.629],[7.196,-.673,11.469],[10.131,4.123,13.429],[10.11,6.701,13.123],
    ...[6.019,8.913,11.886].flatMap(x=>[-11.35,-9.45,-7.426,-5.331,-3.267].map(z=>[x,z,13.002])),
  ],.126)
})

test('the entry sign clears both piers, with a real glazed threshold and deep splayed east reveals',()=>{
  const {near,far,glass,signs,ray}=clinic
  const sign=signs.find(s=>s.text==='Student Health Center')
  assert.ok(sign)
  const [x,y,z]=sign.pose,[u,v]=site.metric(site.clinicGrid,x,z)
  for(const off of [-.471,0,.471]){
    const w=v+off*sign.width
    close(ray(near,[-28,y,w],[-20,y,w]).distance,28+u+.013,.008)
  }
  const a=[-26,9.413,.77],b=[-19,9.413,.77]
  close(ray(glass,a,b).distance,4.667,.009)
  close(ray(far,a,b).distance,4.667,.009)
  assert.ok(ray(near,a,b).distance>6.12)
  for(const h of [9.451,10.601]){
    const east=v=>ray(near,[21,h,v],[18,h,v])?.distance
    assert.ok(east(-11.487)>east(-12.166)+.59)
  }
})

test('walking down from the parking lot reaches the west lobby without cutting through a tread',()=>{
  const {near,far,ray}=clinic
  const {x,z,run,steps}=land.clinicFlight
  let previous=world.deck(...pos(x-run-.03,z))
  for(let i=0;i<steps;i++){
    const u=x-run+(i+.5)*run/steps,p=pos(u,z),y=world.deck(...p,previous)
    assert.ok(previous-y>=-.006&&previous-y<.168)
    for(const model of [near,far])close(ray(model,[u,9.672,z],[u,7.3,z]).point.y,y,.006)
    assert.ok(world.surface(...p)<y-.009)
    assert.ok(!world.blockedAt(...p,y,.26))
    assert.ok(world.blockedAt(...pos(u,z-1.022),y,.26))
    previous=y
  }
  for(const p of [[-28.76,-1.879],[-26.267,-.032],[-23.71,1],[-21.641,1.029],[20.742,7.236],[2.035,31.035]]){
    const [u,v]=p,pt=pos(u,v),h=world.deck(...pt)
    close(ray(near,[u,8.083,v],[u,6.925,v])?.point.y,h,.014)
    assert.ok(world.surface(...pt)<h-.013)
  }
})
