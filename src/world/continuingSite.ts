import type {Path,Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {registerTrees} from './registeredTrees'
import {dceGrid,eastLip} from './studentHealthBridgePlan'
import {flight,nearFlightRail,type Flight} from './studentHealthSite'
import {continuingGrid as grid,metric,outlineAt,plan,type XY} from './surveySites'
import {low,terrace,northLanding,stairOpen,stairEdge,southGate,third,shaft,benches,lunches} from './continuingPlan'

// The six shallow front risers span the width of the steps and seat
// wall. Above the 11.17 m shelf the flight narrows to two lanes.
export const frontRise:Flight={
  x:-34.969,z:(3.007+stairEdge)/2,angle:0,steps:6,run:1.866,
  half:(stairEdge-3.007)/2,low,high:11.174,
}
export const northRise:Flight={
  x:-30.844,z:(stairOpen+stairEdge)/2,angle:0,steps:21,run:northLanding+30.844,
  half:(stairEdge-stairOpen)/2,low:frontRise.high,high:terrace,
}
export const frontRails=[3.157,5.827,7.74,11.024,14.301]
export const stairRails=[7.74,11.024,14.301]
export const plaza=new CourtGrade()
const foot=frontRise.x,bend=foot+frontRise.run,turn=northRise.x
const lip=frontRise.high
plaza.pad([-39.44,-37.516,foot],[-17.542,-13,0,3.007,stairEdge],u=>low+.016*(u-foot),'walk',.878)
plaza.pad([foot,bend,turn],[-17.542,3.007],()=>low,'walk',.662)
plaza.slab([[turn,-17.542],[-22.946,-17.542],[-22.946,-13.04],[turn,-13.04]],()=>low,'walk')
plaza.pad([bend,turn],[3.007,stairOpen,stairEdge],()=>lip,'walk',1.244)
flight(plaza,frontRise)
flight(plaza,northRise)
// Below the transparent lobby two metres of false terrain hid the
// foot of the interior staircase. The lobby itself supplies this face.
plaza.pad([turn,-22.927],[-13.04,3.007],()=>low,'step',0)
plaza.pad([turn,northLanding],[3.007,stairOpen],()=>lip,'walk',1.484)
plaza.pad([northLanding,-22.977],[southGate,stairEdge],()=>terrace,'walk',4.444)
plaza.pad([-22.977,-17.97,-10.35,-2.73,4.89,12.51,16.559],[southGate,.03,8.31,stairEdge],
  ()=>terrace,'walk',3.66)
plaza.pad([16.559,29.098],[southGate,.03],()=>terrace,'walk',1.053)

// Fit against the exact existing abutment corners rather than clipping
// the diagonal between the surveyed axes to an approximate rectangle.
const bridge=(x:number,z:number)=>metric(grid,...plan(dceGrid,x,z))
const join=[bridge(46.603,-1.002),bridge(46.603,2.178),bridge(46.637,2.178),
  bridge(46.637,4.685),bridge(46.637,7.341),bridge(46.637,9.293)]
const falls=[14.546,14.546,14.546,14.565,14.597,14.698]
const rim:XY[]=[[northLanding,16.644],[-21.304,16.642],...join,[-11.002,19.827],[12.088,19.827],
  [12.088,22.844],[16.559,22.844]]
const edgeY=[terrace,terrace,...falls,13.652,terrace,terrace,terrace]
for(let j=1;j<rim.length;j++){
  const [a,v]=rim[j-1],[b,w]=rim[j],p=edgeY[j-1],q=edgeY[j]
  if(j===8)continue
  if(j===9){
    const strip=[bridge(46.637,9.293),bridge(45.933,9.293),bridge(45.71,9.293),bridge(44.93,9.293),bridge(eastLip,9.293)]
    const heights=[14.698,14.482,14.414,14.109,13.652]
    let left:XY=[a,stairEdge],top=terrace
    for(let k=0;k<=strip.length;k++){
      const [u,z]=strip[k]??[a,v],h=heights[k]??p
      plaza.patch([left[0],top,left[1]],[u,h,z],[-9.18,terrace,z],[-9.18,terrace,left[1]],'walk')
      left=[u,z];top=h
    }
    plaza.pad([-9.18,b],[stairEdge,w],()=>terrace,'walk',0)
    plaza.side([a,p,v],[-9.18,terrace,w],3.12)
    plaza.side([-9.18,terrace,w],[b,q,w],3.12)
    continue
  }
  plaza.patch([a,terrace,stairEdge],[a,p,v],[b,q,w],[b,terrace,stairEdge],'walk')
  plaza.side([a,p,v],[b,q,w],3.12)
}
const blend=profile([[-39.44,10.12],[foot,10.29],[bend,10.913],[-32.196,10.926],[turn,11.176],
  [-29.81,11.255],[-27.68,12.221],[-26.761,12.261],[-24.84,13.296],[northLanding,13.31]])
const end=bridge(eastLip,-11.875)
const stations=[-39.44,foot,bend,-32.196,turn,-29.81,-27.68,-26.761,-24.84,northLanding]
plaza.run(stations,()=>stairEdge,()=>16.644,(u,v)=>v>16?blend(u):
  u<foot?low+.016*(u-foot):u<bend?low:lip,'walk',false,.91)
plaza.slab([[-34.28,16.644],[bend,16.644],[-32.196,16.644],[-30.516,16.644],bridge(45.933,-10.13),
  bridge(45.933,-11.875),end,[-32.44,19.276]],(u,v)=>v<16.7?blend(u):
    v>18.51?10.835:u> -31?11.278:10.985,'walk',1.498)

// The second entrance opens directly onto the accessible parking aisle.
const southLip=profile([[-16.4,14.135],[-10,14.56],[southGate,terrace],[0,terrace],[12.35,14.95],[23.491,15.25]])
plaza.pad([29.098,30.765,32.24],[-16.4,-10,southGate,0,12.35,23.491],(_,v)=>southLip(v),'walk',.845)
const asphalt=(u:number,v:number)=>southLip(v)-.16*Math.min(1,(u-32.24)/2)+.021*Math.max(0,u-36)
plaza.pad([32.24,33,34.24,37.73,41.08],[-1.657,2,6,10,14.24,17.154],asphalt,'stall',.537)
plaza.pad([32.24,34.24,37.73],[southGate,-1.657],asphalt,'walk',.539)
plaza.pad([37.73,41.08],[southGate,-1.657],asphalt,'stall',.537)
// The return on the east side is a retaining wall. The low ground
// extends to the transverse footway. Two parallel runs of concrete
// turn back at 12.58 m and climb towards the south entrance.
const garden=profile([[-22.946,low],[-17,10.441],[-10.1,10.645],[-5.1,10.964],[.03,11.271],[5.438,11.489]])
plaza.pad([-22.946,-17,-10.1,-5.1,.03,5.438],[-18.873,-16.028],
  (u,v)=>garden(u)+.021*(v+16.028),'earth',.851)
plaza.pad([5.438,7.215],[-21.927,-18.873,-16.028],(_,v)=>11.49+.01*(v+16.028),'walk',.829)
const highWalk=profile([[7.215,12.606],[10.5,12.647],[15.355,13.042],[21.207,13.458],[29.098,14.135]])
plaza.pad([7.215,10.5,15.355,21.207,29.098],[-18.074,-16.028],
  (u,v)=>highWalk(u)+.02*(v+16.028),'walk',1.283)
plaza.slab([[7.215,-18.074],[7.215,-19.273],[10.031,-19.32],[16.672,-22.184],[17.619,-20.321],
  [12.156,-18.074],[10.5,-18.074]],(u,v)=>v> -18.12?highWalk(u)-.041:v> -19.42?12.532:12.218,'walk',1.179)

export const eastRise:Flight={
  x:26.644,z:-20.747,angle:Math.atan2(6.609,3.748),steps:7,run:2.205,
  half:1.182,low:12.917,high:14.006,
}
const eastPoint=(u:number,v:number):XY=>{
  const {x,z,angle}=eastRise,c=Math.cos(angle),s=Math.sin(angle)
  return [x+c*u-s*v,z+s*u+c*v]
}
const {run,half}=eastRise
flight(plaza,eastRise)
plaza.slab([eastPoint(-1.47,-half),eastPoint(-1.47,half),eastPoint(0,half),eastPoint(0,-half)],
  (_,v)=>v> -21.4?eastRise.low:12.851,'walk',.717)
plaza.slab([eastPoint(run,half),eastPoint(run,-half),[29.098,-18.074],[26.504,-18.074]],
  (u,v)=>v> -18.08?highWalk(u)-.041:eastRise.high,'walk',1.143)
const outdoor=courtSurface(plaza,grid,46)
export const continuingLevel=outdoor.level,underContinuing=outdoor.under
export const continuingArrival=plan(grid,-37.46,-4.044)

// A right-angle stair stands above the glazed shaft. Keep this mesh
// out of terrain cutting so a low patch cannot swallow the upper deck.
const [a,b,z,w]=shaft
export const lower:Flight={x:-9.423,z:2.36,angle:Math.PI,steps:7,run:2.207,half:1.814,low:terrace,high:15.901}
export const upper:Flight={x:(a+b)/2,z,angle:Math.PI/2,steps:20,run:6.186,half:(b-a)/2,low:lower.high,high:third}
export const stair=new CourtGrade()
for(const f of [lower,upper])flight(stair,f)
stair.pad([a,b],[.546,z],()=>lower.high,'walk',1.19)
stair.pad([-17.6,a,b],[z+upper.run,w],()=>third,'walk',.532)

export const rails:XY[][]=[
  [[a,.643],[b,.643]],[[a,.643],[a,z]],[[b,4.06],[b,z]],[[a,10.55],[a,10.41]],
  [[b,10.41],[b,w-.064],[-17.6,w-.064]],[[-17.6,10.543],[a,10.543]],
  [[-17.561,10.543],[-17.561,-.254],[12.373,-.254],[12.373,14.776]],
]
export function continuingDeck(x:number,d:number,previous?:number,ceiling=Infinity){
  if(x<715||x>739||d<91||d>131)return
  const [u,v]=metric(grid,x,d)
  let y=stair.level(u,v)
  if(y===undefined&&previous!==undefined&&previous>18.95&&
    (u> -21.08&&u<= -17.58&&v>=-.36&&v<14.67||u> -21.08&&u<16.47&&v>=southGate&&v<=-.18||
    u>12.33&&u<16.47&&v>=-.26&&v<=14.7))y=third
  if(y!==undefined&&y<=ceiling&&(previous===undefined||Math.abs(y-previous)<.512))return y
}
export function continuingObstacle(x:number,d:number,y:number,r:number){
  if(x<712||x>752||d<77||d>140)return false
  const [u,v]=metric(grid,x,d)
  for(const f of [frontRise,northRise])if(u>=f.x-.175-r&&u<=f.x+f.run+.175+r&&
    (f===northRise?stairRails:frontRails).some(t=>Math.abs(v-t)<r+.04))return true
  if(nearFlightRail(eastRise,u,v,r))return true
  if(Math.abs(u-7.215)<.035+r&&v< -16.023+r&&v> -19.273-r)return true
  if(u>northLanding-r&&u<northLanding+r&&v>3-r&&v<stairOpen+r)return true
  if(u>turn-r&&u<northLanding+r&&Math.abs(v-stairEdge)<r+.076)return true
  if(u> -11.061-r&&u<12.17+r&&Math.abs(v-19.64)<r+.147)return true
  if(u>12.43-r&&u<16.529+r&&v>15.174-r)return true
  if(y<16.97&&u> -9&&u<11&&v>1){
    for(const [x,z] of lunches)if(Math.abs(u-x)<r+.868&&Math.abs(v-z)<r+.868)return true
    for(const x of benches)if(Math.abs(u-x)<r+1.065&&Math.abs(v-15.161)<r+1.027)return true
  }
  if(y<18.12&&u>a-r&&u<b+r&&v>.546-r&&v<w+r&&y<(stair.level(u,v)??terrace)-.515)return true
  if(y<18.11&&u> -17.7-r&&u<a+r&&v>10.41-r&&v<w+r)return false
  if(nearFlightRail(lower,u,v,r)||nearFlightRail(upper,u,v,r))return true
  if(y>=15.4)for(const line of rails){
    for(let j=1;j<line.length;j++){
      const [x0,z0]=line[j-1],[x1,z1]=line[j]
      if(u>Math.min(x0,x1)-r-.046&&u<Math.max(x0,x1)+r+.046&&v>Math.min(z0,z1)-r-.046&&v<Math.max(z0,z1)+r+.046)return true
    }
  }
  return false
}
export function continuingSite(trees:Tree[],paths:Path[]){
  // The first three canopy fits came from the north facade. The other
  // five reproduce long, level roof edges on the east and south wings.
  registerTrees(trees,grid,[],[[749,81],[737,80],[728,80],[712,127],[724,127],[751,92],[751,103],[751,119]])
  const route=(id:number,k:Path['k'],w:number,...q:XY[])=>{
    if(!paths.some(p=>p.id===id))paths.push({id,k,w,p:outlineAt(grid,q)})
  }
  // Re-centre the two surveyed links. The former centre line of the
  // return ran inside the east classroom wall for the last half bay.
  for(const path of paths){
    const [u,v]=metric(grid,path.p[0],path.p[1])
    if(path.k==='walk'&&path.p.length===8&&Math.hypot(u-16.855,v+21.451)<.08)
      path.p=outlineAt(grid,[[16.855,-21.451],[10.418,-18.715],[8.221,-18.398],[8.221,-17.161],
        [29.776,-17.161],[29.663,-15.421]])
    if(path.k==='stairs'&&path.p.length===4&&Math.hypot(u-25.915,v+22.03)<.08)
      path.p=outlineAt(grid,[[25.915,-22.03],[28.34,-17.749],[29.776,-17.161],[29.663,-15.421]])
  }
  route(-8091,'walk',2.083,[-38.37,-5],[-34.115,-5])
  route(-8092,'stairs',2.49,[-37.214,9.36],[foot,9.36],[turn,9.36],[northLanding,9.36])
  route(-8093,'walk',2.213,[northLanding,9.36],[-19.81,9.36],[-19.81,15.2],[-19.81,17.881])
  route(-8094,'walk',2.619,[-19.81,9.36],[-19.81,-2.125],[30.67,-2.125],[38.11,-2.125])
}
