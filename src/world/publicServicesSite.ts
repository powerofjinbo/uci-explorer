import {registerTrees} from './registeredTrees'
import type {Path,Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {publicServicesGrid as grid,outlineAt,plan,type XY} from './surveySites'
import {courtX,courtZ,foyer,intoPS,walk} from './publicServicesPlan'

export const field=new CourtGrade()
const h=(u:number,v:number)=>foyer+.012*Math.min(0,v-1.144)+.006*(u-6.1)
const west=intoPS(-14.397,walk)
const court:XY[]=[[courtX,courtZ],[walk*Math.SQRT2-courtZ,courtZ],intoPS(18.813,10.753),intoPS(18.813,16.756),
  [16.422,7.781],[8.32,7.781],[8.32,15.439],intoPS(-14.397,16.756),west,[courtX,11.579]]
field.slab(court,()=>foyer,'walk',.592)
const exit=profile([[-18.656,1.974],[-11.667,2.131],[-5.63,2.119],[4.623,2.14],[23.58,2.139]])
field.slab([intoPS(-14.397,10.753),intoPS(-14.397,16.756),intoPS(-18.656,16.756),
  [-8.176,29.778],[-10.632,27.051],[-6.215,22.408],[-6.343,17.519],[-2.333,17.519]],
  (_u,v)=>v>25?2.593+.042*(v-27):exit(v),'walk',.74)
field.slab([intoPS(18.813,10.753),[20.584,-9.997],[24.311,-9.997],[24.534,-6.938],
  [29.578,-11.827],[31.057,-10.084],[22.219,-2.132],intoPS(18.813,16.756)],
  (_u,v)=>v< -5.63?Math.max(1.492,2.137+.087*(v+5.63)):foyer,'walk',.644)
field.pad([-9.966,-3.78,4.784,13.807,20.578],[-13.041,-10.443],h,'walk',.427)
// The north walk breaks the grade between the upper grass bank and
// the parking apron. Two paths cross the strip below the windows.
const parking=(u:number,v:number)=>1.328-.0113*u+.036*(v+23.354)
const stations=[-7.387,-.676,1.146,8.333,15.937,18.325,22.221,26.037,30.477]
field.pad(stations,[-26.314,-23.723,-18.45],parking,'stall',.692)
field.pad(stations,[-18.45,-16.588],(u,v)=>parking(u,v)+.062*(v+18.45),'walk',.655)
for(let i=1;i<=6;i++){
  const ends=[stations[i-1],Math.min(20.578,stations[i])]
  field.pad(ends,[-16.588,-13.041],(u,v)=>v> -13.08?h(u,v):parking(u,v)+.116,
    i===2||i===5?'walk':'earth',.596)
}
field.pad([20.584,24.311],[-16.588,-9.997],(u,v)=>v> -10?1.757:parking(u,v)+.116,'walk',.715)
const surface=courtSurface(field,grid,37)
export const servicesLevel=surface.level,underServices=surface.under
export const servicesEntry=plan(grid,6.834,6.738)
export const policeEntry=plan(grid,5.816,10.812)
export const beds:XY[]=[[1.453,14.786],[18.5,1.073]]
export function servicesPaths(paths:Path[],trees:Tree[]){
  // The old crown centre fell on the entry hood. Returns at 8.9–9.2 m
  // and the 2026 image place that tree in the southwest planting pocket.
  // Fit 98 returns within 2.22 m of the bed. Keep the trunk diameter
  // from the inventory and measure crown orientation in campus axes.
  registerTrees(trees,grid,[
    [[733.1,-60.93],[...beds[0],7.118,'oak',4.242,3.762,-3.0126,1,14,2287750967,951283369,2790338341]],
  ])
  const link=(id:number,...p:XY[])=>{
    if(!paths.some(r=>r.id===id))paths.push({id,k:'walk',w:1.959,p:outlineAt(grid,p)})
  }
  link(-7091,[4.872,6.807],[6.834,6.738],[6.834,4.251])
  link(-7092,[4.4,12.441],[5.816,10.812],[7.729,10.812])
}
