import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,SANDED,shade,type XYZ} from './mesh'
import {arcR,onArc,type MeragePoint as P} from './merageOnePlan'

// Precast colours are read from sunlit faces in the two daylight photos,
// the courtyard metals and fair-faced concrete from the dusk photos.
export const mergePalette={
  frame:'#c6a677',lip:'#cfae7d',panel:'#ccb698',stucco:'#c39a5c',orange:'#b25a2b',
  concrete:'#a4a198',metal:'#66727f',trim:'#8d979f',fin:'#565d64',steel:'#777d80',
  pane:'#6d8b98',court:'#5a7583',film:'#7f979c',white:'#dedacb',wood:'#b0713a',slat:'#a9662f',
  plant:'#d2b079',louver:'#c9cdca',membrane:'#dddbd3',curb:'#d8cdb4',
}
const c=mergePalette

// A facade frame from its left to its right end, as seen from outside.
export function facadeRun(s:Section,a:P,b:P):[Section,number]{
  return [s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),Math.hypot(b[0]-a[0],b[1]-a[1])]
}

// Horizontal polygon with its lit side up or down.
export function plate(s:Section,path:P[],y:number,tint:string,finish=EXPOSED,down=false){
  const ring=path.map(p=>new Vector2(...p))
  for(const f of ShapeUtils.triangulateShape(ring,[])){
    const [a,b,d]=f.map(i=>ring[i])
    const turn=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)
    const [p,q,r]=[a,b,d].map(v=>s.at(v.x,y,v.y)) as [XYZ,XYZ,XYZ]
    if(turn>0===down)s.g.tri(p,q,r,tint,finish)
    else s.g.tri(p,r,q,tint,finish)
  }
}

// Vertical faces around a slab. Edges listed in skip stay open.
export function rim(s:Section,path:P[],y:number,top:number,tint:string,finish=EXPOSED,skip:number[]=[]){
  s.edges(path,(e,i,w)=>{if(!skip.includes(i))e.face(0,w,y,top,0,tint,finish,w,top-y)})
}

// One concentric strip on the curved wing, from s=a (south) to s=b.
export function arcBand(s:Section,a:number,b:number,y:number,top:number,back:number,front:number,
  tint:string,finish=SANDED,n=1,faces:{top?:boolean,under?:boolean}={top:true,under:true}){
  const p=(q:number,r:number,h:number)=>{const [u,v]=onArc(q,r);return s.at(u,h,v)}
  for(let i=0;i<n;i++){
    const l=a+(b-a)*i/n,m=a+(b-a)*(i+1)/n,w=m-l
    s.g.quad(p(l,front,y),p(l,front,top),p(m,front,top),p(m,front,y),tint,finish,w,top-y)
    if(faces.top)s.g.quad(p(m,back,top),p(m,front,top),p(l,front,top),p(l,back,top),tint,finish,w,front-back)
    if(faces.under)s.g.quad(p(l,back,y),p(l,front,y),p(m,front,y),p(m,back,y),shade(tint,.86),finish,w,front-back)
  }
}
// Flat bay on the curve between two arc distances. Its left end is north.
export function arcRun(s:Section,a:number,b:number,r=arcR):[Section,number]{
  return facadeRun(s,onArc(b,r),onArc(a,r))
}

export function reveal(s:Section,a:number,b:number,y:number,top:number,front:number,back:number,tint:string,finish=SANDED){
  const p=s.at,g=s.g,d=front-back
  g.quad(p(a,y,back),p(a,top,back),p(a,top,front),p(a,y,front),tint,finish,d,top-y)
  g.quad(p(b,y,front),p(b,top,front),p(b,top,back),p(b,y,back),tint,finish,d,top-y)
  g.quad(p(a,top,back),p(b,top,back),p(b,top,front),p(a,top,front),shade(tint,.86),finish,b-a,d)
  g.quad(p(a,y,front),p(b,y,front),p(b,y,back),p(a,y,back),tint,finish,b-a,d)
}

// Lit underside of a round fitting. The shared cylinder only closes its top.
export function lens(s:Section,u:number,y:number,v:number,r:number,tint='#fff0d2',sides=12){
  for(let i=0;i<sides;i++){
    const [a,b]=[i,i+1].map(j=>j*2*Math.PI/sides)
    const at=(q:number)=>s.at(u+r*Math.cos(q),y,v+r*Math.sin(q))
    s.g.tri(s.at(u,y,v),at(a),at(b),tint,LIGHT)
  }
}

// Wall with rectangular openings. Every opening is a real hole.
export type MerageHole={a:number,b:number,y:number,top:number}
export function perforated(s:Section,start:number,end:number,y:number,top:number,v:number,holes:MerageHole[],tint:string,finish=SANDED){
  const cuts=[...new Set([start,end,...holes.flatMap(h=>[h.a,h.b])])].filter(x=>x>=start&&x<=end).sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    if(b-a<.003)continue
    let q=y
    for(const h of holes.filter(h=>h.a<=a+.001&&h.b>=b-.001).sort((m,n)=>m.y-n.y)){
      if(h.y-q>.003)s.face(a,b,q,h.y,v,tint,finish,b-a,h.y-q)
      q=Math.max(q,h.top)
    }
    if(top-q>.003)s.face(a,b,q,top,v,tint,finish,b-a,top-q)
  }
}

