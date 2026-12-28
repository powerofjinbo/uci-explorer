import {axis,metric} from './surveySites'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {studySlope} from './libraryPlan'
import type {Finish,Ground} from './studentGradeField'

// Same datum as Gateway Plaza. The survey's long direction u points
// towards the flagpoles. v increases from Gateway Study Center to Langson.
export const gatewayAngle=Math.atan2(-.8009,.5988)
export const gatewayGrid=axis(-1.5*Math.sin(gatewayAngle),1.5*Math.cos(gatewayAngle),gatewayAngle)
export const gatewayPaving=new CourtGrade()
const field=gatewayPaving
const pad=(xs:number[],zs:number[],h:Ground,m:Finish='walk')=>field.pad(xs,zs,h,m,0)
const mix=(a:number,b:number,x:number,l:number,r:number)=>a+(b-a)*(x-l)/(r-l)
const upper=227.5
export const lower=234.5,edge=253.4,stairSide=-8.009
export const upperStep=-14.865
export const lowDeck=(u:number)=>mix(2.8,3.02,u,lower,273.9)

// The high landing and the long ramp form a separate route beside the
// planted bank. Laser fit on 71 inliers, 2.491 + .0807*(v+39.35).
// The change of slope at the gutter is part of the walk, not a riser.
export const ramp={west:232.31,east:234.655,toe:-39.54,head:-17.9,y0:2.476,y1:4.222}
const {west,east,toe,head,y0,y1}=ramp
export const rampY=(v:number)=>mix(y0,y1,Math.min(head,Math.max(toe,v)),toe,head)
pad([west,east],[toe,-34.36,-28.4,-23.34,head],(_,v)=>rampY(v))
const turnY=profile([[upper,4.3],[229.4,4.29],[231.3,4.275],[west,4.254],[east,4.25]])
const highY=profile([[upper,4.3],[229.4,4.334],[231.3,4.261],[west,y1],[east,y1]])
pad([upper,229.4,231.3,west,east],[head,upperStep],
  (u,v)=>mix(highY(u),turnY(u),v,head,upperStep),'stone')

// A second, shorter return rises to the study hall gallery. Both ends
// of the study hall slab use its own plan dimensions and elevation.
const {v0,v1,end,low}=studySlope
const rise=profile([[v0,low],[v1,low],[-22.1,4.591],[-20.02,4.475],[head,4.334]])
export function branchY(u:number,v:number){
  const pivot=mix(highY(u),rise(-20.02)-.03*(u-229.4),v,head,-20.02)
  if(v>=-20.02)return pivot
  const cross=Math.max(0,u-end)*.031
  return rise(v)-cross
}
pad([end,229.4,231.06,west],[v0,v1,-22.1,-20.02,head],branchY)
pad([upper,end],[v1,-22.1,-20.02,head],branchY)
const back=profile([[-30.1,4.508],[-27.75,4.509],[v0,4.603]])
pad([end,231.06,west],[-30.1,-27.75,v0],(u,v)=>v===v0?branchY(u,v):back(v),'earth')
pad([upper,230.9,west],[toe,-37.7,-35.2,-31.52,-30.1],
  (u,v)=>2.73+Math.min(.2,(v-toe)*.115)-.024*(u-upper),'earth')

// Earth on either side of the high study hall ramp is retained above the
// lane. Its separate cross slopes meet both the ramp parapets and outer
// walls. Leaving the old relief here exposed a 1.6 m drop at the return.
const gallery=[213.785,216,219.4,222.27,224.37,226.26,upper]
const gradeAtPlaza=(u:number)=>mix(4.36,4.3,u,185.7,upper)
const northGarden=profile([[213.785,4.841],[216,4.898],[219.4,4.75],[222.27,4.793],
  [224.37,4.714],[226.26,4.64],[upper,4.58]])
const nearPlaza=(u:number,v:number)=>{
  const above=gradeAtPlaza(u)+.042
  if(u===upper)return v>head?gradeAtPlaza(u):branchY(u,v)
  return mix(above,northGarden(u),v,-17.7,v1)
}
pad(gallery,[v1,-22.1,-20.02,head,-17.7],nearPlaza,'earth')
const gardenSection=profile([[studySlope.start,4.825],[216,4.938],[219.4,4.963],[222.27,4.988],
  [224.37,4.82],[226.26,4.76],[upper,4.629],[end,low]])
pad([...gallery,end],[-30.1,-29.13,-27.75,v0],(u,v)=>{
  if(u===end)return v===v0?low:back(v)
  const lip=4.55-(u-studySlope.start)*.005
  const t=Math.min(1,(v+30.1)/3.89)
  return lip+t*(gardenSection(u)-lip)
},'earth')
const laneY=profile([[210.7,1.936],[214,1.889],[217.5,1.825],[220.6,1.746],
  [224,1.822],[225.18,1.921],[upper,2.026]])
const lane=[210.7,214,217.5,220.6,224,224.43]
const serviceY=(u:number,v:number)=>{
  if(v<=toe)return laneY(u)+(v< -42.65?-.018:0)
  return laneY(u)+(v-toe)*.01
}
pad(lane,[-44.19,-42.65,-40.95,toe,-36.04,-32.83,-30.1],serviceY,'walk')
pad([224.43,225.18,upper],[-44.19,-42.65,-40.95,toe],serviceY,'walk')
pad([224.43,225.18,upper],[toe,-37.7,-35.2,-31.52,-30.1],
  (u,v)=>2.73+Math.min(.2,(v-toe)*.115)+.024*(u-upper),'earth')

