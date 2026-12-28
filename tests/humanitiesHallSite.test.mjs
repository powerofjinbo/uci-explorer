import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,site,land,plan,mesh,{humanitiesHallCourt}]=await modules(
  'world/campus','world/surveySites','world/humanitiesHallSite','world/humanitiesHallLandscape',
  'world/humanitiesHallPlan','world/mesh','world/humanitiesHallCourt')
const campus=createCampus(Campus)
const at=(x,z)=>sites.plan(sites.humanitiesHallGrid,x,z)
const grade=(x,z)=>site.humanitiesHallLevel(...at(x,z))
const upper=(x,z,y,k)=>site.humanitiesHallUpper(...at(x,z),y,k)
const blocked=(x,z,h,r=.239)=>site.humanitiesHallObstacle(...at(x,z),h,r)
const close=(a,b,eps=.00001)=>assert.ok(Math.abs(a-b)<eps,String(a)+' differs from '+b)
const g=new mesh.Batch()
humanitiesHallCourt(g)
const model=g.mesh(new MeshBasicMaterial())
const {middle,lower,terrace}=plan
function hit(x,z,y=5){
  const [a,b]=at(x,z)
  return new Raycaster(new Vector3(a,y,b),new Vector3(0,-1,0),0,12).intersectObject(model,false)[0]
}
function top(x,z,y){
  const h=hit(x,z,y)
  assert.ok(h,'missing top at '+[x,z])
  return h.point.y
}
function walk(points,y,r=.239){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[c,d]=points[j]
    const n=Math.ceil(Math.hypot(c-a,d-b)/.074)
    for(let i=0;i<=n;i++){
      const x=a+(c-a)*i/n,z=b+(d-b)*i/n
      const h=upper(x,z,y)??grade(x,z)
      const msg=' at '+[x,z,y,h]
      assert.ok(Number.isFinite(h),'no floor'+msg)
      assert.ok(Math.abs(h-y)<.34,'abrupt change'+msg)
      assert.ok(campus.free(...at(x,z),.47),'pier'+msg)
      assert.ok(!blocked(x,z,h,r),'barrier'+msg)
      y=h
    }
  }
  return y
}

test('the courtyard mesh is finite and matches the ground query at each outdoor tread',()=>{
  const geo=model.geometry
  assert.ok(geo.index.count<66000)
  for(const a of Object.values(geo.attributes))assert.ok(a.array.every(Number.isFinite))
  for(const f of land.flights){
    for(let i=0;i<f.count;i++){
      const [x,z]=land.flightAt(f,0,f.landing+(i+.5)*(f.length-f.landing)/f.count)
      const h=f.base+(f.top-f.base)*(i+1)/f.count
      close(grade(x,z),h)
      close(top(x,z),h,.001)
    }
  }
})

test('all edges shared with Krieger Hall and the Ring Mall agree along each segment',()=>{
  for(const [points,z] of [[land.seamHigh,29.6],[land.seamBridge,29.6],[land.seamLow,28.8]]){
    const line=land.profile(points)
    for(let x=points[0][0]+.012;x<points.at(-1)[0];x+=.071)close(grade(x,z),line(x))
  }
  for(let j=1;j<site.humanitiesHallWest.length;j++){
    const [x,h,z]=site.humanitiesHallWest[j-1],[a,k,b]=site.humanitiesHallWest[j]
    for(let i=0;i<=10;i++)close(grade(x+(a-x)*i/10,z+(b-z)*i/10),h+(k-h)*i/10)
  }
  close(top(-17.491,30.451),grade(-17.491,30.451),.01)
  close(top(-11.337,78.998),grade(-11.337,78.998),.001)
  assert.equal(grade(5,86.5),undefined)
  assert.equal(grade(13,28.7),undefined)
  assert.equal(site.humanitiesHallLevel(0,0),undefined)
})

test('a continuous grade connects all four entries to the doors and both upper deck gaps',()=>{
  for(const f of land.flights){
    const run=[land.flightAt(f,0,-.406),land.flightAt(f,0,f.length+.417)]
    const h=walk(run,f.base,.306)
    close(h,f.top,.046)
    close(walk(run.reverse(),h,.306),f.base,.046)
  }
  const route=[[-42.55,77.611],[-18.043,77.611],[-18.043,69.812],[-15.449,69.812]]
  close(walk(route,.144,.306),middle)
  close(walk(route.reverse(),middle,.306),.144,.045)
  close(walk([[26.944,29.053],[26.944,35.073],[12.429,35.073],[12.429,73.841]],-3.174),lower-.015)
  close(walk([[-13.716,33.833],[-13.716,35.052],[-15.407,35.052],[-15.407,68.84]],middle),middle)
})

