import type {Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {triangulate} from './bonneyGrade'
import {arcR,grade} from './merageOnePlan'
import {center,drum,fromOne,interpolate,westArc,type Bed} from './merageCampusPlan'

// Unwrapped sections through the curved colonnade. On the aerial the
// five pale openings look alike. The laser profile resolves three flights
// separated by two recessed seats and the short seating bay to the south.
export const arcInner=55.44,arcSoil=56.638,arcSeat=59.364,arcOuter=61.548
export const arcBreaks=[13.283,15.708,17.916,20.325,22.54,24.956,27.234,29.622,31.816,34.215,36.504,38.832,41.052]
export const arcBays=[
  {a:0,b:1},{a:1,b:2,seat:true},{a:2,b:3},{a:3,b:4,steps:3},
  {a:4,b:5},{a:5,b:6,seat:true},{a:6,b:7},{a:7,b:8,steps:6},
  {a:8,b:9},{a:9,b:10,seat:true},{a:10,b:11},{a:11,b:12,steps:8},
].map(({a,b,seat,steps})=>({a:arcBreaks[a],b:arcBreaks[b],seat,steps}))
export const arcLights=[14.56,23.578,28.417,33.061,37.589]
export const arcHigh=profile([[13.283,6.309],[20.325,6.207],[29.622,6.224],[38.832,6.2],[41.052,6.181]])
export const arcBase=profile([[13.283,6.185],[15.708,6.073],[17.916,5.964],[20.325,5.824],
  [22.54,5.704],[24.956,5.589],[27.234,5.436],[29.622,5.334],[31.816,5.266],
  [34.215,5.151],[36.504,5.073],[38.832,5.018],[41.052,5.036]])
const bearing=Math.atan2(westArc(0,arcR)[1]-center[1],center[0]-westArc(0,arcR)[0])
export function radial(u:number,v:number){
  const a=Math.atan2(v-center[1],center[0]-u)
  return {s:(bearing-a)*arcR,r:Math.hypot(u-center[0],v-center[1])}
}
export const arcade:Ground=(u,v)=>{
  const {s,r}=radial(u,v)
  return interpolate(grade,arcHigh(s),(r-51.65)/(arcInner-51.65))
}
export const arcStation=(i:number)=>arcInner+.156+.333*i
export const arcWidth=(b:number,a:number)=>[a,(a+b)*.5,b]
const strip=(a:number,b:number,r:number)=>arcWidth(b,a).map(t=>westArc(t,r))
export const arcBand=(a:number,b:number,r:number,r1:number)=>[...strip(a,b,r),...strip(a,b,r1).reverse()]
export const arcWallGrade=(s:number)=>arcHigh(s)+.938
export const arcTread=(s:number,i:number,n:number)=>interpolate(arcHigh(s),arcBase(s)+.047,i/n)
export const arcSoilGrade:Ground=(x,z)=>{
  const {s,r}=radial(x,z)
  return interpolate(arcHigh(s)-.045,arcBase(s)+.297,(r-56.7)/(arcSeat-56.7))
}
export const arcBeds:Bed[]=arcBays.filter(b=>!b.steps).map(({a,b,seat})=>({
  name:'arc return',ring:arcBand(a,b,arcInner,seat?arcSeat:arcOuter),height:arcSoilGrade,
}))
export const firstArc=arcBreaks[0],lastArc=arcBreaks[arcBreaks.length-1]
export const arcToe=arcBays.flatMap(({a,b})=>strip(a,b,arcOuter).slice(0,-1)).concat([westArc(lastArc,arcOuter)])
export const arcHead=arcBays.flatMap(({a,b})=>strip(a,b,arcInner).slice(0,-1)).concat([westArc(lastArc,arcInner)])
export const northJoint=fromOne(-29.965,-12.655)
export const jointWall=fromOne(-18.7,-12.655)
export function arcCourt(field:CourtGrade){
  // The straight wall at the north end is skew to the aisle by 27 degrees.
  const inner=[...drum,jointWall,northJoint,...arcHead.slice().reverse()]
  triangulate(field,inner,[],arcade,'walk')
  field.skirt([...inner,inner[0]],arcade,.381)
  for(const {a,b,steps:n,seat} of arcBays){
    const width=arcWidth(b,a)
    const band=(r0:number,r1:number,h:Ground,f:'earth'|'walk'|'curb',drop=0)=>{
      for(let k=1;k<width.length;k++){
        const x=width[k-1],y=width[k]
        field.slab([westArc(x,r0),westArc(x,r1),westArc(y,r1),westArc(y,r0)],h,f,drop)
      }
    }
    if(n){
      const y=(i:number):Ground=>(x,z)=>arcTread(radial(x,z).s,i,n)
      band(arcInner,arcStation(0),y(0),'walk')
      for(let i=1;i<n;i++)band(arcStation(i-1),arcStation(i),y(i),'curb')
      for(let i=0;i<n;i++)field.skirt(strip(a,b,arcStation(i)),y(i),.221)
      band(arcStation(n-1),arcOuter,(x,z)=>{
        const {s,r}=radial(x,z)
        return interpolate(arcTread(s,n,n),arcBase(s),(r-arcStation(n-1))/(arcOuter-arcStation(n-1)))
      },'walk')
      continue
    }
    const end=seat?arcSeat:arcOuter
    band(arcInner,arcSoil,arcSoilGrade,'earth')
    band(arcSoil,arcSeat,arcSoilGrade,'earth')
    if(seat)band(arcSeat,arcOuter,(x,z)=>{
      const {s,r}=radial(x,z)
      return arcBase(s)+.023*(arcOuter-r)
    },'walk')
    else band(arcSeat,arcOuter,arcSoilGrade,'earth')
    const path=arcBand(a,b,arcInner,end)
    field.skirt([...path,path[0]],arcSoilGrade,1.283)
  }
}
