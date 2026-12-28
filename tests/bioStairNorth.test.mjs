import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},p,main,north,{bioStairs},{bioStairPlants},{Batch},hall,{schneiderman}]=await modules(
  'world/campus','world/surveySites','world/bioStairPlan','world/bioStairNorth','world/bioStairs',
  'world/bioStairBeds','world/mesh','world/steinhausSite','world/schneiderman')
const campus=createCampus(Campus)
const at=(u,v)=>p.plan(p.mcgaughGrid,u,v)
const where=(x,z)=>p.metric(p.mcgaughGrid,x,z)
const level=(u,v)=>main.bioStairLevel(...at(u,v))
const obstacle=(u,v,r=.24)=>main.bioStairObstacle(...at(u,v),r)
const batch=new Batch()
bioStairs(batch)
schneiderman(batch)
const shell=new Mesh(batch.geo(),new MeshBasicMaterial())
const point=(u,y,v)=>{
  const [x,z]=at(u,v)
  return new Vector3(x,y,z)
}
const cast=(a,b)=>{
  const d=b.clone().sub(a)
  return new Raycaster(a,d.clone().normalize(),0,d.length()).intersectObject(shell)
}
const floor=(u,v,y)=>cast(point(u,y+.54,v),point(u,y-.38,v))
const near=(value,target,tolerance=.003)=>{
  assert.ok(Math.abs(value-target)<tolerance,`expected ${target} ± ${tolerance}, got ${value}`)
}

test('all 47 northern steps have solid nosings at the surveyed lateral station',()=>{
  assert.deepEqual(north.broad.map(k=>k.n),[8,8,9])
  assert.deepEqual(north.park.map(k=>k.n),[12,10])
  for(const flights of [north.broad,north.park]){
    const rising=flights===north.broad,v=rising?-72.302:-59.079
    for(const k of flights){
      const rise=(k.high-k.low)/k.n
      for(let i=0;i<k.n;i++){
        const x=north.stepX(k,i),y=k.low+rise*(i+1)
        near(level(x-.027,v),y-rise,.014)
        near(level(x+.027,v),y,.014)
        const u=x+(rising?.207:-.177),h=rising?y:y-rise
        const hit=floor(u,v,h)[0]
        assert.ok(hit,`no tread at ${u},${v}`)
        near(hit.point.y,level(u,v))
        near(hit.point.y,h,.014)
      }
    }
  }
  for(const [u,y] of [[-5.61,5.72],[-.78,6.94],[4.35,8.15],[10.61,9.47]])near(level(u,-72),y,.037)
  for(const [u,y] of [[22.49,9.506],[27.22,7.617],[33,5.88]])near(level(u,-59.18),y,.021)
})

test('neither end of the semicircular inlay climbs the adjacent retaining wall',()=>{
  const center=(north.riserNorth+north.riserSouth)*.5
  for(const k of [-1,1])for(const u of [-5.28,-5.36,-5.524]){
    const v=center+k*5.86
    const hit=cast(point(u,9.832,v),point(u,5.177,v))[0]
    near(hit.point.y,level(u,v)+.005,.004)
  }
})

test('all 40 handrail baseplates touch a real tread and stop lateral movement',()=>{
  let count=0
  for(const flights of [north.broad,north.park]){
    const rising=flights===north.broad
    const rails=rising?north.broadRails:north.parkRails
    for(const k of flights){
      const dx=(k.b-k.a)/(k.n-1)
      const anchors=rising?[k.a+dx*1.57,k.b-dx*1.53]:[k.a+dx*2.5,k.b-dx*2.51]
      for(const x of [k.a-(rising?dx:0)-.33,...anchors,k.b+(rising?0:dx)+.33]){
        for(const v of rails){
          const h=level(x,v)
          const hits=floor(x,v+.049,h)
          assert.ok(hits.some(q=>q.point.y>h+.006&&q.point.y<h+.037),`missing rail foot at ${x},${v}`)
          assert.ok(obstacle(x,v))
          count++
        }
      }
    }
  }
  assert.equal(count,40)
})

