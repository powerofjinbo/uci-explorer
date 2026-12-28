// Gateway and HIB share the plaza grid. The plaza curtain wall is not
// concentric with HIB, and the lawn is set out from two further centres.
import {gatewayHumanitiesGrid,metric,plan,type XY} from './surveySites'
import {gatewayHumanitiesGroundWalls,hallFace,lobbyFace,lobbySide,loungeFace,coreFace,courtFace,
  terraceFace,north,notch} from './gatewayHumanitiesPlan'
import {humanitiesHallWest} from './humanitiesHallLandscape'
import {fromKrieger,knot,line,mallGrid,polarPoint,type Station,type Well} from './humanitiesMallPlan'

export const hg=(q:XY):XY=>metric(mallGrid,...plan(gatewayHumanitiesGrid,...q))
export const lobby=lobbyFace.map(hg),lounge=loungeFace.map(hg),entry=lobbySide.map(hg)
export const core=coreFace.map(hg),court=courtFace.map(hg),offices=terraceFace.map(hg)
export const recess=hg([notch,north])
export const lecture=hg([hallFace,13.5])
export const southBlock=gatewayHumanitiesGroundWalls[2].map(hg)
export const lowerRing=southBlock.slice(49)
export const streetEnd=southBlock[48]
export const sideOffice=southBlock[47]
// Surveyed upper edge of the bank in front of Humanities Hall. Keep the
// original stations, including the landing of the ramp between the halls.
export const westSeam=humanitiesHallWest.map(([x,y,z])=>knot(fromKrieger([x,z]),y))

export const gatewayTree:Well={u:-46.406,v:22.41,outer:3.372,inner:2.981,top:.258,soil:.176}
export const gatewaySaucers:Well[]=[
  {u:-7.276,v:59.071,outer:3.784,inner:3.147,top:.454,soil:.359},
  {u:-18.845,v:69.213,outer:3.782,inner:3.13,top:.499,soil:.402},
]
export const gatewayWells:Well[]=[
  {u:-13.64,v:55.39,outer:.937,inner:.828,top:.108,soil:.054},
  {u:-28.22,v:63.31,outer:.932,inner:.822,top:.177,soil:.096},
]
export const gatewayBeds=[...gatewaySaucers,...gatewayWells,gatewayTree]
export const undercroft:Station[]=[
  [-65.537,49.736,-.008],[-62.128,48.637,-.053],[-58.195,48.379,-.097],[-55.477,48.733,-.091],
  [-53.837,49.027,-.08],[-51.08,48.563,-.061],[-48.855,47.056,-.058],[-46.178,45.308,-.078],
  [-43.34,44.043,-.092],[-41.526,43.378,-.096],
]

const walkCentre:XY=[-16.132,10.432]
const first=16.655
export const aisleCurve=(r:number)=>{
  const t=Math.asin((first-walkCentre[1])/r)
  return line(180-t*180/Math.PI,124.42,18).map(d=>polarPoint(walkCentre,r,d))
}
export const innerEdge=aisleCurve(38.22)
export const outerEdge=aisleCurve(40.052)
export const lightCentre:XY=[-49.53,40.564]
export const lampSweep=(r:number)=>line(-91.37,8.49,22).map(a=>polarPoint(lightCentre,r,a))
export const seatLine=lampSweep(13.225)
export const plazaBeds=[
  {c:[-50.723,38.344],r:11.192,a:-133.8,b:-109.29},
  {c:[-51.371,39.079],r:9.393,a:-158.5,b:-132.83},
  {c:[-50.087,39.948],r:8.836,a:178.95,b:210.52},
  {c:[-55.128,42.118],r:6.373,a:150.07,b:178.49},
] as {c:XY,r:number,a:number,b:number}[]

export const wallRadius=13.225,wallWidth=.71
export const wallEnds=[-91.37,8.49]
export const arcs=[.143,.164,.181,.226]
export const cap=(angle:number)=>.191+.092*(angle-wallEnds[0])/(wallEnds[1]-wallEnds[0])

// Preserve the low curved walls as walkable seat tops. The short slot
// between adjacent benches is traversable at lawn level.
export function seatHeight(u:number,v:number){
  if(u> -35||u< -63||v<26.8||v>46)return
  const check=(c:XY,r:number,a:number,b:number,half:number)=>{
    const x=u-c[0],z=v-c[1]
    if(Math.abs(Math.hypot(x,z)-r)>half)return
    let t=Math.atan2(z,x)*180/Math.PI
    if(b>180&&t<0)t+=360
    if(t>=a&&t<=b)return t
  }
  const t=check(lightCentre,wallRadius,wallEnds[0],wallEnds[1],wallWidth/2)
  if(t!==undefined)return cap(t)
  for(const [i,{c,r,a,b}] of plazaBeds.entries())if(check(c,r,a,b,.288)!==undefined)return arcs[i]
}
