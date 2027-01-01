import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus,sampleLine},{mpsGrid,plan,metric},{Walkway},parking,access,{Guide},{createBuildings},{Pathfinder},garden,road,{Batch,GLASS},{mesaArts}]=await modules(
  'world/campus','world/surveySites','sim/walkway','world/mpsPlan','world/mpsAccessSite','content/guide','world/buildings','sim/pathfinder',
  'world/mpsGardenSite','world/mpsStreet','world/mesh','world/mpsOffices'
)
const {mpsId,stairs,levels,landing,atStair,arc,polar}=parking
const campus=createCampus(Campus),building=campus.byId.get(mpsId)
const walkway=new Walkway(campus,[],[],[])
const map=(x,z)=>plan(mpsGrid,x,z)
function at([a,b],y){
  const [x,z]=map(a,b)
  return {x,z,y}
}
function near(a,b,t=.001){
  assert.ok(Math.abs(a-b)<t,`${a} should be within ${t} of ${b}`)
}
function walk(points,h){
  let risers=0
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.063))
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=campus.deck(x,z,h)
      const p=metric(mpsGrid,x,z),q=polar(...p)
      const label=`at ${[x,z,y,...p,...q].map(v=>v.toFixed(3)).join(', ')}`
      assert.ok(campus.free(x,z,.535),`wall ${label}`)
      assert.ok(walkway.free(x,z,.337),`furniture ${label}`)
      assert.ok(!campus.blockedAt(x,z,y,.308),`barrier ${label}`)
      assert.ok(campus.surface(x,z)<y+.034,`ground ${campus.surface(x,z)} ${label}`)
      assert.ok(Math.abs(y-h)<.225,`jump from ${h} ${label}`)
      if(Math.abs(y-h)>.131)risers++
      h=y
    }
  }
  return {h,risers}
}
const traverse=(points,h)=>walk(points.map(p=>at(p)),h)

test('MPS registers five storeys in the curved shell',()=>{
  assert.equal(building.levels,5)
  near(building.base,-8.556)
  near(building.base+building.h,6.814)
  for(const h of levels)near(campus.deck(...map(3.56,17.12),undefined,h+.245),h,.259)
})
for(const [index,s] of stairs.entries()){
  const point=(p,t)=>atStair(s,p,t)
  const trip=[]
  for(let i=0;i<4;i++){
    trip.push(point(1,-1.12),point(1,4.36),point(s.width-1,4.36),point(s.width-1,-1.12))
  }
  test(`MPS tower ${index+1} keeps all 80 treads and both landings walkable in either direction`,()=>{
    const up=traverse(trip,landing(s,0))
    assert.equal(up.risers,80)
    near(up.h,landing(s,4),.18)
    const down=traverse([...trip].reverse(),up.h)
    assert.equal(down.risers,80)
    near(down.h,landing(s,0))
    assert.ok(!campus.free(...map(...point(s.width*.5,2)),.2))
    assert.ok(campus.blockedAt(...map(...point(1,0)),landing(s,4)))
    assert.ok(campus.blockedAt(...map(...point(s.width-1,0)),landing(s,0)))
  })
  test(`MPS tower ${index+1} retains intermediate turns when tapping the same spot on another storey`,()=>{
    for(const [i,j] of [[0,4],[4,0],[1,2],[3,1]]){
      const a=at(point(1,-1.17),landing(s,i)),b=at(point(1,-1.17),landing(s,j))
      const route=walkway.route(a,b)
      assert.ok(route?.length>=4,`${i} to ${j}`)
      const end=walk([a,...route],a.y)
      near(end.h,b.y,.166)
      assert.equal(end.risers,Math.abs(j-i)*20)
    }
  })
}
test('MPS return ramps connect split decks through the open top level',()=>{
  const route=[[9,1],[55,1],[55,-18],[9,-18]].map(([u,v])=>arc(u,v))
  for(let i=0;i<4;i++){
    const up=traverse(route,levels[i])
    assert.equal(up.risers,0)
    near(up.h,levels[i+1],.298)
    const down=traverse([...route].reverse(),up.h)
    near(down.h,levels[i])
    assert.equal(down.risers,0)
  }
})

