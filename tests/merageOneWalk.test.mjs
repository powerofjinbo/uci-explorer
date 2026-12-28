import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules, createCampus } from './load.mjs'

const [{Campus},{Motion,still},sites,p,soil]=await modules(
  'world/campus','sim/motion','world/surveySites','world/merageOnePlan','world/merageOneGround')
const world=createCampus(Campus),{merageOneGrid:grid,plan,metric,surveys,outlineAt}=sites
const at=(u,v)=>plan(grid,u,v)
const out=[-Math.sin(p.skew),Math.cos(p.skew)]
const doors=p.hallDoors.map(([a,b])=>[(a+b)/2,p.hallLine((a+b)/2)])
const step=([u,v],d)=>[u+d*out[0],v+d*out[1]]

test('registration shares the surveyed outline, levels and map polygon',()=>{
  const survey=surveys['222'],b=world.byNumber.get('222')
  assert.equal(survey.axis,grid)
  assert.deepEqual(survey.outline,p.merageOneOutline)
  assert.deepEqual(survey.groundWalls,p.merageOneWalls)
  assert.deepEqual(b.p,outlineAt(grid,p.merageOneOutline))
  assert.equal(b.levels,5)
  assert.ok(Math.abs(b.base+b.h-p.roof)<.01)
  assert.ok(survey.top>=p.plant.east.top)
  assert.equal(b.rooftop,undefined)
  const [u,v]=metric(grid,b.x,b.z)
  assert.ok(Math.abs(u-survey.label[0])<.001&&Math.abs(v-survey.label[1])<.001)
})
test('walls, drum, core and stairs block a visitor while the court and colonnades stay open',()=>{
  // The covered court, west colonnade and north colonnade.
  for(const [u,v] of [[4,17],[-8,20.5],[9,12.5],step(doors[0],1.5),step(doors[1],1.5),p.onArc(4.9,54.7),[2.5,-11.15],[21,-11.15]])
    assert.ok(world.free(...at(u,v),.25),[u,v].map(x=>x.toFixed(1))+' is obstructed')
  for(const [u,v] of [[-20,5],[1,2],[20,-5],[40,0],[45,2],p.fromSkew(28,22.5),p.fromSkew(-31.5,16.7),p.hallColumns[2],[-10,p.hallLine(-10)]])
    assert.equal(world.obstacle(...at(u,v),.1)?.building.c,'222',[u,v]+' should be solid')
})
test('the ground helper keeps drawn soil below every floor behind glass',()=>{
  // Patch the one-metre bare-earth survey exactly as the terrain does. This
  // holds both before and after the helper is joined to the campus soil.
  const {left,top,width,spacing}=world,w=width/spacing+1,field=world.relief.slice()
  let changed=0
  for(let z=-136;z<-91;z++)for(let x=395;x<473;x++){
    const k=(z-top)/spacing*w+(x-left)/spacing,h=Math.round(soil.merageOneGround(x,z,field[k]*.01)*100)
    if(h!==field[k])changed++
    field[k]=h
  }
  assert.ok(changed>300&&changed<900,'lowered posts '+changed)
  const seen={}
  let raised=0
  for(let u=-30;u<33.5;u+=.5)for(let v=-10.4;v<28;v+=.5){
    const [x,z]=at(u,v),floor=soil.merageOneLevel(x,z)
    if(floor===undefined)continue
    seen[floor]=(seen[floor]??0)+1
    if(world.ground(x,z)>floor)raised++
    assert.ok(world.ground(x,z,field)<floor-.004,'soil above the floor at '+[u,v,world.ground(x,z,field).toFixed(3)])
  }
  assert.ok(seen[p.hallGrade]>700&&seen[p.cafeGrade]>250&&seen[p.shopGrade]>80,JSON.stringify(seen))
  assert.ok(raised>500,'the survey no longer covers these floors')
  // Paving measured outside the doors stays above the lowered soil.
  for(const door of doors)assert.ok(world.ground(...at(...step(door,.6)),field)<6.4)
  assert.equal(soil.merageOneGround(500,-90,7.2),7.2)
  assert.equal(soil.merageOneLevel(...at(-20,5)),undefined)
})
test('a visitor can walk from the court through each door and leave by the north passage',()=>{
  for(const door of doors){
    const route=[step(door,4),step(door,1.2),step(door,-1.6),[-4.9,7.4],[-5,1],[-4.6,-9],[-4.5,-12.6]]
    for(const path of [route,route.slice().reverse()]){
      const m=new Motion(world)
      m.immersive=true
      for(let i=1;i<path.length;i++){
        const [x,z]=i===1?at(...path[0]):[m.x,m.z],[u,v]=at(...path[i])
        m.lookAt({x,z},{x:u,z:v})
        const length=Math.hypot(u-x,v-z)
        for(let j=0;j<Math.floor((length/1.68+.065)*60);j++){
          const y=m.y
          m.step({...still(),forward:1},1/60)
          assert.ok(Math.abs(m.y-y)<.2,'sudden level change near '+path[i])
        }
        assert.ok(Math.hypot(m.x-u,m.z-v)<.25,'stopped '+Math.hypot(m.x-u,m.z-v).toFixed(2)+' m before '+path[i].map(x=>x.toFixed(1)))
      }
    }
  }
})
