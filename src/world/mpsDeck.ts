import {GradeField} from './studentGradeField'
import type {XYZ} from './mesh'
import {aisle,arc,front,highWalk,landing,levels,lowWalk,lip,rows,slab,stairs,street,throat,track} from './mpsPlan'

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
  // A short triangular threshold fills the gap between the straight
  // stair and the chords defining the curved edge of the garage.
  const e=stairs[2]
  for(let j=1;j<rows.length;j++){
    const u=rows[j-1],v=rows[j],m=(u+v)/2
    if(v<highWalk[1]||u>lowWalk[0])continue
    const [a,b]=arc(u,street),[c,d]=arc(v,street)
    const l=Math.max(a,e.u),r=Math.min(c,e.u+e.width)
    if(l>=r)continue
    const A=slab(i,u,street,false,m),B=slab(i,v,street,false,m)
    const lip=(x:number):XYZ=>[x,A+(B-A)*(x-a)/(c-a),b+(d-b)*(x-a)/(c-a)]
    const threshold=(x:number):XYZ=>[x,landing(e,i),e.v]
    field.patch(lip(l),threshold(l),threshold(r),lip(r),'walk')
  }
  return field
}
export const decks=levels.map((_,i)=>parking(i))
