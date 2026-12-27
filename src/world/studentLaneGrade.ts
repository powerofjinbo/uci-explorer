import type {XY} from './surveySites'
import {cornerGrade,cornerCut,bedEnd,turnIn} from './studentCafeReturn'
import {cafeBound,hillX,hillFloor,hillThreshold} from './studentMainPlan'
import {through,joinRoad} from './studentDockGrade'
import {closer as curb,pereiraPaving,belowPereira,eastEnd} from './studentPereiraEast'
import {bookApproach,cutZ,entryWallX,highSoil,lastX,roadTurn,streetBend,vestibuleY} from './studentBookApproach'
import {gateParking} from './studentGateApron'
import {GradeField,divisions,type Finish} from './studentGradeField'

// Paired edge levels in the Student Center frame. Fit the exposed part
// of each cross-section first, then extend it to the curb behind the
// parked vehicles. The crown reverses just before the approach to Ring Mall.
const crossfall=[
  [-43,-1.431,-1.2],[-40,-1.392,-1.158],[-37.35,-1.373,-1.171],
  [-34.2,-1.399,-1.245],[-31,-1.432,-1.311],[-27,-1.514,-1.388],
  [-22.85,-1.592,-1.44],[-19,-1.57,-1.418],[-14,-1.504,-1.377],
  [-8,-1.453,-1.322],[-3,-1.403,-1.268],[1,-1.396,-1.22],
  [5,-1.344,-1.177],[10,-1.28,-1.143],[15,-1.181,-1.081],
  [20,-1.059,-.99],[23,-.972,-.928],[26,-.885,-.807],[29,-.795,-.649],
  [32,-.688,-.493],[35,-.507,-.305],[37,-.246,-.139],[40,.087,.132],
  [43,.406,.439],[46,.726,.684],[49,1.015,1.022],[52,1.166,1.546],[54,1.178,1.867],
]
const west:XY[]=crossfall.map(([z,y])=>[z,y]),east:XY[]=crossfall.map(([z,,y])=>[z,y])
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const mix=(a:number,b:number,t:number)=>lerp(a,b,Math.min(1,Math.max(0,t)))
export function serviceLaneY(x:number,z:number){
  return lerp(through(west,z),through(east,z),(x-lastX)/(80.996-lastX))
}
export const pathEnd=hillThreshold
const kerbs:XY[]=[
  [cutZ,lastX],[19.556,lastX],[22.832,73.051],[23.041,73.79],[23.493,74.455],
  [24.083,74.971],[24.602,75.162],[25.244,75.246],[28.986,75.246],
  [38.842,75.246],[41.216,74.98],[45.189,74.478],[49.7,73.612],[pathEnd,73.013],
]
export const laneEdge=(z:number)=>through(kerbs,z)
export const farEdge=(z:number)=>81.091-Math.max(0,z-40.498)*.191
export const kerbY=(x:number,z:number)=>serviceLaneY(x,z)+mix(.147,.035,(z-37.531)/3.016)
const shop:XY[]=[[cutZ,vestibuleY],[-29.35,-2.621],[-28.379,-2.221],[-27,-1.667],
  [-25.334,-.982],[-24.173,-.53],[-16.461,-.529],[-14.45,-.54]]
const toe:XY[]=[[cutZ,-1.294],[-27,-1.377],[-24.387,-.947],[-20,-.843],
  [-15,-.863],[-10,-.84],[-3,-.781],[4,-.807],[10,-.882],[13,-.752],[16.221,-.565]]
export const shopToe=(z:number)=>through(toe,z)
const groundWest=(x:number,z:number)=>through(shop,z)-.019*(x-hillX)
const plazaEdge:XY[]=[
  [16.863,-.501],[18,-.535],[22,-.564],[26,-.583],[29,-.564],
  [33,-.524],[37,-.512],[39,-.533],[44,-.56],[48,-.542],[pathEnd,-.48],
]
const innerWall:XY[]=[[29.02,71.449],[38.52,71.449],[39.41,71.166],[47.21,71.166],
  [51.041,71.166],[51.481,70.539],[pathEnd,69.401]]
export const wallX=(z:number)=>through(innerWall,z)
export const terracePaving=(x:number,z:number)=>mix(hillFloor,through(plazaEdge,z),
  (x-hillX)/((z<29?72.61:wallX(z))-hillX))
export const terraceGround=(x:number,z:number)=>{
  const l=wallX(z),r=laneEdge(z)-.17
  const low=mix(-.454,.012,(z-34.883)/3.516)
  const shoulder=Math.min(.321,kerbY(r,z)-.033)
  const f=(x-l)/(r-l)
  return f<.457?mix(low,shoulder,f/.457):mix(shoulder,kerbY(r,z)-.054,(f-.457)/.543)
}
const pathA=6.132,pathB=16.863
const stations=divisions(cutZ,pathEnd,1.46,[
  ...west.map(p=>p[0]),...kerbs.map(p=>p[0]),...shop.map(p=>p[0]),...toe.map(p=>p[0]),
  ...plazaEdge.map(p=>p[0]),...innerWall.map(p=>p[0]),
  -14.45,pathA,pathB,22.832,29.02,36.965,38.648,40.498,48.851,49.012,
])
const span=(z:number,v:number)=>[z,...stations.filter(a=>a>z&&a<v),v]
const edge=(z:number)=>laneEdge(z)-.17