test('both directions stay connected between the plaza, Steinhaus, Schneiderman and the park',()=>{
  function trace(a,b,c,d,foot){
    const count=Math.ceil(Math.hypot(c-a,d-b)/.066)
    let previous=foot
    for(let i=0;i<=count;i++){
      const t=i/count,u=a+(c-a)*t,v=b+(d-b)*t
      const [x,z]=at(u,v)
      const h=hall.steinhausLevel(x,z,previous)??level(u,v)??campus.ground(x,z)
      assert.ok(Number.isFinite(h))
      assert.ok(Math.abs(h-previous)<.181,`step at ${u},${v} from ${previous} to ${h}`)
      assert.ok(!obstacle(u,v,.268),`blocked approach at ${u},${v}`)
      previous=h
    }
    return previous
  }
  for(const [a,b,c,d,h,y] of [
    [-14.41,-72.254,33.36,-72.254,5.45,9.49],[-7.55,-77.54,10.12,-77.54,5.69,9.47],
    [-7.55,-67.32,10.12,-67.32,5.67,9.47],[19.4,-59.114,36.48,-59.114,9.48,5.87],
    [17.384,-88.21,17.384,-53.71,9.539,9.555],[21.342,-85.334,38.71,-85.34,9.50,5.85],
    [-7.56,-88.23,-7.56,-66.35,5.82,5.67],[9.84,-75.078,29.67,-75.338,9.49,9.49],
    [29.67,-75.338,31.848,-76.103,9.49,9.49],[31.848,-76.103,49.278,-76.103,9.49,9.52],
    [51.31,-86.32,51.31,-57.99,5.8,5.84],[1.06,-56.1,19.31,-56.1,9.528,9.531],
  ]){
    near(trace(a,b,c,d,h),y,.072)
    near(trace(c,d,a,b,y),h,.072)
  }
})

test('the square tiled patio meets the existing lecture hall and Steinhaus grades only along the joints',()=>{
  for(const {a,b,c} of north.tileFaces){
    const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3
    near(level(u,v),h)
    assert.equal(hall.steinhausLevel(...at(u,v),9.47),undefined)
  }
  for(const u of [9.73,11.022,17.21,21.83]){
    const v=north.hallLine(u)
    near(level(u,v+.008),hall.steinhausLevel(...at(u,v-.008),9.539))
  }
  for(const [u,v] of [[17.53,-54.52],[13.964,-53.32],[6.79,-52.937],[27.062,-56.256]]){
    const hits=floor(u,v,level(u,v))
    assert.ok(hits.some(r=>Math.abs(r.point.y-level(u,v))<.006))
  }
})

test('Cavern overlooks the park with a glazed frontage, square piers, guards and an open lower path',()=>{
  for(const v of [-82.128,-76.052,-66.428,-61.993]){
    const hits=cast(point(54,7.371,v),point(49.31,7.371,v))
    assert.ok(hits.length)
    near(where(hits[0].point.x,hits[0].point.z)[0],north.roofEast+.059,.134)
    assert.ok(obstacle(north.roofEast-.1,v))
    assert.ok(!obstacle(51.46,v))
  }
  assert.ok(obstacle(50.446,-77.045))
  assert.ok(obstacle(40.2,north.roofBack-.041))
  assert.ok(obstacle(43.605,north.roofLine(43.605)+.07))
  assert.equal(cast(point(51.61,7.48,-86.9),point(51.61,7.48,-57.89)).length,0)
  for(const [u,v] of north.tables){
    const table=cast(point(u,11.241,v),point(u,9.22,v))[0]
    near(table.point.y,level(u,v)+.752)
    assert.ok(obstacle(u,v))
  }
  for(const [u,v] of [...north.vents,...north.treePits])assert.ok(obstacle(u,v))
  assert.ok(obstacle(north.ducts.x,north.ducts.z))
})

