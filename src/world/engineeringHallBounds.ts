import type {XY} from './surveySites'
import {base,courtEast,courtNorth,eastFlight,exitStair,greyFace,greyWall,hallShell,notchU,notchV,
  pier,portalSide,service,slotU,slotV,south,southFlight,street,terrace,tower} from './engineeringHallPlan'

// This file is loaded while surveySites is being initialized. Keep it
// independent of the rendering and terrain modules.
const rect=(a:number,v:number,b:number,z:number):XY[]=>[[a,v],[b,v],[b,z],[a,z]]
const e=tower.east+tower.frame,n=tower.north-tower.frame
export const glassBox=rect(tower.west,n,e,tower.south)
export const hallOutline:XY[]=[
  ...hallShell.slice(0,7),[terrace.west,south],[terrace.west,terrace.south],
  [eastFlight.u0,terrace.south],[eastFlight.u0,terrace.edge],[terrace.east,terrace.edge],
  [terrace.east,notchV],[base.front,notchV],[base.front,base.from],[street,base.from],
  ...hallShell.slice(10,13),[e,tower.south],[e,n],[tower.west,n],[tower.west,slotV],[slotU,slotV],
]

// Both glass doors face the forecourt, a little behind the pairs of fins.
const glassWall:XY[]=[[tower.west,n],[e,n]]
for(const [a,b] of [[8.53,6.19],[5.25,2.95]]){
  const back=tower.east+.17,v=tower.south-a,z=tower.south-b
  glassWall.push([e,v],[back,v],[back,z],[e,z])
}
glassWall.push([e,tower.south],[tower.west,tower.south])
const northern:XY[]=[
  ...hallShell.slice(0,5),[courtEast-.3,courtNorth],[3.45,-1.286],[8.814,-5.74],
  [portalSide,-5.74],[portalSide,tower.south],[tower.west,tower.south],
  [tower.west,slotV],[slotU,slotV],
]

// Use the chords of the rendered grey blockwork. The service doors close
// the back of a 620 mm reveal, inset from the front of its curved soffit.
function face(from:number,to:number):XY[]{
  const count=Math.ceil((to-from)/.78)
  return Array.from({length:count+1},(_,i)=>{
    const u=to-(to-from)*i/count
    return [u,greyFace(u)]
  })
}
const {from,to,depth}=service
const yaw=Math.atan2(greyFace(from)-greyFace(to),from-to)
const jamb=(u:number):XY=>[u+depth*Math.sin(yaw),greyFace(u)-depth*Math.cos(yaw)]
const tip=greyWall.end,angle=Math.asin((tip-greyWall.u)/greyWall.r)
const southern:XY[]=[
  [courtEast,5.38],[courtEast,south],[notchU,south],[notchU,notchV],
  [base.front+.03,notchV],[base.front+.03,base.from],[31.86,base.from],
  [31.86,greyFace(31.86)+.4],[tip-greyWall.thickness*Math.sin(angle),greyFace(tip)+greyWall.thickness*Math.cos(angle)],
  ...face(to,tip),jamb(to),jamb(from),...face(greyWall.inner,from),
  [10.427,3.247],[6.89,6.843],[4.7,6.843],[4.7,5.38],
]

const steel=exitStair
export const steelHalf=steel.length/2,steelWidth=steel.width/2,steelInner=steelHalf-2.2,steelOuter=1.9-steelHalf
const c=Math.cos(steel.angle),s=Math.sin(steel.angle)
export const steelPlan=(u:number,v:number):XY=>[steel.u+c*u-s*v,steel.v+s*u+c*v]
export const steelLocal=(u:number,v:number):XY=>[(u-steel.u)*c+(v-steel.v)*s,(v-steel.v)*c-(u-steel.u)*s]
function rail(a:number,v:number,b:number,z:number){
  return rect(a,v,b,z).map(([x,q])=>steelPlan(x,q))
}
const l=steelHalf,w=steelWidth
const steelRails=[
  rail(-l,-w,-l+.117,w),rail(-l,-w,l,-w+.116),rail(-l,w-.12,steelInner,w),
  rail(steelOuter,-.177,steelInner,.177),rail(l-.149,-w,l,w),
  rail(steelInner-.085,w-.176,steelInner+.085,w),
]

// The solid stair cheeks, edge rails and pergola posts form the boundary.
// The landings and the middle of each flight remain accessible.
const east=eastFlight,flight=southFlight
const guards=[
  rect(terrace.east-.134,notchV,terrace.east,terrace.edge),
  rect(east.u1-.123,east.from,east.u1,east.to),
  rect(east.u0-.17,east.from,east.u0+.123,terrace.south),
  rect(east.u1-.112,east.from,terrace.east,east.from+.085),
  rect(terrace.west,terrace.south-.131,east.u0-.08,terrace.south),
  rect(flight.to,flight.v0,flight.from,flight.v0+.121),rect(flight.to,flight.v1-.121,flight.from,flight.v1),
  rect(20.006,35.48,20.383,35.605),rect(20.006,37.53,20.383,37.671),
  ...[32.7,35.35,37.85].map(v=>rect(32.045,v-.196,32.155,v+.196)),
  ...[-22.927,-14.846].map(x=>rect(x-.065,5.801,x+.065,5.943)),
  rect(32.38,.654,33.026,29.885),rect(34.403,.55,36.474,30.327),
  ...[[1.421,3.017],[10.713,12.637],[20.123,21.813]].map(([a,b])=>rect(36.537,a-.29,36.61,b+.29)),
  rect(29.653,-9.061,31.117,-8.327),

]
export const hallGroundWalls:XY[][]=[northern,southern,glassWall,
  rect(pier.u0-.05,pier.v0-.01,pier.u1+.01,pier.v1+.05),...guards,...steelRails]
