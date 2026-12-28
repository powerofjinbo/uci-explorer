import {arc,hallPlan,porch} from './instructionalPlan'
import {instructionalGrid,type XY} from './surveySites'
import {bow,fromHIB,hub,knot,line,mallGrid,offset,parkPier,type Station} from './humanitiesMallPlan'
import type {MallGrade} from './humanitiesMallGrade'
import {mid,mouth,stairFoot} from './humanitiesMallWalk'
import {rampExit} from './humanitiesMallRamp'

// At the park end of the passage three additional risers turn the corner
// around the raised square. The May orthophoto shows the return nosings
// reaching the HIB wall. The treads belong to this court.
export const parkAngle=instructionalGrid.angle-mallGrid.angle+mid*Math.PI/180
const left=-4.83,right=3.28,run=5.49,going=.615,down=.148
export const gardenCorner=(count:number)=>({r:run+going*count,w:right+going*count,y:-3.991-down*count})
export const parkPoint=(r:number,w:number)=>offset(offset(mouth[1],parkAngle,r),parkAngle+Math.PI/2,w)
const point=(r:number,w:number,h:number)=>knot(parkPoint(r,w),h)
function atWall(w:number,h:number):Station{
  return knot(bow(arc.park,mid+Math.atan(w/(arc.park+.38))*180/Math.PI),h)
}
const {r:r0,w:w0}=gardenCorner(2)
const bottom=gardenCorner(3).y
const edges=[left,-1.19,1.19,w0]
const cross=(r:number,h:number,w=edges)=>w.map(u=>point(r,u,h))
const lowerSection=cross(r0,bottom)
function lowerSteps(f:MallGrade){
  const first=[atWall(left,-3.816),knot(mouth[0],-3.78),knot(mouth[1],-3.78),
    knot(mouth[2],-3.78),point(0,right,-3.817)]
  const top=cross(run,-3.991,[left,-2.97,0,2.97,right])
  f.rows([first,cross(2.73,-3.913,[left,-2.97,0,2.97,right]),top],'walk')
  const r0=gardenCorner(0),r1=gardenCorner(1),r2=gardenCorner(2)
  for(const [i,{r,w,y}] of [r0,r1,r2].entries()){
    const lip=[point(r,left,y),point(r,w,y),point(0,w,y)]
    for(let k=0;k<2;k++){
      const [x,z]=lip[k],[u,v]=lip[k+1]
      f.side([x,y,z],[u,y,v],down+.012,'curb')
    }
    if(i===2)break
    const front=[point(r,left,y-down),point(r,w,y-down),point(0,w,y-down)]
    f.strip(front,[point(r+going,left,y-down),point(r+going,w+going,y-down),point(0,w+going,y-down)],'stone')
    const [x,v]=lip[0],[b,d]=parkPoint(r+going,left)
    f.side([x,y-down,v],[b,y-down,d],.459)
  }
  for(const {w,y} of [r1,r2]){
    const a=w-going
    f.panel(point(0,a,y),point(0,w,y),atWall(w,y),atWall(a,y),'stone')
  }
  f.area([first[3],first[4],atWall(right,-3.817)],'walk')
  const path:Station[][]=[lowerSection]
  for(const [r,h] of [[9.57,-4.506],[14.67,-4.555],[19.51,-4.6],[24.36,-4.67]]){
    const edge=[-1.19,1.19]
    path.push(cross(r,h,edge))
  }
  f.rows([lowerSection.slice(1,3),...path.slice(1)],'walk')
  return [first,path] as const
}

const north=[knot(parkPier,-3.799),[stairFoot[0],parkPier[1],-3.823],
  [27.89,11.396,-3.861],[29.94,11.368,-3.901],[32.34,11.31,-3.959],[34.6,11.33,-4.02]] as Station[]
