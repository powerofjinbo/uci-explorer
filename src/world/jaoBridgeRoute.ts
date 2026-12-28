import type {Point} from './campus'
import {metric,plan} from './surveySites'
import {jaoGrid,pathAxis,pathY} from './jaoBridgePlan'
import {jaoBridgeLevel} from './jaoBridgeSite'

type Footpoint=Point&{y?:number}
type Search=(a:Footpoint,b:Footpoint)=>Footpoint[]|undefined

// A planar route grid cannot put two independent nodes at one crossing.
// Link the clear cells at the mouths directly and expand that edge through
// these lower stations when drawing arrows and following the route.
const end=16
function station(v:number){
  const [x,z]=plan(jaoGrid,pathAxis(v),v)
  return {x,z,y:pathY(v)}
}
const spine=Array.from({length:15},(_,i)=>station(2*i-14))
export function jaoLink(index:(p:Point)=>number){
  const a=index(station(-end)),b=index(station(end))
  const reverse=spine.slice().reverse()
  return {
    a,b,length:Math.hypot(2*end,pathAxis(end)-pathAxis(-end)),
    trace:(from:number)=>from===a?spine:reverse,
  }
}

function inside(p:Footpoint){
  if(p.y===undefined||p.y> -6.7)return
  const [u,v]=metric(jaoGrid,p.x,p.z)
  if(Math.abs(v)>=14.86||Math.abs(u)>4.59)return
  const floor=jaoBridgeLevel(p.x,p.z,p.y)
  if(floor!==undefined&&floor< -7&&Math.abs(floor-p.y)<.49)return v
}
function between(start:number,stop:number){
  const direction=Math.sign(stop-start)
  return spine.filter((_,i)=>{
    const v=2*i-14
    return (v-start)*direction>.67&&(stop-v)*direction>.67
  }).sort((a,b)=>(a.z-b.z)*direction)
}
export function jaoRoute(a:Footpoint,b:Footpoint,search:Search){
  const u=inside(a),v=inside(b)
  if(u===undefined&&v===undefined)return
  if(u!==undefined&&v!==undefined)return [a,...between(u,v),b]
  // A saved position or a route recalculation can begin below the deck.
  // Walk out of the tunnel before returning to the regular search grid.
  const target=u===undefined?a:b
  const [,t]=metric(jaoGrid,target.x,target.z)
  const exit=t>0?end:-end
  const path=u===undefined?search(a,station(exit)):search(station(exit),b)
  if(!path?.length)return
  return u===undefined?[...path,...between(exit,v!),b]:[a,...between(u,exit),...path]
}
