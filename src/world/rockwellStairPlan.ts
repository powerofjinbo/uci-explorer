import {floor,recU,second,third} from './rockwellPlan'

// The first two flights advance across the courtyard elevation. Three
// shorter ones turn back over the second-storey landing. Locations are
// shared by the visible treads, the walking query and the balustrades.
export const stepIn=floor-.024,stepMid=second-.022,stepOut=third-.021
export const firstRest=13.933,outerRest=18.554,turnRest=19.409
export const treadRise=[
  // u, v at foot, run direction, length, width, bottom, top, risers
  [7.037,8.113,0,2.134,1.762,stepIn,firstRest,8],
  [10.103,8.113,0,5.178,1.762,firstRest,stepMid,17],
  [16.626,8.113,0,3.078,1.762,stepMid,outerRest,10],
  [20.67,7.232,-Math.PI/2,1.549,1.932,outerRest,turnRest,5],
  [19.704,4.811,Math.PI,3.058,1.744,turnRest,stepOut,10],
] as const
export const rest=[
  // u min, u max, v min, v max, deck
  [9.171,10.103,7.232,8.994,firstRest],
  [15.281,16.626,7.232,8.994,stepMid],
  [recU,18.913,3.866,7.232,stepMid],
  [19.704,21.636,7.232,8.994,outerRest],
  [19.704,21.636,3.939,5.683,turnRest],
  [recU,16.646,3.939,5.683,stepOut],
] as const

export function stairLevel(u:number,v:number,previous?:number,ceiling=Infinity){
  if(u<7.036||u>21.637||v<3.865||v>8.995)return
  let best:number|undefined
  const keep=(y:number)=>{
    if(y>ceiling||(previous!==undefined&&previous<y-.52))return
    if(best===undefined||best<y)best=y
  }
  for(const [a,b,c,d,y] of rest)
    if(u>=a-1e-6&&u<=b+1e-6&&v>=c-1e-6&&v<=d+1e-6)keep(y)
  for(const [x,z,angle,length,width,lo,hi,n] of treadRise){
    const c=Math.cos(angle),s=Math.sin(angle)
    const t=(u-x)*c+(v-z)*s,q=(v-z)*c-(u-x)*s
    if(t< -1e-6||t>length+1e-6||Math.abs(q)>width/2+1e-6)continue
    const step=Math.min(n,Math.max(1,Math.ceil(n*t/length)))
    keep(lo+(hi-lo)*step/n)
  }
  return best
}
