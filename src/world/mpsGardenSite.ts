import {CourtGrade,courtSurface} from './highBayGrade'
import type {XYZ} from './mesh'
import {metric,mpsGrid,pivot,type XY} from './surveySites'

// Looking back towards the Northeast Entrance of the arena, the short
// flights in front of the camera descend into the sunken garden. Fit the
// five runs to the ground returns independently of the gallery above.
export const gardenGrid=pivot(mpsGrid,-75.596,37.5624,-.76886)
export const gardenLip=[-4.806,-.512,3.648,7.886,12.033]
export const gardenDatum=[-2.588,-3.476,-4.384,-5.263,-6.133,-7.023]
export const gardenCount=6,gardenRun=2.518
export const gardenLow=-1.024,gardenHigh=1.854
export const gardenSteps=new CourtGrade()
export const gardenPoint=(s:number,v:number):XY=>[s-.129*v,v]
export const gardenAt=(s:number,h:number,v:number):XYZ=>[s-.129*v,h,v]
export const gardenFalls:{s:number,y:number,h:number}[]=[]
let start=-6.566
function tread(end:number,h:number){
  const a=gardenAt(start,h,gardenLow),b=gardenAt(start,h,gardenHigh)
  const c=gardenAt(end,h,gardenHigh),d=gardenAt(end,h,gardenLow)
  gardenSteps.patch(a,b,c,d,'walk')
  gardenSteps.side(a,d,.786)
  gardenSteps.side(c,b,.846)
  start=end
}
for(const [i,s] of gardenLip.entries()){
  const h=gardenDatum[i],d=(gardenDatum[i+1]-h)/gardenCount
  for(let j=0;j<gardenCount;j++){
    const t=s+(j+.5)*gardenRun/gardenCount
    tread(t,h+d*j)
    gardenFalls.push({s:t,y:h+d*j,h:h+d*(j+1)})
  }
}
tread(16.728,gardenDatum[5])
const surface=courtSurface(gardenSteps,gardenGrid,20)
export const underGarden=surface.under,gardenLevel=surface.level
export function gardenBarrier(x:number,z:number,y:number,r:number){
  if(Math.abs(x-gardenGrid.x)>19||Math.abs(z-gardenGrid.z)>19||y> -.51)return false
  const [u,v]=metric(gardenGrid,x,z)
  const s=u+.129*v
  return s> -5.638-r&&s<15.44+r&&(
    Math.abs(v-gardenLow)<r+.102||Math.abs(v-gardenHigh)<r+.171)
}
