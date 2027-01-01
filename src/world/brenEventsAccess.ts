import {brenEventsGrid,metric} from './surveySites'
import {brenEventsStair as turn,brenEventsSunken as well,brenEventsLevels as levels} from './brenEventsPlan'

// The existing meshes have n risers, n−1 treads, and a top landing.
// Use that convention at all three transitions, including the reversed
// flight. The lower lawn is continuous beneath the outside turn.
const steps=(t:number,count:number,lo:number,hi:number)=>{
  if(t<0)return lo
  if(t>=1)return hi
  return lo+(hi-lo)*(1+Math.floor((count-1)*t))/count
}
const {west,east,start,end,inner,wall,top,landing,foot,risers,r}=turn
const bend=turn.turn
export const nearEvents=(x:number,z:number)=>x> -487&&x< -304&&z> -473&&z< -292

function margin(u:number,v:number){
  if(v<start||v>end-r)return Math.hypot(Math.max(west+r-u,0,u-east+r),Math.max(0,v-end+r))-r
  return Math.max(west-u,u-east)
}
export function outsideTread(u:number,v:number){
  if(v<wall||v>end||u<west||u>east||margin(u,v)>0)return
  if(v>=bend)return landing
  if(v<start)return top
  if(u<inner)return steps((bend-v)/(bend-start),risers,landing,top)
  return steps((v-start)/(bend-start),risers,foot,landing)
}
export function wellTread(u:number,v:number){
  if(u<well.a||u>well.b||v<well.head-.45||v>well.wall)return
  return steps((well.foot-v)/(well.foot-well.head),well.risers,well.floor,well.top)
}

export function stairLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearEvents(x,z))return
  const [u,v]=metric(brenEventsGrid,x,z)
  const low=wellTread(u,v)
  if(low!==undefined)return low
  const high=outsideTread(u,v)
  if(high===undefined||high>ceiling)return
  // Choosing the upper landing unconditionally would teleport a pedestrian
  // crossing the open level below the cantilever. Only the first riser
  // touches the ground at the inside of the turn.
  if(previous!==undefined&&previous<high-.373)return
  return high
}

export function stairBarrier(x:number,z:number,y:number,radius:number){
  if(!nearEvents(x,z))return false
  const [u,v]=metric(brenEventsGrid,x,z)
  if(u<west-radius||u>east+radius||v<wall-radius||v>end+radius)return false
  if(y>top-1&&v<wall+radius)return true
  const h=outsideTread(u,v)
  if(h!==undefined&&y<h-.376){
    // Under either landing the clearance is ample. The low end of a
    // flight narrows the clear envelope at the lawn.
    if(h<y+2.19)return true
    return v>bend+1.3-radius&&v<bend+1.9+radius&&
      Math.min(Math.abs(u-west-1.5),Math.abs(u-east+1.5))<.3+radius
  }
  if(v>=bend){
    const lip=margin(u,v)
    return y>levels.yard+1.1&&lip>-.21-radius&&lip<radius
  }
  if(u>inner-.065-radius&&Math.abs(v-start+.1)<.11+radius&&y>top-1)return true
  if(v>start+.03&&Math.abs(u-inner)<.228+radius)return true
  const side=Math.min(Math.abs(u-west-.1),Math.abs(u-east+.1))
  if(side>.194+radius)return false
  if(v<start)return y>top-1
  return true
}
