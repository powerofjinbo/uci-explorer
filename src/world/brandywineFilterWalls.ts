import type {Section} from './construction'
import {FORMED,SANDED} from './mesh'
import type {XY} from './surveySites'
import {filters} from './brandywineCascade'
import {eastCut,span} from './brandywinePlan'

function normal(p:XY,q:XY):XY {
  const l=span(p,q)
  return [(p[1]-q[1])/l,(q[0]-p[0])/l]
}
function mitre([x,z]:XY,[a,b]:XY):XY {
  const d=1+x*a+z*b
  return [(x+a)/d,(z+b)/d]
}

// Share the same mitre at every change of bearing. Independent end
// caps would leave small wedges of exposed soil on the outside bends.
function wall(s:Section,p:XY,q:XY,a:number,b:number,bottom:number,width=.148,prev?:XY,next?:XY) {
  const n=normal(p,q)
  const from=prev?mitre(normal(prev,p),n):n
  const to=next?mitre(n,normal(q,next)):n
  const start=(y:number,d:number)=>s.at(p[0]+d*from[0],y,p[1]+d*from[1])
  const end=(y:number,d:number)=>s.at(q[0]+d*to[0],y,q[1]+d*to[1])
  const panel=(v:number,lo:number,low:number,hi:number,high:number,c:string,m:number)=>{
    const h=v*.5
    const x=start(lo,-h),y=start(lo,h),z=end(low,h),w=end(low,-h)
    const A=start(hi,-h),B=start(hi,h),C=end(high,h),D=end(high,-h)
    s.g.quad(y,z,C,B,c,m)
    s.g.quad(w,x,A,D,c,m)
    if(!prev)s.g.quad(x,y,B,A,c,m)
    if(!next)s.g.quad(z,w,D,C,c,m)
    s.g.quad(A,B,C,D,c,m)
  }
  panel(width,bottom,bottom,a-.048,b-.048,'#b5ab9d',FORMED)
  panel(width+.018,a-.049,b-.049,a,b,'#cfc4b2',SANDED)
}
export function filterWalls(s:Section) {
  const end=filters.length-1
  // Three diagonal partitions and the outer wall around the low apron.
  for(let i=1;i<=4;i++){
    const corner=(k:number):XY=>[filters[k].u[i],filters[k].v]
    for(let k=1;k<filters.length;k++){
      const n=filters[k-1],p=filters[k]
      const a=n.h[i-1],b=p.h[i-1]
      wall(s,corner(k-1),corner(k),a+.164,b+.164,
        i===4?12.412:Math.min(a,b,n.h[i],p.h[i])-.316,.148,
        k>1?corner(k-2):undefined,k<end?corner(k+1):undefined)
    }
  }
  // Low returns at the breaks in the middle channel.
  for(const i of [2,3]){
    const {u,h,v}=filters[i]
    const y=Math.max(h[2],filters[i+1].h[2])
    wall(s,[u[2],v],[u[3],v-.476],y+.146,y+.119,y-.306,.121)
  }
  // Both ends are exposed. Keep the top of the retaining wall below
  // the handrail on the southern, stair-facing side.
  const head=filters[0],foot=filters[end]
  for(let i=1;i<4;i++){
    const h=head.h[i]+.161
    wall(s,[head.u[i],head.v],[head.u[i+1],head.v],h,h,12.397)
  }
  const arris=[15.649,14.892,14.219,13.863,13.44]
  for(let i=0;i<4;i++){
    wall(s,[foot.u[i],foot.v],[foot.u[i+1],foot.v],arris[i],arris[i+1],13.022)
  }
  const a=eastCut[0]
  wall(s,[a,eastCut[1]],[a,foot.v],15.673,15.673,14.384)
}