function westLawn(f:MallGrade,first:Station[],path:Station[][]){
  f.strip(rampExit.slice(0,5),north.slice(1),'road')
  const turn=first[0]
  const centre:Station[]=[[19.522,20.45,-3.793],[24.587,20.45,-3.824],[27.89,20.45,-3.835],
    [29.94,20.45,-3.859],[32.34,20.45,-3.96],[34.6,20.45,-4.159]]
  const lower:Station[]=[[19.522,27.16,-3.799],[23.01,27.16,-3.811],[25.14,27.16,-3.83],
    [27.23,27.16,-3.853],[29.94,27.16,-3.892],[32.75,27.16,-4.03]]
  const bank=line(19.522,turn[0],5).map((u,j):Station=>
    [u,hub[1]-Math.sqrt(arc.park**2-(u-hub[0])**2),[-3.799,-3.816,-3.82,-3.83,-3.825,turn[2]][j]])
  bank[5]=turn
  f.rows([north,centre,lower,bank],'road')
  const side=[turn,point(2.73,left,-3.913),point(run,left,-3.991),point(run+going,left,-4.139),lowerSection[0]]
  f.area([turn,lower[5],...side.slice(1).reverse()],'road')
  const walk=path.slice(1).map(row=>row[0])
  const inner:Station[]=[[39.3,12.03,-4.16],[41.65,13.34,-4.258],[43.7,15.95,-4.325],[46,18.4,-4.49],[47.71,20.64,-4.55]]
  f.area([lower[5],centre[5],north[5],rampExit[4],rampExit[5],rampExit[6],
    ...inner,...walk.slice().reverse(),lowerSection[1],lowerSection[0]],'road')
  f.area([...rampExit.slice(6),...mainPath.slice(1,4).map(p=>p[0]),...inner.slice().reverse()],'road')
}
const mainPath:Station[][]=[
  [rampExit[10],[47.04,10.46,-4.36]],
  [[48.13,14.935,-4.455],[50.227,14.305,-4.412]],
  [[49.485,18.24,-4.561],[51.677,17.538,-4.554]],
  [point(24.36,-1.19,-4.67),[53.51,19.89,-4.61]],
  [point(24.36,1.19,-4.67),[55.37,21.425,-4.644]],
  [[56.16,25.493,-4.649],[57.43,23.395,-4.665]],
  [[59.915,27.446,-4.662],[60.768,25.257,-4.682]],
  [[64.592,29.164,-4.636],[65.219,26.888,-4.733]],
  [[68.496,30.341,-4.715],[69.275,28.052,-4.768]],
  [[72.486,32.059,-4.766],[73.601,29.982,-4.867]],
  [[76.12,34.717,-4.99],[77.669,32.712,-5.035]],
]
const auditorium=[-4.394,-4.421,-4.419,-4.428].map((y,i)=>knot(fromHIB(hallPlan[i]),y))
export const parkTables:XY[]=[[44.027,39.017],[47.33,39.061],[47.71,43.261]]
function terrace(f:MallGrade,path:Station[][]){
  f.rows(mainPath,'walk')
  const terrace:Station[]=[[42.857,36.134,-4.452],[48.031,33.928,-4.579],[51.325,37.072,-4.554],[52.068,41.079,-4.477]]
  f.area([lowerSection[2],lowerSection[3],terrace[0],terrace[1],...path.slice(1).map(p=>p[1]).reverse()],'walk')
  const side=[point(0,w0,bottom),atWall(w0,bottom)]
  for(const t of line(mid+Math.atan(w0/(arc.park+.38))*180/Math.PI,porch.passage[1]+11.24,6).slice(1)){
    side.push(knot(bow(arc.park,t),-4.425))
  }
  f.area([...side,...auditorium.slice(1,3),terrace[3],terrace[2],terrace[1],terrace[0],lowerSection[3]],'walk')
  f.area([terrace[1],path[path.length-1][1],...mainPath.slice(5,8).map(p=>p[0]),
    auditorium[3],terrace[3],terrace[2]],'road')
  const zone:Station[]=[auditorium[3],[64.49,38.091,-4.405],[67.33,42.961,-4.373],[70.67,49.934,-4.292]]
  const ridge:Station[]=[[64.592,29.164,-4.636],[68.496,30.341,-4.715],[72.486,32.059,-4.766],[76.12,34.717,-4.99]]
  f.area([zone[0],zone[1],[71.34,38.341,-4.683],ridge[3],ridge[2],ridge[1],ridge[0]],'road')
  f.area([zone[1],zone[2],zone[3],[74.7,46.423,-4.642],[79.81,42.177,-5.602],
    [80.838,39.383,-5.336],ridge[3],[71.34,38.341,-4.683]],'road')
}
export function gardenGrade(f:MallGrade){
  const [first,path]=lowerSteps(f)
  westLawn(f,first,path)
  terrace(f,path)
}
