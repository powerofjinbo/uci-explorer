import type {Section} from './construction'
import {ALUMINUM,GLASS,MEMBRANE,SANDED,type Tint,type XYZ} from './mesh'
import type {P,Plane} from './trevorTheatrePlan'

// Colours are balanced between the evening view, the shaded end wall and
// the two aerials. The stucco has no joints in any of the photographs.
export const stucco='#cbb797',fascia='#d3c4a8',maroon='#4b3431',crownMetal='#b99d7f'
export const blue='#435283',blueDark='#38456f',silver='#c5c1b5',bronze='#38322d'
export const white='#e7e8e4',curbWhite='#eeeeea',pad='#a5a7a6',concrete='#b9b1a3',pane='#3c4b50'
export const steel='#a8aaa7'

// Miter each corner of a wall line at a constant outward distance.
export function offset(path:P[],i:number,d:number,closed:boolean):P {
  const n=path.length,side=(a:P,b:P):P=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])
    return [-(b[1]-a[1])/l,(b[0]-a[0])/l]
  }
  const before=closed||i>0?side(path[(i+n-1)%n],path[i]):undefined
  const after=closed||i<n-1?side(path[i],path[(i+1)%n]):undefined
  const [a,b]=[before??after!,after??before!],k=d/(1+a[0]*b[0]+a[1]*b[1])
  return [path[i][0]+k*(a[0]+b[0]),path[i][1]+k*(a[1]+b[1])]
}

// Carry a wall section around a building. Normals vary along the profile
// while the mitred corners remain sharp.
export function sweep(s:Section,path:P[],closed:boolean,profile:P[],tint:string,finish=SANDED,smooth=true){
  const {c,s:q}=s.grid,n=path.length
  const slope=profile.map((_,j)=>{
    const flat=(a:P,b:P):P=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,(a[0]-b[0])/l]}
    const l=j?flat(profile[j-1],profile[j]):undefined,r=j<profile.length-1?flat(profile[j],profile[j+1]):undefined
    const a=l??r!,b=r??l!,k=Math.hypot(a[0]+b[0],a[1]+b[1])||1
    return [(a[0]+b[0])/k,(a[1]+b[1])/k] as P
  })
  for(let i=0;i<(closed?n:n-1);i++){
    const a=path[i],b=path[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),out=[-(b[1]-a[1])/l,(b[0]-a[0])/l]
    let run=0
    for(let j=0;j<profile.length-1;j++){
      const [d,y]=profile[j],[e,h]=profile[j+1],rise=Math.hypot(e-d,h-y)
      if(rise<.0001)continue
      const at=(k:number,x:number,z:number)=>{const p=offset(path,k,x,closed);return s.at(p[0],z,p[1])}
      const right=(i+1)%n,points=[at(right,d,y),at(right,e,h),at(i,e,h),at(i,d,y)]
      if(smooth){
        const normal=([m,t]:P):XYZ=>[m*(c*out[0]-q*out[1]),t,m*(q*out[0]+c*out[1])]
        const lo=normal(slope[j]),hi=normal(slope[j+1])
        s.g.smoothPanel(points,[lo,hi,hi,lo],tint,finish,l,run,-l,rise)
      }else{
        s.g.quad(points[0],points[1],points[2],points[3],tint,finish,l,rise)
        s.g.mapUV(l,run,l,run+rise,0,run+rise,0,run)
      }
      run+=rise
    }
  }
}

// Clip a convex outline to the side where f is positive.
export function clip(path:P[],f:(p:P)=>number):P[]{
  const out:P[]=[]
  path.forEach((p,i)=>{
    const q=path[(i+1)%path.length],a=f(p),b=f(q)
    if(a>=0)out.push(p)
    if(a>=0!==b>=0){const t=a/(a-b);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}
  })
  return out
}
export const rect=(a:number,v:number,b:number,d:number):P[]=>[[a,v],[a,d],[b,d],[b,v]]

