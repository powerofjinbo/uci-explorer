import type {Campus,Point} from './campus'
import {profile} from './highBayGrade'
import {dceCenter,dceGrid,dceLevel,dceRadius,eastLip,westLip} from './studentHealthBridgePlan'
import {metric,plan} from './surveySites'

type Footpoint=Point&{y?:number}
type Search=(a:Footpoint,b:Footpoint)=>Footpoint[]|undefined

// The two existing sidewalk centrelines under the bridge. Place the
// route nodes at grade, beyond the rails in plan, so neither the road
// nor the bridge can be entered midway along the other level's edge.
const lines=[
  profile([[-13.04,7.47],[18.75,4.84]]),
  profile([[-29.88,34.93],[-2.89,32.35],[2.82,31.2],[4.32,30.47],[6.68,28]]),
]
const mouths=[-4.19,5.41]
function ground(world:Campus,u:number,v:number){
  const [x,z]=plan(dceGrid,u,v)
  return {x,z,y:world.ground(x,z)}
}
export function dceLinks(world:Campus,index:(p:Point)=>number){
  return lines.map(line=>{
    const at=(v:number)=>ground(world,line(v),v)
    const path=[mouths[0],-2.89,.61,2.82,4.32,mouths[1]].map(at)
    const a=index(path[0]),b=index(path[path.length-1])
    const inside=path.slice(1,-1),reverse=inside.slice().reverse()
    let length=0
    for(let i=1;i<path.length;i++)length+=Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z)
    return {a,b,length,trace:(from:number)=>from===a?inside:reverse}
  })
}

export function nearDCE(x:number,z:number){
  return x>673&&x<714.4&&z>90&&z<99||dceLevel(x,z)!==undefined
}
// A saved position on the lower path must retain its floor through a
// reload, a bike change, a reroute, and a destination directly overhead.
export function dceLower(world:Campus,x:number,z:number,y?:number){
  if(y===undefined||!nearDCE(x,z))return
  const [u,v]=metric(dceGrid,x,z)
  if(u<westLip+.274||u>eastLip-.331||Math.abs(v-dceCenter(u))>dceRadius+1.216)return
  const floor=world.ground(x,z)
  if(Math.abs(floor-y)<.815)return floor
}

export function dceRoute(world:Campus,a:Footpoint,b:Footpoint,search:Search){
  const lowA=dceLower(world,a.x,a.z,a.y),lowB=dceLower(world,b.x,b.z,b.y)
  if(lowA===undefined&&lowB===undefined)return
  if(lowA!==undefined&&lowB!==undefined)return [a,b]
  const start=lowA!==undefined,source=start?a:b,target=start?b:a
  const [u,v]=metric(dceGrid,source.x,source.z)
  const [,z]=metric(dceGrid,target.x,target.z)
  // The west-side stairs start south of the span. The eastern
  // sidewalk connects to CE1 via its north path. Choose the correct
  // approach even for a destination on the deck directly overhead.
  const north=dceLevel(target.x,target.z)!==undefined?u>22:z<dceCenter(u)
  const stop=mouths[north?0:1]
  const line=lines.find(line=>Math.abs(line(v)-u)<1.335)??(()=>u)
  const exit=ground(world,line(stop),stop)
  const path=start?search(exit,b):search(a,exit)
  if(!path?.length)return
  return start?[a,...path]:[...path,b]
}
