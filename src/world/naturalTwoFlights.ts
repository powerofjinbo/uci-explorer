import type {Section} from './construction'
import {CONCRETE,FORMED,type Tint} from './mesh'
import type {XY} from './surveySites'
import {concrete} from './naturalFacade'
import {halfRise,polar,riser,runs} from './naturalPlan'

// The straight and winding flights are cast slabs. Their undersides slope
// continuously between landings, with an exposed riser at each nose.
export function castFlight(s:Section,ends:(t:number)=>[XY,XY],base:number,detail:boolean) {
  const at=([u,v]:XY,y:number)=>s.at(u,y,v)
  const along=(a:XY,b:XY,t:number):XY=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  for(let k=0;k<runs;k++){
    const f=k/runs,t=(k+1)/runs
    let [a,b]=ends(f),[d,c]=ends(t)
    if((b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0])){
      const start=a,end=d
      a=b;b=start;d=c;c=end
    }
    const y=base+(k+1)*riser,lo=base-.298+halfRise*f,hi=base-.298+halfRise*t
    const A=at(a,y),B=at(b,y),C=at(c,y),D=at(d,y)
    s.g.quad(A,B,C,D,'#a9a398',CONCRETE)
    s.g.quad(at(d,hi),at(c,hi),at(b,lo),at(a,lo),concrete,FORMED)
    s.g.quad(at(a,y-riser),at(b,y-riser),B,A,concrete,FORMED)
    s.g.quad(A,D,at(d,hi),at(a,lo),concrete,FORMED)
    s.g.quad(C,B,at(b,lo),at(c,hi),concrete,FORMED)
    if(!detail)continue
    const slip=(i:XY,j:XY,u:number)=>at(along(i,j,u),y+.002)
    s.g.quad(slip(a,d,.056),slip(b,c,.056),slip(b,c,.18),slip(a,d,.18),'#625f5a')
  }
}

// A solid ring segment, with a separate finish on its walking surface.
export function sector(s:Section,r0:number,r1:number,from:number,to:number,y:number,top:number,c:Tint,m=0,n=1,
  floor:Tint=c,fm=m) {
  const a=Math.min(from,to),b=Math.max(from,to),p=s.at,g=s.g
  const q=(r:number,t:number,h:number)=>{const [u,v]=polar(r,t);return p(u,h,v)}
  for(let i=0;i<n;i++){
    const k=a+(b-a)*i/n,l=a+(b-a)*(i+1)/n
    g.quad(q(r0,k,top),q(r0,l,top),q(r1,l,top),q(r1,k,top),floor,fm)
    g.quad(q(r1,k,y),q(r1,l,y),q(r0,l,y),q(r0,k,y),c,m)
    g.quad(q(r1,k,y),q(r1,k,top),q(r1,l,top),q(r1,l,y),c,m,-1,-1)
    g.quad(q(r0,l,y),q(r0,l,top),q(r0,k,top),q(r0,k,y),c,m,-1,-1)
  }
  g.quad(q(r1,b,y),q(r1,b,top),q(r0,b,top),q(r0,b,y),c,m,-1,-1)
  g.quad(q(r0,a,y),q(r0,a,top),q(r1,a,top),q(r1,a,y),c,m,-1,-1)
}
