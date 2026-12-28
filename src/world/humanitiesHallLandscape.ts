import type {XYZ} from './mesh'
import type {XY} from './surveySites'
import {deck,leftGap,middle,rightGap,type Area} from './humanitiesHallPlan'

// West tie line, in the shared Krieger/Humanities frame [u, y, v].
// It leaves the grove between the Ring Mall and the steep bank intact.
export const humanitiesHallWest:XYZ[]=[
  [-50,.45,29.6],[-50,.47,33.71],[-42,.604,33.71],[-34.508,.731,33.71],
  [-34.508,.719,42.46],[-34.508,.696,51],[-34.508,.575,60],[-34.508,.515,67],
  [-34.508,.369,71.635],[-39.362,.32,71.635],[-43.991,.197,71.635],
  [-43.288,.139,75.204],[-42.85,.135,76.737],[-42.42,.119,78.514],[-40.974,.113,84.32],
]
export const seamHigh:XY[]=[[-50,.45],[-42,.60],[-34,.737],[-23.25,.737]]
export const seamBridge:XY[]=[[-23.25,-1.878],[-18,-1.90],[-14,-1.89],[-10,-1.98],[-4.88,-2.015]]
export const seamLow:XY[]=[[-4.88,-3.19],[2,-3.27],[10,-3.34],[18,-3.24],[25,-3.174],
  [29,-3.174],[36,-3.227],[45,-3.32]]
export const blend=(a:number,b:number,f:number)=>a+(b-a)*Math.max(0,Math.min(1,f))
export function profile(nodes:XY[]){
  return (x:number)=>{
    for(let i=1;i<nodes.length;i++){
      const [a,h]=nodes[i-1],[b,k]=nodes[i]
      if(x<=b)return blend(h,k,(x-a)/(b-a))
    }
    return nodes[nodes.length-1][1]
  }
}
export const roadProfile:XY[]=[[-42.42,.119],[-36,.101],[-31,.164],[-23,.311],[-16,.401],
  [-4,.568],[4,.704],[11,.775],[17,.752],[26,.546],[34,.461],[40,.353],[45,.334]]
export const roadGrade=profile(roadProfile)

export type Flight={
  x:number,z:number,w:number,angle:number,length:number,base:number,top:number,count:number,landing:number
}
export const entry:Flight={
  x:26.9475,z:29.327,w:2.795,angle:0,length:3.627,base:-3.167,top:-1.864,count:10,landing:.151,
}
export const eastFlight:Flight={
  x:37.3895,z:59.802,w:3.431,angle:0,length:5.285,base:-1.896,top:.367,count:15,landing:.044,
}
export const backFlight:Flight={
  x:39.632,z:(rightGap[0]+rightGap[1])/2,w:rightGap[1]-rightGap[0],angle:Math.PI/2,
  length:39.632-deck.right,base:.322,top:middle,count:13,landing:0,
}
// The diagonal stair is visible in both orthophotos. The similarly
// pitched bank beside it is covered in ground cover, not paving.
export const gardenFlight:Flight={
  x:-29.2,z:69.39,w:1.864*Math.SQRT2,angle:Math.PI/4,length:3.351*Math.SQRT2,
  base:-1.835,top:.369,count:12,landing:.927,
}
export const flights=[entry,eastFlight,backFlight,gardenFlight]
export function flightAt(f:Flight,x:number,z:number):XY{
  const a=Math.cos(f.angle),b=Math.sin(f.angle)
  return [f.x+x*a-z*b,f.z+x*b+z*a]
}
export const rampCuts=[-42.263,-38.14,-27.454,-19.128]
export const runGrade=profile([[-42.263,.144],[-38.14,.359],[-27.454,1.086],[-19.128,1.727]])
export const turnGrade=(z:number)=>blend(middle,1.727,(z-leftGap[1])/(76.737-leftGap[1]))
export const suspended=(x:number,z:number,pad=0)=>
  x>=-19.128-pad&&x<=deck.left+pad&&z>=leftGap[0]-pad&&z<=76.737+pad
export const ramp:Area[]=[
  [-42.263,76.737,-19.128,76.737],[-42.263,78.514,deck.left,78.514],
  [-19.128,leftGap[0],-19.128,76.737],[-19.128,leftGap[0],deck.left,leftGap[0]],
  [deck.left,leftGap[1],deck.left,78.514],
]
export const seats:XY[]=[[-26.54,49.059],[-26.54,56.571],[-26.54,64.083]]
export const flatBeds:XY[]=[[-20.774,49.059],[-20.774,56.571],[-20.774,64.083]]
export const picnic:XY[]=[[-20.974,45.238],[-20.974,52.765],[-20.974,60.257]]
export const square=([x,z]:XY,h:number):Area=>[x-h,z-h,x+h,z+h]
