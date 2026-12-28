import {ShapeUtils,Vector2} from 'three'
import {CourtGrade} from './highBayGrade'
import type {Finish} from './studentGradeField'
import type {XYZ} from './mesh'
import type {XY} from './surveySites'
import {knot,type Station} from './humanitiesMallPlan'

const xyz=([x,z,y]:Station):XYZ=>[x,y,z]
// Ear clipping alone can make a long, nearly collinear triangle at the
// edge of a curve. Its last few millimetres then carry the whole rise of
// the footpath. Flip interior diagonals only, preserving the survey edges.
function gradedTriangles(path:Station[]){
  const n=path.length
  const faces=ShapeUtils.triangulateShape(path.map(([u,v])=>new Vector2(u,v)),[])
  const area=(i:number,j:number,k:number)=>{
    const [u,v]=path[i],[x,z]=path[j],[a,b]=path[k]
    return (x-u)*(b-v)-(a-u)*(z-v)
  }
  const score=(i:number,j:number,k:number)=>{
    const [u,v,h]=path[i],[x,z,y]=path[j],[a,b,r]=path[k]
    const dx=(y-h)*(b-v)-(r-h)*(z-v),dz=(r-h)*(x-u)-(y-h)*(a-u)
    const d=Math.abs(area(i,j,k))
    const size=(x-u)**2+(z-v)**2+(a-u)**2+(b-v)**2+(x-a)**2+(z-b)**2
    return (dx*dx+dz*dz)/(d*d)+.0001*size/d
  }
  for(let pass=0;pass<n;pass++){
    const edges=new Map<number,[number,number]>()
    const changed=new Set<number>()
    for(let i=0;i<faces.length;i++){
      const f=faces[i]
      for(let e=0;e<3;e++){
        const a=f[e],b=f[(e+1)%3],c=f[(e+2)%3]
        const other=edges.get(b*n+a)
        if(!other){edges.set(a*n+b,[i,c]);continue}
        const [j,d]=other
        if(changed.has(j)||area(c,d,a)*area(c,d,b)>=-1e-13)continue
        const before=score(a,b,c)+score(b,a,d)
        const after=score(a,d,c)+score(b,c,d)
        if(after<before-.000001){
          faces[i]=[a,d,c]
          faces[j]=[b,c,d]
          changed.add(i)
          changed.add(j)
          break
        }
      }
    }
    if(!changed.size)break
  }
  return faces
}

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
    for(const [a,b,c] of gradedTriangles(path))this.panel(path[a],path[b],path[c],path[a],finish)
  }
  stair(a:XY,b:XY,c:XY,d:XY,h:number){
    this.panel(knot(a,h),knot(b,h),knot(c,h),knot(d,h),'step')
  }
}
