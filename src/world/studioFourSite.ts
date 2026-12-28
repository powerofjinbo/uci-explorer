import {metric,studioFourGrid} from './surveySites'
import {curve,finStart,fins,ramp,stair,studioFourLevel,terrace} from './studioFourPlan'

export const nearStudioFour=(x:number,z:number)=>Math.abs(x+273.46)<29&&Math.abs(z+466.99)<24
function local(x:number,z:number){
  const [u,v]=metric(studioFourGrid,x,z)
  return [Math.round(u*1e8)/1e8,Math.round(v*1e8)/1e8]
}

// The pitched gallery and the garden below have independent walking
// surfaces. The upper entrance continues into the open doorway.
export function studioFourDeck(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearStudioFour(x,z))return
  const [u,v]=local(x,z)
  const level=studioFourLevel(u,v)
  if(level===undefined||level>ceiling)return
  if(u<curve.end&&previous!==undefined&&previous<level-.83)return
  return level
}

export function underStudioFour(x:number,z:number,raw:number){
  if(!nearStudioFour(x,z))return raw
  const [u,v]=local(x,z)
  const top=studioFourLevel(u,v)
  if(top!==undefined)return Math.min(raw,top-.105)
  // Keep the outer risers visible along the two flights. Between the
  // flights the slab is flush with the sloping plaza.
  const end=stair.edge+stair.tread*(stair.count-1)
  if(v>stair.north-.22&&v<stair.south+.22&&u>end&&u<end+.58)
    return Math.min(raw,-stair.count*stair.rise-.025)
  if(u>=curve.end&&v>=curve.start){
    const d=Math.hypot(Math.max(u-curve.u,0),Math.max(v-curve.v,0))
    if(d>=curve.radii[2]&&d<curve.radii[2]+.47)return Math.min(raw,-.501)
  }
  return raw
}

export function studioFourObstacle(x:number,z:number,y:number,r=.24){
  if(!nearStudioFour(x,z))return false
  const [u,v]=metric(studioFourGrid,x,z)
  const hits=(a:number,b:number,c:number,d:number)=>u>a-r&&u<b+r&&v>c-r&&v<d+r
  const {wellEnd,wellSide,bay,bayStart,bayEnd,edge,west}=terrace
  if(y< -1.05){
    if(hits(wellEnd,curve.end,7.2,7.4)||hits(-10.35,wellEnd,5.2,wellSide))return true
    if(hits(wellEnd,wellEnd+.18,4.92,7.2)||hits(curve.end-.16,curve.end,4.92,7.2))return true
    if(v>7.24-r&&v<7.56+r)
      for(const u0 of [west+.22,(west+wellEnd)/2,wellEnd-.1])if(Math.abs(u-u0)<.16+r)return true
    return false
  }
  if(y>1.2)return false
  if(hits(bayStart,bayEnd,bay-.19,bay))return true
  if(v>finStart-.04-r)for(const f of fins)if(hits(f-.19,f+.19,finStart-.04,f<bayEnd?bay-.19:edge+.04))return true
  if(u<stair.edge-.54-r)return false
  if(hits(stair.edge-.093,stair.edge-.047,ramp.end+.05,-1.8))return true
  for(const e of [stair.north+.09,stair.south-.09,curve.start+.09]){
    const end=e>3?curve.u+curve.radii[2]:stair.edge+(stair.count-1)*stair.tread
    if(hits(stair.edge-.42,end+.34,e-.022,e+.022))return true
  }
  return false
}