test('MPS bridge climbs from the third floor, then curves down to the Arts Plaza',()=>{
  const b=campus.bridges.find(b=>b.id===155705065)
  assert.ok(b.len>74)
  const points=[]
  for(let i=0;i<b.p.length;i+=2)points.push({x:b.p[i],z:b.p[i+1]})
  near(b.height(0),levels[2])
  near(b.height(b.len),-.362)
  near(campus.deck(b.p[0],b.p[1]),levels[2])
  near(b.len,76.8725)
  let previous=levels[2]
  for(let d=0;d<b.len;d+=.05){
    const p=sampleLine(b.p,d)
    previous=campus.deck(p.x,p.z,previous)
    near(previous,b.height(d),.0002)
  }
  const up=walk([at([-5.44,26.73]),...points,at([12.97,102.535])],levels[2])
  near(up.h,-.38,.066)
  near(walk([at([12.97,102.535]),...points.reverse(),at([-5.44,26.73])],up.h).h,levels[2])
  for(const z of [57.82,65.39,73.657]){
    const p=[[-12.87,z],[-5.903,z],[.416,z]]
    const street=traverse(p,campus.ground(...map(...p[0])))
    near(street.h,-3.238,.243)
    near(traverse([...p].reverse(),street.h).h,-3.33,.231)
    near(campus.deck(...map(-5.976,z),1.814),z===57.82?1.607:1.93,.104)
  }
})

test('MPS garden and second-storey gallery stay under the level 3 bridge landing',()=>{
  const garden=[[-5.4,26.7],[-5.4,36.6],[-9.3,38.8]]
  const gallery=[[-5.4,26.7],[-5.4,34.2],[-8.64,36.799],[-26.96,55.91]]
  for(const [points,y] of [[garden,levels[0]],[gallery,levels[1]]]){
    const there=traverse(points,y)
    near(there.h,y,.075)
    near(traverse([...points].reverse(),there.h).h,y)
  }
})

const approaches=[
  [access.brenGrid,2.96,-16.31,19.94,levels[1],-2.401],
  [access.athleticsGrid,-6,30.21,-21.271,-8.556,-8.806],
  [access.athleticsGrid,-5.48,30.21,-18.821,-8.556,-8.767],
  [mpsGrid,22.34,61.21,8.737,levels[1],-3.165],
  [mpsGrid,22.34,61.21,12.834,levels[1],-3.113],
  [mpsGrid,22.34,61.21,17.512,levels[1],-3.092],
]
test('MPS Athletics, Bren link, Mesa vehicle gates and sidewalk reach their own floors',()=>{
  for(const [grid,l,r,v,y,h] of approaches){
    const points=[l,r].map(u=>{
      const [x,z]=plan(grid,...(grid===mpsGrid?[v,u]:[u,v]))
      return {x,z}
    })
    near(walk(points,y).h,h,.072)
    near(walk(points.reverse(),h).h,y)
  }
  const {booth,athleticsGrid}=access
  assert.ok(campus.blockedAt(...plan(athleticsGrid,booth.u,booth.v),-8.619))
  for(const [a,b,h] of [[parking.bren,19.94,levels[1]],[parking.office,-18.899,-8.556],
    [10.78,parking.street,levels[1]],[6.704,parking.street,levels[1]]]){
    for(const y of levels.map(z=>z+(a===parking.office?-parking.split:0)))
      assert.equal(campus.blockedAt(...map(...arc(a,b)),y,.275),Math.abs(y-h)>.2)
  }
})

