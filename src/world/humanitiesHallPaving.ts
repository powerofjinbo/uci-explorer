import {atGrade,GradeField,type Finish,type Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {rect,type Area} from './humanitiesHallPlan'
import {flightAt,flights} from './humanitiesHallLandscape'

export const paving=new GradeField()
export type Bed={name:string,path:XY[],top:number}
export const beds:Bed[]=[]
export function bed(name:string,path:XY[],y:Ground){
  const n=path.length
  const x=path.reduce((sum,p)=>sum+p[0],0)/n
  const z=path.reduce((sum,p)=>sum+p[1],0)/n
  beds.push({name,path,top:y(x,z)})
}
export const soil=(name:string,bound:Area,y:Ground)=>bed(name,rect(bound),y)
type Surface=Finish|((x:number,z:number)=>Finish|undefined)
export function field(xs:number[],zs:number[],y:Ground,finish:Surface='walk'){
  const p=atGrade(y)
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const x=xs[i-1],a=xs[i],z=zs[j-1],b=zs[j]
    const m=typeof finish==='string'?finish:finish((x+a)/2,(z+b)/2)
    if(m&&a-x>1e-6&&b-z>1e-6)paving.patch(p([x,z]),p([x,b]),p([a,b]),p([a,z]),m)
  }
}
export function strip(left:XY[],right:XY[],y:Ground,finish:Finish='walk'){
  const p=atGrade(y)
  for(let i=1;i<left.length;i++)
    paving.patch(p(left[i-1]),p(left[i]),p(right[i]),p(right[i-1]),finish)
}
export function platform(bounds:Area,y:Ground,finish:Finish='walk'){
  const [a,b,c,d]=bounds
  field([a,c],[b,d],y,finish)
}
export const ordered=(...xs:number[])=>Array.from(new Set(xs)).sort((a,b)=>a-b)
export const between=([u,v,a,b]:Area,x:number,z:number)=>x>=u&&x<=a&&z>=v&&z<=b
export const steps=(centers:number[],half=.381)=>centers.flatMap(x=>[x-half,x+half])
export const band=(centers:number[],x:number)=>centers.some(u=>Math.abs(u-x)<.381)

// Build each horizontal tread separately. The front riser and the side
// returns are carried in the same field, so the walking level coincides
// with the model even on the diagonal flight.
export function exteriorSteps(){
  for(const f of flights){
    const half=f.w/2,step=(f.top-f.base)/f.count
    if(f.landing){
      const p=atGrade(()=>f.base)
      paving.patch(p(flightAt(f,-half,0)),p(flightAt(f,-half,f.landing)),
        p(flightAt(f,half,f.landing)),p(flightAt(f,half,0)),'walk')
    }
    const pitch=(f.length-f.landing)/f.count
    for(let i=0;i<f.count;i++){
      const h=f.base+(i+1)*step
      const p=atGrade(()=>h),z=f.landing+pitch*i,b=z+pitch
      const A=p(flightAt(f,-half,z)),B=p(flightAt(f,half,z))
      const C=p(flightAt(f,half,b)),D=p(flightAt(f,-half,b))
      paving.patch(A,D,C,B,'step')
      paving.side(A,B,step+.018,'step')
      paving.side(A,D,step+.18)
      paving.side(B,C,step+.18)
    }
  }
}
