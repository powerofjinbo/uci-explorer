import type {Section} from './construction'
import {SANDED,type XYZ} from './mesh'
import {arc,path,rad} from './pslhPlan'

export const bone='#e5d9c7',sand='#b6a890',cast='#c6b69d',stone='#9a8a75',trim='#594047'
export const cornice='#ddd0ba',bronze='#563940',bronzeEdge='#8e6b65',shadow='#513e37'
export const clampAngle=(a:number)=>Math.min(90,Math.max(0,a))*rad

// Face the section out towards the audience on the plaza. Its X axis
// runs right to left with respect to the angular stations.
export function bay(s:Section,a:number,r:number){
  return s.turn(...arc(a,r),Math.PI+clampAngle(a))
}

// Sweep a profile line between the two straight legs. Supply one
// analytic normal at every sample, including the tangencies. Light
// charts remain ordinary quads and the specular lobe follows the curve.
export function sweep(s:Section,a:number,b:number,r:number,y:number,R:number,Y:number,c:string,
                      finish=SANDED,parts=36,spacing=0){
  const h=Math.hypot(Y-y,R-r),k=(Y-y)/h,t=(r-R)/h
  const normal=(angle:number):XYZ=>{
    const u=s.grid.angle+clampAngle(angle)
    return [k*Math.sin(u),t,-k*Math.cos(u)]
  }
  const at=(alpha:number,v:number,y:number)=>{
    const [x,z]=arc(alpha,v)
    return s.at(x,y,z)
  }
  const list=path(a,b,parts)
  let u=0
  for(let i=1;i<list.length;i++){
    const l=list[i-1],e=list[i],p=normal(l),q=normal(e)
    const A=at(l,r,y),B=at(l,R,Y),C=at(e,R,Y),D=at(e,r,y)
    const w=Math.hypot(D[0]-A[0],D[2]-A[2])
    const du=spacing ? .465*Math.max(1,Math.round(w/spacing)):w
    s.g.smoothPanel([A,B,C,D],[p,p,q,q],c,finish,u,0,du,h)
    u+=du
  }
}

export function ring(s:Section,a:number,b:number,r:number,R:number,y:number,Y:number,c:string,
                     finish=SANDED,seal=false){
  sweep(s,a,b,R,y,R,Y,c,finish)
  sweep(s,a,b,R,Y,r,Y,c,finish)
  sweep(s,a,b,r,Y,r,y,c,finish)
  sweep(s,a,b,r,y,R,y,c,finish)
  if(seal){
    const p=(v:number,t:number,h:number)=>{
      const [x,z]=arc(v,t)
      return s.at(x,h,z)
    }
    s.g.quad(p(a,r,y),p(a,r,Y),p(a,R,Y),p(a,R,y),c,finish)
    s.g.quad(p(b,r,y),p(b,R,y),p(b,R,Y),p(b,r,Y),c,finish)
  }
}
