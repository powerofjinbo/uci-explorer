import {GradeField} from './studentGradeField'
import type {XYZ} from './mesh'
import {aisle,arc,front,levels,lip,rows,slab,stairs,street,throat,track} from './mpsPlan'

// Each ruled bay uses the same triangle diagonal for walking, the top of
// the slab and its soffit. End flights are open through all five storeys.
export function point(u:number,y:number,v:number):XYZ{
  const [x,z]=arc(u,v)
  return [x,y,z]
}
function parking(i:number){
  const field=new GradeField()
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j],mid=(a+b)*.5
    const panel=(c:number,d:number)=>{
      const p=(u:number,v:number)=>point(u,slab(i,u,v,d<=aisle,mid),v)
      field.patch(p(a,c),p(a,d),p(b,d),p(b,c),'road')
    }
    if(a>=stairs[1].u){
      panel(track,stairs[1].v-stairs[1].width)
      panel(stairs[1].v,aisle)
    }else panel(track,aisle)
    if(i===4&&a>=lip&&b<=throat)continue
    panel(aisle,front)
    if(b<=stairs[0].u){
      panel(front,stairs[0].v)
      panel(stairs[0].v+stairs[0].width,street)
    }else panel(front,street)
  }
  return field
}
export const decks=levels.map((_,i)=>parking(i))
