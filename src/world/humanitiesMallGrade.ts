import {CourtGrade} from './highBayGrade'
import type {Finish} from './studentGradeField'
import type {XYZ} from './mesh'
import type {XY} from './surveySites'
import {knot,type Station} from './humanitiesMallPlan'

const xyz=([x,z,y]:Station):XYZ=>[x,y,z]
export class MallGrade extends CourtGrade {
  panel(a:Station,b:Station,c:Station,d:Station,finish:Finish){
    this.patch(xyz(a),xyz(b),xyz(c),xyz(d),finish)
  }
  strip(a:Station[],b:Station[],finish:Finish){
    for(let i=1;i<a.length;i++)this.panel(a[i-1],b[i-1],b[i],a[i],finish)
  }
  rows(sections:Station[][],finish:Finish){
    for(let i=1;i<sections.length;i++)this.strip(sections[i-1],sections[i],finish)
  }
  flat(path:XY[],h:number,finish:Finish){
    this.polygon(path,()=>h,finish)
  }
  area(path:Station[],finish:Finish){
    this.polygon(path.map(([x,z])=>[x,z]),(u,v)=>path.find(([x,z])=>x===u&&z===v)![2],finish)
  }
  stair(a:XY,b:XY,c:XY,d:XY,h:number){
    this.panel(knot(a,h),knot(b,h),knot(c,h),knot(d,h),'step')
  }
}
