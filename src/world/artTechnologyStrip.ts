import type {Section} from './construction'
import {ALUMINUM,shade,type Tint} from './mesh'
import type {ArtTechnologyPoint} from './artTechnologyPlan'

type P=ArtTechnologyPoint
// Offsets a plan path with mitred corners. For a run going east the outer
// side is north, so rings are listed clockwise on the plan.
export function artTechnologyOffset(path:P[],d:number,closed=false):P[]{
  const n=path.length
  const normal=(i:number):P=>{
    const a=path[(i+n)%n],b=path[(i+1+n)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    return [(b[1]-a[1])/l,(a[0]-b[0])/l]
  }
  return path.map(([u,v],i)=>{
    const p=closed||i>0?normal(i-1):normal(i),q=closed||i<n-1?normal(i):normal(i-1)
    const k=d/(1+p[0]*q[0]+p[1]*q[1])
    return [u+k*(p[0]+q[0]),v+k*(p[1]+q[1])]
  })
}
export type ArtTechnologyFaces={outer?:boolean,inner?:boolean,top?:boolean,under?:boolean,ends?:boolean,closed?:boolean}
// Copings, upstands, flashings and channels that follow a plan path.
export function artTechnologyStrip(s:Section,path:P[],lo:number,hi:number,inner:number,outer:number,c:Tint,m=ALUMINUM,q:ArtTechnologyFaces={}){
  const {outer:front=true,inner:rear=false,top=true,under=false,ends=true,closed=false}=q
  const I=artTechnologyOffset(path,inner,closed),O=artTechnologyOffset(path,outer,closed),n=path.length
  const at=(p:P,y:number)=>s.at(p[0],y,p[1])
  for(let i=0;i<(closed?n:n-1);i++){
    const j=(i+1)%n
    if(front)s.g.quad(at(O[i],lo),at(O[i],hi),at(O[j],hi),at(O[j],lo),c,m)
    if(rear)s.g.quad(at(I[j],lo),at(I[j],hi),at(I[i],hi),at(I[i],lo),c,m)
    if(top)s.g.quad(at(I[i],hi),at(I[j],hi),at(O[j],hi),at(O[i],hi),c,m)
    if(under)s.g.quad(at(O[i],lo),at(O[j],lo),at(I[j],lo),at(I[i],lo),shade(c,.8),m)
  }
  if(!ends||closed)return
  s.g.quad(at(I[0],lo),at(I[0],hi),at(O[0],hi),at(O[0],lo),c,m)
  s.g.quad(at(O[n-1],lo),at(O[n-1],hi),at(I[n-1],hi),at(I[n-1],lo),c,m)
}