// The visible surface is the lowest plane at each point. Cutting the plan
// along the exact creases keeps ridges straight at both levels of detail.
export function drape(s:Section,area:P[],planes:Plane[],tint:string,lift=0,finish=MEMBRANE){
  const at=([a,b,c]:Plane,[u,v]:P)=>a*u+b*v+c
  planes.forEach((plane,i)=>{
    let part=area
    planes.forEach((other,j)=>{
      if(i!==j&&part.length>2)part=clip(part,p=>at(other,p)-at(plane,p)+(j>i?1e-9:0))
    })
    for(let k=1;k<part.length-1;k++){
      const [a,b,c]=[part[0],part[k],part[k+1]]
      if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-6)continue
      s.g.tri(s.at(a[0],at(plane,a)+lift,a[1]),s.at(b[0],at(plane,b)+lift,b[1]),s.at(c[0],at(plane,c)+lift,c[1]),tint,finish)
    }
  })
}

export function under(s:Section,u:number,end:number,v:number,front:number,y:number,tint:Tint,finish=SANDED){
  const p=s.at
  s.g.quad(p(u,y,front),p(u,y,v),p(end,y,v),p(end,y,front),tint,finish,front-v,end-u)
}

// Glazed opening with a slim perimeter frame and equal lights.
export function glazed(s:Section,film:Section|undefined,a:number,b:number,y:number,top:number,v:number,n:number,
  detail:boolean,frame=bronze,w=.06){
  ;(film??s).face(a,b,y,top,v,pane,GLASS,n)
  if(!detail)return
  for(let i=0;i<=n;i++)s.box(a+(b-a)*i/n,(y+top)/2,v+.035,w,top-y,.09,frame,ALUMINUM)
  for(const h of [y+w/2,top-w/2])s.box((a+b)/2,h,v+.035,b-a,w,.09,frame,ALUMINUM)
}

// A pair of plain metal doors in a shallow recess.
export function doorway(s:Section,a:number,b:number,y:number,top:number,v:number,n:number,detail:boolean,c=bronze){
  s.face(a,b,y,top,v+.012,c,ALUMINUM)
  if(!detail)return
  const w=(b-a)/n
  for(const u of [a+.03,b-.03])s.box(u,(y+top)/2,v+.04,.07,top-y,.11,maroon,ALUMINUM)
  s.box((a+b)/2,top-.03,v+.04,b-a,.07,.11,maroon,ALUMINUM)
  for(let i=0;i<n;i++){
    const l=a+w*i
    if(i)s.box(l,(y+top)/2,v+.03,.016,top-y-.06,.05,'#1f1c1a',ALUMINUM)
    const grip=i%2?l+.12:l+w-.12
    s.box(grip,y+1.03,v+.075,.03,.4,.045,'#b9b6ae',ALUMINUM)
    s.box(l+w/2,y+.14,v+.024,w-.16,.2,.012,'#7a746a',ALUMINUM)
  }
}

// Open steel flooring. Laser pulses pass through these decks and return
// from the ground, so the bars are kept separate in the detailed mesh.
export function grating(s:Section,a:number,b:number,n:number,f:number,y:number,detail:boolean,c=steel){
  const w=b-a,d=f-n,deep=.16
  if(!detail){
    s.lid(a,b,n,f,y,'#7d8180',ALUMINUM)
    under(s,a,b,n,f,y-.05,'#5a5e5e',ALUMINUM)
    return
  }
  for(const v of [n+.03,f-.03])s.box((a+b)/2,y-deep/2,v,w,deep,.06,c,ALUMINUM)
  for(const u of [a+.03,b-.03])s.box(u,y-deep/2,(n+f)/2,.06,deep,d-.12,c,ALUMINUM)
  const across=w>=d,l=across?w:d,count=Math.round(l/.15)
  for(let i=1;i<count;i++){
    const q=l*i/count
    if(across)s.box(a+q,y-.022,(n+f)/2,.024,.04,d-.12,'#8b908e',ALUMINUM)
    else s.box((a+b)/2,y-.022,n+q,w-.12,.04,.024,'#8b908e',ALUMINUM)
  }
}

// Two-line guard with regular uprights between points of equal height.
export function guard(s:Section,path:P[],y:number,h=1.02,c=steel,pitch=1.5){
  for(let i=0;i<path.length-1;i++){
    const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/pitch))
    for(const k of [h,h*.55])s.pipe([a[0],y+k,a[1]],[b[0],y+k,b[1]],k===h?.026:.017,c,6)
    for(let j=i?1:0;j<=n;j++){
      const u=a[0]+(b[0]-a[0])*j/n,v=a[1]+(b[1]-a[1])*j/n
      s.pipe([u,y,v],[u,y+h,v],.02,c,5)
    }
  }
}
