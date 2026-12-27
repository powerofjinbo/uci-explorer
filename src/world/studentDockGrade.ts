import {gutter,nearCurb,sidewalk} from './studentPereiraSite'
export {canopyPiers as canopies} from './studentMainPlan'
import type {XY} from './surveySites'

// Coordinates use the main Student Center grid. The masonry returns
// are independent of the parking surface which falls towards both walls.
export const joinRoad=-32.54
export const curb=(x:number)=>Math.max(nearCurb(joinRoad),-49.655+.104*x)
export const walk=(x:number)=>curb(x)+sidewalk
export const dockWest=-6.34,dockEast=32.396
export const plantingEdge=-34.454,lowApron=-5.711,serviceFloor=-4.471
export const frontSteps={left:9.092,right:10.944,count:7,back:-9.447}
export const apronEdge=-8.768,rampFront=-11.636,rampBack=-10.127
export const highBay=26.631,highFace=-13.397
export const numberBays=[-4.263,-.103,4.026,8.21]
export const roadStations:XY[]=[
  [joinRoad,gutter(joinRoad)],[-26,-5.09],[-18,-4.746],[-9,-4.305],
  [-3,-4.012],[0,-3.882],[6,-3.646],[13,-3.395],[26,-2.994],
  [34,-2.692],[52,-2.16],[64,-1.744],[70,-1.575],[74,-1.455],
]

export function through(points:XY[],u:number){
  const last=points.length-1
  if(u<=points[0][0])return points[0][1]
  if(u>=points[last][0])return points[last][1]
  for(let i=1;i<=last;i++){
    const [b,v]=points[i]
    if(u>b)continue
    const [a,y]=points[i-1]
    return y+(v-y)*(u-a)/(b-a)
  }
  return points[last][1]
}