test('all three switchback stairs can be climbed and descended without teleporting',()=>{
  for(const st of plan.stairs){
    const a=st.x-st.width*.25,b=st.x+st.width*.25
    const p=st.z-.36,q=st.z+st.run+st.landing/2
    const path=[[a,p],[a,q],[b,q],[b,p]]
    close(walk(path,st.base),st.base+plan.stairRise)
    close(walk(path.reverse(),st.base+plan.stairRise),st.base,.02)
    assert.ok(blocked(st.x,st.z+.818,st.base+.49))
    assert.ok(blocked(st.x,st.z+st.run+st.landing,st.base+plan.stairRise))
  }
})

test('the underpass remains open below the upper floors and their railings',()=>{
  close(grade(12.459,55),lower-.015)
  close(upper(-13.716,33.832,middle),middle)
  assert.equal(upper(-13.716,33.832),undefined)
  assert.equal(upper(-13.716,33.832,-1.879),undefined)
  assert.equal(upper(-13.716,33.832,middle,middle-.05),undefined)
  assert.equal(upper(12.463,47.35,lower),undefined)
  assert.ok(!blocked(12.463,47.35,lower))
  assert.ok(blocked(12.463,47.35,middle))
  assert.ok(!blocked(-16.9,46.704,lower))
  assert.ok(blocked(-16.9,46.704,middle))
  assert.ok(!blocked(-9.38,40.387,terrace))
  assert.ok(blocked(-9.38,40.387,middle))
  assert.ok(blocked(31.938,50.064,terrace))
  assert.ok(!blocked(-13.717,33.832,middle))
  assert.equal(site.humanitiesHallObstacle(0,0,2.204),false)
})

test('the two tree rows have distinct ground cuts, seating and passage widths',()=>{
  assert.equal(site.humanitiesHallBeds.filter(b=>/^seat |^flush /.test(b.name)).length,6)
  for(const [x,z] of land.seats){
    close(top(x,z),grade(x,z),.001)
    close(top(x+1.32,z),grade(x,z)+.462,.001)
    assert.ok(blocked(x+1.31,z,grade(x,z)))
  }
  for(const [x,z] of land.flatBeds)close(top(x,z),grade(x,z),.001)
  for(const [x,z] of land.picnic)close(top(x+.221,z),grade(x,z)+.773,.001)
  const path=[[-23.56,43.438],[-23.56,68.16]]
  close(walk(path,grade(...path[0])),grade(...path[1]))
})

test('the one-metre substrate does not pierce any planted bank, step or path',()=>{
  const {left,top,width,spacing}=campus
  const h=campus.relief.slice(),stride=width/spacing+1
  assert.equal(spacing,1)
  for(let x=-172;x<=-72;x++)for(let z=-223;z<=-105;z++){
    const k=(z-top)*stride+x-left
    const raw=h[k]*.01
    h[k]=Math.round(site.underHumanitiesHall(x,z,raw)*100)
    assert.ok(h[k]*.01<=raw+1e-7)
  }
  let area=0
  for(const {a,b,c,det} of site.paving.faces){
    area-=det*.5
    for(const [u,v] of [[0,0],[.33,.33],[.5,0],[0,.5],[.5,.5],[1,0],[0,1]]){
      const [x,y,z]=a.map((n,j)=>n+(b[j]-n)*u+(c[j]-n)*v)
      const substrate=campus.ground(...at(x,z),h)
      assert.ok(substrate<y-.009,'substrate at '+[x,z,y,substrate])
    }
  }
  close(area,4556.1492295)
  assert.equal(site.underHumanitiesHall(0,0,5),5)
})

test('the suspended ramp carries a separate walking surface above the grove',()=>{
  const x=-18.048
  for(const z of [69.641,71.353,72.012,73.334,74.523,76.222]){
    const h=land.turnGrade(z)
    close(upper(x,z,h),h)
    close(top(x,z,3),h,.001)
    close(top(x,z,h-.32),grade(x,z),.001)
    assert.equal(upper(x,z,grade(x,z)),undefined)
    assert.equal(blocked(x,z,h),false)
    assert.equal(blocked(x,z,grade(x,z)),h-grade(x,z)<2.145)
  }
  const walkway=[[-21.821,69.791],[-15.345,69.791]]
  close(walk(walkway,grade(...walkway[0])),grade(...walkway[1]))
})

test('a single walk runs from Humanities Plaza through the hall to the roof terrace',()=>{
  const route=[[26.948,28.824],[26.948,35.188],[12.429,35.188],[12.429,58.05],[-15.423,58.05],
    [-15.423,69.25],[-12.367,69.25],[-12.367,67.58],[-10.903,67.58],[-10.903,71.983],
    [-9.338,71.983],[-9.338,53.411],[-12.538,53.411],[-12.538,44.933],[-10.109,44.933],
    [-10.109,49.794],[-8.121,49.794],[-8.121,44.933]]
  close(walk(route,grade(...route[0])),terrace)
  close(walk(route.reverse(),terrace),grade(...route.at(-1)))
})
