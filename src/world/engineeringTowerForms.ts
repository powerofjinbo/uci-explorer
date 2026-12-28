import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {SANDED,type Tint,type XYZ} from './mesh'
import type {XY} from './surveySites'

// A vertical section [v, y] drawn from the bottom up is swept along the
// wall. Its outer face lies on the +v side, and its soffits face down.
export function sweep(s:Section,a:number,b:number,cut:readonly XY[],c:Tint,m=SANDED){
  const p=s.at
  for(let i=1;i<cut.length;i++){
    const [v,y]=cut[i-1],[w,h]=cut[i]
    s.g.quad(p(b,y,v),p(b,h,w),p(a,h,w),p(a,y,v),c,m,b-a,Math.hypot(w-v,h-y))
  }
}

const same=(a:XYZ,b:XYZ)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-4

// Join two plan outlines with the same number of points. Coincident points
// become the apex of a triangle, as on the folded precast corners.
export function loft(s:Section,from:readonly XY[],y:number,to:readonly XY[],top:number,
  c:Tint|((i:number)=>Tint),m=SANDED,skip?:(i:number)=>boolean){
  for(let i=1;i<from.length;i++){
    if(skip?.(i-1))continue
    const tint=typeof c==='function'?c(i-1):c
    const a=s.at(from[i][0],y,from[i][1]),d=s.at(from[i-1][0],y,from[i-1][1])
    const b=s.at(to[i][0],top,to[i][1]),e=s.at(to[i-1][0],top,to[i-1][1])
    if(same(a,d)&&same(b,e))continue
    if(same(b,e))s.g.tri(a,b,d,tint,m)
    else if(same(a,d))s.g.tri(a,b,e,tint,m)
    else s.g.quad(a,b,e,d,tint,m)
  }
}

// Reflect an outline to the other half of an arm and keep its direction.
export const handed=(sign:number,p:readonly XY[]):XY[]=>
  sign>0?[...p]:p.map(([u,v]):XY=>[-u,v]).reverse()

// A flat panel of any outline with its reveals. The outline [a, y] runs
// anticlockwise when seen from the side of the larger t.
export function plate(s:Section,at:(a:number,y:number,t:number)=>XYZ,outline:readonly XY[],
  t0:number,t1:number,c:Tint,m=SANDED,reveal:Tint=c){
  const ring=outline.map(([a,y])=>new Vector2(a,y))
  for(const [i,j,k] of ShapeUtils.triangulateShape(ring,[])){
    const f=(n:number,t:number)=>at(outline[n][0],outline[n][1],t)
    s.g.tri(f(i,t1),f(j,t1),f(k,t1),c,m)
    s.g.tri(f(k,t0),f(j,t0),f(i,t0),c,m)
  }
  for(let i=0;i<outline.length;i++){
    const [a,y]=outline[i],[b,h]=outline[(i+1)%outline.length]
    s.g.quad(at(a,y,t0),at(b,h,t0),at(b,h,t1),at(a,y,t1),reveal,m)
  }
}

// Points on a rounded corner, excluding neither end.
export function bend(from:XY,corner:XY,to:XY,n:number):XY[]{
  return Array.from({length:n+1},(_,i):XY=>{
    const t=i/n,q=1-t
    return [q*q*from[0]+2*q*t*corner[0]+t*t*to[0],q*q*from[1]+2*q*t*corner[1]+t*t*to[1]]
  })
}

// A section [offset, y] carried around a rectangle with mitred corners.
export function collar(s:Section,u:number,v:number,cut:readonly XY[],c:Tint,m=SANDED){
  for(let k=0;k<4;k++){
    const t=s.turn(0,0,k*Math.PI/2),p=t.at
    const [w,d]=k%2?[v,u]:[u,v]
    for(let i=1;i<cut.length;i++){
      const [a,y]=cut[i-1],[b,h]=cut[i]
      t.g.quad(p(w+a,y,d+a),p(w+b,h,d+b),p(-w-b,h,d+b),p(-w-a,y,d+a),c,m,2*w,Math.hypot(b-a,h-y))
    }
  }
}

// Downward facing sheet.
export function under(s:Section,a:number,b:number,v:number,w:number,y:number,c:Tint,m=SANDED){
  const p=s.at
  s.g.quad(p(b,y,v),p(b,y,w),p(a,y,w),p(a,y,v),c,m,b-a,w-v)
}
