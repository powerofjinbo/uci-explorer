import type {Section} from './construction'
import {ALUMINUM,BOND,CURVED_BLOCK,type Tint,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {bandTop,course,plinth,plinthFoot,plinthSoldier} from './socialLecturePlan'

// Tints are ratios against the sunlit face brick in the same photograph.
export const buff='#d4b895',ochre='#a58461',umber='#6c483a',trim='#b89f84'
export const groove='#8a765f',shadow='#2f2a27',stuccoTint='#dcc09e',ceilingTint='#c9b69b'

// Upright bricks. The curved finish takes its courses from the texture
// coordinates, so a quarter turn stands them on end. Each stays within
// one half-lap of the pattern, which removes the bed joint.
const foot=.05*.3048,headUV=.45*.3048
export function soldiers(s:Section,u:number,end:number,y:number,top:number,v:number,c:Tint=ochre){
  const a=(200+Math.floor(u/course)-.036)*course
  s.face(u,end,y,top,v,c,CURVED_BLOCK)
  s.g.mapUV(foot,a+end-u,headUV,a+end-u,headUV,a,foot,a)
}

// The same course cut below a curved coping.
export function crownSoldiers(s:Section,u:number,end:number,y:number,yy:number,h:number,v:number,along:number){
  const p=s.at,a=along+20.3126
  s.g.quad(p(end,yy,v),p(end,yy+h,v),p(u,y+h,v),p(u,y,v),ochre,CURVED_BLOCK,1,1,.88)
  s.g.mapUV(foot,a+Math.hypot(end-u,yy-y),headUV,a+Math.hypot(end-u,yy-y),headUV,a,foot,a)
}

// Dark plinth below an ochre course. The front piers show the soldier
// course at their feet. On the long walls the grade covers it.
export function plinthed(s:Section,u:number,end:number,low:number,top:number,v:number,feet:boolean,detail:boolean){
  if(feet&&detail){
    s.face(u,end,low,plinthFoot,v,umber,BOND)
    soldiers(s,u,end,plinthFoot,plinthSoldier,v,umber)
  }
  s.face(u,end,feet&&detail?plinthSoldier:low,plinth,v,umber,BOND)
  soldiers(s,u,end,plinth,bandTop,v)
  s.face(u,end,bandTop,top,v,buff,BOND)
}

export function joint(s:Section,x:number,y:number,top:number,v:number,c:Tint=groove){
  s.face(x-.0055,x+.0055,y,top,v+.004,c)
}

export function pillar(s:Section,points:XY[],top:number,detail:boolean,grooves=false){
  // Movement joints show on the two sides of a pier, not on its face.
  s.edges(points,(t,i,w)=>{
    plinthed(t,0,w,4.94,top,0,true,detail)
    if(detail&&grooves&&i%2)for(const x of [.2032,w-.2032])joint(t,x,bandTop,top,0)
  })
}

// A ceiling or beam soffit. Points that turn from +u towards +v face down.
export function under(s:Section,p:XY[],y:number,c:Tint=ceilingTint,m=0){
  const at=(q:XY):XYZ=>s.at(q[0],y,q[1])
  if(p.length===3)s.g.tri(at(p[0]),at(p[1]),at(p[2]),c,m)
  else s.g.quad(at(p[0]),at(p[1]),at(p[2]),at(p[3]),c,m)
}

// One mitred length of coping between two matching offset chains.
export function cope(s:Section,o:XY,oo:XY,n:XY,nn:XY,y:number,h:number,c:Tint=trim){
  const p=(q:XY,y:number):XYZ=>s.at(q[0],y,q[1])
  s.g.quad(p(n,h),p(o,h),p(oo,h),p(nn,h),c,ALUMINUM)
  s.g.quad(p(oo,y),p(oo,h),p(o,h),p(o,y),c,ALUMINUM)
  s.g.quad(p(o,y),p(n,y),p(nn,y),p(oo,y),shadow)
  s.g.quad(p(n,y),p(n,h),p(nn,h),p(nn,y),c,ALUMINUM)
}
