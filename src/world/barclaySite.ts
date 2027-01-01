import { apronGrade, connectApron, cornerTurn, dividers, halfWall, plaza, seam } from './barclayApron'
import { returnWall, servicePaving, stores, storeLeft, storeRight, storeLength } from './barclayYard'
import type { Path } from './campus'
import { CourtGrade, courtSurface } from './highBayGrade'
import { barclayGrid, metric, plan, type XY } from './surveySites'
import {
  dockEnd, dockOpening, eastFront, flyEast, floor, glassSide, joinEast, north, service, serviceY,
  stageEnd, toHouse,
} from './barclayPlan'

// Survey stations below the east curtain wall. The first and last short
// flights appear in the route graph. Two intermediate flights, separated
// by a landing, resolve another 1.25 m of relief in the same walk.
export const parallel=17.871
const sideEnd=joinEast(glassSide)
const [a]=toHouse(glassSide,sideEnd)
const [b,outer]=toHouse(parallel,sideEnd)
export const stairEdges=[eastFront,outer]
const centre=(eastFront+outer)*.5
export const flights=[
  {u:420.756,x:422.672,high:-2.151,low:-3.054,n:6},
  {u:428.814,x:429.859,high:-3.116,low:-3.698,n:4},
  {u:431.533,x:432.598,high:-3.762,low:-4.337,n:4},
  {u:434.47,x:435.538,high:-4.396,low:-4.953,n:4},
]
export const edgeStair={left:396.161,right:397.481,toe:dockEnd,head:-112.528,n:7,low:-4.187,high:serviceY}
export const yardEnd=flyEast-.244
export const field=new CourtGrade()
const grade=field
const eastStart=-2.103
const side=(z:number)=>floor+(eastStart-floor)*Math.min(1,Math.max(0,(z-seam)/(sideEnd-seam)))
const run=(x:number,z:number,u:number,v:number)=>{
  const p=(x:number,z:number):[number,number,number]=>{
    const [a,b]=toHouse(x,z)
    return [a,side(z),b]
  }
  grade.patch(p(x,z),p(x,v),p(u,v),p(u,z),'walk')
}
run(glassSide,sideEnd,parallel,seam)
run(plaza,seam,parallel,cornerTurn)
connectApron(grade,parallel)
grade.side(lift(parallel,cornerTurn,floor),lift(parallel,sideEnd,eastStart),.729)
function lift(x:number,z:number,y:number):[number,number,number]{
  const [u,v]=toHouse(x,z)
  return [u,y,v]
}
grade.slab([[a,eastFront],[b,outer],[419.334,outer],[419.334,eastFront]],()=>eastStart,'walk',0)

let prev=419.334,level=eastStart
const approach=(x:number,end:number)=>{
  const height=(u:number)=>level+(end-level)*(u-prev)/(x-prev)
  grade.pad([prev,x],stairEdges,height,'walk',0)
  for(const v of stairEdges)grade.side([prev,level,v],[x,end,v],.745)
}
for(const {u,x,high,low,n} of flights){
  approach(u,high)
  const d=(x-u)/(n-1)
  for(let i=1;i<n;i++)grade.pad([u+d*(i-1),u+d*i],stairEdges,()=>high+i*(low-high)/n,'step',0)
  prev=x
  level=low
}
approach(440.662,-5.049)
prev=440.662
level=-5.049
approach(442.012,-5.101)
grade.side([442.012,-5.101,eastFront],[442.012,-5.101,outer],.46)

// Blend back to the grass beyond each retaining curb. Without the
// return, the terrain triangles cut for the lowest step show through
// on the opposite side of the wall.
const verge=[
  [419.334,eastStart,-2.1],[420.1,-2.111,-2.119],[420.756,-2.151,-2.198],[422.672,-3.054,-2.391],
  [424.344,-3.071,-2.536],[427.38,-3.102,-2.998],[428.814,-3.116,-3.194],[429.859,-3.698,-3.363],
  [431.533,-3.762,-3.659],[432.598,-4.337,-3.824],[434.47,-4.396,-4.205],
  [435.538,-4.953,-4.366],[437.75,-5.008,-4.624],[439.212,-5.029,-4.771],[440.662,-5.049,-4.956],[442.012,-5.101,-5.039],
]
for(const dir of [-1,1]){
  const v=dir<0?eastFront:outer
  const bank=dir<0?-48.314:-40.092
  for(let i=1;i<verge.length;i++){
    const [u,y,g]=verge[i-1],[x,h,k]=verge[i]
    if(dir<0&&u<427.38)continue
    const a=dir<0?g-.166:g,b=dir<0?k-.166:k
    grade.patch([u,y,v],[u,a,bank],[x,b,bank],[x,h,v],'earth')
    grade.side([u,a,bank],[x,b,bank],.244,'earth')
  }
}

