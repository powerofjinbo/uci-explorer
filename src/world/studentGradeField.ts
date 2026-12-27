import {ShapeUtils,Vector2} from 'three'
import type {XYZ} from './mesh'
import type {XY} from './surveySites'

export type Finish='walk'|'red'|'earth'|'curb'|'road'|'gutter'|'stone'|'step'|'stall'
type Face={a:XYZ,b:XYZ,c:XYZ,finish:Finish,det:number}
type Side={a:XYZ,b:XYZ,drop:number,finish:Finish}
export type Ground=(x:number,z:number)=>number
export type Edge=(t:number)=>number
const tile=(x:number)=>Math.floor(x*.5)
const key=(i:number,j:number)=>i*128+j
export const atGrade=(y:Ground)=>([x,z]:XY):XYZ=>[x,y(x,z),z]

// Use exactly the same breaklines, triangle diagonal and height datum
// for the paving mesh and for placing trees, drain lids and pedestrians.
// Two-metre buckets keep the query local even at a stepped transition.
export class GradeField {
  readonly faces:Face[]=[]
  readonly edges:Side[]=[]
  private readonly bins=new Map<number,Face[]>()
  private face(a:XYZ,b:XYZ,c:XYZ,finish:Finish){
    const det=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])
    if(Math.abs(det)<1e-9)return
    const f=det<0?{a,b,c,finish,det}:{a,b:c,c:b,finish,det:-det}
    this.faces.push(f)
    const i=tile(Math.min(a[0],b[0],c[0])),u=tile(Math.max(a[0],b[0],c[0]))
    const j=tile(Math.min(a[2],b[2],c[2])),v=tile(Math.max(a[2],b[2],c[2]))
    for(let x=i;x<=u;x++)for(let z=j;z<=v;z++){
      const k=key(x,z)
      let list=this.bins.get(k)
      if(!list){list=[];this.bins.set(k,list)}
      list.push(f)
    }
  }
  patch(a:XYZ,b:XYZ,c:XYZ,d:XYZ,finish:Finish){
    this.face(a,b,c,finish)
    this.face(a,c,d,finish)
  }
  polygon(points:XY[],y:Ground,finish:Finish){
    const corners=points.map(atGrade(y))
    for(const [i,j,k] of ShapeUtils.triangulateShape(points.map(p=>new Vector2(...p)),[]))
      this.face(corners[i],corners[j],corners[k],finish)
  }
  side(a:XYZ,b:XYZ,drop:number,finish:Finish='curb'){
    if(Math.hypot(a[0]-b[0],a[2]-b[2])>.00001)this.edges.push({a,b,drop,finish})
  }
  skirt(line:XY[],y:Ground,drop:number,finish:Finish='curb'){
    const p=line.map(atGrade(y))
    for(let i=1;i<p.length;i++)this.side(p[i-1],p[i],drop,finish)
  }
  // Sweep a transverse section along a sequence of surveyed stations.
  run(stations:number[],l:Edge,r:Edge,y:Ground,finish:Finish,swap=false,depth=0){
    const p=(t:number,d:Edge)=>atGrade(y)(swap?[d(t),t]:[t,d(t)])
    for(let i=1;i<stations.length;i++){
      const s=stations[i-1],t=stations[i]
      const a=p(s,l),b=p(s,r),c=p(t,r),d=p(t,l)
      this.patch(a,b,c,d,finish)
      if(depth){
        this.side(a,d,depth)
        this.side(c,b,depth)
        if(i===1)this.side(b,a,depth)
        if(i===stations.length-1)this.side(d,c,depth)
      }
    }
  }
  level(x:number,z:number){
    const list=this.bins.get(key(tile(x),tile(z)))
    if(!list)return
    for(const {a,b,c,det} of list){
      const dx=x-a[0],dz=z-a[2]
      const u=(dx*(c[2]-a[2])-dz*(c[0]-a[0]))/det
      if(u< -1e-7||u>1.0000001)continue
      const v=(dz*(b[0]-a[0])-dx*(b[2]-a[2]))/det
      if(v>=-1e-7&&u+v<=1.0000001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
    }
  }
}
export function divisions(a:number,b:number,spacing:number,cuts:number[]=[]){
  const n=Math.ceil((b-a)/spacing)
  const result=[a,b,...cuts.filter(x=>x>a&&x<b)]
  for(let i=1;i<n;i++){
    const x=a+(b-a)*i/n
    if(!cuts.some(t=>Math.abs(t-x)<.09))result.push(x)
  }
  return Array.from(new Set(result)).sort((a,b)=>a-b)
}
