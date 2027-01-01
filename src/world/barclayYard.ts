import { profile, type CourtGrade } from './highBayGrade'
import {
  boxBack, dockEnd, flyFront, flyWest, north, stageEnd, trellis, trellisEnd, wallNear, westReturn,
} from './barclayPlan'

// Paired light roofs along the west wall are present in the 2026 image,
// absent in 2024 and in the elevation survey. Height follows a standard
// storage unit. The gap between them belongs to the open service court.
export const stores=[-109.87,-100.61],storeLeft=384.419,storeRight=386.854,storeLength=6.058
export const returnWall=388.811
export const truckEnd=415.096
export const accessHeight=profile([
  [-126.81,-4.349],[-121.653,-4.274],[-119.04,-4.239],[-115.771,-4.192],[dockEnd,-4.187],
])
export const westHeight=profile([
  [stageEnd,-3.046],[-92.094,-3.071],[-87.164,-3.002],[-83.141,-3.022],[-78.362,-3.081],
  [-75.291,-3.08],[-71.532,-3.158],[-67.19,-3.24],[-64.081,-3.253],[boxBack,-3.237],
])

function lattice(field:CourtGrade){
  // Low returns through the trellis reveal the paving at the posts and
  // at the doors. Preserve the darker green strips between those walks.
  const stations=[stageEnd,-92.094,trellisEnd,-87.164,-83.141,-78.362,-75.291,
    flyFront,-71.532,-67.19,-65.416,-64.081,boxBack]
  const height=(x:number,z:number)=>westHeight(z)-.005*Math.max(0,x-378.61)
  const pave=(a:number,b:number,z:number,v:number)=>{
    field.pad([a,b],[z,...stations.filter(t=>z<t&&t<v),v],height,'walk',.219)
  }
  const inner=378.63
  pave(trellis,inner,stageEnd,boxBack)
  pave(inner,westReturn,stageEnd,trellisEnd)
  pave(383.258,flyWest,trellisEnd,flyFront)
  pave(381.827,383.258,-75.152,-65.416)
  pave(383.258,wallNear,flyFront,-65.416)
  pave(inner,wallNear,-65.416,boxBack)
  for(const [a,b,z] of [[-87.115,-85.466,383.258],[-77.687,-76.035,383.258],
    [-73.609,-71.938,381.827],[-67.431,-65.768,381.827]])pave(inner,z,a,b)
  // Across the end of the screen the intersecting path turns and climbs
  // round the low office. Take the crossfall out at the last pier.
  const outer=profile([[-65.084,-2.857],[-63.73,-2.82],[-62.368,-2.576],[-61.125,-2.341],[-59.91,-2.274]])
  const bend=profile([[-65.084,-3.217],[-63.73,-3.162],[-62.368,-2.898],[-61.125,-2.368],[-59.91,-2.179]])
  const front=profile([[-65.084,-3.267],[-63.73,-3.234],[-62.368,-3.08]])
  const crossing=(u:number,z:number)=>u<370?outer(z):u<372?bend(z):u<375?front(z):westHeight(z)
  field.pad([369.132,371.327,373.563,trellis],[-65.084,-63.73,boxBack],crossing,'walk',.34)
  field.pad([369.132,371.327],[boxBack,-61.125,-59.91],crossing,'walk',.318)
}

export function servicePaving(field:CourtGrade,west:number){
  lattice(field)
  const edge=profile([[-126.81,-4.178],[-121.653,-4.155],[-119.04,-4.149],[-115.771,-4.119],[dockEnd,-4.102]])
  const grade=(u:number,v:number)=>u>414?edge(v):accessHeight(v)
  field.pad([396.197,404.233,412.982,truckEnd],[-126.81,-121.653,-119.04],grade,'road',.23)
  field.pad([390.414,396.197,404.233,412.982,truckEnd],[-119.04,-115.771,dockEnd],grade,'road',.33)
  field.pad([returnWall,390.414],[dockEnd-.083,dockEnd],()=>-4.187,'road',.38)
  field.pad([returnWall,west],[dockEnd,north],()=>-4.187,'road',.399)
  // This bank climbs alongside the return wall to the hedge above it.
  const garden=profile([[-115.24,-3.85],[-113.059,-3.576],[north,-3.129]])
  const toe=profile([[-115.24,-4.138],[-113.059,-3.898],[north,-3.406]])
  field.pad([385.703,returnWall],[-115.24,-113.059,north],(u,z)=>u<387?garden(z):toe(z),'earth',.266)
}
