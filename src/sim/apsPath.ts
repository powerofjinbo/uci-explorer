import type { Footpoint } from './watsonPath'
import { apsGrid,plan } from '../world/surveySites'
import { floorY,levels,rampY,roofY,shortStair,stairs } from '../world/apsPlan'

type Stop=Required<Footpoint>
function stop(u:number,v:number,y:number):Stop{
  const [x,z]=plan(apsGrid,u,v)
  return {x,z,y}
}

// The two steel stairs revisit the same map cells on every level. Use
// their actual landings for turns, with the regular clearance test for
// joining a flight midway and for crossing from a landing to an aisle.
const runs=stairs.map(s=>{
  const m=(s.back+s.front)/2,d=(s.front-s.back)*s.dir/4
  const x=s.x-s.dir*1.016,u=(s.turn+s.edge)/2
  const turns:Stop[]=[]
  for(let i=0;i<levels.length-1;i++){
    const a=floorY(i,s),b=floorY(i+1,s),h=(a+b)/2
    turns.push(stop(x,m+d,a),stop(u,m+d,h),stop(u,m-d,h),stop(x,m-d,b))
  }
  return turns
})
const [a,b,c,d]=shortStair,mid=(a+b)/2
runs.push([stop(mid,c-.92,roofY(mid,c-.92)),stop(mid,d+.94,rampY(mid,d+.94))])

type Clear=(from:Footpoint,to:Footpoint)=>boolean
function anchor(route:Stop[],p:Footpoint,y:number,ok:(q:Stop)=>boolean) {
  let best=22*22,index=-1
  for(let i=0;i<route.length;i++){
    const q=route[i],dh=y-q.y
    if(Math.abs(dh)>1.85)continue
    const score=(p.x-q.x)**2+(p.z-q.z)**2+4*dh*dh
    if(score<best&&ok(q)){
      index=i
      best=score
    }
  }
  return index
}
export function apsRoute(from:Footpoint,to:Footpoint,clear:Clear){
  if(from.y==null||to.y==null||Math.abs(from.y-to.y)<.28||from.x<365||from.x>546||from.z<250||from.z>358)return
  for(const route of runs){
    const a=anchor(route,from,from.y,p=>clear(from,p))
    if(a<0)continue
    const b=anchor(route,to,to.y,p=>clear(p,to))
    if(b<0)continue
    const via=a<=b?route.slice(a,b+1):route.slice(b,a+1).reverse()
    let here=from
    const result:Footpoint[]=[]
    for(const p of [...via,to]){
      if(!clear(here,p))return
      if(Math.hypot(here.x-p.x,here.z-p.z)>.01)result.push(p)
      here=p
    }
    if(result.length)return result
  }
}
