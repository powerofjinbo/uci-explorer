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

const {continuingSix,continuingFive}=(await modules('world/studentHealthClassrooms'))[0]
const six=building(continuingSix,site.ceSixGrid),five=building(continuingFive,site.ceFiveGrid)
const xy6=(u,v)=>site.plan(site.ceSixGrid,u,v),xy5=(u,v)=>site.plan(site.ceFiveGrid,u,v)
test('CE6 remains number 236 and CE5 remains 238 in the campus index and signage',()=>{
  for(const [code,id,model,name] of [['236',171550888,six,'6'],['238',171550887,five,'5']]){
    const b=world.byNumber.get(code)
    assert.equal(b.id,id)
    assert.equal(b.n,'Continuing Education '+name)
    assert.equal(b.levels,1)
    assert.equal(model.signs.filter(s=>s.text===code).length,2)
    assert.equal(model.signs.filter(s=>s.text==='CE'+name).length,2)
  }
})

test('the stepped eaves of CE6 follow the measured shed pitch and all eight rooftop units',()=>{
  six.samples([
    [-35.22,-1.673,15.394],[-27.041,4.439,15.514],[-13.64,-2.882,15.323],[-7.202,3.979,15.49],
    [1.279,2.337,15.46],[7.162,-.94,15.367],[19.039,4.91,15.479],[28.49,4.066,15.474],
    [36.096,-1.643,15.321],[-34.97,.375,16.63],[-27.43,.57,16.58],[-16.66,-.61,16.58],
    [-9.26,-.21,16.57],[4.88,1.07,16.61],[15.49,.48,16.62],[26.45,.11,16.58],[33.75,.13,16.56],
  ],.139)
  for(const [x,z] of [[-35,6.11],[-3.78,5.34],[.914,6.141],[17.89,6.443],[39,5.957]]){
    const p=xy6(x,z)
    assert.ok(world.free(...p,.294))
    close(six.ray(six.near,[x,13.321,z],[x,11.31,z])?.point.y,world.deck(...p),.012)
    assert.ok(world.surface(...p)<world.deck(...p)-.012)
  }
})

test('the low canopy of CE5 shelters two independent accessible recesses below the gabled roof',()=>{
  five.samples([
    [-14.973,-4.051,13.38],[-14.342,3.007,13.42],[-9.178,-2.174,13.515],[-6.132,1.221,13.566],
    [1.301,-.154,13.629],[4.76,3.994,13.548],[9.019,3.351,13.453],[13.131,-4.623,13.37],
    [-2.543,-.059,14.745],[-2.517,4.674,14.774],
  ],.133)
  for(const [u,v,y] of [[-15.634,-.628,10.171],[-14.071,.172,10.198],[7.681,.34,10.218],[14.532,.126,10.108]]){
    const p=xy5(u,v)
    assert.ok(world.free(...p,.33))
    close(world.deck(...p),y,.04)
    close(five.ray(five.near,[u,11.42,v],[u,9,v])?.point.y,y,.042)
    assert.ok(world.surface(...p)<world.deck(...p)-.014)
  }
  for(const [u,v] of [[12.847,-3.387],[14.249,2.697],[5.247,-.197],[-12.535,.32]])
    assert.ok(!world.free(...xy5(u,v),.214))
  for(const [u,h] of [[6.155+(15.125-6.155)*5.5/47,13.143],[-16.034+2.833*3.5/12,12.899]]){
    close(five.ray(five.near,[u,16.431,0],[u,11.8,0])?.point.y,h)
    close(five.ray(five.far,[u,16.431,0],[u,11.8,0])?.point.y,h)
  }
})

test('the two classroom flights meet both landings with matching collision and mesh heights',()=>{
  for(const [f,pos,model] of [[land.fiveFlight,xy5,five],[land.sixFlight,xy6,six]]){
    const sign=Math.sign(Math.cos(f.angle))
    for(let j=0;j<f.steps;j++){
      const x=f.x+sign*f.run*(j+.5)/f.steps,p=pos(x,f.z),y=f.low+(f.high-f.low)*(j+1)/f.steps
      close(world.deck(...p),y)
      assert.ok(world.free(...p,.242))
      assert.ok(!world.blockedAt(...p,y,.227))
      assert.ok(world.blockedAt(...pos(x,f.z+.923),y,.227))
      assert.ok(world.surface(...p)<y-.014)
      for(const layer of [model.near,model.far])
        close(model.ray(layer,[x,y+.302,f.z],[x,y-.33,f.z])?.point.y,y,.006)
    }
  }
})

test('both number fives sit ahead of their plates and the foyer floor hides the terrain',()=>{
  const {ray,near}=clinic
  for(const [a,b,v,h,size,d] of [[-25.2,-21.2,-4.981,9.388,.525,2.573],[22.6,18.7,8.481,9.608,.365,3.552]]){
    const hit=offset=>ray(near,[a,h+offset*size,v],[b,h+offset*size,v])?.distance
    close(hit(.423),d,.002)
    assert.ok(hit(-.161)>d+.008)
  }
  for(const [u,v] of [[-20.747,.443],[-20.864,4.694],[-20.037,-2.119]]){
    const y=ray(near,[u,8.155,v],[u,7.387,v])?.point.y
    close(y,7.765)
    assert.ok(world.surface(...pos(u,v))<y-.018)
  }
})
