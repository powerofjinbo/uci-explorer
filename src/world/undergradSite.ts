import {ceSurface,pereiraSurface} from './undergradApproach'
import {CourtGrade,courtSurface} from './highBayGrade'
import {divisions} from './studentGradeField'
import {antGrid,educationAGrid,pivot,undergradGrid} from './surveySites'
import {antFloor,antReturn,bEntryNorth,bEntrySouth,westAngle,westCentre} from './undergradPlan'

// At 233 the approach rises in two short flights, with a level landing
// between them. The nosings bow out in the middle of the five-metre run.
export const antPaving=new CourtGrade()
export const antSteps=[8.868,9.301,9.738,10.697,11.088,11.482]
export const antStep=(i:number)=>antFloor+.16*i
export const antNose=(mid:number)=>(x:number)=>mid-.0298*(x-.656)**2
export const antStations=divisions(-2.16,2.872,.42,[.656])
const court=antPaving
const low=(u:number)=>antFloor+Math.max(0,u-4.2)*.0124
court.pad([-3.485,4.2,11.02],[4.21,7.089],low,'walk',.44)
court.slab([[11.02,4.21],[13.75,4.21],[14.292,3.771],[16.576,6.057],[15.3,7.332],
  antReturn(20.12,2.05),antReturn(20.12,5.28),antReturn(14.9,5.28),[11.02,7.089]],
  (_u,v)=>low(11.02)+Math.max(0,v-7.089)*.167,'walk',.62)
court.run(antStations,()=>7.089,antNose(antSteps[0]),()=>antFloor,'walk')
for(let j=0;j<antSteps.length;j++){
  const start=antNose(antSteps[j]),end=j<5?antNose(antSteps[j+1]):()=>11.875
  const h=()=>antStep(j+1)
  court.run(antStations,start,end,h,'stone')
  court.skirt(antStations.map(u=>[u,start(u)]),h,.165,'stone')
  for(const x of [-2.16,2.872])court.skirt([[x,start(x)],[x,end(x)]],h,.51)
}
court.pad([-2.16,2.872],[11.875,13.816],(_x,v)=>antStep(6)+.048*(v-11.875),'walk',.47)

const porch=courtSurface(antPaving,antGrid,24)

// The grade along the cycle link is lower than either long facade of
// 230. Trim the existing embankment only under the strip through the span.
export const portalPaving=new CourtGrade()
export const portalGrid=pivot(undergradGrid,...westCentre,westAngle)
const apron=(x:number)=>12.083+.0096*x
portalPaving.pad([-7.126,-3.35,3.13,7.23],[bEntryNorth,bEntrySouth],apron,'walk',.73)
portalPaving.pad([1.79,4.551],[-12.387,-10.392],()=>12.073,'walk')
portalPaving.pad([2.937,4.551],[-10.392,bEntryNorth],(x,v)=>12.073+
  (apron(x)-12.073)*(v+10.392)/(bEntryNorth+10.392),'walk')
const passage=courtSurface(portalPaving,portalGrid,16)
export const advisingPaving=new CourtGrade()
advisingPaving.slab([[-13.369,2.444],[-5.161,2.444],[-5.161,-.271],[-1.904,-.271],
  [-1.904,6.783],[-11.297,6.783],[-13.369,5.53]],
  (_x,v)=>11.257-.0031*(v-2.4),'walk')
const advising=courtSurface(advisingPaving,educationAGrid,17)
export function educationLevel(x:number,z:number){
  return porch.level(x,z)??passage.level(x,z)??advising.level(x,z)??ceSurface.level(x,z)??pereiraSurface.level(x,z)
}
export function underEducation(x:number,z:number,raw:number){
  const under=advising.under(x,z,passage.under(x,z,porch.under(x,z,raw)))
  return ceSurface.under(x,z,pereiraSurface.under(x,z,under))
}
