import type {Footpoint} from './watsonPath'
import {plan,scpsGrid} from '../world/surveySites'
import {edge,landing,levels,spine,stairBack,stairFront,turn} from '../world/scpsPlan'

type Stop=Required<Footpoint>
const stops:Stop[]=[]
function stop(u:number,v:number,y:number){
  const [x,z]=plan(scpsGrid,u,v)
  stops.push({x,z,y})
}
// Coincident storeys cannot share a single A* map cell. Use actual turns
// on the projecting stair and check every approach with the usual capsule.
const inside=landing-1.18,outside=(turn+edge)/2
const a=(stairBack+spine)/2-.091,b=(spine+stairFront)/2+.091
for(let i=1;i<4;i++){
  const h=levels[i],t=levels[i+1],m=(h+t)/2
  stop(inside,a,h)
  stop(outside,a,m)
  stop(outside,b,m)
  stop(inside,b,t)
}

type Clear=(from:Footpoint,to:Footpoint)=>boolean
function join(p:Footpoint,h:number,visit:(q:Stop)=>boolean){
  let k=-1,best=18*18
  for(const [i,q] of stops.entries()){
    const d=h-q.y
    if(Math.abs(d)>1.91)continue
    const cost=(p.x-q.x)**2+(p.z-q.z)**2+4*d*d
    if(cost<best&&visit(q)){
      best=cost
      k=i
    }
  }
  return k
}

export function scpsRoute(from:Footpoint,to:Footpoint,clear:Clear){
  if(from.x<54||from.x>114||from.z< -444||from.z> -385||
    from.y==null||to.y==null||Math.abs(from.y-to.y)<.31)return
  const i=join(from,from.y,p=>clear(from,p))
  if(i<0)return
  const j=join(to,to.y,p=>clear(p,to))
  if(j<0)return
  const path=i<=j?stops.slice(i,j+1):stops.slice(j,i+1).reverse()
  const result:Footpoint[]=[]
  let here=from
  for(const p of [...path,to]){
    if(!clear(here,p))return
    if(Math.hypot(p.x-here.x,p.z-here.z)>.01)result.push(p)
    here=p
  }
  if(result.length)return result
}
