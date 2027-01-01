import {arcade,approach,corner,land,stairFoot,stairTop} from '../world/rowlandPlan'
import {metric,plan,rowlandGrid} from '../world/surveySites'
import type {Footpoint} from './watsonPath'
import type {Campus} from '../world/campus'

// The path finder keeps a single height per cell. The park gallery,
// stair and lower walk overlap in plan, so split a change of floor at
// the two ends and the elbow. Ordinary searches handle each approach.
function point(u:number,v:number,y:number){
  const [x,z]=plan(rowlandGrid,u,v)
  return {x,y,z}
}
const foot=point(stairFoot+.677,corner.v,approach(stairFoot+.677))
const turn=point(corner.u,corner.v,corner.y)
const top=point(corner.u,stairTop-.723,arcade)

function level(p:Footpoint,world:Campus){
  const [u,v]=metric(rowlandGrid,p.x,p.z)
  if(u< -15.7||u>12.32||v<land.back-.5||v>11.8)return
  const y=p.y??world.deck(p.x,p.z)
  if(y<=10.46)return 0
  if(u>land.east||v>corner.v+corner.depth)return
  if(y>=arcade-.17&&v<=land.front)return 4
  if(u<corner.u-corner.half||u>stairFoot||v<stairTop)return
  if(Math.abs(y-corner.y)<.07)return 2
  return y<corner.y?1:3
}

type Grid=(a:Footpoint,b:Footpoint)=>Footpoint[]|undefined
export function rowlandRoute(world:Campus,a:Footpoint,b:Footpoint,grid:Grid){
  const from=level(a,world),to=level(b,world)
  if(from===undefined||to===undefined||Math.abs(from-to)<2)return
  const nodes=[foot,turn,top].slice(Math.min(from,to),Math.max(from,to)-1)
  if(Math.min(from,to)===0){
    // Leave enough room to walk around the end post at low frame rates.
    const lower=from===0?a:b
    const [u,v]=metric(rowlandGrid,lower.x,lower.z)
    if(u<stairFoot&&Math.abs(v-corner.v)>corner.depth){
      const z=corner.v+Math.sign(v-corner.v)*(corner.depth+.84)
      nodes.unshift(point(stairFoot+.677,z,approach(stairFoot+.677)))
    }
  }
  if(from>to)nodes.reverse()
  const result:Footpoint[]=[]
  for(const next of [...nodes,b]){
    const path=grid(a,next)
    if(!path)return
    result.push(...path)
    a=next
  }
  return result
}
