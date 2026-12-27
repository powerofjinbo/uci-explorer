import type {XY} from './surveySites'
import {driveGrade,walk,through,plantingEdge,dockWest,dockEast,storeSet,lowZ,
  rightOfDrive,laneY} from './studentDockGrade'

// Between the delivery apron and the rising sidewalk there is a strip
// of soil behind a retaining wall. Low returns survive under the ficus
// on three sections. Use the crease between the two trees as a break.
export const bedLeft=5.921,bedKnee=8.416
export const bankEnd=(x:number)=>x<=bedLeft?-38.817:
  x<bedKnee?-38.817+4.363*Math.sqrt((x-bedLeft)/(bedKnee-bedLeft)):plantingEdge
export const bankRear=(x:number)=>x<=dockEast?bankEnd(x):-36.016
const back:XY[]=[
  [bedLeft,-4.284],[8.416,-4.312],[11.483,-4.359],[14.48,-4.217],[16.638,-4.044],
  [21.484,-3.861],[24.393,-3.671],[26.581,-3.203],[29.207,-3.3],[32.396,-3.191],
  [35.642,-2.875],[39.194,-2.603],[storeSet,-2.289],
]
const front:XY[]=[
  [bedLeft,-4.299],[8.416,-4.496],[11.483,-4.442],[14.48,-4.391],[16.638,-4.291],
  [21.484,-3.895],[24.393,-3.737],[26.581,-3.674],[29.207,-3.591],[32.396,-3.587],
  [35.642,-3.252],[39.194,-2.896],[storeSet,-2.551],
]
export const bedStations=front.map(([x])=>x)
export const bankFold=(x:number)=>Math.min(-39.328,bankRear(x)-.37)
export const bankStart=(x:number)=>walk(x)-.018
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
export function bankY(x:number,z:number){
  const a=walk(x),b=bankFold(x),c=bankRear(x)
  const h=through(back,x),u=through(front,x)
  const slope=z>=b?mix(h,u,(z-b)/(c-b)):
    mix(laneY(x,a)-.046,h,Math.pow(Math.max(0,(z-a)/(b-a)),.571))
  // At the flare the soil meets the low curb. There is no step
  // across the foot of the driveway.
  const edge=driveGrade(rightOfDrive(z),z)+.121
  const shoulder=mix(edge,slope,(x-rightOfDrive(z))/1.563)
  return mix(laneY(x,a)-.051,shoulder,(z-a)/.978)
}
export const vergeX=(z:number)=>z< -34.861?-9.824:z< -26.528?-8.691:-7.946
export const vergeY=(z:number)=>driveGrade(dockWest,z)+.123
export function bedHeight(x:number,z:number){
  if(x>=bedLeft&&x<storeSet&&z>=walk(x)&&z<=bankRear(x)&&
      (z>=plantingEdge||x>=rightOfDrive(z)))return bankY(x,z)
  if(x>=-9.824&&x<dockWest&&z>=-41.348&&z<lowZ&&x>=vergeX(z))return vergeY(z)
}
export function beneathBed(x:number,z:number,y:number){
  if(x>=bedLeft-1.41&&x<storeSet+1.412&&z>=walk(x)-1.41&&z<=bankRear(x-1.47)+1.522)
    y=Math.min(y,bankY(Math.min(storeSet,x),Math.max(walk(x),z))-.364)
  if(x> -11.32&&x<dockWest+1.42&&z>=-42.549&&z<lowZ+1.42&&x>vergeX(z-1.47)-1.44)
    y=Math.min(y,vergeY(z)-.295)
  return y
}
