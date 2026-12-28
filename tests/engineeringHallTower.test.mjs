import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [{ehGrid:grid,plan,metric},mesh,{Inscriptions},{engineeringHall},p,t]=await modules(
  'world/surveySites','world/mesh','world/craft','world/engineeringHall',
  'world/engineeringHallPlan','world/engineeringHallTower')
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
engineeringHall(solid,new Inscriptions(),film)
engineeringHall(distant)
const both=new MeshBasicMaterial({side:DoubleSide}),outer=new MeshBasicMaterial({side:FrontSide})
const near=solid.mesh(both),far=distant.mesh(both),glazing=film.mesh(both)
const close=(a,b,e=.005,m='')=>assert.ok(Math.abs(a-b)<e,m+' '+a+' differs from '+b)
function ray(u,y,v,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(u,v,m=near,h=45)=>ray(u,h,v,[0,-1,0],m)?.point.y
const {east,west,north,south,frame}=p.tower
// Look west at the entrance face, or south at the north face.
const entrance=(x,y,m=near)=>ray(east+2,y,south-x,[-1,0,0],m)
const northern=(x,y,m=near)=>ray(east-x,y,north-2,[0,0,1],m)

test('rails clasp the true floors instead of an even division of the tower',()=>{
  for(const m of [near,far]){
    for(const y of p.floors.slice(1))for(const look of [entrance,northern])
      close(look(3.6,y-.037,m).distance,2-frame,.06,'rail '+y)
    for(const y of [t.lowRail,t.topRail])close(entrance(3.6,y-.037,m).distance,2-frame,.06)
    // Half-height rails stop on the side away from the public corner.
    for(const y of p.floors.slice(2)){
      const h=y-t.halfDrop-.037
      close(entrance(3.6,h,m).distance,2-frame,.06)
      assert.ok(entrance(7.4,h,m).distance>1.9)
      close(northern(6.5,h,m).distance,2-frame,.06)
      assert.ok(northern(3.4,h,m).distance>1.9)
    }
  }
})

test('three pairs of deep vertical fins stand clear of each glass face',()=>{
  for(const m of [near,far]){
    for(const x of t.fins.east)close(entrance(x,24,m).distance,2-frame,.05)
    for(const x of t.fins.north)close(northern(x,24,m).distance,2-frame,.05)
  }
  assert.ok(!(entrance(t.span-.4,24)?.distance<1.99),'no fin at the corner')
  close(entrance(4,24,glazing).distance,2)
  close(northern(3.4,24,glazing).distance,2)
})

test('the rear glass clears the roof so that sky shows through the crown',()=>{
  close(ray(14,36,south+4,[0,0,-1],glazing).distance,4)
  close(ray(west-4,36,-15,[1,0,0],glazing).distance,4)
  // A line through the top storey meets no opaque wall.
  for(const [u,v,d] of [[west+4.2,south+4,[0,0,-1]],[west-4,north+4.2,[1,0,0]]])
    assert.ok(!(ray(u,36.2,v,d)?.distance<13))
})

test('the flared crown tapers from the glass to a thin rim and a dished roof',()=>{
  const {u0,u1,v0,v1,rim,deck,soffit}=p.crown
  close(u1-u0,13.41,.02)
  close(v1-v0,13.52,.02)
  const mid=(v0+v1)/2
  for(const batch of [solid,distant]){
    const m=batch.mesh(outer)
    for(const u of [u0+.03,u1-.03])close(down(u,mid,m),rim,.02)
    close(down((u0+u1)/2+.6,mid,m),deck,.03)
    assert.ok(!(down(u0-.05,v0-.05,m)>38))
    // Seen from below the eaves rise outwards.
    const a=ray(east+.25,37.4,mid,[0,1,0],m).point.y,b=ray(u1-.1,37.4,mid,[0,1,0],m).point.y
    assert.ok(a>soffit&&b-a>.5&&b<rim,a+' '+b)
  }
})

test('the recessed slot separates the lantern from the long north wall',()=>{
  for(const m of [near,far]){
    const u=(p.slotU+west)/2-.3
    close(ray(u,25,-26,[0,0,1],m).distance,26+p.slotV,.01)
    close(ray(p.slotU-.6,25,-26,[0,0,1],m).distance,26+p.north,.01)
  }
})

test('stair landings meet every floor and the entrance threshold is level',()=>{
  for(const y of p.floors.slice(1))close(down(east-7,south-6.7,near,y+1.5),y,.006)
  for(const j of [0,1,2,3,4]){
    const mid=(p.floors[j]+p.floors[j+1])/2
    close(down(east-1.6,south-9.4,near,mid+1.2),mid,.006)
  }
  // Tread tops are evenly spaced on the run beside the entrance glass.
  const tops=[]
  for(let x=2;x<8.5;x+=.04)tops.push(down(east-1.45,south-x,near,p.floors[1]+2.4))
  const rises=[...new Set(tops.map(y=>y.toFixed(2)))]
  assert.ok(rises.length>=12&&rises.length<=15,rises.join())
  for(let i=1;i<rises.length;i++)assert.ok(rises[i]-rises[i-1]>0&&rises[i]-rises[i-1]<.19)
  for(const [l,r] of t.doors){
    close(down(east+.2,south-(l+r)/2-.4,near,11.8),10.398,.03)
    assert.ok(entrance((l+r)/2+.45,11.8).distance<2)
  }
})

test('both inscriptions have solid letters at their measured positions',()=>{
  const sign=[],wall=[],{surface,pos}=solid
  for(let i=0;i<surface.length;i++){
    if(surface[i]!==mesh.BRONZE)continue
    const [x,y,z]=pos.subarray(i*3,i*3+3),[u,v]=metric(grid,x,z)
    ;(u<0?wall:sign).push([u,y,v])
  }
  const span=(a,j)=>[Math.min(...a.map(q=>q[j])),Math.max(...a.map(q=>q[j]))]
  assert.ok(sign.length>300&&wall.length>300)
  const [a,b]=span(sign,2),[c,d]=span(wall,2)
  close(b-a,t.portalName.length,.06)
  close((a+b)/2,south-t.portalName.at,.03)
  close(span(sign,1)[0],t.marquee.top+.015,.02)
  close(d-c,t.westName.length,.06)
  close((c+d)/2,p.north+t.westName.at,.03)
  close(span(wall,1)[0],t.westName.y,.02)
  assert.ok(span(wall,0)[0]<p.westEnd-.03&&span(wall,0)[1]>p.westEnd-.05)
})