// The stage and service court share a level. The truck apron drops
// another metre outside the steel lip of the loading dock.
const {left,right,toe,head,n,low,high}=edgeStair
servicePaving(grade,left-.157)
const step=(head-toe)/(n-1)
for(let i=1;i<n;i++)
  grade.pad([left,right],[toe+step*(i-1),toe+step*i],()=>low+(high-low)*i/n,'step',0)
grade.pad([left,right],[head,north],()=>serviceY,'road',.71)
grade.pad([right,dockOpening,service,yardEnd],[dockEnd,north],()=>serviceY,'road',1.38)
const fall=(u:number)=>serviceY-.043*Math.max(0,1-Math.abs(u-392.35)/6.4)
grade.pad([384.306,392.35,service],[north,stageEnd],fall,'road',1.42)
const rect=(a:number,b:number,v:number,z:number):XY[]=>[[a,v],[b,v],[b,z],[a,z]]
export const barriers:XY[][]=[
  ...dividers.map(x=>rect(x-halfWall,x+halfWall,apronGrade[0]-.158,apronGrade[1]).map(([u,v])=>toHouse(u,v))),
  ...stores.map(z=>rect(storeLeft,storeRight,z,z+storeLength)),
  rect(returnWall,left-.157,toe,north),
  rect(420.1,437.75,outer,outer+.176),
  rect(427.54,437.75,eastFront-.176,eastFront),
  [toHouse(parallel,sideEnd),toHouse(parallel+.163,sideEnd),toHouse(parallel+.163,cornerTurn),toHouse(parallel,cornerTurn)],
  rect(right,yardEnd,toe-.063,toe+.066),rect(yardEnd-.052,yardEnd+.051,toe,north),
  rect(right-.034,right+.085,toe,head+.891),
  rect(left-.157,left+.008,toe,north),rect(left,right,north-.168,north),
]
const surface=courtSurface(grade,barclayGrid,452)
const near=(x:number,z:number)=>x>129&&x<238&&z> -411&&z< -309
export function barclayLevel(x:number,z:number){
  if(near(x,z))return surface.level(x,z)
}
export function underBarclay(x:number,z:number,raw:number){
  return near(x,z)?surface.under(x,z,raw):raw
}

// Preserve the street and flagpole connections. The old centre line
// grazed the building for 12 m, then ran straight through the posts.
export function barclayPaths(paths:Path[]){
  const point=(u:number)=>plan(barclayGrid,u,centre)
  let middle:Path|undefined
  for(const path of paths){
    if(path.k!=='walk'&&path.k!=='stairs')continue
    const p=path.p
    let diagonal=false
    for(let j=0;j<p.length;j+=2){
      const x=p[j],z=p[j+1]
      if(x<211||x>234||z< -384||z> -353)continue
      const [u,v]=metric(barclayGrid,x,z)
      for(const [from,to] of [[419.75,flights[0].u],[422.03,flights[0].x],[434.05,flights[3].u],[435.07,flights[3].x]]){
        if(Math.abs(u-from)>.05||Math.abs(v+46)>.16)continue
        const pos=point(to)
        p[j]=pos[0]
        p[j+1]=pos[1]
        if(j===0&&path.k==='walk'){
          if(from===419.75)diagonal=true
          if(from===434.05&&p.length===4)middle=path
        }
        break
      }
    }
    if(diagonal){
      const at=(x:number,z:number)=>plan(barclayGrid,...toHouse(x,z))
      p.splice(2,2,...point(418.25),...at(15.989,7.988),...at(15.933,10.984))
    }
  }
  if(!middle)return
  // Expose the two intermediate flights to route costs and the map.
  middle.p=[...point(flights[3].u),...point(flights[2].x)]
  for(const i of [2,1]){
    paths.push({k:'stairs',w:3.2,p:[...point(flights[i].x),...point(flights[i].u)]})
    paths.push({k:'walk',w:middle.w,p:[...point(flights[i].u),...point(flights[i-1].x)]})
  }
}