test('MPS and the attached offices have separate arrivals on open ground or gallery',()=>{
  const guide=new Guide(campus)
  for(const [id,y] of [[mpsId,-3.46],[158056898,-3.479],[158056899,-7.04]]){
    const {entry}=guide.get('b-'+id)
    near(campus.deck(entry.x,entry.z),y,.074)
    walk([entry,entry],y)
  }
  const path=[[-16.084,44.394],[-27.774,56.577],[-28.739,59.578],[-23.72,59.49],
    [-12.446,58.112],[-2.757,57.575],[6.765,57.537],[8.667,56.319],[8.738,43.36]]
  near(traverse(path,levels[1]).h,-3.46,.045)
  near(traverse(path.reverse(),-3.46).h,levels[1])
})

test('MPS near and far meshes retain the eight sloping canopies, exposed slot and walking clearances',()=>{
  const initial=campus.data.buildings
  campus.data.buildings=[building]
  const material=new MeshBasicMaterial({side:DoubleSide})
  const group=createBuildings(campus,material,false)
  campus.data.buildings=initial
  const model=group.children.find(o=>o.name==='Buildings')
  const ray=new Raycaster()
  for(const [k,geom] of [model.geometry,model.userData.far].entries()){
    model.geometry=geom
    assert.ok(geom.attributes.position.count<(k?26500:59000))
    const cast=(u,h,v,dir=-1)=>{
      const [x,z]=map(u,v)
      ray.set(new Vector3(x,h,z),new Vector3(0,dir,0))
      return ray.intersectObject(model,false)[0]
    }
    for(const [u,v,h] of [[-56,-6,10.87],[-36,-6,11.21],[-24,-6,10.815],[-6,-6,11.04],
      [11,-6,11.06],[29,-6,11.285],[45,-6,11.555],[61,-6,11.745],[-43,-6,6.38],[-1,35,10.89]]){
      near(cast(u,18,v).point.y,h,.092)
    }
    for(const [u,v,h] of [[8.738,43.36,-3.46],[-5.434,32.815,-.051],[-5.434,32.815,-3.479],
      [-5.434,32.815,-6.958],[-5.922,66.24,1.98],[-6.093,78.61,1.611],[.171,89.961,.738],
      [13.326,29.86,-3.479],[12.84,18.061,-.032],[2.387,17.281,3.397]]){
      const y=campus.deck(...map(u,v),h)
      near(cast(u,y+.216,v).point.y,y,.063)
      const roof=cast(u,y+.1,v,1)
      assert.ok(!roof||roof.distance>1.841)
    }
  }
  material.dispose()
})

test('MPS route graph separates both sidewalks, the gallery and the level 3 crossing',()=>{
  const graph=new Pathfinder(campus)
  const routes=[
    [[73.694,-13.881],[110.297,.361],0],
    [[-9.491,37.562],[8.738,43.36],0],
    [[-80.598,42.959],[-60.662,29.685],30],
    [[8.738,43.36],[12.4,102.14],20], [[-5.4,26.35,levels[2]],[12.4,102.14],0],
    [[-11,57.95],[6,57.95],0], [[-12,73.45],[4,73.45],0], [[-16.084,44.394],[8.738,43.36],0],
  ]
  const point=([u,v,h])=>at([u,v],h??campus.deck(...map(u,v)))
  for(const [a,b,n] of routes)for(const [from,to] of [[point(a),point(b)],[point(b),point(a)]]){
    const route=graph.find(from,to)
    assert.ok(route?.length>1)
    const end=walk(route,from.y)
    assert.equal(end.risers,n,JSON.stringify([a,b,from]))
    near(end.h,to.y,.087)
  }
})

test('MPS garden steps descend in five short flights outside the arena apron',()=>{
  const {gardenGrid,gardenPoint,gardenDatum,gardenLip}=garden
  const at=(t,v=0)=>{
    const [x,z]=plan(gardenGrid,...gardenPoint(t,v))
    return {x,z}
  }
  for(const v of [-.135,.488,1.058]){
    const path=[at(-7.3,v),at(16.884,v),at(16.82,4.728)]
    const down=walk(path,-2.57)
    near(down.h,-7,.114)
    assert.equal(down.risers,30)
    const up=walk(path.reverse(),down.h)
    near(up.h,-2.57,.084)
    assert.equal(up.risers,30)
  }
  for(const [i,s] of gardenLip.entries()){
    const p=at(s-.552,.2)
    near(campus.deck(p.x,p.z),gardenDatum[i])
    const q=at(s,1.812)
    assert.ok(campus.blockedAt(q.x,q.z,gardenDatum[i],.222))
  }
})

