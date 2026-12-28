import {CourtGrade,profile} from './highBayGrade'
import type {Ground,Finish} from './studentGradeField'
import type {XY} from './surveySites'
import type {XYZ} from './mesh'

// Separate levels at the crossing by the elevator. Lower circulation
// continues below the south gallery and the upper landing by the lift.
export const court=new CourtGrade(),upper=new CourtGrade(),underpass=new CourtGrade()
export const even=(y:number)=>()=>y
export const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
export const alongV=(p:XY[])=>{
  const f=profile(p)
  return (_:number,v:number)=>f(v)
}

export type Flight={
  across:boolean;start:number;end:number;left:number;right:number
  n:number;bottom:number;top:number;rails:number[]
}
export const flights:Flight[]=[]
export function flight(across:boolean,start:number,end:number,left:number,right:number,n:number,
  bottom:number,top:number,rails:number[],field=court) {
  flights.push({across,start,end,left,right,n,bottom,top,rails})
  const station=(i:number)=>start+i*(end-start)/n
  const point=(a:number,b:number,h:number):XYZ=>across?[a,h,b]:[b,h,a]
  for(let j=0;j<n;j++){
    const a=station(j),b=station(j+1)
    const y=mix(bottom,top,j/n),h=mix(bottom,top,(j+1)/n)
    const l=point(a,left,h),r=point(a,right,h)
    const t=point(b,left,h),u=point(b,right,h)
    field.patch(l,r,u,t,'curb')
    field.side(point(a,left,Math.max(h,y)),point(a,right,Math.max(h,y)),Math.abs(h-y),'curb')
    field.side(l,t,.437)
    field.side(r,u,.437)
  }
}
export type Bed={u:number;v:number;b:number;f:number;y:Ground;grass:boolean}
export const musicMediaBeds:Bed[]=[]
export function garden(u:number,v:number,b:number,f:number,y:Ground,grass=false,cuts:number[]=[],rows:number[]=[]){
  musicMediaBeds.push({u,v,b,f,y,grass})
  court.pad([u,...cuts,b],[v,...rows,f],y,grass?'road':'earth',.457)
}
export function panel(u:number,v:number,b:number,f:number,y:Ground,finish:Finish='walk',drop=.537){
  court.pad([u,b],[v,f],y,finish,drop)
}
