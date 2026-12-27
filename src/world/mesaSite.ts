import type {Bridge,Path} from './campus'
import {axis,metric,plan,studentGrid,studentMainGrid,type XY} from './surveySites'
import {terraceY} from './studentSouthPlan'
import {westReturn} from './studentSite'

// This bridge crosses the Peltason roadway and arrives at the upper
// terrace. The mapped path ended above the lawn, almost six metres
// below the measured landing. Stationing is in the long span's frame.
export const mesaID=624135494
export const mesaGrid=axis(-51.88,-467.71,1.3)
export const mesaRadius=1.59
export const mainPiers=[31.621,70.483] as const
export const mesaBents=[7.331,...mainPiers,92.639] as const
export const mesaLead=[
  [-14.032,-3.599],[-8.332,-3.134],[-6.586,-3.111],[-1.132,-2.66],
  [1.161,-2.609],
] as const
const axisZ=(u:number)=>-1.133-.0007*u
const bend=mesaLead[4][0]
export const mesaCenter=(u:number)=>axisZ(u)+.1574*Math.max(0,bend-u)

// The last pair of ivy columns stands just before the landing joint.
// Returns below the steel and the opposing photographs place its centre
// about 0.9 m back. The top chord continues through to the full station.
export const mesaSupports=mesaBents.map((u,i)=>{
  const wide=i===1||i===2
  if(i===3){
    const q=91.731
    return {u:q,v:mesaCenter(q)+.116,angle:-.089,width:.921,out:2.421}
  }
  return {u,v:mesaCenter(u),angle:0,
    width:wide?1.516:1.077,out:wide?2.384:2.071}
})

// Both parabolas are independent fits. A high bow in the outer steel
// chords is visually prominent even though the middle deck is level
// to within a few centimetres.
export const mesaChord=(u:number)=>1.204253-.0006317*(u-51)-.0034799*(u-51)**2
function mainDeck(u:number){
  return -1.357867-.0006849*(u-51)-.0001186*(u-51)**2
}
function between(u:number,a:number,b:number,low:number,high:number){
  return low+(high-low)*(u-a)/(b-a)
}
export function mesaGrade(u:number){
  if(u<=mesaLead[0][0])return mesaLead[0][1]
  for(let i=1;i<mesaLead.length;i++){
    const [x,y]=mesaLead[i],p=mesaLead[i-1]
    if(u<x)return between(u,p[0],x,p[1],y)
  }
  const [a,b]=mainPiers
  if(u<a)return between(u,bend,a,mesaLead[4][1],mainDeck(a))
  if(u<=b)return mainDeck(u)
  return between(Math.min(u,mesaBents[3]),b,mesaBents[3],mainDeck(b),terraceY)
}

type Station={u:number,v:number,y:number}
export type BridgeRow=Station & {d:number,dx:number,dz:number}
const stations:Station[]=[]
function interval(start:number,end:number,n:number){
  for(let i=0;i<n;i++){
    const u=start+(end-start)*i/n
    stations.push({u,v:mesaCenter(u),y:mesaGrade(u)})
  }
}
for(let i=1;i<mesaLead.length;i++)
  interval(mesaLead[i-1][0],mesaLead[i][0],i%2===1?3:1)
interval(bend,mesaBents[0],3)
interval(mesaBents[0],mesaBents[1],10)
interval(mesaBents[1],mesaBents[2],16)
interval(mesaBents[2],mesaBents[3],9)

// Landing edges run parallel to the colonnade, then turn a second
// time to reach the side rail opening squarely.
const end=plan(mesaGrid,mesaBents[3],axisZ(mesaBents[3]))
const [entry,z]=metric(studentMainGrid,...end)
const corner=-79.582
const [u,v]=metric(studentGrid,...plan(studentMainGrid,corner,z))
export const mesaLanding={u,v,lip:westReturn,r:mesaRadius}
function landing(point:XY){
  const [u,v]=metric(mesaGrid,...point)
  stations.push({u,v,y:terraceY})
}
for(let i=0;i<3;i++)landing(plan(studentMainGrid,entry+(corner-entry)*i/3,z))
landing(plan(studentMainGrid,corner,z))
landing(plan(studentGrid,u,westReturn))

function normal(a:Station,b:Station):XY{
  const len=Math.hypot(a.u-b.u,a.v-b.v)
  return [(a.v-b.v)/len,(b.u-a.u)/len]
}
let length=0
export const mesaRows:BridgeRow[]=stations.map((p,i)=>{
  if(i)length+=Math.hypot(p.u-stations[i-1].u,p.v-stations[i-1].v)
  const a=normal(stations[Math.max(0,i-1)],stations[Math.max(1,i)])
  const b=normal(stations[Math.min(i,stations.length-2)],stations[Math.min(i+1,stations.length-1)])
  const k=1+a[0]*b[0]+a[1]*b[1]
  return {...p,d:length,dx:(a[0]+b[0])/k,dz:(a[1]+b[1])/k}
})
export function mesaEdge(p:BridgeRow,r:number):XY{
  return [p.u+p.dx*r,p.v+p.dz*r]
}

const path=mesaRows.flatMap(p=>plan(mesaGrid,p.u,p.v))
function height(d:number){
  for(let i=1;i<mesaRows.length;i++){
    const a=mesaRows[i-1],b=mesaRows[i]
    if(d<=b.d)return between(d,a.d,b.d,a.y,b.y)
  }
  return terraceY
}
export function surveyedMesa(p:Path):Bridge{
  p.p=path.slice()
  p.w=2*mesaRadius
  return {...p,len:length,height}
}

function face(p:BridgeRow,q:BridgeRow,r:BridgeRow,x:number,y:number,z:number){
  const [u,v]=mesaEdge(p,x),[a,b]=mesaEdge(q,y),[c,d]=mesaEdge(r,z)
  const den=1/((a-u)*(d-v)-(b-v)*(c-u))
  return {u,v,ex:(a-u)*den,ez:(b-v)*den,fx:(c-u)*den,fz:(d-v)*den,
    base:p.y,h:q.y-p.y,k:r.y-p.y}
}
// Use the same diagonal as the pavement, including the skew joints.
const faces=mesaRows.slice(1).map((q,i)=>{
  const p=mesaRows[i],r=mesaRadius
  return {lo:Math.min(p.u,q.u)-2,hi:Math.max(p.u,q.u)+2,
    triangles:[face(p,p,q,-r,0,0),face(p,q,q,-r,0,-r),face(p,p,q,0,r,r),face(p,q,q,0,r,0)]}
})
export function nearMesa(x:number,z:number){
  return x> -60.2&&x< -17&&z> -483.8&&z< -372.6
}
export function mesaLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  const [u,v]=metric(mesaGrid,x,z)
  for(const segment of faces){
    if(u<segment.lo||u>segment.hi)continue
    for(const f of segment.triangles){
      const du=u-f.u,dv=v-f.v
      const a=du*f.fz-dv*f.fx,b=dv*f.ex-du*f.ez
      if(a<-.00001||b<-.00001||a+b>1.00001)continue
      const y=f.base+a*f.h+b*f.k
      if(y<=ceiling&&(previous===undefined||Math.abs(y-previous)<.638))return y
    }
  }
}
export function mesaTerrain(x:number,z:number,raw:number){
  if(x< -61||x> -47||z< -484||z> -463)return raw
  const [u,v]=metric(mesaGrid,x,z)
  if(u< -14.927||u> -1.008||Math.abs(v-mesaCenter(u))>2.68)return raw
  return Math.min(raw,mesaGrade(u)-.147)
}
