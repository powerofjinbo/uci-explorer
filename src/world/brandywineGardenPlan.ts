import {CourtGrade} from './highBayGrade'
import type {XY} from './surveySites'
import type {XYZ} from './mesh'
import {gardenBack,gardenEast,gardenY,span,terrace} from './brandywinePlan'

// The diagonal path is set out from the campus walk centreline and
// rectified on both ortho passes. Keep the lower stair landing tangent
// to the path, and both end sections square to their paving joints.
export const gardenStair={left:13.34,right:15.24,start:19.47,last:22.986,join:23.55,steps:12}
const {left,right,start,last,join,steps}=gardenStair
export const pathLift=.028
export const gardenExit={start:25.837,end:28.057}
const half=.66
const route:XY[]=[
  [-17.32,28.964],[-16.19,31.14],[-15.01,32.09],[-13.72,32.43],[-12.24,32.29],[-11.09,31.74],[-9.78,29.12],
  [-9.08,28.22],[-7.99,27.85],[-6.85,28.11],[-5.81,28.8],[-3.63,31.34],[-2.52,31.97],[-1.17,32.02],
  [-.04,31.4],[.24,30.37],[-.43,27.51],[-.19,26.41],[.51,25.42],[1.73,24.83],[3.25,24.87],[4.37,25.58],
  [5.06,26.68],[6.22,30.28],[6.95,31.46],[8.03,31.99],[9.19,32.1],[10.32,31.35],[10.65,30.29],[10.71,26.34],
  [11.12,25.12],[12.38,24.4],[left,join+half],[right,join+half],[16.34,24.41],[17.37,25.1],[17.93,26.32],
  [18.01,27.51],[17.58,29.2],[17.8,30.4],[18.8,31.31],[20.12,31.57],[21.56,31.05],[22.44,30.11],
  [22.74,28.95],[22.5,27.12],[22.68,25.96],[23.84,24.95],[25.13,24.88],[26.09,25.47],[27.05,27.18],
  [28.07,27.97],[29.04,28.21],[30.66,28.07],[gardenEast,26.97],
]
export const gardenPavers=new CourtGrade()
export const grating={x:24.106,end:32.67,z:20.421,front:23.433,h:13.235}
const pathY=(a:number)=>gardenY(a)+pathLift
const toe=pathY(left)-.009
const going=(last-start)/(steps-1)
export const riserB=(i:number)=>start+i*going
export const treadY=(i:number)=>terrace+(toe-terrace)*i/steps
export const landY=(a:number,b:number)=>pathY(a)+(toe-pathY(a))*(join-b)/(join-last)
for(let i=0;i<steps-1;i++){
  gardenPavers.pad([left,right],[riserB(i),riserB(i+1)],()=>treadY(i+1),'step',0)
}
gardenPavers.pad([left,right],[last,join],landY,'stone',0)

type Station={inner:XYZ,outer:XYZ,distance:number,x:number,z:number}
export const walkSections:Station[]=[]
function offset(i:number):XY {
  const [x,z]=route[i]
  if(i===0)return [.462,.887]
  if(i===route.length-1)return [1,0]
  if((x===left||x===right)&&z===join+half)return [1,0]
  const u=route[i-1],v=route[i+1],p=span(u,route[i]),q=span(route[i],v)
  const a=(x-u[0])/p+(v[0]-x)/q,b=(z-u[1])/p+(v[1]-z)/q
  return [a/Math.hypot(a,b),b/Math.hypot(a,b)]
}
// Hermite tangents are scaled to each chord, keeping the 1.32 m clear
// width around the tightest turns even when control spacing changes.
for(let i=1;i<route.length;i++) {
  const a=route[i-1],b=route[i],l=span(a,b),p=offset(i-1),q=offset(i)
  const n=Math.ceil(l/.348)
  for(let j=i===1?0:1;j<=n;j++) {
    const t=j/n,w=1-t
    const curve=(k:number)=>a[k]+(b[k]-a[k])*t*t*(3-2*t)+l*w*t*(p[k]*w-q[k]*t)
    const tangent=(k:number)=>6*t*w*(b[k]-a[k])+l*(p[k]*w*(1-3*t)+q[k]*t*(3*t-2))
    const x=curve(0),z=curve(1),dx=tangent(0),dz=tangent(1)
    const halfStep=half/Math.hypot(dx,dz)
    const point=(d:number):XYZ=>{
      const u=x+dz*halfStep*d
      return [u,pathY(u),z-dx*halfStep*d]
    }
    const inner=point(1),outer=point(-1),prev=walkSections[walkSections.length-1]
    if(prev) {
      gardenPavers.patch(prev.inner,prev.outer,outer,inner,'stone')
      gardenPavers.side(prev.inner,inner,.074)
      gardenPavers.side(outer,prev.outer,.074)
    }
    const distance=prev?prev.distance+Math.hypot(prev.x-x,prev.z-z):0
    walkSections.push({inner,outer,distance,x,z})
  }
}

// Three timber pull-outs start precisely on a verged curve. Their boards
// pitch with the roof. Each seat stays level on its own supporting base.
export const gardenSeats=[
  {x:-5.337,z:31.063,yaw:.901,w:1.656},
  {x:8.202,z:26.971,yaw:-.147,w:2.463},
  {x:7.973,z:25.793,yaw:.667,w:1.436},
  {x:13.496,z:30.711,yaw:0,w:3.616},
  {x:14.843,z:29.305,yaw:0,w:1.848},
]
function beside(from:number,to:number,side:'inner'|'outer'):XY[] {
  return walkSections.filter(p=>p.distance>=from&&p.distance<=to)
    .map(p=>[p[side][0],p[side][2]])
}
export const timberBays:XY[][]=[
  [...beside(16.781,19.15,'outer'),[-5.018,32.213],[-6.301,30.548]],
  [...beside(47.624,50.103,'inner'),[8.167,24.776],[6.491,25.727],[7.133,27.842]],
  [...beside(44.289,46.617,'outer'),[16.279,28.842],[16.279,31.419]],
]
for(const rim of timberBays)gardenPavers.slab(rim,pathY,'red',.082)
export function besideSeat(a:number,b:number,r:number) {
  for(const {x,z,w,yaw} of gardenSeats) {
    const u=a-x,v=b-z,c=Math.cos(yaw),s=Math.sin(yaw)
    if(Math.abs(u*c+v*s)<w/2+r&&Math.abs(v*c-u*s)<.29+r)return true
  }
  return false
}
export const railRuns:XY[][]=[
  [[-13.82,gardenBack(-13.82)-.086],[11.4,19.384],[left+.038,19.384]],
  [[right-.038,19.384],[22.5,19.384],[27.291,20.035]],
]
