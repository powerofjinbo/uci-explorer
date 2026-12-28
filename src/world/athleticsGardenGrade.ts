import {CourtGrade} from './highBayGrade'
import type {XYZ} from './mesh'
import type {Finish} from './studentGradeField'
import {slabs} from './athleticsSite'

// Stakes use the same (u, v, elevation) order as the 3DEP survey and the
// ground photographs. Convert to renderer order exactly once, in Garden.
export type Stake=[u:number,v:number,h:number]
const xyz=([u,v,h]:Stake):XYZ=>[u,h,v]
export const moved=([u,v,h]:Stake,x:number,z:number,y=0):Stake=>[u+x,v+z,h+y]
export const between=([u,v,y]:Stake,[x,z,h]:Stake,t:number):Stake=>[u+(x-u)*t,v+(z-v)*t,y+(h-y)*t]

// Reuse the actual endpoints of each previously drawn apron. The bridge,
// its four flights and the two levels of the courts keep their own levels.
export function join(name:string,index:number):Stake{
  const p=slabs.find(s=>s.name===name)!
  return [...p.path[index],p.h[index]]
}

export class Garden extends CourtGrade {
  panel(f:Finish,a:Stake,b:Stake,c:Stake,d=c){
    this.patch(xyz(a),xyz(b),xyz(c),xyz(d),f)
  }
  fan(f:Finish,a:Stake,...line:Stake[]){
    for(let i=1;i<line.length;i++)this.panel(f,a,line[i-1],line[i])
  }
  lip(f:Finish,h:number,...line:Stake[]){
    for(let i=1;i<line.length;i++)this.side(xyz(line[i-1]),xyz(line[i]),h,f)
  }
  // Adjacent cross sections may meet in a point at the end of a divider.
  stitch(f:Finish,a:Stake[],b:Stake[]){
    for(let i=1;i<a.length;i++)this.panel(f,a[i-1],a[i],b[i],b[i-1])
  }
}
