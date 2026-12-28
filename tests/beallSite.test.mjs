import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [site,{beallGrid:grid,plan,metric},{beallCourt,beallLights},m,p,entry,terraces,fixtures,{sailHeight},{join}]=await modules(
  'world/beallSite','world/surveySites','world/beallCourt','world/mesh','world/beallPlan','world/beallEntry',
  'world/beallTerraces','world/beallFittings','world/beallPatio','world/beallGrade')
const local=(u,v)=>plan(grid,u,v)
const level=(u,v)=>site.beallLevel(...local(u,v))
const obstacle=(u,v)=>site.beallObstacle(...local(u,v),level(u,v),.236)
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
const seats=[],g=new m.Batch()
beallCourt(g,seats)
const mesh=g.mesh(new MeshBasicMaterial())
const down=(u,v,h=16)=>{
  const [x,z]=local(u,v)
  const hit=new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]
  assert.ok(hit,'no surface at '+[u,v])
  return {h:hit.point.y,finish:mesh.geometry.getAttribute('finish').getX(hit.face.a)}
}

test('712 paving has one grade per triangle, covering the plaza up to the three exterior walls',()=>{
  let area=0
  for(const {a,b,c,det} of site.beallField.faces){
    const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3
    close(level(u,v),(a[1]+b[1]+c[1])/3,.000001)
    area-=det/2
  }
  close(area,2464.614,.003)
  for(const [x,z] of [[-49,-5],[-3,-13],[12,21],[31.2,26],[34.157,14.6],[-22,1],[-12,8],[14,10],[18,-5]])
    assert.equal(level(x,z),undefined)
  const {position,normal}=mesh.geometry.attributes
  for(let i=0;i<position.count;i++){
    assert.ok(Number.isFinite(position.getX(i)+position.getY(i)+position.getZ(i)))
    close(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i)),1,.0001)
  }
})

test('the metre-post terrain cannot pierce a finished face, including either side of each tread',()=>{
  const raw=(x,z)=>site.underBeall(x,z,20)
  const terrain=(x,z)=>{
    const a=Math.floor(x),b=Math.floor(z),f=x-a,k=z-b
    const sw=raw(a,b+1),ne=raw(a+1,b)
    return f+k<1?(1-f-k)*raw(a,b)+f*ne+k*sw:(f+k-1)*raw(a+1,b+1)+(1-f)*sw+(1-k)*ne
  }
  for(const {a,b,c} of site.beallField.faces)for(const [u,y,v] of [a,b,c]){
    const [x,z]=local(u,v)
    assert.ok(terrain(x,z)<y-.028,'exposed post at '+[u,v])
    assert.ok(site.underBeall(x,z,-20)<=-20)
  }
  const [x,z]=local(72,76)
  assert.equal(site.underBeall(x,z,-.715),-.715)
})

test('the L-shaped ramp and gallery approach connect the gallery, café, loading and Beall sills',()=>{
  for(const [u,v,h] of [[26.667,1.416,p.red.floor],[-16.782,7.319,p.gallery.floor],
    [-28.892,-2.588,p.cafe.floor],[-23.913,2.119,p.cafe.floor],[26.26,-4.981,-1.526]]){
    close(level(u,v),h,.042)
    close(down(u,v).h,level(u,v),.009)
  }
  const routes=[[[18.82,11.662],[27.397,11.662],[27.397,1.529]],[[ -8.02,10.13],[-17.501,10.13],[-17.501,7.25]]]
  for(const route of routes)for(let k=1;k<route.length;k++){
    const [a,b]=route[k-1],[x,z]=route[k]
    let last=level(a,b)
    for(let i=1;i<=60;i++){
      const u=a+(x-a)*i/60,v=b+(z-b)*i/60,h=level(u,v)
      assert.ok(Math.abs(h-last)<.066,'grade jump at '+[u,v,last,h])
      assert.equal(obstacle(u,v),false,'blocked approach at '+[u,v])
      last=h
    }
  }
  close(level(27.416,11.544),entry.rampCorner)
  close(level(-13.47,10.03),terraces.galleryY(-13.47))
})

