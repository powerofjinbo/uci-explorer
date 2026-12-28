import {profile} from './highBayGrade'
import {between,cuts,fall,plaza,southJoin} from './beallGrade'
import type {XY} from './surveySites'

// Alternating retaining walls taper into the lawn, giving the four
// inclined strips of turf opposite falls. The clear ends form a path
// to the covered lower walk without crossing the concrete risers.
export const lawnEnd:XY[]=[
  [13.19,-3.14],[16,-3.14],[18,-3.03],[20,-2.99],[22,-2.94],
  [24,-2.89],[26,-2.84],[28.16,-2.79],[30,-2.72],[30.88,-2.67],
]
export const lawnSides=[[13.19,13.38,-1.084],[30.69,30.88,-1.101]]
const walls=[
  // v, free end, high side, common elevation at the free end,
  // height at retaining end, exposed face at retaining end
  [22.951,15.884,30.69,-1.378,-1.334,.356],
  [25.686,28.095,13.38,-1.795,-1.531,.594],
  [28.364,15.884,30.69,-2.274,-1.963,.613],
  [31.169,28.095,13.38,-2.717,-2.416,.696],
]
export function slopingLawn(){
  const left=lawnSides[0][1],right=lawnSides[1][0],w=.216
  const xs=cuts(left,...lawnEnd.map(p=>p[0]).filter(u=>u>left&&u<right),15,15.884,21,27,28.095,right)
  let previous=southJoin,start=20.56
  for(const [v,free,end,a,b,h] of walls){
    const f=(x:number)=>between(x,free,end)
    const above=(x:number)=>fall(a,b,f(x))
    const below=(x:number)=>fall(a,b-h,f(x))
    const cap=(x:number)=>above(x)+.019
    const us=xs.filter(x=>f(x)>=0),plain=xs.filter(x=>f(x)<=0)
    plaza.pad(xs,[start,v-w/2],(x,z)=>z===start?previous(x):above(x),'red',0)
    plaza.pad(us,[v-w/2,v+w/2],cap,'curb',0)
    plaza.pad(plain,[v-w/2,v+w/2],above,'red',0)
    previous=below
    start=v+w/2
  }
  const end=profile(lawnEnd)
  plaza.pad(xs,[start,33.75],(x,z)=>z===start?previous(x):end(x),'red',0)
  for(const [x,a,h] of lawnSides){
    plaza.pad([x,a],[20.56,33.75],()=>h,'curb',0)
  }
}
