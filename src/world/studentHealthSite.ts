import type {Path} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {ceFiveGrid,ceSixGrid,clinicGrid,metric,outlineAt,plan,type XY} from './surveySites'
import {ceFiveFloor,ceSixFloor,sixWalls,clinicFloor,lobbyFloor} from './studentHealthPlan'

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
export function nearFlightRail(f:Flight,x:number,z:number,r:number){
  const c=Math.cos(f.angle),s=Math.sin(f.angle),dx=x-f.x,dz=z-f.z
  const u=dx*c+dz*s,v=dz*c-dx*s
  return u>-.219-r&&u<f.run+.21+r&&Math.abs(Math.abs(v)-f.half+.099)<r+.039
}

export const clinicFlight:Flight={
  x:-29.082,z:-1.892,angle:Math.PI,steps:8,run:2.709,half:1.183,low:7.689,high:8.838,
}
export const front=new CourtGrade()
const courtGrade=profile([[-29.082,7.689],[-27.912,7.679],[-23.083,7.721],[-21.318,lobbyFloor]])
front.pad([-29.082,-27.912,-23.083,-21.28],[-3.716,.755],courtGrade,'walk')
front.pad([-27.912,-23.083,-21.28],[.755,4.294],courtGrade,'walk')
front.pad([-26.892,-23.083,-21.28],[-5.788,-3.716],courtGrade,'walk')
for(const [b,f] of [[-9.102,-5.788],[4.294,10.883]]){
  front.pad([-23.914,-23.083,-21.28],[b,f],courtGrade,'walk')
}
// The screened vestibule still needs a relief cut behind the glazing.
// Its terrazzo is part of the building, not the outdoor concrete walk.
front.pad([-21.28,-19.414],[-3.501,5.703],()=>lobbyFloor,'step',0)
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

const clinic=courtSurface(front,clinicGrid,37)
export function healthLevel(x:number,z:number){
  if(x>559&&x<684&&z>21&&z<121)return clinic.level(x,z)??fiveCourt.level(x,z)??sixCourt.level(x,z)
}
export function underHealth(x:number,z:number,raw:number){
  if(x<559||x>684||z<21||z>121)return raw
  return fiveCourt.under(x,z,sixCourt.under(x,z,clinic.under(x,z,raw)))
}
export function healthObstacle(x:number,z:number,r:number){
  if(x>=580&&x<=590&&z>97&&z<111)return nearFlightRail(sixFlight,...metric(ceSixGrid,x,z),r)
  if(x>=604&&x<=613&&z>71&&z<86)return nearFlightRail(fiveFlight,...metric(ceFiveGrid,x,z),r)
  if(x<598||x>608||z<35||z>47)return false
  return nearFlightRail(clinicFlight,...metric(clinicGrid,x,z),r)
}
export const clinicArrival=plan(clinicGrid,-25.154,.98)
export function healthPaths(paths:Path[]){
  const place=(...a:XY[])=>outlineAt(clinicGrid,a)
  for(const p of paths){
    const [x,z]=p.p
    if(x===584.53&&z===103.83){
      p.p=outlineAt(ceSixGrid,[[-38.829,6.448],[-40.877,6.448]])
      p.w=2.206
    }
    if(x===670.21&&z===100.42)p.p=[...p.p.slice(0,6),...outlineAt(ceSixGrid,[
      [37.783,7.126],[22.541,7.125],[-12.46,6.75],[-38.829,6.448],
    ])]
    if(x===582.88&&z===40.02)p.p=[x,z,...place([-34.062,-1.892],[-29.082,-1.892],[-27.86,-1.892])]
    if(x===651.65&&z===46.74)p.p=place([19.167,6.986],[27.404,6.986])
    if(x===635.75&&z===70.53)p.p=[...place([1.96,29.426],[1.96,33.264]),635.64,77.3,662.93,77.26]
  }
  if(!paths.some(p=>p.id===-50005)){
    // The narrow path follows the north wall as far as the red wing.
    paths.push({id:-50005,k:'walk',w:1.726,p:place([-27.808,-24.431],[-9.097,-24.408])})
  }
  if(!paths.some(p=>p.id===-50002)){
    const line=(...xy:XY[])=>outlineAt(ceFiveGrid,xy)
    paths.push({id:-50002,k:'walk',w:2.169,p:line([-24.261,-.264],[-13.829,-.26])},
      {id:-50003,k:'walk',w:2.175,p:line([6.66,-.26],[15.771,-.26])},
      {id:-50004,k:'stairs',w:2.188,p:line([15.771,-.26],[17.039,-.26])})
  }
  if(!paths.some(p=>p.id===-50001))
    paths.push({id:-50001,k:'walk',w:2.218,p:place([-27.86,-1.892],[-25.154,.98],[-21.826,1.102])})
}

// CE5: the west entrance follows the tree-lined path up from the lot.
// The opposite recess has a much longer deck and a short stepped return.
export const fiveFlight:Flight={
  x:17.039,z:-.26,angle:Math.PI,steps:4,run:1.268,half:1.094,low:9.516,high:10.061,
}
export const five=new CourtGrade()
const west=profile([[-24.257,9.729],[-21.167,9.755],[-19.058,9.889],[-16.473,10.129],[-15.764,10.184],[-13.203,ceFiveFloor]])
five.pad([-24.257,-21.167,-19.058,-16.473,-15.764],[-1.369,.849],west,'walk',.795)
five.pad([-16.029,-15.764],[-2.341,-1.369],west,'walk',.792)
five.pad([-16.029,-15.764],[.849,1.828],west,'walk',.792)
five.pad([-15.764,-13.165],[-2.341,1.828],west,'walk',.796)
const east=profile([[6.151,ceFiveFloor],[10.131,10.183],[14.077,10.113],[15.771,10.061]])
five.pad([6.129,10.131,14.077,15.771],[-2.349,1.829],east,'walk',.724)
flight(five,fiveFlight)
five.pad([17.039,19.817],[-1.355,.835],profile([[17.039,9.516],[19.817,9.396]]),'walk')
const fiveCourt=courtSurface(five,ceFiveGrid,28)

// CE6: the long south walk stays at the classroom datum as the ground
// falls away to the north and at the west end of the building.
export const sixFlight:Flight={
  x:-40.877,z:6.448,angle:0,steps:6,run:2.048,half:1.103,low:11.13,high:12.12,
}
export const six=new CourtGrade()
six.pad([-44.741,-40.877],[5.345,7.551],profile([[-44.741,11.14],[-40.877,11.13]]),'walk')
flight(six,sixFlight)
for(const [[l],,[r,v]] of sixWalls){
  const y=(_x:number,z:number)=>ceSixFloor-(z-v)*.019
  six.pad([l,r],[v-.038,8.106],y,'walk',1.273)
}
six.pad([37.344,41.215],[8.106,10.947],(_,z)=>12.104+.019*(z-8.106),'walk',.699)
const sixCourt=courtSurface(six,ceSixGrid,49)

export const sixArrival=plan(ceSixGrid,-8.841,7.75),fiveArrival=plan(ceFiveGrid,-19.906,-.26)
