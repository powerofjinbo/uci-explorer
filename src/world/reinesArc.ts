import type {Section} from './construction'
import type {Tint,XYZ} from './mesh'

// Surfaces of revolution about the origin of a section, with a smooth
// normal at every corner. Each profile runs anticlockwise round the solid
// when the axis is on the left: up an outside face, inwards over a top, down
// an inside face and outwards along a soffit.
export type Profile=[r:number,y:number]
export const spot=(s:Section,r:number,a:number,y:number):XYZ=>s.at(r*Math.cos(a),y,r*Math.sin(a))

export function revolve(s:Section,from:Profile,to:Profile,a:number,b:number,tint:Tint,finish=0,
  grain=.045,seam?:number) {
  const [r,y]=from,[q,h]=to
  const l=Math.hypot(q-r,h-y),radial=(h-y)/l,rise=(r-q)/l
  const n=Math.max(1,Math.ceil((b-a)/grain-.0001))
  const angle=s.grid.angle
  const normal=(t:number):XYZ=>[radial*Math.cos(t+angle),rise,radial*Math.sin(t+angle)]
  const outer=Math.max(r,q)
  for(let i=0;i<n;i++){
    const t=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n
    const u=seam?(t-a)/seam*.465:(t-a)*outer,du=seam?(w-t)/seam*.465:(w-t)*outer
    s.g.smoothPanel([spot(s,r,t,y),spot(s,q,t,h),spot(s,q,w,h),spot(s,r,w,y)],
      // Sheet metal has a rule at the origin of its length axis. Start clear of it.
      [normal(t),normal(t),normal(w),normal(w)],tint,finish,u,seam?90+Math.abs(r-q):0,du,seam?Math.sign(h-y)*l:l)
  }
}
export function sweep(s:Section,profile:Profile[],a:number,b:number,tint:Tint,finish=0,grain=.045) {
  for(let i=1;i<profile.length;i++)revolve(s,profile[i-1],profile[i],a,b,tint,finish,grain)
}
// A radial cheek between two radii. `ahead` faces increasing azimuth.
export function cheek(s:Section,inner:number,outer:number,a:number,y:number,top:number,ahead:boolean,
  tint:Tint,finish=0,innerY=y) {
  const p=(r:number,h:number)=>spot(s,r,a,h)
  if(ahead)s.g.quad(p(outer,y),p(outer,top),p(inner,top),p(inner,innerY),tint,finish)
  else s.g.quad(p(inner,innerY),p(inner,top),p(outer,top),p(outer,y),tint,finish)
}
// Position a flat frame on a circle, +v along the radius.
export const tangent=(s:Section,az:number)=>s.turn(0,0,az-Math.PI/2)
