import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,plan,levels,site,north,apron,{engineeringGatewayCourt}]=await modules(
  'world/surveySites','world/mesh','world/engineeringGatewayPlan','world/engineeringGatewayLevels',
  'world/engineeringGatewaySite','world/engineeringGatewayForecourt','world/engineeringGatewayApron',
  'world/engineeringGatewayCourt')
const {gatewayGrades:g,engineeringGatewayLevel:level,underEngineeringGateway:under}=site
const grid=sites.engineeringGatewayGrid
const world=(u,v)=>sites.plan(grid,u,v)
const ground=(u,v)=>level(...world(u,v))
const solid=new mesh.Batch(),glass=new mesh.Batch()
engineeringGatewayCourt(solid,glass)
const body=solid.mesh(new MeshBasicMaterial()),film=glass.mesh(new MeshBasicMaterial())
const close=(x,y,e=1e-5)=>assert.ok(Math.abs(x-y)<e,x+' differs from '+y)
function ray(u,y,v,[dx,dy,dz],target=body){
  const [x,z]=world(u,v)
  const d=new Vector3(grid.c*dx-grid.s*dz,dy,grid.s*dx+grid.c*dz).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(target,false)[0]
}
const down=(x,z)=>ray(x,23,z,[0,-1,0])?.point.y

test('the sculpted aprons end at the surveyed 311, 317 and 323 section lines',()=>{
  for(const [u,v,y] of north.rockwell){
    close(ground(u,v),y)
    assert.equal(ground(u,v-.006),undefined)
  }
  for(const [v,y] of levels.seamLine){
    close(ground(levels.sharedX,v),y)
    assert.equal(ground(levels.sharedX+.016,v),undefined)
  }
  for(const [u,y] of levels.dockSeam)close(ground(u,levels.seamEnd),y)
  close(ground(-35.4,42.159),12.5)
  close(ground(-35.4,42.171),11.35)
  assert.equal(ground(-88,-42.351),undefined)
  assert.equal(ground(-129.351,-36.276),undefined)
})

test('no grade crosses the lab bars, and planting beds leave the western bypass clear',()=>{
  for(const [x,z] of [[-111,5],[-88,32],[-60,48],[-66,28],[-21,68],[-40,-14]])
    assert.equal(ground(x,z),undefined)
  const contains=(points,x,z)=>points.reduce((inside,[u,v],i)=>{
    const [a,b]=points[(i+1)%points.length]
    return (v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u?!inside:inside
  },false)
  for(let v=-33.5;v<18;v+=.13){
    const x=.5*(north.bypassLeft(v)+north.bypassRight(v))
    assert.ok(Number.isFinite(ground(x,v)))
    assert.ok(site.engineeringGatewayBeds.every(b=>!contains(b.ring,x,v)))
  }
  close(g.faces.reduce((a,f)=>a-f.det/2,0),6116.01827,.002)
})

test('the five flights are solid, front-facing and land on their corresponding decks',()=>{
  assert.deepEqual(levels.flights.map(f=>f.n),[3,17,4,7,3])
  for(const f of levels.flights){
    const span=f.length/f.n,w=.374
    for(let i=1;i<=f.n;i++){
      const [x,z]=f.xy((i-.479)*span,w),h=ground(x,z)
      close(h,f.level(i,w),.006)
      close(down(x,z),h,.0003)
      const [u,v]=f.xy((i-1)*span-.072,w)
      const hit=ray(u,h-.036,v,[x-u,0,z-v])
      close(hit.distance,.072,.001)
    }
    close(ground(...f.xy(-.009,w)),f.level(0,w),.014)
    close(ground(...f.xy(f.length+.009,w)),f.level(f.n,w),.013)
  }
})

test('the 108 metres through the portal are walkable with the rail offset to one side',()=>{
  const u=plan.arch
  let previous=ground(u,-39.997)
  for(let v=-39.94;v<67.9;v+=.059){
    const h=ground(u,v)
    assert.ok(Math.abs(h-previous)<.179,'unwalkable change at '+v)
    previous=h
  }
  assert.equal(ray(u,17.473,19.874,[0,0,1]),undefined)
  close(ground(u,levels.mainToe-.003),plan.courtY,.002)
  close(ground(u,levels.mainLip+.01),plan.terraceY,.002)
  close(ground(-69.85,37.914),16.5593,.001)
})

test('the upper HIMaC² stair has an independent sloping bypass and real glass edge',()=>{
  const {porch,rampStart:a,rampEnd:b,rampEdge:l,rampOuter:r}=levels
  const w=(l+r)/2
  let prev=ground(...porch(a-.009,w))
  for(let i=1;i<=20;i++){
    const [x,z]=porch(a+(b-a)*i/20,w),y=ground(x,z)
    assert.ok(y>prev&&y-prev<.036)
    close(down(x,z),y,.009)
    prev=y
  }
  close(ground(...porch(b+.017,w)),prev,.003)
  const [x,z]=porch(a+.356,w),[u,v]=porch(a+.356,r)
  const hit=ray(x,ground(x,z)+.542,z,[u-x,0,v-z],film)
  close(hit.distance,r-w-.006,.001)
  const reverse=ray(u+(u-x),ground(x,z)+.542,v+(v-z),[x-u,0,z-v],film)
  close(reverse.distance,r-w-.006,.001)
  close(hit.face.normal.dot(reverse.face.normal),-1)
  for(const pane of [hit,reverse])
    assert.equal(film.geometry.getAttribute('finish').getX(pane.face.a),mesh.RAIL_GLASS)
  assert.ok(ground(...apron.porchWall[3])>17)
})

test('terrain support is below every surface triangle along the world-space metre diagonal',()=>{
  const cut=(x,z)=>under(x,z,30)
  for(const {a,b,c} of g.faces){
    const [u,y,v]=a.map((n,i)=>(n+b[i]+c[i])/3)
    const [x,z]=world(u,v)
    const left=Math.floor(x),front=Math.floor(z),p=x-left,q=z-front
    const h=cut(left+1,front),k=cut(left,front+1)
    const interpolated=p+q<=1?
      cut(left,front)*(1-p-q)+h*p+k*q:cut(left+1,front+1)*(p+q-1)+h*(1-q)+k*(1-p)
    assert.ok(interpolated<y-.028&&interpolated>9,'terrain intrusion at '+u+','+v)
  }
  for(let u=211;u<230;u++)for(let v=288;v<310;v++)assert.ok(cut(u,v)>9)
  assert.equal(under(0,0,-4.58),-4.58)
  assert.equal(level(0,0),undefined)
})

test('the solid and translucent hardware stay finite with or without a glazing batch',()=>{
  const fallback=new mesh.Batch()
  engineeringGatewayCourt(fallback)
  for(const b of [solid,glass,fallback]){
    for(const attr of [b.pos,b.normals,b.uv])assert.ok(attr.every(Number.isFinite))
    const count=b.pos.length/3
    assert.ok(b.idx.every(i=>i<count))
  }
  assert.ok(glass.surface.includes(mesh.ALLOY_SCREEN))
  assert.ok(glass.surface.includes(mesh.RAIL_GLASS))
  assert.ok(solid.surface.includes(mesh.LIGHT))
  assert.ok(solid.idx.length/3<46500)
})
