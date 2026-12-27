import type {XY} from './surveySites'
import {rect} from './plazaPlan'

// The long terrace starts on the centreline of the anteater canopy. +u
// heads towards Ring Mall. Its orthogonal wing is on the +v side of the
// terrace. Heights are relative to the campus vertical datum, in metres.
export const terraceY=-.524, westY=-6.618
export const southLow=-.619, second=4.113, third=8.631
export const left=15.868,right=78.147,rear=42.523
export const firstBay=29.365,lastBay=64.686,mid=47.02
export const offsetA=38.478,offsetB=55.526
export const near=7.136,set=10.054,deep=11.062
export const roofCoping=13.712,shadeY=11.98
export const terraceIntervals=[
  [left,firstBay,near],[firstBay,offsetA,set],[offsetA,offsetB,deep],
  [offsetB,lastBay,set],[lastBay,right,near]
] as const
export const frontEdge:XY[]=terraceIntervals.flatMap(([a,b,z]):XY[]=>[[a,z],[b,z]])
export const officePlan:XY[]=[...frontEdge,[right,rear],[left,rear]]
export const southTower=rect(9.425,36.782,13.679,44.354)
// The lower three arches on Ring Mall follow a curved eave. The small
// return at the west end is on the 45 degree grid of the open stair.
const arcX=94.62,arcZ=5.9,r=14
export const ringArc=(t:number):XY=>{
  const a=.08841+t*.70353
  return [arcX-r*Math.cos(a),arcZ+r*Math.sin(a)]
}
export const ringStair:XY[]=[[81.572,19.762],[87.652,13.682],[90.851,16.881],[84.771,22.961]]
export const ringEdge=Array.from({length:10},(_,i)=>ringArc(i/9))
export const ringLanding:XY[]=[[right,near],...ringEdge,[81.573,19.762],[83.178,21.367],[right,26.545]]
export const southWalls:XY[][]=[
  [[left,10.16],[firstBay,10.16],[firstBay,12.79],[offsetA,12.79],
   [offsetA,deep],[offsetB,deep],[offsetB,12.79],[lastBay,12.79],
   [lastBay,10.16],[right,10.16],[right,rear],[left,rear]],
  southTower,ringStair,rect(13.61,23.431,left,38.943),
]

export const southOutline:XY[]=[
  ...frontEdge,...ringEdge,...ringStair.slice(1),[83.178,21.367],[right,26.545],
  [right,rear],[left,rear],[left,42.198],[13.679,42.198],[13.679,44.354],
  [9.425,44.354],[9.425,36.782],[13.679,36.782],[13.679,23.431],[left,23.431]
]
// Central rooftop enclosures. The screens and the two cooler banks are
// separate structures. A narrow outdoor channel runs between them.
export const enclosure=[21.996,72.032,15.554,24.763] as const
export const banks=[[27.12,39.96],[54.118,67.328]] as const
export const bankTop=16.658,screenTop=16.484
export const solarRows=Array.from({length:26},(_,i)=>19.658+2.15561*i).filter((_,i)=>i!==18)
export const solarFront=28.351,solarBack=39.533
export const solarY=(delta:number,v:number)=>
  13.96685-.34625*(delta-.822)-.02081*(v-34)
export const crest=22.2551
export const southMembrane=(v:number)=>
  13.54497+.0263*Math.min(0,v-crest)-.018161*Math.max(0,v-crest)
