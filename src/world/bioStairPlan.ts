import {northCourt,northObstacle,tileFaces} from './bioStairNorth'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {mcgaughGrid,metric,plan,schneidermanGrid,type XY} from './surveySites'
import {grade as tileY,slabX,slabZ} from './schneidermanPlan'
import type {XYZ} from './mesh'
import type {Ground,Finish} from './studentGradeField'

// Biological Sciences Plaza, north of McGaugh. The horizontal breaks fit
// the 2024 and 2026 aerials, the z profile fits the laser returns. The
// lower and upper flights widen by one riser per bay across the stair.
export const bioStairField=new CourtGrade()
const f=bioStairField
const pad=(a:number,b:number,l:number,r:number,y:Ground,finish:Finish='stone')=>
  f.pad([a,b],[l,r],y,finish,0)
export const run=.3048,risers=25,rise=.151,toe=-54.88,middle=-52.784,last=-50.495
export const turn=-42.985,returnRun=.312,back=-42.74,edge=-5.198,elbow=-36.70
const grade=profile([[-47,5.495],[turn,5.538],[elbow,5.606],[-25,5.615],[-14,5.611],[edge,5.645]])
export const treadY=(u:number,level:number)=>grade(u)+rise*level
export type Tread={left:number;right:number;a:number;b:number;level:number;across:boolean}
export const steps:Tread[]=[]
const level=(i:number)=>(u:number)=>treadY(u,i)
const first=-56.21
const height=(u:number)=>5.573+.033*Math.min(1,Math.abs((u+23)/21))
export const bay=(k:number)=>k===10?edge:elbow+k*3.034
const front=(k:number,i:number)=>(i<=k?toe:i<=20-k?middle:last)+(i-1)*run
const wing=(n:number)=>n===19?elbow:turn+n*returnRun

// Small return to the west. Each tread turns the corner intact and
// carries on to a different depth across the south side of the court.
for(let n=1;n<=19;n++){
  const l=wing(n-1),r=wing(n)
  const end=(i:number)=>middle+(i-1)*run
  pad(l,r,first,middle,level(0))
  for(let i=1;i<=n;i++){
    const a=end(i),b=i===n?back:end(i+1)
    pad(l,r,a,b,level(i))
    steps.push({left:l,right:r,a,b,level:i,across:i===n})
  }
}
for(let k=1;k<=10;k++){
  const l=bay(k-1),r=bay(k),n=Math.min(19+k,risers)
  pad(l,r,first,toe,level(0))
  // The diagonal landings are offset by half a bay in both aerials.
  // Only two rectangular treads in each bay need the additional joint.
  const landing=l+1.481
  for(let i=1;i<=n;i++){
    const tread=(left:number,right:number,a:number,b:number)=>{
      pad(left,right,a,b,level(i))
      steps.push({left,right,a,b,level:i,across:false})
    }
    const a=front(k,i),b=i===n?back:front(k,i+1)
    if(k>1&&(i===20-k||i===21-k)){
      const corner=middle+(20-k)*run
      tread(l,landing,i===20-k?a:corner,i===20-k?corner:b)
      tread(landing,r,a,b)
    }else tread(l,r,a,b)
  }
}

// Above the west return the upper landings turn once more, into a
// pair of long planters. There is no diagonal ramp through these beds.
export const planterA=-41.42,planterB=-40.12
const top=profile([[-46.43,9.45],[-39.4,9.466],[-23.2,9.445],[-9.5,9.461],[edge,9.486],[-1.03,9.512],[2,9.55]])
for(let k=1;k<=10;k++){
  const l=bay(k-1),r=bay(k),n=Math.min(19+k,risers)
  const high=(u:number,v:number)=>treadY(u,n)+.018*(v-back)
  const bedA=k<=2,bedB=k<=4
  pad(l,r,back,planterA,bedA?()=>8.765:high,bedA?'earth':'stone')
  pad(l,r,planterA,planterB,bedB?()=>9.049:high,bedB?'earth':'stone')
  pad(l,r,planterB,-39.34,(u,v)=>v===planterB&&n===25?high(u,v):top(u))
}
pad(turn,elbow,back,planterA,()=>8.765,'earth')
pad(-46.295,elbow,planterA,planterB,()=>9.049,'earth')
const west=-46.52,wingEnd=-36.71
const joint=-39.34
pad(-46.295,-43.52,planterB,wingEnd,()=>9.408,'earth')
pad(-43.52,elbow,planterB,joint,top)
pad(west,turn,first,back,grade)
pad(west,turn,back,planterA,grade)
pad(west,-46.295,planterA,wingEnd,grade)

