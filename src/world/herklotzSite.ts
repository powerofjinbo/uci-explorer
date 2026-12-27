import {bonneyGrid,scienceGrid,plan,metric,type XY} from './surveySites'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {east,lobby} from './bonneyPlan'
import {nose} from './sciencePlan'
import {northLimit,stoa} from './scienceSite'

// Southern approach to the Bonney reading room, between the Herklotz
// sign wall and the laboratory annex. The north and south approaches
// enter opposite ends of the same skylit passage.
const f=new CourtGrade()
export const entrance=f
const a=east,b=28.33,clamp=(t:number)=>Math.max(0,Math.min(t,1))
const mix=(p:number,q:number,t:number)=>p+(q-p)*clamp(t)
const sc=(u:number,v:number)=>metric(scienceGrid,...plan(bonneyGrid,u,v))
const [u0,v0]=sc(0,0),d=Math.sin(bonneyGrid.angle-scienceGrid.angle)
const c=Math.cos(bonneyGrid.angle-scienceGrid.angle)
export const join=(u:number)=>(northLimit-v0-d*u)/c
const atMall=(u:number)=>stoa(u0+c*u-d*join(u),northLimit)
// The walking surface dips across the east lawn before climbing back
// to the Science Library. Keep the stations either side of that swale.
const north=profile([[a,3.982],[8.28,3.994],[11.2,3.931],[16.14,3.866],[21.01,3.84],[b,3.965]])
const ditch=profile([[a,3.992],[7.55,3.975],[10.29,3.96],[14.01,3.936],[17.01,3.763],
  [19.932,3.692],[22.1,3.706],[24.856,3.824],[b,4.012]])
const walk=profile([[a,4.042],[7.866,4.004],[13.981,3.981],[18.26,3.856],[21.687,3.8],[b,4.068]])
const rise=profile([[a,4.028],[8.315,4.002],[14.23,4.122],[20.169,4.044],[22.2,4.058],[b,4.481]])
const lip=profile([[a,4.121],[11,4.267],[14.166,4.271],[19.613,4.36],[24.56,4.497],[b,4.835]])
export function entryGrade(u:number,v:number){
  if(v<22.29)return mix(4.008,north(u),(v-lobby.front)/5.21)
  if(v<27.59)return mix(north(u),ditch(u),(v-22.29)/5.3)
  if(v<30.206)return mix(ditch(u),walk(u),(v-27.59)/2.616)
  if(v<33.812)return mix(walk(u),rise(u),(v-30.206)/3.606)
  if(v<35.84)return mix(rise(u),lip(u),(v-33.812)/2.028)
  return mix(lip(u),atMall(u),(v-35.84)/(join(u)-35.84))
}

const side=6.466,elbow=8.393,inner=10.547,turn=12.908
const entry=14.666,breaks=[a,side,elbow,inner,10.93,12.77,turn,entry,17.32,19.87,22.365,24.76,26.328,b]
const lane=27.998,corner=30.206
// The library sidewalk starts just beyond the line of the sign wall.
// Carry it back to the projecting corner using its actual rotated edge.
const atNose=(v:number)=>(nose-u0+d*v)/c
const [uEnd,vEnd]=metric(bonneyGrid,...plan(scienceGrid,nose,northLimit))
const turnEnd=39.41
const tail=(u:number,v:number)=>stoa(...sc(u,v))
f.polygon([[a,join(a)],[uEnd,vEnd],[atNose(turnEnd),turnEnd],[a,turnEnd]],tail,'walk')
f.skirt([[a,turnEnd],[atNose(turnEnd),turnEnd]],tail,.35)
const northRows=[lobby.front,18.38,20.45,22.29]
f.pad([a,side,elbow,inner,10.93],northRows,entryGrade,'walk',0)
f.polygon([[10.93,20.45],[12.77,22.29],[10.93,22.29]],entryGrade,'walk')
const rows=[22.29,22.795,24.47,26.473,27.59,lane,corner,31.244,32.812,33.812,35.84,37.19,38.63]

const finish=(u:number,v:number)=>{
  if(v<lane){
    if(u<elbow)return 'earth'
    if(u>inner&&v>22.795&&v<26.473)return 'earth'
    if(u>13.8)return 'step'
    return 'walk'
  }
  if(v<corner)return u<side?'earth':u<=entry?'walk':'step'
  if(u<elbow)return 'earth'
  if(u>=turn&&u<entry)return 'walk'
  return 'step'
}
// A single mesh with a shared edge at every transition: no lawn or
// path is painted through a root collar or across the entrance glass.
for(let j=1;j<rows.length;j++)for(let i=1;i<breaks.length;i++){
  const x=breaks[i-1],y=breaks[i],p=rows[j-1],q=rows[j]
  const face=finish((x+y)*.5,(p+q)*.5)
  const point=(u:number,v:number):[number,number,number]=>{
    if(v===38.63)v=join(u)
    return [u,entryGrade(u,v),v]
  }
  f.patch(point(x,p),point(y,p),point(y,q),point(x,q),face)
}
f.skirt(rows.map(v=>[b,Math.min(v,join(b))]),entryGrade,.75,'earth')

export const entryBeds:XY[][]=[[[a,22.29],[elbow,22.29],[elbow,lane],[side,lane],[side,corner],[a,corner]],
  [[a,corner],[elbow,corner],[elbow,37.88],[a,37.88]],
  [[inner,22.795],[b,22.795],[b,26.473],[inner,26.473]]]

export const {level:herklotzLevel,under:underHerklotz}=courtSurface(f,bonneyGrid,43)
