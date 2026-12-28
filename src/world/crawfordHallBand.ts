import type { Section } from './construction'
import { ivory } from './crawfordHallPlan'
import { SANDED, type Tint } from './mesh'
import type { XY } from './surveySites'

// Extrude a section along a plan polyline with mitred corners. Travel with
// the outside on the right (south in the direction of +u). Section points
// are (outward, height), anticlockwise; an open section omits the last edge.
export function band(s:Section,path:XY[],profile:[number,number][],tint:Tint=ivory,closed=false,finish=SANDED,open=false){
  const n=path.length,segments=closed?n:n-1
  const way=Array.from({length:segments},(_,i)=>{
    const [a,b]=path[i],[c,d]=path[(i+1)%n],l=Math.hypot(c-a,d-b)
    return [-(d-b)/l,(c-a)/l]
  })
  const miter=path.map((_,i)=>{
    const p=way[i?i-1:closed?segments-1:0],q=way[i<segments?i:closed?0:segments-1]
    const k=1+p[0]*q[0]+p[1]*q[1]
    return [(p[0]+q[0])/k,(p[1]+q[1])/k]
  })
  const at=(i:number,[d,y]:[number,number])=>{
    const j=i%n
    return s.at(path[j][0]+miter[j][0]*d,y,path[j][1]+miter[j][1]*d)
  }
  const m=profile.length
  for(let i=0;i<segments;i++)for(let k=0;k<(open?m-1:m);k++){
    const a=profile[k],b=profile[(k+1)%m]
    s.g.quad(at(i+1,a),at(i+1,b),at(i,b),at(i,a),tint,finish)
  }
}
