import {GradeField} from './studentGradeField'
import {metric,educationAGrid,type XY} from './surveySites'
import {aAngle,aCentre,bPass,offset,rectangle,upperFloor,westAngle,westCentre} from './undergradPlan'

// A dogleg stair between the two buildings changes bearing halfway up.
// Keep this separate from the earthwork, since a second path passes
// underneath the landing at a different elevation.
const origin=offset(0,0,-aAngle)(westCentre[0]-aCentre[0],westCentre[1]-aCentre[1])
export const toA=offset(...origin,westAngle-aAngle)
const fixed=(u:number,v:number):XY=>[u,v]
export const turnLevel=13.742
const inner=toA(-1.08,-12.238),outer=toA(-1.08,-10.646)
export const lowerFlight={
  foot:1.836,end:-1.08,inside:-12.238,outside:-10.646,lo:bPass,hi:turnLevel,count:10,map:toA,
}
export const upperFlight={
  foot:inner[0],end:-4.547,inside:6.947,outside:inner[1],lo:turnLevel,hi:upperFloor,count:11,map:fixed,
}
export const stairs=[lowerFlight,upperFlight]
export const turnDeck:XY[]=[[-9.932,9.024],[-8.938,upperFlight.inside],
  [inner[0],upperFlight.inside],inner,outer]
export const entryDeck:XY[]=[
  [upperFlight.end,upperFlight.inside],[-3.328,upperFlight.inside],[-3.328,3.772],
  [-1.241,3.772],[-1.241,10.962],[upperFlight.end,10.962],
]
export const railRuns:[XY,XY,number,number][]=[]
const field=new GradeField()
field.polygon(turnDeck,()=>turnLevel,'stone')
field.polygon(entryDeck,()=>upperFloor,'walk')
for(const flight of stairs){
  const {foot,end,inside,outside,lo,hi,count,map}=flight
  const step=(end-foot)/count
  for(let j=0;j<count;j++){
    const q=rectangle(foot+j*step,foot+(j+1)*step,inside,outside)
    field.polygon(q.map(([u,v])=>map(u,v)),()=>lo+(hi-lo)*(j+1)/count,'stone')
  }
  for(const v of [inside,outside])railRuns.push([map(foot,v),map(end,v),lo,hi])
}
function levelRail(a:XY,b:XY,y:number){railRuns.push([a,b,y,y])}
levelRail(turnDeck[2],turnDeck[1],turnLevel)
levelRail(turnDeck[1],turnDeck[0],turnLevel)
levelRail(turnDeck[0],outer,turnLevel)
levelRail(entryDeck[0],entryDeck[1],upperFloor)
levelRail(entryDeck[1],entryDeck[2],upperFloor)
levelRail(entryDeck[4],entryDeck[5],upperFloor)
levelRail(entryDeck[5],[upperFlight.end,upperFlight.outside],upperFloor)
function near(x:number,z:number){
  return Math.abs(x-educationAGrid.x)<16&&Math.abs(z-educationAGrid.z)<16
}
export function educationLanding(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const h=field.level(...metric(educationAGrid,x,z))
  if(h!==undefined&&h<=ceiling&&(previous===undefined||previous+.46>=h))return h
}
export function educationObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [u,v]=metric(educationAGrid,x,z)
  const level=field.level(u,v)
  if(level!==undefined&&level>y+.47&&level<y+2.105)return true
  for(const [[a,b],[c,d],lo,hi] of railRuns){
    const dx=c-a,dz=d-b
    const t=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
    const h=lo+t*(hi-lo)
    if(y<h-1.873||y>h+1.08)continue
    if((u-a-t*dx)**2+(v-b-t*dz)**2<(r+.036)**2)return true
  }
  return false
}
