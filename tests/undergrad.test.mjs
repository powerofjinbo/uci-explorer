import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{Section},plan,grade,{antrepreneur},
  {educationB},{educationA},landing,{educationThree,educationOutbuilding},{educationFour},
  approach]=await modules(
  'world/campus','world/surveySites','world/mesh','world/construction','world/undergradPlan',
  'world/undergradSite','world/undergradAnt','world/undergradB','world/undergradA','world/undergradLanding',
  'world/undergradCE3','world/undergradCE4','world/undergradApproach')
const campus=createCampus(Campus)
const material=new MeshBasicMaterial()
function model(builder,grid){
  const near=new mesh.Batch(),far=new mesh.Batch(),film=new mesh.Batch(),labels=[]
  builder(near,{put:(...args)=>labels.push(args)},film)
  builder(far)
  const section=new Section(near,grid)
  const pos=(x,y,z)=>new Vector3(...section.at(x,y,z))
  const cast=(object,start,end)=>{
    const a=pos(...start),d=pos(...end).sub(a)
    return new Raycaster(a,d.clone().normalize(),0,d.length()).intersectObject(object,false)[0]
  }
  const roof=(object,x,z,y=26)=>cast(object,[x,y,z],[x,6,z])?.point.y
  const free=(u,v,r=.235)=>campus.free(...sites.plan(grid,u,v),r)
  return {near:near.mesh(material),far:far.mesh(material),glass:film.idx.length?film.mesh(material):null,cast,roof,free,labels}
}
function close(a,b,tolerance=.002){
  assert.ok(Math.abs(a-b)<tolerance,`${a} should be within ${tolerance} of ${b}`)
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const ant=model(antrepreneur,sites.antGrid)

test('233 has a cross gable, chimney, unequal wings and a lower front canopy at both distances',()=>{
  const b=campus.data.buildings.find(b=>b.id===2465618)
  assert.equal(b.c,'233')
  assert.equal(b.levels,1)
  assert.equal(b.holes.length,1)
  close(b.base,12.035)
  for(const object of [ant.near,ant.far]){
    for(const [x,z,h] of [[-2,3,16.79],[2.52,3.62,16.74],[.3,-4.04,20.47],[4.77,-.58,17.11],
      [1.08,6.12,14.9],[...plan.antReturn(-16,-6.99),15.46],[...plan.antReturn(5,-3.151),16.78],
      [...plan.antReturn(8,.018),15.7],[...plan.antReturn(19.8,4.72),16.16]])
      close(ant.roof(object,x,z),h,.072)
    assert.equal(ant.roof(object,7.1,1.8),undefined)
  }
})

test('paired doors and sidelights are recessed behind the stepped ivory trim',()=>{
  for(const x of [-1.21,-.288,.649,1.384]){
    const look=m=>ant.cast(m,[x,13.13,5.4],[x,13.13,1])
    close(look(ant.glass).distance,1.227)
    close(look(ant.far).distance,1.227)
    assert.ok(look(ant.near).distance>2.5)
  }
  const high=(x,y)=>ant.cast(ant.near,[x,y,6.015],[x,y,3.7])
  for(const x of [-.57,.19,.94])assert.equal(finish(high(x,16.24)),mesh.GLASS)
  assert.equal(finish(high(.19,16.87)),mesh.GLASS)
  assert.equal(finish(high(.94,16.87)),mesh.SANDED)
  assert.equal(ant.labels.map(args=>args[2]).join(' '),'UCI ANTrepreneur Center')
})

test('the two curved flights land at the colonnade, with no grass breaking through the paving',()=>{
  for(const x of [-1.97,.656,2.347]){
    let last=12.035,rises=0
    for(let j=0;j<132;j++){
      const z=7.178+j*.047
      const p=sites.plan(sites.antGrid,x,z)
      const h=grade.antPaving.level(x,z)
      close(campus.deck(...p),h)
      assert.ok(campus.surface(...p)<h-.017)
      if(h-last>.1)rises++
      assert.ok(h-last<.162)
      last=h
    }
    assert.equal(rises,6)
  }
  for(let x=-3;x<10.8;x+=.21){
    assert.ok(ant.free(x,5.55))
    for(let z=4.352;z<7.08;z+=.157){
      const p=sites.plan(sites.antGrid,x,z)
      assert.ok(campus.deck(...p)>campus.surface(...p)+.016)
    }
  }
  assert.ok(ant.free(.19,6.84))
  assert.ok(!ant.free(.19,3.99))
  assert.ok(!ant.free(1.33,6.84))
})

const a=model(educationA,sites.educationAGrid),b=model(educationB,sites.undergradGrid)
test('230 retains the skew ridge, transverse gutter and separately hipped tower',()=>{
  for(const object of [b.near,b.far]){
    for(const [x,z,h] of [[7.7,3.38,16.854],[11.45,.92,16.49],[19.554,2.315,15.52],
      [...plan.westPoint(-.812,3.035),19.126],[...plan.westPoint(.44,-7.023),21.062],
      [...plan.westPoint(-1.36,-10.146),20.34]])
      close(b.roof(object,x,z),h,.067)
  }
  assert.ok(b.labels.some(label=>label[2]==='Undergraduate Education B'))
})

test('the mapped cycleway passes through 230 with clearance beneath the upper storey',()=>{
  for(let x=-5.7;x<=5.4;x+=.224){
    for(const offset of [-1.19,0,1.19]){
      const z=1.434+.0944*x+offset
      const uv=plan.westPoint(x,z)
      const p=sites.plan(sites.undergradGrid,...uv)
      const h=campus.deck(...p)
      assert.ok(b.free(...uv,.278))
      assert.ok(!campus.blockedAt(...p,h))
      assert.ok(campus.surface(...p)<h-.016)
      close(h,12.083+.0096*x)
      if(offset===0&&Math.abs(x)<3.04){
        const beam=b.cast(b.near,[uv[0],h,uv[1]],[uv[0],16.12,uv[1]])
        assert.ok(beam?.distance>2.596)
      }
    }
  }
  assert.ok(!b.free(...plan.westPoint(1,-5.38)))
  assert.ok(!b.free(...plan.westPoint(1,6.04)))
})

test('the 231 roof steps around two courts and leaves the upper entry in the clear',()=>{
  for(const object of [a.near,a.far]){
    for(const [x,z,h] of [[-8.723,-2.849,15.059],[-3.217,-5.792,15.59],[2.78,4.518,20.51],
      [1.132,12.242,18.99],[7.6,10.342,16.65],[11.07,1.219,15.55],[-.37,.307,21.11]])
      close(a.roof(object,x,z),h,.089)
    const door=a.cast(object,[-2.739,17.314,5.06],[-.84,17.314,5.06])
    assert.equal(finish(door),mesh.GLASS)
  }
  assert.ok(a.labels.some(label=>label[2]==='Undergraduate Education A'))
})

test('the 21 risers from the cycleway to the upper entry remain walkable in both directions',()=>{
  const p=(u,v)=>sites.plan(sites.educationAGrid,u,v)
  const path=[]
  for(const f of landing.stairs){
    const {foot,end,inside,outside,map,count}=f
    for(let j=0;j<count*3;j++){
      const x=foot+(end-foot)*(j+.5)/(count*3)
      const point=map(x,(inside+outside)/2)
      path.push(point)
    }
    if(f===landing.lowerFlight)path.push([-8.126,9.038],[-8.256,8.725],[-8.268,8.362],
      [-8.222,8.073],[-8.047,7.788],[-7.851,7.674],[-7.612,7.687])
  }
  path.push([-4.37,7.687],[-3.98,7.664],[-3.7,7.665],[-3.415,7.662],[-3.113,7.653],
    [-2.832,7.647],[-2.582,7.533],[-2.33,7.11],[-2.281,6.775],[-2.24,6.32],[-2.24,5.536])
  for(const up of [true,false]){
    let base=up?plan.bPass:plan.upperFloor
    for(const q of up?path:[...path].reverse()){
      const pos=p(...q),h=campus.deck(...pos,base)
      assert.ok(Math.abs(h-base)<.181,`step ${q} from ${base} to ${h}`)
      assert.ok(a.free(...q,.21),`wall at ${q}`)
      assert.ok(!campus.blockedAt(...pos,h,.21),`rail at ${q}`)
      base=h
    }
    close(base,up?plan.upperFloor:plan.bPass+(landing.turnLevel-plan.bPass)/10)
  }
  const below=p(-2.24,5.536)
  close(campus.deck(...below,11.282),11.248,.03)
  close(campus.deck(...below,undefined,14.24),11.248,.03)
  assert.ok(campus.blockedAt(...p(-3.321,5.916),plan.upperFloor,.22))
})

test('both stair soffits and landings close the underside above the lower path',()=>{
  for(const object of [a.near,a.far]){
    for(const [u,v,y] of [[-8.29,8.324,landing.turnLevel-.253],[-2.41,5.763,plan.upperFloor-.253]]){
      const underside=a.cast(object,[u,11.68,v],[u,16.05,v])
      close(underside?.point.y,y)
    }
    for(const f of landing.stairs){
      const {foot,end,inside,outside,map,lo,hi}=f
      const [x,z]=map((foot+end)*.5,(inside+outside)*.5)
      const underside=a.cast(object,[x,10.99,z],[x,17.014,z])
      close(underside?.point.y,.5*(lo+hi)-.187)
    }
  }
})

const ce3=model(educationThree,sites.ce3Grid)
const ce4=model(educationFour,sites.ce4Grid)
const small=model(educationOutbuilding,sites.smallEducationGrid)
test('234 wraps around the court with a deep portico and a continuous high strip',()=>{
  for(const object of [ce3.near,ce3.far]){
    for(const [x,z,h] of [[-23.44,-6.71,16.745],[-16.72,-10.712,17.46],[-5.3,2.49,17.34],
      [1.14,7.37,19.28],[-17.31,5.76,19.21],[7.13,10.33,16.46],
      [17.45,-14.702,21.51],[21.76,-6.43,18.805],[25.75,-6.87,17.62]])
      close(ce3.roof(object,x,z),h,.055)
    assert.equal(ce3.roof(object,-7.61,-6.44),undefined)
    const entrance=ce3.cast(object,[18.206,13.76,-15.243],[18.206,23,-15.243])
    close(entrance.point.y,17.667)
  }
  assert.ok(ce3.free(18.206,-15.815))
  assert.ok(!ce3.free(14.104,-15.961))
  assert.ok(!ce3.free(18.206,-13.136))
  assert.deepEqual(ce3.labels.map(x=>x[2]),['CE 3','234','Disability Services Center'])
})

test('232 has a raised end, skew return and triangular equipment well on both meshes',()=>{
  for(const object of [ce4.near,ce4.far]){
    for(const [x,z,h] of [[-6.811,-4.725,17.66],[-4.843,-10.214,16.835],
      [3.744,-4.72,20.451],[10.37,-4.59,21.794],[6.445,-1.735,19.698],
      [...plan.ceSecondary(4.993,6.145),17.774],[...plan.ceSecondary(11.987,2.251),18.355],
      [...plan.ceSecondary(9.087,-3.377),21.118],[...plan.ceSecondary(10.427,-5.889),17.924]])
      close(ce4.roof(object,x,z),h,.065)
    for(const [u,v] of [[.371,.711],[2.163,.711],[3.955,.711],[1.691,2.457],[3.342,2.438]])
      close(ce4.roof(object,u,v),18.5,.086)
    assert.ok(ce4.roof(object,2.937,1.78)<17.95)
    assert.ok(ce4.roof(object,-2.362,-.053)>18.6)
  }
  assert.ok(ce4.free(10.778,-4.556))
  assert.ok(!ce4.free(9.271,-4.526))
  assert.ok(!ce4.free(10.774,-8.476))
  for(const object of [small.near,small.far]){
    close(small.roof(object,1.03,-1.7),16.13,.03)
    close(small.roof(object,1.03,2.2),15.84,.03)
  }
})

function walk(grid,field,route,maxStep=.181){
  let previous,risers=0
  for(let i=1;i<route.length;i++){
    const [u,v]=route[i-1],dx=route[i][0]-u,dz=route[i][1]-v
    const n=Math.ceil(Math.hypot(dx,dz)/.069)
    for(let j=0;j<=n;j++){
      const x=u+dx*j/n,z=v+dz*j/n,p=sites.plan(grid,x,z)
      const h=campus.deck(...p,previous),floor=field.level(x,z)
      const where=`at (${x.toFixed(3)}, ${z.toFixed(3)})`
      assert.notEqual(floor,undefined,where)
      close(h,floor)
      assert.ok(campus.surface(...p)<h-.017,'substrate '+where)
      assert.ok(campus.free(...p,.233),'footprint '+where)
      assert.ok(!campus.blockedAt(...p,h),'rail '+where)
      if(previous!==undefined){
        assert.ok(Math.abs(h-previous)<maxStep,'rise '+where)
        if(Math.abs(h-previous)>.1)risers++
      }
      previous=h
    }
  }
  return risers
}

test('both paths from Ring Road reach the Disability Services Center on the finished paving',()=>{
  const door=plan.ce3To4(-12.223,-7.659)
  const end=[[-10.55,-9.969],[-10.55,2.229],door]
  const ramp=[[-9.67,-12.579],[-18.537,-12.579],[-18.537,-10.223],...end]
  const steps=[[-7.271,-13.281],[-7.271,-9.971],...end]
  const third=[[15.682,-11.74],[11.74,-11.74],[11.74,-1.658],[12.72,2.732],[14.132,5.336],
    [14.11,6.42],[13.143,8.623],[3.188,16.039],[-11.941,12.381],door]
  for(const [points,count] of [[ramp,0],[steps,5],[third,3]]){
    assert.equal(walk(sites.ce4Grid,approach.cePaving,points,count ? .181 : .008),count)
    assert.equal(walk(sites.ce4Grid,approach.cePaving,[...points].reverse()),count)
  }
  for(const [[x,z],,h] of approach.ceRails)assert.ok(campus.blockedAt(...sites.plan(sites.ce4Grid,x,z),h))
})

test('the Pereira approach drops five metres in four flights without an extra step on the landings',()=>{
  for(const z of [5.431,6.314,7.197]){
    const route=[[3.812,z],[20.913,z]]
    assert.equal(walk(sites.smallEducationGrid,approach.pereiraPaving,route),28)
    assert.equal(walk(sites.smallEducationGrid,approach.pereiraPaving,route.reverse()),28)
  }
  for(const object of [small.near,small.far])for(const f of approach.pereiraFlights){
    const x=f.start+(f.end-f.start)*.45/f.count
    close(small.roof(object,x,6.421),f.lo+(f.hi-f.lo)/f.count)
  }
})