test('the transparent window layer covers each of the seven recessed window bays',()=>{
  const body=new Batch(),clear=new Batch()
  bioStairs(body,clear)
  const glass=new Mesh(clear.geo(),new MeshBasicMaterial())
  const wall=new Mesh(body.geo(),new MeshBasicMaterial())
  const distance=(m,u,v)=>{
    const ray=new Raycaster(point(u,7.372,v),point(u-1,7.372,v).sub(point(u,7.372,v)).normalize(),0,4)
    return ray.intersectObject(m)[0]?.distance
  }
  const bay=(north.roofBack-north.roofLine(north.roofEast))/7
  for(let i=0;i<7;i++){
    const v=north.roofBack-(i+.322)*bay
    const d=distance(glass,52,v)
    near(d,52-north.roofEast-.059)
    near(distance(wall,52,v),d+.482)
  }
  for(const side of [-1,1]){
    const u=44.812
    const edge=side<0?north.roofLine(north.roofEast):north.roofBack
    const start=point(u,7.372,edge+side*1.41)
    const dir=point(u,7.372,edge).sub(start).normalize()
    const ray=new Raycaster(start,dir,0,3.311)
    near(ray.intersectObject(glass)[0]?.distance,1.41-.067)
    near(ray.intersectObject(wall)[0]?.distance,1.41-.067+.482)
  }
  for(const {a,b,c} of north.windowApron){
    const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3
    near(floor(u,v,h)[0]?.point.y,h)
  }
})

test('the curved park road follows the stone piers and meets the raised garden at the stair',()=>{
  assert.equal(north.parkPiers.length,8)
  for(const [x,v] of north.parkPiers){
    assert.ok(obstacle(x,v))
    assert.ok(Number.isFinite(level(x,v)))
    const roof=cast(point(x,11.692,v),point(x,10.31,v))[0]
    near(roof.point.y,10.756)
  }
  for(let v=-101.55;v< -42.52;v+=.217){
    const x=north.parkEdge(v)
    assert.ok(Number.isFinite(level(x-.015,v)))
    assert.equal(level(x+.015,v),undefined)
    for(const offset of [.31,1.417,2.597,3.411]){
      const u=x-offset
      assert.ok(!obstacle(u,v,.287))
      near(level(u,v),campus.ground(...at(u,v)),.138)
    }
  }
  assert.ok(obstacle(33,-55.24))
  assert.ok(!obstacle(33,-58.07))
  near(level(33,-55.24),7.57,.087)
  near(level(29.18,-48.91),8.084,.069)
  near(level(33,-58.07),5.875,.02)
  const contact=cast(point(33,6.44,-58.8),point(33,6.44,-56.8))[0]
  assert.ok(contact)
  near(where(contact.point.x,contact.point.z)[1],north.balconyLine(33),.117)
})

test('the lower paths stay below the terrace and all paved and planted surfaces cover the cut terrain',()=>{
  const plants=[]
  bioStairPlants(plants)
  const added=plants.filter(({x,z})=>{
    const [u,v]=where(x,z)
    return v< -61.84||u>28.9
  })
  assert.ok(added.length>150)
  for(const {x,z,base} of added)near(main.bioStairLevel(x,z),base)
  const heights=new Map()
  function ground(x,z){
    const key=x*4096+z
    if(!heights.has(key))heights.set(key,main.underBioStairs(x,z,campus.ground(x,z)))
    return heights.get(key)
  }
  for(let u=-14.76;u<=56.39;u+=.514)for(let v=-87.17;v<=-57.68;v+=.453){
    const h=level(u,v)
    if(h===undefined){
      assert.ok(v<north.hallLine(u)||u>north.parkEdge(v)-.003||hall.steinhausLevel(...at(u,v),9.51)!==undefined,
        `missing ground at ${u},${v}`)
      continue
    }
    const [x,z]=at(u,v),a=Math.floor(x),b=Math.floor(z),k=x-a,t=z-b
    const y=k+t<1?ground(a,b)*(1-k-t)+ground(a+1,b)*k+ground(a,b+1)*t:
      ground(a+1,b+1)*(k+t-1)+ground(a+1,b)*(1-t)+ground(a,b+1)*(1-k)
    assert.ok(y<h-.019,`buried court at ${u},${v}`)
  }
})
