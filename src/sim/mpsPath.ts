import type {Footpoint} from './watsonPath'
import {mpsGrid,plan} from '../world/surveySites'
import {atStair,landing,stairs} from '../world/mpsPlan'

type Stop=Required<Footpoint>
type Clear=(a:Footpoint,b:Footpoint)=>boolean

// Preserve turns between coincident map positions. Each tower has its
// own half-landings and a short approach in front of the stair opening.
const towers=stairs.map(s=>{
  const stops:Stop[]=[]
  const stop=(p:number,t:number,y:number)=>{
    const [x,z]=plan(mpsGrid,...atStair(s,p,t))
    stops.push({x,z,y})
  }
  const a=s.width*.25,b=s.width*.75,d=(s.run+s.length)*.5
  for(let i=0;i<4;i++){
    const y=landing(s,i),h=landing(s,i+1)
    stop(a,-1.05,y)
    stop(a,d,(y+h)*.5)
    stop(b,d,(y+h)*.5)
    stop(b,-1.05,h)
  }
  return stops
})

export const bridgeFlight=towers[2].slice(4,8)

function join(stops:Stop[],p:Footpoint,y:number,accept:(q:Stop)=>boolean){
  let best=16*16,index=-1
  for(const [i,q] of stops.entries()){
    const dh=q.y-y
    if(Math.abs(dh)>1.88)continue
    const score=(p.x-q.x)**2+(p.z-q.z)**2+4*dh*dh
    if(score<best&&accept(q)){
      best=score
      index=i
    }
  }
  return index
}
export function mpsRoute(from:Footpoint,to:Footpoint,clear:Clear){
  if(from.x< -420||from.x> -290||from.z< -609||from.z> -422||
    from.y==null||to.y==null||Math.abs(from.y-to.y)<.32)return
  for(const stops of towers){
    const i=join(stops,from,from.y,p=>clear(from,p))
    if(i<0)continue
    const j=join(stops,to,to.y,p=>clear(p,to))
    if(j<0)continue
    const path=i<j?stops.slice(i,j+1):stops.slice(j,i+1).reverse()
    const result:Footpoint[]=[]
    let last=from
    for(const p of [...path,to]){
      if(!clear(last,p))return
      if(Math.hypot(last.x-p.x,last.z-p.z)>.01)result.push(p)
      last=p
    }
    if(result.length)return result
  }
}
