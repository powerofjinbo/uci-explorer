import {ShapeUtils,Vector2} from 'three'
import type {GradeField} from './studentGradeField'
import type {XY} from './surveySites'

// Keep corners and intermediate stations identical on both sides of
// a joint, including the edge of a bed with a fall along its length.
export function stations(points:XY[]):XY[]{
  const dense:XY[]=[]
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%points.length]
    const n=Math.ceil(Math.hypot(u-x,v-z)/2.18)
    for(let j=0;j<n;j++)dense.push([x+(u-x)*j/n,z+(v-z)*j/n])
  }
  return dense
}

// Ear clipping alone can bridge several garden islands with one very
// long narrow triangle. Swap only interior diagonals of convex pairs,
// preserving every surveyed breakline. Prefer the larger minimum angle.
export function triangulate(field:GradeField,outline:XY[],holes:XY[][],
                            level:(u:number,v:number)=>number,finish:'walk'|'earth'|'red'){
  const vectors=(p:XY[])=>p.map(([x,z])=>new Vector2(x,z))
  const faces=ShapeUtils.triangulateShape(vectors(outline),holes.map(vectors))
  const points=[outline,...holes].flat(),n=points.length
  const area=(a:number,b:number,c:number)=>{
    const [x,z]=points[a],[u,v]=points[b],[r,s]=points[c]
    return (u-x)*(s-z)-(v-z)*(r-x)
  }
  const dist=(a:number,b:number)=>(points[a][0]-points[b][0])**2+(points[a][1]-points[b][1])**2
  const quality=(a:number,b:number,c:number)=>Math.abs(area(a,b,c))/(dist(a,b)+dist(a,c)+dist(b,c))
  for(let pass=0;pass<32;pass++){
    const edges=new Map<number,number>(),changed=new Set<number>()
    for(let i=0;i<faces.length;i++){
      for(let j=0;j<3;j++){
        const a=faces[i][j],b=faces[i][(j+1)%3],c=faces[i][(j+2)%3]
        const edge=Math.min(a,b)*n+Math.max(a,b)
        const other=edges.get(edge)
        if(other===undefined){edges.set(edge,i);continue}
        if(changed.has(other))continue
        const d=faces[other].find(t=>t!==a&&t!==b)!
        if(area(c,d,a)*area(c,d,b)>=-1e-10)continue
        const before=Math.min(quality(a,b,c),quality(a,b,d))
        if(Math.min(quality(c,d,a),quality(c,d,b))<=before+1e-8)continue
        faces[i]=[c,d,a]
        faces[other]=[c,d,b]
        changed.add(i)
        changed.add(other)
        break
      }
    }
    if(!changed.size)break
  }
  for(const [a,b,c] of faces)field.polygon([points[a],points[b],points[c]],level,finish)
}