// Horizontal-bar guard for the open stairs, following the pitch.
export function barGuard(s:Section,a:XYZ,b:XYZ,bars=5,posts=1.5){
  const w=Math.hypot(b[0]-a[0],b[2]-a[2])
  if(w<.05)return
  const lift=(p:XYZ,h:number):XYZ=>[p[0],p[1]+h,p[2]]
  s.pipe(lift(a,1.07),lift(b,1.07),.024,c.steel,6)
  for(let i=1;i<=bars;i++)s.pipe(lift(a,.12+i*.8/bars),lift(b,.12+i*.8/bars),.0085,c.steel,3)
  const n=Math.max(1,Math.round(w/posts))
  for(let i=0;i<=n;i++){
    const f=i/n,p:XYZ=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
    s.pipe(lift(p,-.12),lift(p,1.07),.021,c.steel,5)
  }
}

// Alternating concrete flights between floor and half landings. In the
// local frame the lower flight climbs along +u, the upper one returns.
export type Dogleg={
  floors:number[],mids:number[],
  near:number,start:number,end:number,far:number,
  lower:P,upper:P,width:P,first?:number,open?:boolean,
}
export function dogleg(s:Section,d:Dogleg,detail:boolean){
  const [l,r]=d.width,t=.2,p=s.at,g=s.g
  const slab=(a:number,b:number,y:number)=>s.block(a,b,y-t-.04,y,l,r,c.concrete,EXPOSED)
  for(let k=1;k<d.floors.length;k++)slab(d.near,d.start,d.floors[k])
  for(const y of d.mids)slab(d.end,d.far,y)
  for(let k=0;k<d.mids.length;k++){
    for(const [lane,y,top,a,b] of [[d.lower,d.floors[k],d.mids[k],d.start,d.end],[d.upper,d.mids[k],d.floors[k+1],d.end,d.start]] as [P,number,number,number,number][]){
      const n=Math.round((top-y)/.172),run=(b-a)/n,rise=(top-y)/n,[v,w]=lane
      if(detail)for(let j=0;j<n;j++){
        const x0=a+j*run,x1=x0+run,h=y+(j+1)*rise
        s.block(Math.min(x0,x1)-.012,Math.max(x0,x1)+.012,h-rise-.03,h,v+.05,w-.05,c.concrete,EXPOSED)
      }
      const under=(x:number,h:number,z:number)=>p(x,h-t-.035,z)
      const over=(x:number,h:number,z:number)=>p(x,h+(detail?.05:0),z)
      const forward=b>a
      for(const [z,z1] of [[v,v+.05],[w-.05,w]]){
        const A=under(a,y,z1),B=over(a,y,z1),C=over(b,top,z1),D=under(b,top,z1)
        const E=under(a,y,z),F=over(a,y,z),G=over(b,top,z),H=under(b,top,z)
        if(forward){g.quad(D,C,B,A,c.concrete,EXPOSED);g.quad(E,F,G,H,c.concrete,EXPOSED);g.quad(F,B,C,G,c.concrete,EXPOSED)}
        else{g.quad(A,B,C,D,c.concrete,EXPOSED);g.quad(H,G,F,E,c.concrete,EXPOSED);g.quad(G,C,B,F,c.concrete,EXPOSED)}
      }
      const q=[under(a,y,v),under(a,y,w),under(b,top,w),under(b,top,v)] as [XYZ,XYZ,XYZ,XYZ]
      if(forward)g.quad(q[3],q[2],q[1],q[0],shade(c.concrete,.9),EXPOSED)
      else g.quad(q[0],q[1],q[2],q[3],shade(c.concrete,.9),EXPOSED)
      if(!detail){
        const u=[over(a,y,v),over(a,y,w),over(b,top,w),over(b,top,v)] as [XYZ,XYZ,XYZ,XYZ]
        if(forward)g.quad(u[0],u[1],u[2],u[3],c.concrete,EXPOSED)
        else g.quad(u[3],u[2],u[1],u[0],c.concrete,EXPOSED)
        continue
      }
      for(const z of [v+.025,w-.025])barGuard(s,[a,y,z],[b,top,z])
    }
  }
  if(!detail)return
  // Landing guards. Floor landings stay open where they meet the doors.
  for(const y of d.mids){
    barGuard(s,[d.end,y,l+.04],[d.far-.04,y,l+.04])
    barGuard(s,[d.far-.04,y,l+.04],[d.far-.04,y,r-.04])
    barGuard(s,[d.far-.04,y,r-.04],[d.end,y,r-.04])
  }
  for(let k=1;k<d.floors.length;k++){
    barGuard(s,[d.near+.04,d.floors[k],d.upper[0]<d.lower[0]?l+.04:r-.04],[d.start,d.floors[k],d.upper[0]<d.lower[0]?l+.04:r-.04])
  }
}

export function metalDoor(s:Section,a:number,b:number,y:number,top:number,v:number,tint:string,n=1){
  s.block(a-.07,b+.07,y,top+.07,v-.02,v+.03,shade(tint,.7),ALUMINUM)
  for(let i=0;i<n;i++){
    const w=(b-a)/n,l=a+i*w+.012,r=l+w-.024
    s.face(l,r,y+.015,top,v+.045,tint,ALUMINUM)
    s.box(i%2?l+.09:r-.09,y+1.02,v+.085,.035,.2,.06,'#b9bdbb',ALUMINUM)
  }
}
