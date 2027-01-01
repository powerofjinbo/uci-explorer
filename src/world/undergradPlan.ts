import type {XY} from './surveySites'

// A single datum at 230, with independent bearings fitted to the ridges.
// All dimensions are metres. Aerial parallax across the site can be over
// a metre, so roof intersections and grades use the 3DEP returns.
export const educationAngle=.763012
export const educationIds={b:184993888,a:184993894,ant:2465618,ce4:184993889,ce3:184993830,small:184993845}
export const rectangle=(l:number,r:number,b:number,f:number):XY[]=>[[l,b],[r,b],[r,f],[l,f]]
export function offset(x:number,z:number,angle:number){
  const c=Math.cos(angle),s=Math.sin(angle)
  return (u:number,v:number):XY=>[x+u*c-v*s,z+u*s+v*c]
}

export const antFloor=12.035
export const antFace=4.27
export const antAxis:XY=[36,-23]
export const antReturn=offset(4,-7,Math.PI/4)
export const antPosts=[-3.03,-.85,1.33,3.51,5.69,7.87,10.05]
export const antRear:XY[]=[[-22.61,-9.24],[6.72,-9.24],[6.72,-6.65],[17.95,-6.65],
  [17.95,.35],[-.2,.35],[-6.9,-5.5],[-22.61,-5.5]]
export const antOutline:XY[]=[
  antReturn(17.95,-6.65),antReturn(6.72,-6.65),antReturn(6.72,-9.24),
  antReturn(-22.61,-9.24),antReturn(-22.61,-5.5),[2.87,-15.91],[1.67,-15.91],[1.67,-7.77],
  [-3.49,-7.77],[-3.49,-2.46],[-4.72,-2.46],[-4.72,1.91],[-3.49,1.91],[-3.49,7.07],
  [11,7.07],antReturn(14.9,5.28),antReturn(20.12,5.28),antReturn(20.12,2.05),
  antReturn(18.15,2.05),antReturn(18.15,.35),antReturn(17.95,.35),
]
export const antCourt:XY[]=[[3.93,1.91],[5.18,1.91],[5.18,-2.46],[3.93,-2.46],
  [3.93,-6.1],[4.41,-6.1],antReturn(14.9,.35),[13.77,4.27],[3.93,4.27]]
export const antWalls=[
  antRear.map(([x,z])=>antReturn(x,z)),rectangle(1.67,4.74,-15.91,-6.1),
  rectangle(-3.49,3.93,-7.77,antFace),rectangle(-4.72,5.18,-2.46,1.91),
  ...[[15.217,5.017],[17.767,5.017],[19.888,5.017],[19.888,2.303]].map(([x,z])=>
    rectangle(x-.078,x+.078,z-.078,z+.078).map(([u,v])=>antReturn(u,v))),
  ...antPosts.map(x=>rectangle(x-.078,x+.078,6.762,6.918)),
  rectangle(11.512,11.668,6.122,6.278),
  ...[4.02,6.2,8.38,10.56].map(x=>rectangle(x-.078,x+.078,4.182,4.338)),
]
