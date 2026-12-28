import type {Section} from './construction'
import {EXPOSED,FORK_PAVING,MULCH,RING_PANEL,type XYZ} from './mesh'
import {bikeCourt,crossCuts,eastArc,mall,mallEdge,plazaTree,terrace,walkArc,walkGrade} from './croulMall'
import {forkStrips,type Skin} from './croulFork'
import type {P} from './croulPlan'

// Two concrete borders enclose the warm aggregate of each ramp. Use the
// same diagonal as forkLevel, including at the narrowing sidewalk ends.
const palette:Record<Skin,[string,number]>={
  oxide:['#aa8a76',FORK_PAVING],cement:['#c2b6a1',FORK_PAVING],bed:['#6b4e39',MULCH],island:['#75604a',MULCH],
}
export function forkWalk(s:Section){
  const {g}=s
  const skirt=(a:XYZ,b:XYZ)=>g.quad([a[0],a[1]-.41,a[2]],[b[0],b[1]-.41,b[2]],b,a,'#ac9a7f',EXPOSED)
  for(const {a,b,skins} of forkStrips){
    const start=a.p.map(p=>s.at(p.u,p.y,a.v)),end=b.p.map(p=>s.at(p.u,p.y,b.v))
    for(let i=0;i<skins.length;i++){
      const [tint,m]=palette[skins[i]]
      g.tri(start[i],end[i],start[i+1],tint,m)
      g.tri(start[i+1],end[i],end[i+1],tint,m)
      if(a===forkStrips[0].a)skirt(start[i+1],start[i])
      if(i===skins.length-1)skirt(end[i+1],start[i+1])
      if(!i)skirt(start[0],end[0])
    }
  }
}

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
