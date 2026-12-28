import type {XY} from './surveySites'
import {includes} from './plazaSite'

// The cast seats flare away from the doors. Sample the two edges from
// the same tangent, including the end faces at the path openings.
function curve([ax,az]:XY,[cx,cz]:XY,[bx,bz]:XY,width:number){
  const front:XY[]=[],back:XY[]=[]
  for(let i=0;i<=16;i++){
    const t=i/16,k=1-t
    const x=k*k*ax+2*k*t*cx+t*t*bx,z=k*k*az+2*k*t*cz+t*t*bz
    const dx=k*(cx-ax)+t*(bx-cx),dz=k*(cz-az)+t*(bz-cz)
    const d=width*.5/Math.hypot(dx,dz)
    front.push([x-dz*d,z+dx*d])
    back.push([x+dz*d,z-dx*d])
  }
  return {path:[...front,...back.slice().reverse()],front,back}
}
const wall=curve([-11.56,-.456],[-10.028,-1.109],[-10.43,-3.767],.409)
const outer=curve([-9.081,-4.561],[-7.339,-3.847],[-5.451,-4.863],.405)
const inner=curve([-2.781,-4.84],[-1.922,-4.591],[-.826,-4.204],.392)
export const careerSeats=[
  {...wall,top:.696},{...outer,top:.736},{...inner,top:.729},
]
export const careerMulch:XY[]=[
  [-12.676,-3.695],[-12.676,.303],[-11.753,.133],
  ...wall.back,[-11.439,-4.072],
]
export const mulchY=.428
export function courtEdge(u:number,v:number){
  if(u< -12.68||u> -.64||v> .31||v< -5.12)return
  for(const seat of careerSeats)if(includes(seat.path,u,v))return seat.top
  if(includes(careerMulch,u,v))return mulchY
}