// Continue to the glass line at 503 and into the slot between its
// two drums. The west wing glass sits half a metre behind the cornice.
const lobby=[-43.52,elbow,-30.632,-24.564,-18.496,-16.39,-13.565,-11.605,-9.5,edge]
f.pad(lobby,[joint,-37.18,wingEnd],(u,v)=>v===wingEnd?9.493:top(u),'walk',0)
f.pad(lobby.filter(x=>x>=-16.39&&x<=-9.5),[wingEnd,-34.42,-32.84,-30.975],
  (_,v)=>9.493+.012*(v-wingEnd)/5.735,'walk',0)

// Rejoin the open lower plaza at the stone joints.
const cuts=[west,turn,elbow,-27.598,-18.496,-9.394,edge]
f.pad(cuts,[-59.48,first],(u,v)=>v===first?grade(u):height(u),'walk',0)

// Exact cross-sections of the existing library and Biological Sciences
// III walks in the McGaugh frame. Avoid duplicating the brick strip.
const joins:XYZ[]=[
  [-50.373197,5.587973,-55.131271],[-50.371697,5.686928,-52.892366],
  [-50.370625,5.686928,-51.292366],[-50.369185,5.686928,-49.142367],
  [-50.34357,5.689966,-48.702384],[-50.203269,5.751535,-46.292477],
  [-50.110124,5.784382,-44.692539],[-49.9314,5.867272,-41.622658],
  [-49.894724,5.884282,-40.992683],[-49.594446,5.973625,-37.592883],
  [-49.51648,5.99215,wingEnd],
]
const ringEdge=profile(joins.map(([x,,z])=>[z,x]))
const ringY=profile(joins.map(([,y,z])=>[z,y]))
const low=profile([[-55.125,5.5443],[-53,5.568],[-50,5.522],[-47,5.484],[-44,5.512],
  [-42,5.485],[-41,5.415],[-40,5.369],[-38,5.293],[wingEnd,5.301]])
const library=[-59.48,first,-55.125414]
const libX=(v:number)=>-47.190141-.00184*(v+55.125414)
f.run(library,libX,()=>west,(u,v)=>u===west?v<first?height(u):grade(u):
  5.544278-.014*(v+55.125414),'walk',true)
const walkEdge=-48.29
const firstJoin=joins[0],libStart=libX(library[2])
const foot=(u:number,v:number):XYZ=>[u,u===west?grade(u):low(v),v]
const stations=[...joins.slice(1).map(q=>q[2]),-49.81,-49.65,-47.21,-42,-40,-38].sort((a,b)=>a-b)
const joinRow=(v:number):XYZ[]=>[
  [ringEdge(v),ringY(v),v],[walkEdge,low(v)+.076,v],foot(-47.26,v),foot(west,v)]
let westRow:XYZ[]=[firstJoin,[walkEdge,5.559389,-55.127438],
  [libStart,5.544278,library[2]],foot(west,library[2])]
for(const v of stations){
  const row=joinRow(v)
  const m=westRow[0][2]>=-49.81
  for(let i=1;i<row.length;i++)
    f.patch(westRow[i-1],westRow[i],row[i],row[i-1],m&&i===1?'earth':'walk')
  westRow=row
}

// The west edge of the actual red-tiled colonnade is slightly oblique.
const [corner,north]=metric(mcgaughGrid,...plan(schneidermanGrid,-slabX,-slabZ))
const skew=Math.tan(schneidermanGrid.angle-mcgaughGrid.angle)
export const patioStart=8.22,patioFront=-57.61,crest=-1.03
export const lamp:XY=[-.982,-43.657]
export const terraceEdge=(v:number)=>corner-skew*(v-north)
const northEdge=(u:number)=>north+skew*(u-corner)
const to501=(u:number,v:number):XYZ=>[u,tileY,v]
const walkY=(u:number,v:number)=>u===edge&&v<=planterB?
  treadY(edge,25)+.018*(v-back):top(u)
const mids=[back,planterA,planterB,joint,-37.18,wingEnd]
f.pad([edge,crest],mids,walkY,'walk',0)

// The shallow retaining strip follows each of the two sloping rails.
// Earth meets its inner face below the cap rather than cutting through it.
export const lipSections:XY[]=[
  [toe-.91,treadY(edge,0)+.25],[toe-run,treadY(edge,0)+.25],
  [toe+9*run,treadY(edge,10)+.25],[last+9*run,treadY(edge,10)+.25],
  [last+24*run,treadY(edge,25)+.25],[back,treadY(edge,25)+.25],
]
const bankToe=profile([[-61.84,5.702],[-59.48,height(edge)], [first,grade(edge)],
  ...lipSections.map(([v,h]):XY=>[v,Math.min(9.416,h-.085)])])
