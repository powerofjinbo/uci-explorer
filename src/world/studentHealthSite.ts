import type {Path} from './campus'
import type {Section} from './construction'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {courtPaving} from './highBayPaving'
import {CONCRETE} from './mesh'
import {clinicGrid,metric,outlineAt,plan,type XY} from './surveySites'
import {clinicFloor,lobbyFloor} from './studentHealthPlan'

// A flight is measured from the low end with its own local +u going
// uphill. Place a single set of treads in the height field and mesh.
export type Flight={
  x:number;z:number;angle:number;steps:number;run:number;half:number;low:number;high:number
}
export function flight(field:CourtGrade,f:Flight){
  const {x,z,angle,steps,run,half,low,high}=f
  const c=Math.cos(angle),s=Math.sin(angle)
  const pos=(u:number,v:number):XY=>[x+c*u-s*v,z+s*u+c*v]
  const rise=(high-low)/steps
  for(let i=0;i<steps;i++){
    const a=run*i/steps,b=run*(i+1)/steps
    field.slab([pos(a,-half),pos(b,-half),pos(b,half),pos(a,half)],()=>low+rise*(i+1),'step',0)
  }
}
export function flightMesh(s:Section,f:Flight,detail:boolean){
  const {x,z,angle,steps,run,half,low,high}=f
  const t=s.turn(x,z,angle),rise=(high-low)/steps
  const steel='#545553',cast='#c7bba9'
  for(let i=0;i<steps;i++){
    const a=run*i/steps,b=run*(i+1)/steps,y=low+rise*(i+1)
    t.block(a,b,y-rise-.399,y,-half,half,cast,CONCRETE)
    if(detail)t.lid(a+.032,a+.066,-half+.1,half-.1,y+.003,'#736a5c')
  }
  for(const v of [half-.099,.099-half]){
    const n=Math.ceil(run/1.396),r=.035
    for(let i=0;i<=n;i++){
      const a=.081+(run-.162)*i/n,y=low+(high-low)*(a/run)+rise*.5
      t.box(a,y+.399,v,.058,1.024,.058,steel)
    }
    for(const y of detail?[.418,.92]:[.92]){
      const c=low+rise*.5+y,d=high+rise*.5+y
      t.pipe([0,c,v],[run,d,v],r,steel,6)
      if(y===.92){
        t.pipe([-.228,c,v],[0,c,v],r,steel,6)
        t.pipe([run,d,v],[run+.208,d,v],r,steel,6)
      }
    }
  }
}
export function nearFlightRail(f:Flight,x:number,z:number,r:number){
  const c=Math.cos(f.angle),s=Math.sin(f.angle),dx=x-f.x,dz=z-f.z
  const u=dx*c+dz*s,v=dz*c-dx*s
  return u>-.219-r&&u<f.run+.21+r&&Math.abs(Math.abs(v)-f.half+.099)<r+.039
}

export const clinicFlight:Flight={
  x:-29.082,z:-1.892,angle:Math.PI,steps:8,run:2.709,half:1.183,low:7.689,high:8.838,
}
const front=new CourtGrade()
const courtGrade=profile([[-29.082,7.689],[-27.912,7.679],[-23.083,7.721],[-21.318,lobbyFloor]])
front.pad([-29.082,-27.912,-23.083,-21.28],[-3.716,.755],courtGrade,'walk')
front.pad([-27.912,-23.083,-21.28],[.755,4.294],courtGrade,'walk')
front.pad([-26.892,-23.083,-21.28],[-5.788,-3.716],courtGrade,'walk')
for(const [b,f] of [[-9.102,-5.788],[4.294,10.883]]){
  front.pad([-23.914,-23.083,-21.28],[b,f],courtGrade,'walk')
}
front.pad([-21.28,-16.553],[-9.102,-6.935],()=>lobbyFloor,'walk')
front.pad([-21.28,-18.191],[8.707,10.883],()=>lobbyFloor,'walk')
flight(front,clinicFlight)
const upper=profile([[-34.062,8.935],[-31.791,8.838]])
front.pad([-34.062,-31.791],[-3.075,-.709],upper,'walk')
// East and south paths descend from the two secondary entrances before
// meeting the original path surfaces. Both are kept flush at the jambs.
const side=profile([[18.892,7.801],[20.021,7.747],[23.819,7.569],[27.249,7.414]])
front.pad([18.892,20.021,23.819,27.249],[5.805,8.193],side,'walk')
const south=profile([[29.11,clinicFloor],[30.101,7.675],[31.21,7.726],[33.264,7.947]])
front.pad([.748,3.171],[29.11,30.101,31.21,33.264],(_,v)=>south(v),'walk')

export function clinicPaving(s:Section,detail:boolean){
  const joint=courtPaving(s,front)
  flightMesh(s,clinicFlight,detail)
  if(!detail)return
  for(const x of [-26.841,-25.051,-23.091])joint([x,-5.786],[x,4.291])
  for(const z of [-8.682,-6.349,6.087,8.544,10.554])
    joint([-23.911,z],[z< -7?-16.559:z>9?-18.199:-21.29,z])
  for(const z of [-3.717,-1.605,.755,2.691])joint([-26.865,z],[-21.293,z])
  for(const x of [20.021,21.924,23.819,25.602])joint([x,5.812],[x,8.19])
  for(const z of [30.101,31.21,32.458])joint([.755,z],[3.161,z])
}

const clinic=courtSurface(front,clinicGrid,37)
export function healthLevel(x:number,z:number){
  return clinic.level(x,z)
}
export function underHealth(x:number,z:number,raw:number){
  return clinic.under(x,z,raw)
}
export function healthObstacle(x:number,z:number,r:number){
  if(x<598||x>608||z<35||z>47)return false
  return nearFlightRail(clinicFlight,...metric(clinicGrid,x,z),r)
}
export const clinicArrival=plan(clinicGrid,-25.154,.98)
export function healthPaths(paths:Path[]){
  const place=(...a:XY[])=>outlineAt(clinicGrid,a)
  for(const p of paths){
    const [x,z]=p.p
    if(x===582.88&&z===40.02)p.p=[x,z,...place([-34.062,-1.892],[-29.082,-1.892],[-27.86,-1.892])]
    if(x===651.65&&z===46.74)p.p=[...place([19.167,6.986],[27.249,6.986]),663.68,48.33]
    if(x===635.75&&z===70.53)p.p=[...place([1.96,29.426],[1.96,33.264]),635.64,77.3,665.42,77.26]
  }
  if(!paths.some(p=>p.id===-50001))
    paths.push({id:-50001,k:'walk',w:2.218,p:place([-27.86,-1.892],[-25.154,.98],[-21.826,1.102])})
}
