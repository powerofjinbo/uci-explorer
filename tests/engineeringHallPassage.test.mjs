import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [{ehGrid:grid,plan},mesh,{Inscriptions},{engineeringHall},p]=await modules(
  'world/surveySites','world/mesh','world/craft','world/engineeringHall','world/engineeringHallPlan')
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
engineeringHall(solid,new Inscriptions(),film)
engineeringHall(distant)
const both=new MeshBasicMaterial({side:DoubleSide}),outer=new MeshBasicMaterial({side:FrontSide})
const near=solid.mesh(both),far=distant.mesh(both)
const close=(a,b,e=.005,m='')=>assert.ok(Math.abs(a-b)<e,m+' '+a+' differs from '+b)
function ray(u,y,v,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(u,v,m=near,h=45)=>ray(u,h,v,[0,-1,0],m)?.point.y
const up=(u,v,m=near,y=11.5)=>ray(u,y,v,[0,1,0],m)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('the covered passage is open from the street plaza to the court',()=>{
  const route=[[36,-5.2],[26,-5.2],[17,-4],[11.5,-1.2],[7,2.2],[4.6,3.5],[-3,3.6]]
  for(const m of [near,far])for(let i=1;i<route.length;i++){
    const [[a,b],[c,d]]=[route[i-1],route[i]]
    for(const y of [10.9,12.4]){
      const hit=ray(a,y,b,[c-a,0,d-b],m)
      assert.ok(!hit||hit.distance>Math.hypot(c-a,d-b),y+' blocked before '+c+','+d)
    }
  }
})

test('the soffit is visible from below and hangs at the surveyed overhang',()=>{
  for(const batch of [solid,distant]){
    const m=batch.mesh(outer)
    for(const [u,v] of [[24.6,-5.6],[20.9,-5.2],[10.4,-2.4],[5,3]])close(up(u,v,m),p.overhang,.02,u+','+v)
    // The bridge crosses at the second floor.
    close(up(14.4,-7,m),p.floors[1]-.31,.02)
  }
  assert.ok(p.soffitLamps.every(([u,v])=>finish(ray(u,17,v,[0,1,0]))===mesh.LIGHT))
})

test('one grey masonry arc continues from the plaza into the passage',()=>{
  const {end,cap}=p.greyWall
  for(const [m,e] of [[near,.02],[far,.06]]){
    for(const u of [27.2,30.6,32.1,33.5])close(ray(u,12.2,-9,[0,0,1],m).distance,9+p.greyFace(u),e,'arc '+u)
    close(down(33,p.greyFace(33)+.12,m),cap,.06)
    assert.ok(!(ray(end+.15,12.2,-9,[0,0,1],m)?.distance<10),'free end')
    // The service doors are recessed into the same surface.
    const recess=ray(22,12.4,-6,[0,0,1],m).distance-6-p.greyFace(22)
    assert.ok(recess>.9&&recess<1.2,'recess '+recess)
    close(up((p.service.from+p.service.to)/2,p.greyFace(22)+.4,m),p.service.head,.03)
  }
})

test('balcony, doors and gallery occupy the positions read from the night view',()=>{
  const {start,rear,end}=p.balcony
  for(const m of [near,far]){
    close(down(17,-.7,m,17.5),p.floors[1],.01)
    close(down(14.4,-5,m,17.5),p.floors[1],.01)
    const u=17.2,v=start[1]+(start[0]-u)*(rear[1]-start[1])/(start[0]-rear[0])
    close(ray(u,18.4,-1,[0,0,1],m).distance,1+v,.02)
    const w=(rear[1]+end[1])/2
    close(ray(15,18.4,w,[-1,0,0],m).distance,15-(rear[0]+end[0])/2,.02)
    assert.equal(finish(ray(22.6,17.7,-6,[0,0,1],m)),mesh.GLASS)
  }
})

test('street rooms project beneath the upper wall with their own roof and cedar shade',()=>{
  const {front,roof,shade}=p.base
  for(const m of [near,far]){
    close(down(31,8,m),roof)
    close(down(front+.55,12,m),shade,.18)
    for(const v of [21,15,9.6,3.6]){
      const hit=ray(front+3,13.8,v,[-1,0,0],m)
      assert.equal(finish(hit),mesh.GLASS)
      assert.ok(hit.distance>2.95&&hit.distance<3.25)
    }
    // Individual windows remain visible above the low roof.
    close(ray(31,18,p.notchV-p.faces.find(f=>f.name==='street').windows[4],[-1,0,0],m).distance,31-p.street+.25,.01)
  }
})

test('the corner terrace is open to the sky and reached by two flights',()=>{
  const {deck}=p.terrace,e=p.eastFlight,s=p.southFlight
  for(const m of [near,far]){
    for(const [u,v] of [[25.4,29.2],[26.5,33.8],[22.5,36.9]])close(down(u,v,m,19.4),deck,.01)
    for(const [u,v] of [[25.4,29.2],[26.5,33.8]])close(down(u,v,m),deck,.01)
    assert.ok(down(30.9,e.to-.4,m,19)<13.4&&down(30.9,e.from+.4,m,19)>15.4)
    assert.ok(down(s.to+.4,36.7,m,19)<13.9&&down(s.from-.4,36.7,m,19)>15.4)
  }
  for(const [n,pick] of [[(deck-e.low)/.166,j=>down(30.9,e.to-(j+.5)*(e.to-e.from)/Math.round((deck-e.low)/.166),near,19)]]){
    const steps=Array.from({length:Math.round(n)},(_,j)=>pick(j))
    for(let j=1;j<steps.length;j++)close(steps[j]-steps[j-1],(deck-e.low)/steps.length,.01)
  }
})

test('the exit stair is turned twenty degrees with split landings',()=>{
  const x=p.exitStair,c=Math.cos(x.angle),s=Math.sin(x.angle)
  const at=(a,b)=>[x.u+c*a-s*b,x.v+s*a+c*b]
  close(x.angle,Math.PI/9,1e-9)
  for(const m of [near,far])for(let j=1;j<x.floors.length;j++){
    const y=x.floors[j]
    close(down(...at(3,-1),m,y+1.4),y,.01,'inner '+j)
    if(j<x.floors.length-1){
      close(down(...at(3,1.3),m,y+x.half+1.2),y+x.half,.01,'split '+j)
      close(down(...at(-3,.6),m,y+x.turn+1.2),y+x.turn,.01,'outer '+j)
    }
  }
})