const bankTop=profile([[-61.84,8.131],[-60.55,7.871],[-59.48,8.35],
  [-58.71,8.928],[patioFront,9.425],[back,9.464]])
const bankFace=(u:number,v:number)=>{
  const x=Math.max(0,(u-edge-.182)/(crest-edge-.182))
  const t=x*(.68+.32*x*(3-2*x))
  return bankToe(v)*(1-t)+bankTop(v)*t+.074*Math.sin(3.141593*x)
}
const bankStations=[-61.84,-60.55,-59.48,-58.71,patioFront,first, ...lipSections.map(([v])=>v),
  -54.16,-53.25,-50.88,-49.42,-46.82,-45.848,-44.633].sort((a,b)=>a-b)
f.pad([edge,edge+.182,-4.573,-3.944,-3.451,-2.81,-2.05,-1.454,crest],bankStations,bankFace,'earth',0)

// Tile from the top landing around to the lecture hall entrance.
const courtRows=[north,-52.635,-50.114,-47.895,-45.71,...mids]
f.run(courtRows,()=>crest,terraceEdge,(u,v)=>u===crest?(v<back?9.516:top(u)):tileY,'red',true)
f.pad([crest,corner],[patioFront,north],u=>u===crest?9.516:tileY,'red',0)
const patioX=[corner,5.35,patioStart,12.09,16.947,20.317]
const tileStart=f.faces.length
f.run(patioX,()=>patioFront,northEdge,(_,v)=>v===patioFront?9.508:tileY,'step')
tileFaces.push(...f.faces.slice(tileStart))
// The existing 501 mesh already supplies the paving. Mark the exact
// finished level without adding another surface over its red tiles.
const threshold=20.317
for(let i=1;i<courtRows.length;i++){
  const a=courtRows[i-1],b=courtRows[i]
  const x=i===1?northEdge(threshold):a
  f.patch(to501(terraceEdge(a),a),to501(threshold,x),to501(threshold,b),to501(terraceEdge(b),b),'step')
}
// The two concrete lanes and the three-metre red strip continue past
// the drum. The north flight must not leave turf across this passage.
const sideEnd=metric(mcgaughGrid,...plan(schneidermanGrid,-slabX,slabZ))[1]
const laneRows=[wingEnd,-34.426,-31.082,-27.551,-24.186,-20.759,sideEnd]
f.pad([-6.11,edge,-3.077,crest],laneRows,(u,v)=>v===wingEnd?
  u<edge?9.493:walkY(u,v):u===crest?9.519:9.473,'walk',0)
f.run(laneRows,()=>crest,terraceEdge,(u,v)=>u===crest?v===wingEnd?top(u):9.519:tileY,'red',true)
northCourt(f,edge,crest,patioFront,bankFace)
const court=courtSurface(f,mcgaughGrid,105)
export const bioStairLevel=court.level,underBioStairs=court.under
export const railXs=[-7.114,-5.455],railZs=[-44.918,-43.066]
export function bioStairObstacle(x:number,z:number,r=.24){
  if(x< -245||x> -132||z< -30||z>42)return false
  const [u,v]=metric(mcgaughGrid,x,z)
  if((v<patioFront+r||u>28)&&northObstacle(u,v,r))return true
  if(u>edge-r&&u<crest+r&&v>=-61.84&&v<back+r)return true
  if(u>=crest-r&&u<patioStart+r&&v>=-61.84&&v<patioFront+r)return true
  if((u-lamp[0])**2+(v-lamp[1])**2<(r+.132)**2)return true
  if(u< -48.29+r&&u>ringEdge(v)-r&&v>=-49.81-r&&v<=-36.71+r)return true
  if(u>=-46.43-r&&u<=-43.52+r&&v>=planterB-r&&v<=-36.71+r)return true
  if(v>=toe-run-.354-r&&v<back-.04+r&&railXs.some(a=>Math.abs(u-a)<.033+r))return true
  if(u>=turn-returnRun-.354-r&&u<elbow+.02+r&&railZs.some(b=>Math.abs(v-b)<.033+r))return true
  if(v>=back-r&&v<=planterA+r&&u>=turn-r&&u<=bay(2)+r)return true
  if(v>=planterA-r&&v<=planterB+r&&u>=-46.295-r&&u<=bay(4)+r)return true
  return u>=-46.295-r&&u<bay(6)&&v>=planterB-r&&v<=planterB+r
}
