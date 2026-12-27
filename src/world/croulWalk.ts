import type {Section} from './construction'
import {EXPOSED,MULCH,RING_PANEL,type XYZ} from './mesh'
import {bikeCourt,crossCuts,eastArc,mall,mallEdge,plazaTree,terrace,walkArc,walkGrade} from './croulMall'
import type {P} from './croulPlan'

const slab='#bdb19e',edge='#bdb19f'

// Two ruled surfaces join the circle to the orthogonal expansion joints.
// Each strip shares its inner endpoints with the dark precast band.
export function mallWalk(s:Section){
  const {wall,west,north,east,centre,south,back,end}=mall
  const corner=terrace.u+terrace.r
  const node=([u,v]:P,h=0):XYZ=>s.at(u,walkGrade(u,v)+h,v)
  const side=(a:P,b:P)=>s.g.quad(node(b,-.27),node(b),node(a),node(a,-.27),edge,EXPOSED)
  const panel=(a:P,b:P,c:P,d:P)=>s.g.quad(node(a),node(b),node(c),node(d),slab,RING_PANEL)
  const cuts=(a:number,b:number)=>[a,...crossCuts.filter(u=>u>a&&u<b),b]
  const row=(start:number,stop:number,v:number,d:number)=>{
    const x=cuts(start,stop)
    for(let i=1;i<x.length;i++)panel([x[i-1],v],[x[i-1],d],[x[i],d],[x[i],v])
  }
  const skirt=(x:number,u:number,v:number,invert=false)=>{
    const stations=cuts(x,u)
    for(let i=1;i<stations.length;i++)side([stations[invert?i:i-1],v],[stations[invert?i-1:i],v])
  }
  for(let i=1;i<walkArc.length;i++){
    const a=walkArc[i],b=walkArc[i-1]
    panel(a,[a[0],mallEdge],[b[0],mallEdge],b)
  }
  for(let i=1;i<eastArc.length;i++){
    const a=eastArc[i-1],b=eastArc[i]
    panel(a,b,[back,b[1]],[back,a[1]])
  }
  row(corner,east,terrace.v,mallEdge)
  row(west,east,mallEdge,centre)
  row(west,east,centre,south)
  const {start,cut,soil,return:tail,far}=bikeCourt
  row(start,east,south,cut)
  row(start,east,cut,end)
  row(start,tail,end,far)
  side([wall,walkArc.at(-1)![1]],[wall,mallEdge])
  side([back,north],eastArc[0])
  side([back,terrace.v],[back,north])
  side([east,terrace.v],[back,terrace.v])
  for(const [a,b] of [[terrace.v,mallEdge],[mallEdge,centre],[centre,south],[south,cut],[cut,end]])
    side([east,b],[east,a])
  skirt(west,wall,mallEdge,true)
  for(const [a,b] of [[mallEdge,centre],[centre,south]])side([west,a],[west,b])
  skirt(west,start,south)
  for(const [a,b] of [[south,cut],[cut,end],[end,far]])side([start,a],[start,b])
  skirt(start,tail,far)
  side([tail,far],[tail,end])
  skirt(tail,east,end)
  for(const [a,b] of [[cut,end],[end,far]]){
    s.g.quad(node([soil,a],.008),node([soil,b],.008),node([tail,b],.008),node([tail,a],.008),'#70553b',MULCH)
  }

  // Flush tree square and the narrow metal edge of its soil cutout.
  const {u,v,w}=plazaTree
  const pit=(k:number,h:number)=>{
    const p=(a:number,b:number)=>node([u+a*k,v+b*k],h)
    return [p(-1,-1),p(-1,1),p(1,1),p(1,-1)]
  }
  const [a,b,c,d]=pit(w/2,.008)
  s.g.quad(a,b,c,d,'#634b35',MULCH)
  const inside=pit(w/2,.011),outside=pit(w/2+.069,.011)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(inside[i],outside[i],outside[j],inside[j],'#706755',EXPOSED)
  }
}
