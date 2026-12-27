import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDSTONE,shade,type XYZ} from './mesh'
import {bay,bayHalf,capInner,eastBay,footing,frame,ground,head,nw,pale,se,sill,solid,storey,teal,
  westBay} from './mcgaughPlan'
import {vary} from './mcgaughSweep'

// Height of the rolled roof at a distance behind the front glazing.
export const bayRoof=(top:number,q:number)=>{
  const {r}=bay
  return q>=r?top:top-r+Math.sqrt(Math.max(0,r*r-(r-q)**2))
}
// Two vision-glass strips rise through thirteen narrow bays. All other
// lights are back-painted, including both splayed returns.
const vision=[1,2,10,11]
function bayFront(s:Section,top:number,parapet:number,detail:boolean){
  const {base,front,out,r,cells}=bay
  const p=s.at,g=s.g,spring=top-r,w=2*front/cells
  const levels:number[]=[ground]
  for(let y=sill-storey;y<spring-.8;y+=storey)for(const h of [y,y+head-sill])
    if(h>ground+.9&&h<spring-.45)levels.push(h)
  levels.push(spring)
  const rows=detail?levels:[ground,spring]
  s.face(-front,front,footing,ground,out,'#a7a49c',SANDSTONE)
  for(let i=0;i<cells;i++){
    const a=-front+i*w,b=a+w,glass=vision.includes(i)
    for(let j=0;j+1<rows.length;j++)
      s.face(a,b,rows[j],rows[j+1],out,glass?teal:shade(solid,.93+.1*vary(i,j)),glass?GLASS:ALUMINUM)
    const n=detail?6:3
    for(let j=0;j<n;j++){
      const at=(k:number)=>{
        const t=k*Math.PI/2/n,d=out-r+r*Math.cos(t),half=bayHalf(d)
        return {d,y:spring+r*Math.sin(t),a:i?a:-half,b:i<cells-1?b:half,
          n:[-s.grid.s*Math.cos(t),Math.sin(t),s.grid.c*Math.cos(t)] as XYZ}
      }
      const u=at(j),v=at(j+1)
      g.smoothPanel([p(u.b,u.y,u.d),p(v.b,v.y,v.d),p(v.a,v.y,v.d),p(u.a,u.y,u.d)],
        [u.n,v.n,v.n,u.n],glass?teal:shade(solid,1.05),glass?GLASS:ALUMINUM,3,j/n+4,1,1/n)
      if(detail&&i){
        const o=.03,[h,z]=[u,v].map((q,k)=>{
          const t=(j+k)*Math.PI/2/n
          return [q.y+o*Math.sin(t),q.d+o*Math.cos(t)]
        })
        g.quad(p(a+.028,h[0],h[1]),p(a+.028,z[0],z[1]),p(a-.028,z[0],z[1]),p(a-.028,h[0],h[1]),frame,ALUMINUM)
      }
    }
  }
  if(detail){
    for(let i=0;i<=cells;i++)s.box(-front+i*w,(ground+spring)/2,out+.025,.055,spring-ground,.07,frame,ALUMINUM)
    for(const y of levels)s.box(0,y,out+.02,2*front,.05,.06,frame,ALUMINUM)
  }
  const run=Math.hypot(base-front,out)
  for(const side of [-1,1]){
    const f=side<0?s.turn(-base,0,Math.atan2(out,base-front)):s.turn(front,out,Math.atan2(-out,base-front))
    const x=(q:number)=>side<0?run*(1-q/out):run*q/out
    f.face(0,run,footing,ground,0,'#a7a49c',SANDSTONE)
    for(let i=0;i<3;i++)for(let j=0;j+1<rows.length;j++)
      f.face(run*i/3,run*(i+1)/3,rows[j],rows[j+1],0,shade(solid,.86+.09*vary(i+side,j)),ALUMINUM)
    // The gable of the barrel is made from vertical strips up to its arc.
    const cuts=[0,.045,.13,.26,.45,.7,r,out]
    for(let i=0;i+1<cuts.length;i++){
      const [near,far]=[cuts[i],cuts[i+1]],[h,z]=[bayRoof(top,near),bayRoof(top,far)]
      const l=side<0?far:near,e=side<0?near:far,[lh,eh]=side<0?[z,h]:[h,z]
      const c=shade(solid,.9),a=f.at(x(e),spring,0),d=f.at(x(l),spring,0)
      if(near===0)g.tri(a,side<0?f.at(x(l),lh,0):f.at(x(e),eh,0),d,c,ALUMINUM)
      else g.quad(a,f.at(x(e),eh,0),f.at(x(l),lh,0),d,c,ALUMINUM)
    }
    if(detail){
      for(let i=1;i<3;i++)f.box(run*i/3,(ground+bayRoof(top,out*.333))/2-.1,.025,.055,bayRoof(top,out*.333)-ground-.2,.07,frame,ALUMINUM)
      for(const y of levels)f.box(run/2,y,.02,run,.05,.06,frame,ALUMINUM)
    }
    // Above the lower crown of the wing the side continues to its curb.
    const [b,c]=side<0?[0,capInner]:[capInner,0],u=side*base
    g.quad(p(u,top-2.2,b),p(u,top,b),p(u,top,c),p(u,top-2.2,c),shade(solid,.9),ALUMINUM)
  }
  const d=out-r,half=bayHalf(d)
  g.quad(p(-base,top,0),p(-half,top,d),p(half,top,d),p(base,top,0),pale,ALUMINUM)
  s.lid(-base,base,capInner,0,top,pale,ALUMINUM)
  s.block(-base-.02,base+.02,parapet-.45,parapet,capInner-.8,capInner,pale,ALUMINUM)
}
export function bays(s:Section,detail:boolean){
  bayFront(s.turn(westBay.u,westBay.v,westBay.angle),westBay.top,nw.roof+.12,detail)
  bayFront(s.turn(eastBay.u,eastBay.v,eastBay.angle),eastBay.top,se.roof+.12,detail)
}
