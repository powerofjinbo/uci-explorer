import type { CourtGrade } from './highBayGrade'
import type { XYZ } from './mesh'
import type { Grade } from './terraces'
import { roseHeight, roseSite, roseU, roseV } from './roseLayout'
import { floor, toHouse } from './barclayPlan'

export const cornerTurn=3.113,plaza=15.962,seam=-4.725,planterSide=14.954
export const frontWalk=[-10.516,4.444]
export const dividers=[-6.586,-2.892,.774]
export const frontRails=[-10.194,...dividers,4.174]
export const spread=.302,halfWall=.173
export const apronGrade:Grade=[14.137,15.654,floor,-1.386,4,7.48]
export const roseColumns=29,roseCut=16
const lift=(x:number,z:number,y:number):XYZ=>{
  const [u,v]=toHouse(x,z)
  return [u,y,v]
}

function garden(field:CourtGrade,parallel:number){
  // Match the actual north-edge vertices of the garden paving. At the
  // theatre, follow the two angled returns of the raised planter and the
  // break of slope at the outside end of the glass canopy.
  const [l,r,t]=roseSite
  const start=roseU+l,delta=(r-l)/roseColumns,v=roseV+t
  const front:XYZ[]=[
    [start+roseCut*delta,-1.342,v-2.98],
    lift(frontWalk[1],15.803,apronGrade[3]),
    lift(7.995,15.803,-1.389),
    lift(planterSide,8.794,-1.727),
    lift(planterSide,cornerTurn,floor),
    lift(parallel,cornerTurn,floor),
    [start+roseColumns*delta,-2.004,v-2.98],
  ]
  const back:XYZ[]=[]
  for(let j=roseCut;j<=roseColumns;j++){
    const u=start+j*delta
    back.push([u,roseHeight(u-roseU,t),v])
  }
  let a=0,b=0
  while(a<front.length-1||b<back.length-1){
    const p=front[a],q=back[b]
    const next=(front[a+1]?.[0]??Infinity)<(back[b+1]?.[0]??Infinity)?front[++a]:back[++b]
    field.patch(p,q,next,p,'walk')
  }
  field.side(front[5],front[6],.41)
  field.side(front[0],front[1],.34)
}

export function connectApron(field:CourtGrade,parallel:number){
  const [a,b]=frontWalk
  const [bottom,top,,high,n]=apronGrade
  // The tiled apron and front stair have their own surface geometry.
  // Register them here to trim the terrain against the same tread edges.
  const deck=(x:number,z:number,u:number,v:number,y:number)=>{
    field.patch(lift(x,z,y),lift(x,v,y),lift(u,v,y),lift(u,z,y),'step')
  }
  const left=-19.528,line=7.721
  deck(left,seam,plaza,cornerTurn,floor)
  deck(left,cornerTurn,planterSide,line,floor)
  deck(a,line,b,bottom,floor)
  for(let i=1;i<=n;i++)
    deck(a,bottom+(i-1)*(top-bottom)/n,b,bottom+i*(top-bottom)/n,floor+(high-floor)*i/n)
  deck(a,top,b,16.22,high)
  const west=[lift(-25.106,seam,-2.461),lift(-25.106,-.621,-2.071),lift(-25.106,4.964,-2.019),lift(-25.106,line,-1.837)]
  const marks=[seam,-.621,4.964,line]
  for(let i=1;i<west.length;i++){
    field.patch(west[i-1],west[i],lift(left,marks[i],floor),lift(left,marks[i-1],floor),'walk')
    field.side(west[i-1],west[i],.319)
  }
  const tip=lift(-25.106,9.803,-1.591),corner=lift(-18.029,9.803,-1.504)
  field.patch(west[3],tip,corner,lift(left,line,floor),'walk')
  field.side(tip,corner,.34)
  const exits=[-14.548,a,-6.194,-1.558,b],heights=[-1.262,-1.357,-1.403,-1.417,-1.334]
  for(let i=1;i<exits.length;i++){
    const x=exits[i-1],u=exits[i]
    const p=lift(x,19.743,heights[i-1]),q=lift(u,19.743,heights[i])
    field.patch(lift(x,16.22,high),p,q,lift(u,16.22,high),'walk')
    field.side(p,q,.229)
  }
  garden(field,parallel)
}
