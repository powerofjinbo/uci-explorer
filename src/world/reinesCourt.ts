import {loadingDetails} from './reinesLoading'
import {gradedPaving} from './studentBookPaving'
import {yard} from './reinesYard'
import {Section} from './construction'
import type {Placement} from './craft'
import {AGGREGATE,TILES,type Batch,type XYZ} from './mesh'
import {reinesGrid} from './surveySites'
import {eastEdge,westEdge} from './reinesSite'
import {D,plaza} from './reinesPlan'
import {revolve,tangent} from './reinesArc'

// The front steps of Rowland and the portico of Reines share a podium.
// Keep the UVs on the plaza axes through the two clipped back corners.
export function reinesPlaza(g:Batch,f:Placement){
  const h=plaza
  const edge=(a:XYZ,b:XYZ)=>{
    g.quad(a,[a[0],7.92,a[2]],[b[0],7.92,b[2]],b,'#aba190',AGGREGATE)
  }
  for(let i=1;i<eastEdge.length;i++){
    const [x,v]=eastEdge[i-1],[y,z]=eastEdge[i]
    const a=f(westEdge,h,v),b=f(westEdge,h,z),c=f(y,h,z),d=f(x,h,v)
    g.quad(a,b,c,d,'#c0b7a8',AGGREGATE)
    const bottom=eastEdge[0][1]
    g.mapUV(0,v-bottom,0,z-bottom,y-westEdge,z-bottom,x-westEdge,v-bottom)
    edge(a,b)
    edge(c,d)
    if(i===1)edge(d,a)
    if(i===eastEdge.length-1)edge(b,c)
  }
  const s=new Section(g,reinesGrid)
  gradedPaving(s,yard)
  loadingDetails(s)
  // Traced on the 2026 ortho at radii 23–26 m. The brick strips fan
  // slightly wider than the colonnade. The four parasols occupy the bays.
  const clay='#a7604c',level=h+.007
  const band=(start:number,end:number,r:number)=>{
    revolve(s,[r+.291,level],[r-.291,level],start*D,end*D,clay,TILES,.013)
  }
  band(161,278,16.92)
  band(161,278,22)
  band(196.1,252.2,30.01)
  const ends=[29.25,29.11,31.42,37.69,37.66,33.05,31.91]
  for(let k=0;k<ends.length;k++){
    const angle=(169+17.1*k)*D
    const q=tangent(s,angle)
    const strip=(a:number,b:number)=>{
      const p=(u:number,v:number)=>q.at(u,level+.001,v)
      g.quad(p(-.291,a),p(-.291,b),p(.291,b),p(.291,a),clay,TILES)
      g.mapUV(0,a,0,b,.582,b,.582,a)
    }
    strip(14.15,16.64)
    strip(17.2,21.72)
    if(k>=2&&k<=4){
      strip(22.28,29.73)
      strip(30.29,ends[k])
    }else strip(22.28,ends[k])
  }
}
