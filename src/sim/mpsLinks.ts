import type {Campus,Point} from '../world/campus'
import {mpsGrid,plan,metric} from '../world/surveySites'
import {mpsBridgeId,stations} from '../world/mpsBridgeSite'
import {levels} from '../world/mpsPlan'
import {bridgeFlight} from './mpsPath'

type Waypoint=Point&{y?:number}
type Node=Point&{y:number}
type Clear=(a:Waypoint,b:Waypoint)=>boolean
const at=(u:number,v:number,y:number):Node=>{
  const [x,z]=plan(mpsGrid,u,v)
  return {x,z,y}
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const entrance=[at(8.758,42.086,-3.486),at(8.758,32.515,-3.355),at(8.758,26.658,levels[1])]
const through=[
  ...entrance,at(-1.91,26.658,levels[1]),...bridgeFlight,at(.222,26.658,levels[2]),
  at(-5.45,26.658,levels[2]),at(-5.45,31.057,levels[2]),
  ...stations.map(s=>at(s.x,s.z,s.y)),at(11.705,102.52,-.391),
]
const office=[...entrance,at(-5.454,26.658,levels[1]),at(-5.454,34.2,levels[1]),
  at(-8.64,36.799,levels[1]),at(-9.491,37.562,levels[1]),at(-16.084,44.394,levels[1]),at(-27.776,56.577,levels[1]),
  at(-28.74,59.578,-3.51)]
const road=[[-27.411,59.588],[-23.72,59.49],[-12.446,58.112],[-9.85,57.947],
  [-6.24,57.79],[-2.775,57.575],[1.546,57.559],[6.765,57.537],[8.667,56.319],[8.738,43.36]]
// The raised walk narrows to 1.4 m on the curved retaining wall.
// Keep the change of direction at its foot when the grid is coarser.
const north=[[73.694,-13.881],[75.17,-15.023],[74.615,-18.148],[79.776,-19.73],
  [84.279,-20.138],[87.237,-19.911],[90.247,-19.03],[92.421,-17.875],[93.89,-13.163],
  [95.215,-8.812],[99.014,6.217],[99.716,8.492],[101.075,7.521],[106.471,3.598],
  [109.544,1.516],[110.297,.361]]
const lower=[road,[[-12.175,73.51],[-9.678,73.56],[-6.13,73.589],[-2.624,73.592],[1.312,73.44],[6.628,73.30]],north]
const paths=new WeakMap<Campus,Node[][]>()
function lines(c:Campus){
  let result=paths.get(c)
  if(result)return result
  if(!c.bridges.some(b=>b.id===mpsBridgeId))return []
  const walks=lower.map(line=>line.map(([u,v])=>{
    const [x,z]=plan(mpsGrid,u,v)
    return {x,z,y:c.deck(x,z,line===north?-7.035:-3.318)}
  }))
  result=[through,...walks,office]
  paths.set(c,result)
  return result
}

// Shortcuts across the two sidewalks, and one between the level 2
// vehicle entrance and the Arts Plaza. Expand the latter through the
// actual stair turns and the bend, preserving the underside of the span.
export function mpsLinks(c:Campus,index:(p:Point)=>number){
  return lines(c).slice(0,4).map((line,i)=>{
    const path=i===1?line.slice(3,6):i===2?line.slice(1,4):line
    const a=index(path[0]),b=index(path.at(-1)!)
    const inside=path.slice(1,-1),reverse=inside.slice().reverse()
    const length=path.slice(1).reduce((sum,p,j)=>sum+distance(p,path[j]),0)
    return {a,b,length,trace:(from:number)=>from===a?inside:reverse}
  })
}
function pass(c:Campus,a:Node,b:Node){
  const n=Math.max(1,Math.ceil(distance(a,b)/.153))
  let h=a.y
  for(let j=1;j<=n;j++){
    const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=c.deck(x,z,h)
    if(Math.abs(y-h)>.247||!c.free(x,z,.535)||c.blockedAt(x,z,y,.308))return false
    h=y
  }
  return Math.abs(h-b.y)<.213
}
function inside(p:Point){
  if(p.x< -361||p.x> -243||p.z< -622||p.z> -439)return false
  const [u,v]=metric(mpsGrid,p.x,p.z)
  return u> -34&&u<17&&v>22&&v<106.6||u>70&&u<113&&v> -22&&v<11
}
function join(line:Node[],p:Node,accept:(node:Node)=>boolean){
  let index=-1,best=8.74
  for(const [i,q] of line.entries()){
    const dy=Math.abs(p.y-q.y),d=distance(p,q)+dy*2
    if(dy>1.79||d>=best||!accept(q))continue
    best=d
    index=i
  }
  return index
}

// A saved waypoint directly under the deck and a point on top have the
// same map coordinates. Join only a line reachable from both endpoints.
export function mesaWalk(c:Campus,a:Waypoint,b:Waypoint,clear?:Clear){
  if(!inside(a)||!inside(b))return
  if(!lines(c).length)return
  const start={...a,y:c.deck(a.x,a.z,a.y)},end={...b,y:c.deck(b.x,b.z,b.y)}
  let best=Infinity,result:Node[]|undefined
  for(const line of lines(c)){
    const i=join(line,start,p=>pass(c,start,p)&&(!clear||clear(start,p)))
    if(i<0)continue
    const j=join(line,end,p=>pass(c,p,end)&&(!clear||clear(p,end)))
    if(j<0)continue
    const mid=i<=j?line.slice(i,j+1):line.slice(j,i+1).reverse()
    const path=[start]
    let length=0
    for(const p of [...mid,end]){
      const last=path.at(-1)!,d=distance(last,p)
      if(d<.001)continue
      if(clear?!clear(last,p):!pass(c,last,p)){length=Infinity;break}
      path.push(p)
      length+=d
    }
    if(length<best&&path.length>1){
      best=length
      result=path
    }
  }
  return result
}
