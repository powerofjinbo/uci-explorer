// Two buildings share number 311. Coordinates along the office
// building run towards the exterior stair, +v faces the courtyard.
import type {XY} from './surveySites'

export const recId=158053291
export const recU=15.715,recV=5.62
export const floor=12.605,second=16.853,third=21.138,parapet=27.074
export const porch=[-1.418,9.987] as const
export const recess=3.287,post=[2.755,3.807] as const
export const groundDoors=[.77,5.434,7.966]
export const doorWidth=1.011,doorSet=.085
export const courtBays=[.938,4.136,7.344]
export const backBays=[-9.836,-6.788,-3.74,-.692,2.356,8.242,11.29]
export const endBays=[-2.557,.491]
export const boxPlan=(x:number,z:number,u:number,v:number):XY[]=>[[x,z],[u,z],[u,v],[x,v]]
export const recOutline=boxPlan(-recU,-recV,recU,recV)
const leaf=(u:number):XY[]=>{
  const left=u-doorWidth*.5,right=u+doorWidth*.5
  return [[right,recess],[right,recess-doorSet],[left,recess-doorSet],[left,recess]]
}
export const recWalls:XY[][]=[
  [[-recU,-recV],[recU,-recV],[recU,recV],[porch[1],recV],[porch[1],recess],
    ...groundDoors.slice().reverse().flatMap(leaf),[porch[0],recess],[porch[0],recV],[-recU,recV]],
  boxPlan(post[0],4.601,post[1],recV),
  boxPlan(6.611,8.984,19.493,9.15),boxPlan(7.037,7.076,15.69,7.242),
  // The transverse wall beneath the stair must stop at the mid-landing.
  // A full-height obstacle there would also seal off the upper return.
]