function roadway(g:GradeField){
  const north=curb(roadTurn)
  const roadXs=(z:number)=>.5*(laneEdge(z)+farEdge(z))
  const top=span(north,cutZ)
  for(const [a,b] of [[lastX,76.861],[76.861,81.091]]){
    g.run(top,()=>a,()=>b,serviceLaneY,'road',true,.213)
  }
  // Close the curved mouth against the straight street with the actual
  // curb vertices. A rectangular overlay produces a dark triangular gap.
  for(let i=1;i<streetBend.length;i++){
    const [a,z]=streetBend[i-1],[b,v]=streetBend[i]
    const p=(x:number,y:number):[number,number,number]=>[x,serviceLaneY(x,y),y]
    g.patch(p(a,z),p(b,v),p(lastX,v),p(lastX,z),'road')
  }
  g.skirt([[roadTurn,north],[81.091,north]],serviceLaneY,.537,'road')
  g.run(stations,laneEdge,roadXs,serviceLaneY,'road',true,.338)
  g.run(stations,roadXs,farEdge,serviceLaneY,'road',true,.386)
  g.run(stations,edge,laneEdge,kerbY,'curb',true,.54)
}

function frontage(g:GradeField){
  const wall=(a:number,b:number)=>g.run(span(a,b),()=>hillX-.159,()=>entryWallX,groundWest,'stone',true,.539)
  wall(cutZ,-14.45)
  function wedge(a:number,b:number,x:number,y:(x:number,z:number)=>number){
    const left=()=>x,right=()=>highSoil
    const mid=()=>(x+highSoil)*.5
    const soil=(u:number,z:number)=>mix(y(x,z),shopToe(z),(u-x)/(highSoil-x))
    g.run(span(a,b),left,mid,soil,'earth',true)
    g.run(span(a,b),mid,right,soil,'earth',true)
  }
  wedge(cutZ,-14.45,entryWallX,groundWest)
  wedge(-14.45,pathA,69.509,()=>-.546)
  const porch=(x:number)=>mix(hillFloor,-.566,(x-hillX)/(70.493-hillX))
  g.run(span(pathA,pathB),()=>hillX-.142,()=>70.493,porch,'stone',true,.421)
  wedge(pathA,pathB,70.493,porch)
  const ends=(x:number,z:number)=>mix(shopToe(z),kerbY(edge(z),z)-.054,(x-highSoil)/(edge(z)-highSoil))
  g.run(span(cutZ,pathB),()=>highSoil,edge,ends,'earth',true,.297)
}

function studies(g:GradeField){
  const line:XY[]=[[pathB,71.322],[22.866,71.322],[23.228,73.061],[29.02,73.061]]
  const inner=(z:number)=>through(line,z)
  const corners=divisions(pathB,29.02,1.12,[...stations,22.866,23.228])
  const pause=22.866
  for(const [z,v,f] of [[pathB,pause,'stone'],[pause,29.02,'red']] as const){
    const s=corners.filter(p=>p>=z&&p<=v)
    const h=(x:number,z:number)=>mix(terracePaving(inner(z),z),kerbY(edge(z),z)-.027,
      (x-inner(z))/(edge(z)-inner(z)))
    g.run(s,()=>69.774,inner,terracePaving,f,true,.32)
    g.run(s,inner,edge,h,z===pathB?'earth':'red',true,.303)
  }
  function patio(a:number,b:number,x:number,m:Finish){
    g.run(span(a,b),()=>x,wallX,terracePaving,m,true,.434)
  }
  patio(29.02,36.965,69.775,'red')
  patio(36.965,48.851,hillX-.154,'red')
  patio(48.851,pathEnd,cafeBound,'red')
  const split=(z:number)=>lerp(wallX(z),edge(z),.457)
  g.run(span(29.02,pathEnd),wallX,split,terraceGround,'earth',true,.831)
  g.run(span(29.02,pathEnd),split,edge,terraceGround,'earth',true,.595)
}

export const bookstoreField=new GradeField()
bookApproach(bookstoreField)
pereiraPaving(bookstoreField)
roadway(bookstoreField)
gateParking(bookstoreField,serviceLaneY)
frontage(bookstoreField)
studies(bookstoreField)
cornerGrade(bookstoreField,terracePaving,terraceGround,serviceLaneY,kerbY)
export function bookstoreSurface(x:number,z:number){
  if(x<joinRoad||x>eastEnd||z< -66.129||z>bedEnd||z>cutZ&&x<(z>pathEnd?turnIn:67.154))return
  return bookstoreField.level(x,z)
}
export function belowBookstore(x:number,z:number,raw:number){
  if(z>pathEnd-.135)raw=cornerCut(x,z,raw)
  if(z< -42.715)raw=belowPereira(x,z,raw)
  if(x>=79.739&&x<90.47&&z>=-45.231&&z<=37.634)
    raw=Math.min(raw,serviceLaneY(81.091,z)-(x>85.77&&z>30?.642:.471))
  if(x<40.334||x>82.49||z< -46.754||z>pathEnd+1.412)return raw
  if(x<62.783&&z>=curb(x)-1.34&&z< -34.787)raw=Math.min(raw,serviceLaneY(x,z)-.156)
  if(x>=58.218&&x<62.22&&z>=-38.684&&z< -34.598)raw=Math.min(raw,-2.646)
  if(x>60&&x<=82.411&&z> -44.282&&z< -41.571)raw=Math.min(raw,serviceLaneY(x,z)-.173)
  if(x>=59.998&&x<72.921&&z>=-42.419&&z< -27.482)raw=Math.min(raw,-2.863)
  if(x>65.772&&x<72.9&&z>=-28.67&&z<pathEnd+1.411)
    raw=Math.min(raw,through(shop,z)-.399)
  if(z>30&&z<pathEnd+.887&&x>=72.9&&x<laneEdge(z)+.712)
    raw=Math.min(raw,terraceGround(x,z)-.427)
  if(x>=70.033&&x<farEdge(z)+1.09&&z>=-43.286){
    raw=Math.min(raw,serviceLaneY(x,z)-.184)
  }
  return raw
}