test('Mesa Road keeps the bridge, crossing and bike lanes on separate surfaces',()=>{
  const n=512,scale=4,left=-373,top=-550
  const field=new Uint8Array(n*n*4).fill(255)
  road.drawMesaDistances(field,left,top,scale,n)
  function distance(u,v,channel){
    const [x,z]=map(u,v)
    const i=Math.floor((x-left)*scale),j=Math.floor((z-top)*scale)
    return (field[(j*n+i)*4+channel]-128)*.01
  }
  for(const u of [-6,8.73]){
    const lamp=road.mesaLamp(...map(u,61.813))
    assert.ok(lamp&&distance(...metric(mpsGrid,...lamp),2)>0)
    assert.ok(distance(u,61.813,2)<0)
    assert.ok(distance(u,72.323,2)<0)
    assert.ok(distance(u,74.419,1)<0)
    assert.ok(distance(u,74.419,2)>0)
  }
  const g=new Batch()
  road.mesaRoadPaint(campus,g)
  const pos=g.pos
  assert.ok(pos.length>0&&pos.length<6600)
  for(let i=0;i<pos.length;i+=3)near(pos[i+1],campus.surface(pos[i],pos[i+2])+.022)
})

test('Mesa Office upper walk follows the wall above Athletics Road then descends to Mesa Road',()=>{
  const path=[[73.694,-13.881],[75.17,-15.023],[74.615,-18.148],[79.776,-19.73],
    [84.279,-20.138],[87.237,-19.911],[90.247,-19.03],[92.421,-17.875],[93.89,-13.163],
    [95.215,-8.812],[99.014,6.217],[99.716,8.492],[101.075,7.521],[106.471,3.598],[109.544,1.516],[110.297,.361]]
  const down=traverse(path,-7.035)
  near(down.h,-7.754,.134)
  near(traverse(path.reverse(),down.h).h,-7.035)
  for(const h of [-8.52,-7.035])assert.ok(campus.blockedAt(...map(85.107,-20.853),h,.24))
})

test('MAB has three distinct approach levels beside the stairs and the bridge',()=>{
  for(const [index,door] of [[0,[-8.331,36.414]],[1,[-9.491,37.562]],[2,[-6.788,32.512]]]){
    const path=index===2?[[-5.454,26.658],[-5.454,32.513],door]:
      [[-5.454,26.658],[-5.454,34.233],[-8.09,36.397],door]
    const h=levels[index]
    near(traverse(path,h).h,h,.061)
    near(traverse(path.reverse(),h).h,h,.061)
  }
})

test('MAB door glass is continuous at sill height and the Dance canopy has a soffit',()=>{
  const material=new MeshBasicMaterial()
  const ray=new Raycaster()
  for(const text of [{put(){}},undefined]){
    const batch=new Batch()
    mesaArts(batch,text)
    const mesh=batch.mesh(material)
    const [x,z]=map(-6.812,32.448)
    ray.set(new Vector3(x,2.88,z),new Vector3(0,1,0))
    near(ray.intersectObject(mesh,false)[0].point.y,3.179)
    // Aim at the middle of each door leaf, clear of the central mullion.
    for(const offset of [-.4,.4]){
      const [a,b]=map(-9.491+offset,37.562-offset),[c,d]=map(-10.388+offset,36.642-offset)
      ray.set(new Vector3(a,levels[1]+.728,b),new Vector3(c-a,0,d-b).normalize())
      const hit=ray.intersectObject(mesh,false)[0]
      assert.ok(hit.distance<1.3)
      assert.equal(mesh.geometry.attributes.finish.getX(hit.face.a),GLASS)
    }
    mesh.geometry.dispose()
  }
  material.dispose()
})
