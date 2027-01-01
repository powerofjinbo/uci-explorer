import {CourtGrade,courtSurface} from './highBayGrade'
import type {XYZ} from './mesh'
import {mpsGrid,plan,type XY} from './surveySites'

// The walk to MOB runs along the upper lip of a tapered retaining wall.
// It is still level where the lane at the booth is 1.6 m lower. At the
// corner by Mesa Road it turns and descends beside a separate guard.
export const officeWalk=new CourtGrade()
export const mobArrival=plan(mpsGrid,73.694,-13.881)
const y=-7.035
const outer:XY[]=[
  [69.747,-17.41],[71.634,-17.923],[73.61,-18.745],[76.724,-19.654],[79.649,-20.381],
  [82.773,-20.786],[85.107,-20.853],[87.419,-20.61],[89.987,-19.92],
  [92.275,-18.994],[93.623,-18.328],
]
const inside:XY[]=[
  [89.446,-18.543],[87.19,-19.159],[85.13,-19.413],[82.89,-19.407],
  [79.94,-19.053],[77.411,-18.423],[75.817,-17.909],
  [76.938,-13.18],[72.119,-11.706],[71.531,-13.518],[73.881,-14.361],
  [73.382,-16.251],[72.095,-15.998],
]
const origin:XY=[100.352,6.433],s=Math.sin(-.61192),c=Math.cos(-.61192)
const point=(u:number,v:number):XY=>[origin[0]+u*c-v*s,origin[1]+u*s+v*c]
const grade=(t:number)=>y-.061*Math.max(t,0)
const slope=(t:number,v:number):XYZ=>{
  const [x,z]=point(t,v)
  return [x,grade(t),z]
}
officeWalk.slab([...outer,[94.412,-17.812],[97.148,-7.413],point(.052,.513),point(-3.488,.513),
  [93.683,-7.167],[91.422,-14.686],[89.657,-16.713],...inside],()=>y,'walk',.71)
const ramp=[-3.488,0,2.378,4.776,6.563,8.445,10.193]
for(let i=1;i<ramp.length;i++){
  const a=ramp[i-1],b=ramp[i]
  officeWalk.patch(slope(a,.513),slope(a,2.117),slope(b,2.117),slope(b,.513),'walk')
  officeWalk.side(slope(a,.513),slope(b,.513),.618)
  officeWalk.side(slope(b,2.117),slope(a,2.117),.353)
}
export const officeGuard:XYZ[][]=[
  [...outer,[95.643,-16.876],[97.287,-15.631]].map(([x,z])=>[x,y,z]),
  ramp.slice(1,-2).map(t=>slope(t,.551)),
]
export function officeBarrier(u:number,v:number,r:number){
  if(u<70||u>108||v< -22||v>9)return false
  for(const line of officeGuard)for(let i=1;i<line.length;i++){
    const [x,,z]=line[i-1],[a,,b]=line[i],d=a-x,e=b-z
    const t=Math.max(0,Math.min(1,((u-x)*d+(v-z)*e)/(d*d+e*e)))
    if((u-x-t*d)**2+(v-z-t*e)**2<(r+.117)**2)return true
  }
  return false
}
const cover=courtSurface(officeWalk,mpsGrid,116)
export const officeLevel=cover.level
export const underOffice=cover.under