// The two old mirror-image planting boxes used to occupy the landing.
// Across the approach a retaining cheek follows the long bank. The
// planting falls to the elevation of the foot of the stairs at Ring Mall.
const shelf=profile([[upper,4.48],[229.1,4.556],[233.31,4.486],[east,4.46]])
pad([upper,229.1,233.31,east],[upperStep,-12.74,stairSide],(u,v)=>shelf(u)-.012*(v+11.9),'earth')
const cover=profile([[toe,2.59],[-37.26,3.14],[-35.58,3.904],[-33.33,4.164],[-29.9,4.268],[-26.4,4.23],
  [-20.48,4.231],[head,4.276],[upperStep,4.34],[-12.62,4.178],[-10,3.552],[stairSide,2.93]])
const ridge=profile([[toe,2.794],[-37.26,3.392],[-35.58,3.84],[-33.33,4.235],[-29.9,4.327],[-26.4,4.18],
  [-20.48,4.197],[head,4.249],[upperStep,4.239],[-12.62,4.144],[-10,3.294],[stairSide,2.9]])
const bank=profile([[toe,2.624],[-37.26,3.19],[-35.58,3.61],[-33.33,3.96],[-29.9,3.612],[-26.4,3.105],
  [-20.48,3.275],[head,3.325],[upperStep,3.287],[-12.62,3.366],[-10,3.158],[stairSide,2.925]])
export const flank=[toe,-37.26,-35.58,-33.33,-29.9,-26.4,-24.5,-20.48,head,upperStep,-12.62,-10,stairSide]
const foot=profile([[toe,2.77],[-37.26,3.078],[-35.58,3.115],[-33.33,3.035],[-29.9,2.811],[-26.4,2.524],[-24.5,2.486],
 [-20.48,2.548],[head,2.599],[upperStep,2.619],[-12.62,2.653],[-10,2.708],[stairSide,2.75]])
export const lip=241.81
const footY=(v:number)=>foot(v)+.068
const overrun=profile([[toe,2.864],[-37.26,2.904],[-34.6,2.864],[-30,2.728],[-26.4,2.608],
 [-24.5,2.574],[-20.48,2.648],[head,2.667],[upperStep,2.712],[-10,2.751],[stairSide,2.785]])
const m=237.085,n=240
pad([east,m,n,lip],flank,(u,v)=>u===east?cover(v):u===m?ridge(v):u===n?bank(v):footY(v),'earth')
pad([lip,243.51,246.36,249,edge],flank,(u,v)=>{
  if(v===stairSide)return lowDeck(u)
  if(u<=243.51)return foot(v)
  if(u===246.36)return (foot(v)+overrun(v))*.5
  if(u===249)return overrun(v)
  return v>=-24.5?lowDeck(u):mix(2.964,lowDeck(u),v,toe,-24.5)
},'road')

// Low walk across the mouth of the ramp to the flagpole approach.
const path=profile([[upper,2.026],[230,2.253],[west,2.46],[east,2.526],[237,2.552],[240,2.671],
  [lip,2.736],[245.18,2.84],[248.56,2.863],[edge,2.964]])
const approach=[upper,230,west,east,237,240,lip,245.18,248.56,edge]
pad(approach,[-44.19,-42.65,-40.95,toe],(u,v)=>{
  if(v===toe&&u>=west&&u<=east)return y0
  if(v===toe&&u>east&&u<lip)return mix(y0,foot(v),u,east,lip)
  if(v===toe&&u>=lip)return u<245?foot(v):u<edge?overrun(v):2.964
  return path(u)+(v< -42.65?-.018:0)
},'walk')

const exposed=courtSurface(field,gatewayGrid,270)
const nearby=(x:number,z:number)=>x>85&&x<154&&z> -234&&z< -166
export const underGatewayRamp=(x:number,z:number,raw:number)=>nearby(x,z)?exposed.under(x,z,raw):raw
export const gatewayRampLevel=(x:number,z:number)=>nearby(x,z)?exposed.level(x,z):undefined
export function gatewayRampObstacle(x:number,z:number,r=.24){
  if(!nearby(x,z))return false
  const [u,v]=metric(gatewayGrid,x,z)
  if(u>=studySlope.start-r&&u<upper+r&&v>v1-r&&v< -17.7+r)return true
  if(u>studySlope.start-r&&u<west&&v> -30.1-r&&v<v0+r)return true
  if(u>=224.43-r&&u<=west&&v>toe-r&&v<=-30.1)return true
  if(v>toe-r&&v<head+r){
    if(Math.abs(u-west)<r+.121||Math.abs(u-east)<r+.121)return true
    if(u>east&&u<lip+r&&v>toe+.17)return true
  }
  if(v>=head&&v<upperStep+r&&u>east-r&&u<lip+r)return true
  if(v>=upperStep-r&&v<stairSide+.075+r&&u>upper-r&&u<lip+r)return true
  if(v<=v0+.055+r&&v>=v0-r-.13&&u>end-r&&u<west)return true
  return u>studySlope.start&&u<end&&(Math.abs(v-v1)<r+.044||Math.abs(v-v0)<r+.044)
}
