import {ehGrid,metric} from './surveySites'
import type {Grade} from './terraces'

export const eastRise:Grade[]=[
  [1.421,3.017,10.493,11.165,5,3.31],
  [10.713,12.637,11.246,11.969,5,3.31],
  [20.123,21.813,12.079,12.684,4,3.31],
]
export const ehWalk=37.008
export const opening=[-17.036,25.575] as const
export const bowlFloor=12.831
export const plazaY=10.403
export const arcX=2.682,arcZ=2.443,arcLow=10.889,arcHigh=12.724
export const startArc=6.367,endArc=10.693,arcSteps=12
export const a0=1.591,a1=2.726

export function inHall(x:number,z:number) {
  return x>86&&x<207&&z>202&&z<311
}
export function eastWalk(v:number){
  let start=0,y=10.472
  for(const [a,b,lo,hi,n] of eastRise){
    if(v<a)return y+(lo-y)*(v-start)/(a-start)
    if(v<=b)return lo+(hi-lo)*Math.ceil(n*(v-a)/(b-a))/n
    start=b;y=hi
  }
  return 12.684+.0079*(v-21.813)
}
export function entrance(u:number){
  return plazaY+.482*Math.min(1,Math.max(0,(19.371-u)/16.471))
}
export function arcLevel(d:number){
  const i=Math.min(arcSteps,Math.max(0,Math.ceil((d-startArc)*arcSteps/(endArc-startArc))))
  return arcLow+(arcHigh-arcLow)*i/arcSteps
}
// Around the outdoor classroom the south walk sits about 1.4 m
// above the north walk. Heights sample bare-earth returns immediately
// outside the retaining wall. Angles start at the east canopy pier.
const heights=[
  13.249,13.437,13.597,13.697,13.743,13.794,13.839,13.904,
  13.955,14.006,13.995,13.987,13.572,12.633,12.566,12.565,
  12.583,12.627,12.675,12.726,12.751,12.805,12.934,13.089,
]
export const westFlight:Grade=[23.876,27.234,12.591,13.977,9,4.029]
export const westCenter=-30.386
export const bowlRise=1.139
export const bowlSteps=7
export const pavingRadius=14.461
export function apron(t:number,r:number){
  const angle=(t<0?t+Math.PI*2:t)*(12/Math.PI)
  const k=Math.floor(angle)%24
  let y=heights[k]+(heights[(k+1)%24]-heights[k])*(angle-Math.floor(angle))
  // The only sharp change in the section is at the flight on the west.
  if(t<-.695&&t> -1.144)y=bowlFloor-.013
  if(t>1.862&&t<2.321)y=bowlFloor+bowlRise
  const v=opening[1]+r*Math.sin(t)
  if(Math.cos(t)<-.94){
    const grade=Math.max(0,Math.min(1,(v-23.876)/3.358))
    return westFlight[2]+(westFlight[3]-westFlight[2])*grade
  }
  const grade=Math.min(1,Math.max(0,(r-9.535)/4.92))
  return y+grade*(t<0?-.048:-.017)
}
function westLanding(u:number,v:number){
  const [from,to,low,high,n,half]=westFlight
  if(Math.abs(u-westCenter)>half||v<from-.332||v>to+.483)return
  return low+(high-low)*Math.min(n,Math.max(0,Math.ceil(n*(v-from)/(to-from))))/n
}
export const northWall=(u:number)=>Math.min(6.551,Math.max(2.628,arcZ+(arcX-u)*.4422))
export const northGrade=(u:number)=>arcLow+Math.max(0,1.175-u)*.0633
export function ehTop(u:number,v:number){
  if(u>=17.932&&u<40.32&&v>=-22.634&&v<=.126)return plazaY
  if(u>=1.12&&u<=17.932&&v>=-9.952&&v<=6.86)return entrance(u)
  if(u>ehWalk-3.318&&u<ehWalk+3.318&&v>.125&&v<34.196)return eastWalk(v)
  const dx=u-arcX,dz=v-arcZ
  if(dx<0&&dx> -12&&dz>0&&dz<=11.351){
    const theta=Math.atan2(dz,dx)
    if(theta>=a0&&theta<=a1)return arcLevel(Math.hypot(dx,dz))
  }
  if(u>=-24.048&&u<1.12&&v>1.606&&v<northWall(u))return northGrade(u)
  const west=westLanding(u,v)
  if(west!==undefined)return west
  const x=u-opening[0],z=v-opening[1],r=Math.hypot(x,z)
  if(r<pavingRadius){
    const t=Math.atan2(z,x)
    if(r>=6.847&&r<=9.59&&t>1.881&&t<2.298)
      return bowlFloor+bowlRise*Math.ceil(bowlSteps*(r-6.847)/2.751)/bowlSteps
    if(r<9.475)return bowlFloor
    return apron(t,r)
  }
}
export function ehGround(x:number,z:number,y:number){
  const [u,v]=metric(ehGrid,x,z)
  if(u>=7.791&&u<=20.226&&v>=-22.527&&v<=-9.236)y=Math.min(y,10.252)
  if(u>=17.09&&u<41.192&&v>=-23.262&&v<1.256)y=Math.min(y,10.289)
  if(u>=.41&&u<=18.782&&v>=-10.94&&v<7.639)y=Math.min(y,entrance(u+.922)-.092)
  if(u>ehWalk-4.682&&u<ehWalk+4.357&&v>-.296&&v<34.757)y=Math.min(y,eastWalk(v-1.347)-.117)
  const dx=u-arcX,dz=v-arcZ
  if(dx<1&&dx> -12&&dz>=-.556&&dz<12.406&&Math.atan2(dz,dx)<a1+.146)y=Math.min(y,arcLevel(Math.hypot(dx,dz)-1.225)-.158)
  const px=u-opening[0],pz=v-opening[1],r=Math.hypot(px,pz)
  if(r<9.695)y=Math.min(y,bowlFloor-.231)
  else if(r<pavingRadius+1.358){
    const floor=apron(Math.atan2(pz,px),r)
    if(r<pavingRadius-.865)y=Math.min(y,floor-.135)
    else if(r<pavingRadius+.326)y=floor-.04
    else y+=(floor-y)*(pavingRadius+1.358-r)*.885
  }
  if(u>=-24.109&&u<1.633&&v>1.109&&v<northWall(u)+.591)y=Math.min(y,northGrade(u+.611)-.089)
  if(Math.abs(u-westCenter)<westFlight[5]+.207&&v>21.391&&v<30.228){
    const ground=v>27.247?westFlight[3]:westFlight[2]
    if(v<=23.881||v>=27.223)y=ground-.074
  }
  if(Math.abs(u-westCenter)<westFlight[5]+.596&&v>westFlight[0]-.49&&v<westFlight[1]+.722){
    const h=westLanding(westCenter,Math.max(westFlight[0],v-1.101))!
    y=Math.min(y,h-.171)
  }
  return y
}