type Field={x:number[],z:number[],h:number[][]}
// A robust bilinear fit to the low 3DEP returns in the service yard.
// Keep the drain lines at the two edges and the convex crown in between.
export const lot:Field={
  x:[-6.34,-2.921,1.367,6.421,11.483,16.638,21.484,26.581,32.396],
  z:[-34.454,-29.672,-24.742,-20.156,-15.868,-11.616,-9.346],
  h:[
    [-4.599,-4.555,-4.533,-4.6,-4.73,-4.913,-5.1,-5.277,-5.479],
    [-4.823,-4.756,-4.694,-4.73,-4.821,-4.967,-5.136,-5.345,-5.613],
    [-5.054,-4.979,-4.846,-4.812,-4.855,-4.983,-5.122,-5.367,-5.643],
    [-5.241,-5.176,-5.028,-4.93,-4.918,-5.002,-5.088,-5.347,-5.649],
    [-5.35,-5.323,-5.198,-5.084,-5.033,-5.035,-5.071,-5.269,-5.628],
    [-5.414,-5.414,-5.311,-5.226,-5.174,-5.148,-5.208,-5.334,-5.551],
    [-5.432,-5.409,-5.373,-5.339,-5.3,-5.29,-5.329,-5.396,-5.475],
  ],
}
export const approach:Field={
  x:[-6.34,-2.921,1.367,6.421,8.416],
  z:[0,.281,.598,1],
  h:[
    [-3.949,-3.83,-3.685,-3.475,-3.377],
    [-4.143,-4.052,-3.895,-3.794,-3.892],
    [-4.379,-4.322,-4.214,-4.239,-4.333],
    [-4.599,-4.555,-4.533,-4.6,-4.651],
  ],
}
function interval(knots:number[],u:number){
  let i=0
  while(i<knots.length-2&&u>=knots[i+1])i++
  return i
}
export function elevation(f:Field,x:number,z:number){
  const i=interval(f.x,x),j=interval(f.z,z)
  const s=(x-f.x[i])/(f.x[i+1]-f.x[i]),t=(z-f.z[j])/(f.z[j+1]-f.z[j])
  return (1-t)*((1-s)*f.h[j][i]+s*f.h[j][i+1])+t*((1-s)*f.h[j+1][i]+s*f.h[j+1][i+1])
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.min(1,Math.max(0,t))
export const courtGrade=(x:number,z:number)=>elevation(lot,x,z)
export const serviceZ=(x:number,v:number)=>mix(walk(x),plantingEdge,v)
export function driveGrade(x:number,z:number){
  const d=walk(x)
  const v=Math.max(0,(z-d)/(plantingEdge-d))
  if(v>=1)return courtGrade(x,z)
  if(v>.598)return mix(elevation(approach,x,.598),courtGrade(x,plantingEdge),(v-.598)/.402)
  return elevation(approach,x,v)
}
export function laneY(x:number,z:number){
  const street=through(roadStations,x),d=z-curb(x)
  const step=.015+.126*Math.min(1,Math.max(0,(Math.abs(x-.677)-4.029)*.763))
  const path=street+step+.018*d
  const blend=Math.min(1,(x+7.701)/1.361,(7.284-x)/1.363)
  if(blend<=0)return path
  const edge=driveGrade(x,walk(x))
  return mix(path,edge,blend*Math.pow(Math.max(0,d/sidewalk),1.62))
}

export const dockRamp:XY[]=[
  [10.136,-5.237],[12.019,-5.218],[16.739,-4.92],[18.216,-4.915],
  [23.162,-4.565],[24.822,-4.549],
]
export function rampY(x:number,z:number){
  return through(dockRamp,x)+(z-rampFront)*.013
}
export function upperY(x:number,z:number){
  // Fit the walking strip behind the incline independently from the
  // trailer dock. Its measured crossfall persists to the back wall.
  const inner=-4.482729-.000714*(x-17)+.027015*(Math.min(z,-7.987)+8.6)
  const outer=serviceFloor+.0047*(z+8.626)+.026
    -.025*Math.max(0,Math.min(1,(highFace+.47-z)/.47))
  const landing=mix(serviceFloor,inner,(x-frontSteps.right)/.619)
  return mix(landing,outer,(x-24.822)/(highBay-24.822))
}
export function yardY(x:number,z:number){
  let y=driveGrade(x,z)
  if(x>8.318&&x<13.032&&z>rampFront-1.38){
    const f=Math.min(1,(x-8.318)/1.581,(13.032-x)/.921,(z-rampFront+1.38)/1.38)
    y=mix(y,Math.min(y,rampY(x,z)-.012),f)
  }
  return y
}
export function dockY(x:number,z:number){
  const {left,right,back,count}=frontSteps
  if(z>=apronEdge&&x<left)return lowApron
  if(x>=left&&x<right&&z>=back)
    return lowApron+Math.min(count,1+Math.floor(count*(x-left)/(right-left)))*(serviceFloor-lowApron)/count
  if(x<left&&z>apronEdge-.679)
    return mix(courtGrade(x,apronEdge-.679),lowApron,1+(z-apronEdge)/.679)
  if((x>=right&&z>=rampBack)||(x>=highBay&&z>=highFace))return upperY(x,z)
  if(z>=rampFront&&z<rampBack&&x>=10.136&&x<=24.822)return rampY(x,z)
  return yardY(x,z)
}

// The same official plan draws the upper wall on x=32.25 and brings
// the shop back to x=41.75 on level one. The return starts at the last
// painted parking stall. Array entries are structural pier centre lines.
export const storeSet=41.756,returnZ=-30.982,eastZ=-10.531
export const lowX=-14.036,lowZ=-11.994
export const washBay=[4.691,10.843,-5.912] as const
export const receiving=[20.322,23.065,-5.069] as const
// A transverse drain lies just outside the column line. Laser returns
// extend about 1.7 m under the slab. Ease the fitted slope into a level
// threshold at the rear, where the deck obscures the floor from above.
export const insideBreak=dockEast+1.691
export const rearFloor=-5.442
export function belowShop(x:number,z:number){
  const h=courtGrade(dockEast,z),run=.08353
  if(x<=insideBreak)return h+run*(x-dockEast)
  return mix(h+run*(insideBreak-dockEast),rearFloor,(x-insideBreak)/(storeSet-insideBreak))
}
export const covered=(x:number,z:number)=>x>=dockEast&&x<=storeSet&&z>=returnZ&&z<=eastZ
export const edgeOfLot=(x:number)=>x>dockEast?returnZ:plantingEdge
export const westOfLot=(z:number)=>z<lowZ?dockWest:lowX
export const rightOfDrive=(z:number)=>5.921+2.495*Math.max(0,Math.min(1,(z+38.817)/4.363))**2
export function lowReturn(x:number,z:number){
  if(z>=apronEdge)return lowApron
  const face=mix(-5.386,lowApron,(z-lowZ-.914)/2.2)
  return mix(face,dockY(dockWest,z),(x-lowX)/(dockWest-lowX))
}
export function loadingSurface(x:number,z:number,margin=0){
  if(x<joinRoad-margin||x>storeSet+margin||z< -53.37||z> -5.069+margin)return
  if(z<walk(x)){
    if(z>=curb(x)-margin&&x<=storeSet+margin)return laneY(x,z)
    return
  }
  if(z<plantingEdge){
    if(x<dockWest-margin||x>rightOfDrive(z)+margin)return
    return driveGrade(x,z)
  }
  if(z<edgeOfLot(x-margin)-margin||x<westOfLot(z+margin)-margin)return
  if(x<lowX-margin)return
  if(x<dockWest){
    if(z<lowZ-margin||z> -7.573+margin)return
    return lowReturn(x,z)
  }
  const far=x>=29.323?eastZ:x>=receiving[0]&&x<=receiving[1]?receiving[2]:
    x>=washBay[0]&&x<=washBay[1]?washBay[2]:-7.573
  if(z>far+margin)return
  if(x>dockEast&&z<highFace)
    return belowShop(x,z)
  return dockY(x,z)
}
export function belowLot(x:number,z:number,raw:number){
  if(x<joinRoad-1.392||x>storeSet+1.436||z< -53.378||z> -3.674)return raw
  if(z<walk(x)+1.429&&z>curb(x)-1.39){
    raw=Math.min(raw,through(roadStations,x)-.089)
  }
  if(z>=walk(x)-1.383&&z<=plantingEdge+1.461&&x>=dockWest-1.436&&x<rightOfDrive(z+1.436)+1.461){
    raw=Math.min(raw,driveGrade(x,z)-.246)
  }
  if(z>=plantingEdge-1.436&&z< -3.668){
    if(x>=dockWest-1.463&&x<dockEast+1.442)
      raw=Math.min(raw,courtGrade(Math.min(x,dockEast),Math.min(z,apronEdge))-.206)
    if(x>lowX-1.464&&x<frontSteps.right+1.421&&z>lowZ-1.466)
      raw=Math.min(raw,lowApron-.202)
    if(x>=dockEast-1.447&&z>returnZ-1.438)
      raw=Math.min(raw,-5.903)
  }
  return raw
}
