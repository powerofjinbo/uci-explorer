import {deck,guardU,stair,eastStair,westStair} from './crawfordHallPlan'
import type {XY} from './surveySites'

// Two short flights, at right angles, dip below the east terrace to
// reach the lower-level door. The other pair connect the parking lot, the
// perimeter service road and the higher pool deck.
export type CrawfordRun={
  along:'u'|'v',from:number,to:number,a:number,b:number,
  low:number,top:number,n:number
}
export const eastDoor:CrawfordRun={along:'u',from:32.525,to:35.272,a:14.79,b:17.128,low:-2.659,top:-1.427,n:9}
export const eastReturn:CrawfordRun={along:'v',from:17.663,to:21.749,a:37.968,b:40.346,low:-1.427,top:.38,n:13}
export const poolExit:CrawfordRun={along:'u',from:46.892,to:43.673,a:-12.39,b:-10.026,low:-5.616,top:-4.119,n:10}
export const poolSteps:CrawfordRun={along:'u',from:37.371,to:34.822,a:-20.847,b:-18.234,low:-4.055,top:-2.722,n:9}
export const lowerRuns=[eastDoor,eastReturn,poolExit,poolSteps]
export const onRun=(r:CrawfordRun,x:number,t:number):XY=>r.along==='u'?[t,x]:[x,t]
export function cuts(r:CrawfordRun){
  const d=(r.to-r.from)/(r.n-1),rise=(r.top-r.low)/r.n
  return Array.from({length:r.n-1},(_,i)=>{
    const from=r.from+i*d
    return {from,to:from+d,y:r.low+rise*(i+1)}
  })
}
export const edge=guardU-.1
export const flights=[[-1,westStair],[1,eastStair]] as const
export function flightEnd(f:typeof eastStair){
  return f.start+f.tread*(f.count-1)
}
export function upperStair(u:number,v:number){
  const d=Math.abs(u)
  if(d<edge||Math.abs(v-stair.v)>stair.half)return
  const f=u<0?westStair:eastStair
  if(d>flightEnd(f))return
  if(d<f.start)return deck+(f.top-deck)*(d-edge)/(f.start-edge)
  return f.top-(f.top-f.low)*(1+Math.floor((d-f.start)/f.tread))/f.count
}
