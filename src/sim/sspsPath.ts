import {plan,sspsGrid} from '../world/surveySites'
import {flightX,footY,footZ,level,spanX,spanY,stairPoint,street,turns} from '../world/sspsPlan'
import type {Footpoint} from './watsonPath'

type Stop=Required<Footpoint>
function stop(u:number,v:number,y:number):Stop{
  const [x,z]=plan(sspsGrid,u,v)
  return {x,z,y}
}

// A two-dimensional search collapses the coincident half landings. Keep
// turns in walking order and ask Walkway to check each leg against the
// same obstacles and step limits that apply to neighbouring paths.
const traces=turns.map(s=>{
  const path:Stop[]=[]
  const p=(a:number,t:number,y:number)=>stop(...stairPoint(s,a,t),y)
  const l=s.width*.25,r=s.width*.75,t=(s.run+s.depth)*.5
  for(let i=1;i<level.length;i++){
    const y=level[i-1],h=level[i],mid=(y+h)*.5
    path.push(p(l,-1.14,y),p(l,t,mid),p(r,t,mid),p(r,-1.14,h))
  }
  return path
})
traces.push([stop(flightX,footZ(flightX),footY(flightX)),stop(flightX,44.57,street),
  stop(spanX(43.88),44.57,spanY(43.88)),stop(spanX(30),30,spanY(30))])

function join(trace:Stop[],p:Footpoint,h:number,ok:(q:Stop)=>boolean){
  let cost=16*16,index=-1
  for(const [i,q] of trace.entries()){
    const dh=q.y-h
    if(Math.abs(dh)>1.861)continue
    const d=(p.x-q.x)**2+(p.z-q.z)**2+4*dh*dh
    if(d<cost&&ok(q)){
      cost=d
      index=i
    }
  }
  return index
}
export function sspsRoute(from:Footpoint,to:Footpoint,clear:(a:Footpoint,b:Footpoint)=>boolean){
  if(from.x<403||from.x>578||from.z< -200||from.z> -108||
    from.y==null||to.y==null||Math.abs(from.y-to.y)<.34)return
  for(const trace of traces){
    const a=join(trace,from,from.y,p=>clear(from,p))
    if(a<0)continue
    const b=join(trace,to,to.y,p=>clear(p,to))
    if(b<0)continue
    const via=a<=b?trace.slice(a,b+1):trace.slice(b,a+1).reverse()
    if(!via.every((p,i)=>!i||clear(via[i-1],p)))continue
    const result:Footpoint[]=[]
    let prev=from
    for(const p of [...via,to]){
      if(Math.hypot(p.x-prev.x,p.z-prev.z)>.012)result.push(p)
      prev=p
    }
    if(result.length)return result
  }
}