test('both splayed flights retain every level tread across their widths and match rendered levels',()=>{
  for(const flight of entry.stairs)for(const u of [28.899,30.026,31.575]){
    const sign=Math.sign(flight.step)
    let above=level(u,entry.tread(flight,u,0)-sign*.106)
    for(let j=0;j<flight.n;j++){
      const v=entry.tread(flight,u,j)+sign*.127,h=level(u,v)
      close(above-h,(flight.top-flight.base)/flight.n,.009)
      close(down(u,v,1.1).h,h)
      assert.equal(obstacle(u,v),false,'stair blocked at '+[u,v])
      above=h
    }
  }
  for(const [u,v] of [[30,10.218],[-45.18,17.781],[14.77,18.379],[18.487,26.533],[-17.662,8.12],[-21.217,3.47]]){
    const h=level(u,v)
    close(down(u,v,h+.343).h,h,.008)
  }
})

test('the Arts Plaza paving meets the surveyed Music and Media seam and the four alternating lawn walls',()=>{
  for(const [x,y] of join)close(level(x,20.56),y)
  for(const [z,y] of [[14,-1.759],[15.74,-1.762],[16.253,-1.599],[16.721,-1.414],[19.7,-1.389],[20.56,-1.397]])
    close(level(33.4,z+.00001*(z===20.56?-1:1)),y,.003)
  for(const [x,y] of [[14,-3.14],[20,-2.99],[28.16,-2.79],[30,-2.72]])close(level(x,33.75),y)
  for(const [v,left,right] of [[22.951,16,30],[25.686,27.95,14],[28.364,16,30],[31.169,27.95,14]]){
    const drop=x=>level(x,v-.132)-level(x,v+.132)
    assert.ok(drop(right)>.311)
    assert.ok(drop(left)<.013)
    assert.equal(down(right,v).finish,m.SANDED)
    assert.equal(obstacle(right,v),true)
    assert.equal(obstacle(left,v),false)
  }
})

test('the water table, seven staggered granite seats, three lawn seats and six discs are seated on the grade',()=>{
  assert.equal(seats.length,10)
  assert.equal(beallLights().length,6)
  assert.equal(down(-48.513,9.147).finish,m.WET_STONE)
  close(down(-48.513,9.147).h,fixtures.table.h,.004)
  assert.ok(obstacle(-48.515,9.161))
  for(const p of seats){
    const [x,z]=metric(grid,p.x,p.z)
    assert.ok(obstacle(x,z))
    close(p.y+.486,down(x,z).h,.006)
  }
  for(const p of beallLights()){
    const [x,z]=metric(grid,p.x,p.z)
    assert.ok(obstacle(x,z))
    close(down(x,z).h,p.y+.25,.009)
    assert.ok(p.y-level(x,z)>4.9)
  }
})

test('the detached sail retains the survey twist and clears the rectangular café awning',()=>{
  const {a,x,z,w}=fixtures.sail
  for(const [u,v] of [[.143,.211],[w-.11,.123],[w-.124,w-.21],[.098,w-.11],[w/2,w/2+.104]]){
    const hit=down(x+Math.cos(a)*u-Math.sin(a)*v,z+Math.cos(a)*v+Math.sin(a)*u)
    close(hit.h,sailHeight(u,v),.015)
    assert.equal(hit.finish,m.SAIL,'sail at '+[u,v])
  }
  for(const v of [.55,1.555,2.333])assert.equal(obstacle(27.224,v),false)
})

test('the planted beds follow the terrace grade and preserve the accessible approaches and the water table',async()=>{
  const [{beallPlants}]=await modules('world/beallGarden')
  const list=[],repeat=[]
  beallPlants(list)
  beallPlants(repeat)
  assert.deepEqual(list,repeat)
  const stations=list.map(p=>[...metric(grid,p.x,p.z),p])
  const entrance=stations.filter(([u,v])=>u>26.66&&u<28.205&&v<0)
  assert.ok(entrance.some(([, ,p])=>p.top>.79))
  assert.ok(stations.some(([u,v,p])=>u>32&&v>5&&p.top>.87))
  assert.ok(stations.some(([u,v,p])=>u<-23&&v>8&&p.top<.4))
  for(const [u,v,p] of stations){
    assert.equal(p.low,true)
    close(p.base,level(u,v),.00001)
    assert.ok(p.top>.103&&p.top<1.21)
    assert.ok(!site.beallObstacle(p.x,p.z,p.base,.39*p.w),'bed touches fixture at '+[u,v])
    assert.ok(u>=-31||v<0,'clear gravel under the trees')
    if(v>16.68)assert.ok(u>25.44&&p.top<.219,'preserve the two western lawns')
    if(u>16.68&&u<28.205)assert.ok(v<0||v>16.68,'plant in the ramp')
    if(u>-16.78&&u<-8.56)assert.ok(v<0||v>10.84,'plant in the gallery ramp')
  }
})
