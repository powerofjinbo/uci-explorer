import {artStudioGrid,metric} from './surveySites'
import {courtSurface} from './highBayGrade'
import {artStudioField,divider,lowerSteps,rampEnd,rampX} from './artStudioGrade'
import {landing,stair,upperEnd,rearFlight} from './artStudioPlan'

export const studioField=artStudioField()
const surface=courtSurface(studioField,artStudioGrid,62)
export const underArtStudio=surface.under
export const studioTables=[
  [5.327,2.531,.098],[7.521,1.88,-.361],[9.891,-8.023,.517],[12.352,3.629,-.33],
] as const
const rearEnd=rearFlight.foot-rearFlight.count*rearFlight.going
const near=(x:number,z:number)=>Math.abs(x-artStudioGrid.x)<62&&Math.abs(z-artStudioGrid.z)<62

// A covered ground-floor passage and a second-floor gallery occupy the
// same plan coordinates. The previous step keeps a walker on their deck.
function upper(u:number,v:number){
  const box=(l:number,r:number,a:number,b:number)=>u>=l-1e-7&&u<=r+1e-7&&v>=a-1e-7&&v<=b+1e-7
  if(box(-11.308,-1.205,9.432,upperEnd)||box(-1.205,1.518,5.28,rearEnd)||box(.669,1.518,4.107,5.28)||
    box(-1.927,-1.205,5.272,9.433))return landing
  for(const {left,right,foot,count,base,going} of [stair,rearFlight]){
    if(!box(left,right,foot-going*count,foot))continue
    const step=Math.min(count,Math.max(1,Math.ceil((foot-v)/going)))
    return base+(landing-base)*step/count
  }
}
export function artStudioLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [u,v]=metric(artStudioGrid,x,z)
  const h=upper(u,v)
  if(h!==undefined&&h<=ceiling&&(previous===undefined||previous+.512>=h))return h
  return studioField.level(u,v)
}

type Edge=[number,number,number,number]
const high:Edge[]=[
  [-1.937,4.107,.669,5.28],[-1.962,5.28,-1.862,9.438],
  [-11.31,upperEnd-.095,stair.left,upperEnd-.095],[stair.right,upperEnd-.095,-1.304,upperEnd-.095],
  [-1.298,rearEnd,-1.298,upperEnd],[-1.298,rearEnd,rearFlight.left,rearEnd],
  [rearFlight.right,rearEnd,1.414,rearEnd],[1.414,4.21,1.414,rearEnd],[.661,4.21,1.414,4.21],
]
const low:Edge[]=[
  [lowerSteps.l-.071,lowerSteps.v,lowerSteps.l-.071,lowerSteps.to],
  [lowerSteps.r+.068,lowerSteps.v,lowerSteps.r+.068,lowerSteps.to],
  [rampX,divider,rampEnd,divider],[3.49,10.177,7.218,10.953],
  [-21.645,20.535,-21.613,20.726],[-22.864,-25.001,-22.48,-22.174],
]
export function artStudioObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [u,v]=metric(artStudioGrid,x,z)
  const touches=([a,b,c,d]:Edge)=>Math.max(a-u,0,u-c)**2+Math.max(b-v,0,v-d)**2<(r+.085)**2
  if(y>landing-.333&&high.some(touches))return true
  for(const {left,right,foot,going,count} of [rearFlight,stair]){
    if(u<left-r-.18||u>right+r+.18||v<foot-going*count-r||v>foot+r)continue
    if(Math.min(Math.abs(left-.082-u),Math.abs(right+.082-u))<r+.089)return true
    const h=upper(u,v)
    if(h!==undefined&&h>y+.52&&h<y+2.056)return true
  }
  if(y>.726)return false
  if(low.some(touches))return true
  for(const [a,b] of studioTables)if((a-u)**2+(b-v)**2<(r+.414)**2)return true
  return false
}
