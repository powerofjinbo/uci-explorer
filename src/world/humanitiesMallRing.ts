import {metric,plan} from './surveySites'
import {mallGrid} from './humanitiesMallPlan'
import {jaoGrid,mallWest,mallRow} from './jaoBridgePlan'
import {profile} from './highBayGrade'
import {arc,portico} from './instructionalPlan'
import {arcadeLevel,streetFloor} from './instructionalPlan'
import {bow,cornerJoint,east,knot,line,type Station} from './humanitiesMallPlan'
import type {MallGrade} from './humanitiesMallGrade'
import {shoulder} from './humanitiesMallWalk'

// Ring Mall changes finish exactly on the curved joint, not at the
// auditorium. The road is partly carried between two retaining walls.
export const streetRoad=profile([[.2,-.155],[4.42,-.23],[6.22,-.327],[9.5,-.463],
  [12,-.581],[14,-.683],[16,-.798],[17.74,-.873],[19,-.951],[20.75,-1.024],
  [25,-1.045],[31,-1.057],[35,-1.063],[40,-1.067],[46,-1.03],[53,-.982],[62,-.99]])
export const auditoriumBed=[6.22,17.74] as const
// Boundary of the cast seat and the projecting end below the stepped
// brick sign. The short end is an uninterrupted part of the same seat.
export const signPad={x:17.74,shoulder:18.622,end:19.766,back:25.106,elbow:26.672,front:28.166,top:-.623}
export const tableBed=[21.117,34.35] as const
export const southBed=[20.75,36.44] as const
const walk=(s:number,d:number,h:number)=>knot(east(s,d),h)
const edge=profile([[.2,43.1],[9.5,42.98],[20.75,42.74],[36.44,39.7],[44,40.01],[52,40.8],[62,42.296]])
const crown=profile([[.2,.117],[5,.023],[11,.012],[16,.005],[18,0],[20.75,-.022],[36.44,.01],[46,.025],[62,.058]])
const south=profile([[.2,.314],[4.42,.139],[6.22,.024],[9.5,-.176],[12,-.342],[14,-.49],[16,-.64],
  [17.74,-.727],[19,-.821],[20.75,-.879],[29,-.986],[34.35,-1.033],[36.44,-1.067],[46,-1.08],[52,-1.034],[62,-.967]])
const road=(s:number,a:number,b:number):Station[]=>{
  const y=streetRoad(s),h=south(s)
  return [walk(s,a,y),walk(s,a+(b-a)*.21,y*.76+h*.24+.019),
    walk(s,(a+b)/2,(y+h)*.5+crown(s)),walk(s,b-(b-a)*.24,y*.21+h*.79+.012),walk(s,b,h)]
}
const slope=profile([[.2,-.124],[4.42,-.161],[6.22,-.207],[9.5,-.097],[12,-.324],[14,-.437],[16,-.524],
  [17.74,-.578],[20.75,-1.1],[25,-1.133],[31,-1.177],[37.64,-1.178],[42,-1.129]])
const edgeHeight=(s:number)=>s>6.21&&s<17.75?slope(s):streetRoad(s)-.02
const front=(s:number)=>{
  const h=arcadeLevel(s)
  const d=s>=tableBed[0]&&s<=tableBed[1]?26.08:28.46
  const g=s>17.74?slope(s):s<.3?-.151:slope(s)
  return [walk(s,21,h),walk(s,23.98,g),walk(s,d,d<27?g-.034:edgeHeight(s))]
}
function verge(f:MallGrade){
  const gate=[shoulder[0],shoulder[1],shoulder[2]]
  f.strip(gate,front(.2),'road')
  f.strip(front(.2),front(4.42),'road')
  const path=(s:number)=>[walk(s,21,-.13),walk(s,23.98,s===4.42?-.161:-.183),
    walk(s,28.46,streetRoad(s))]
  f.strip(path(4.42),path(6.22),'walk')
  f.rows([6.22,9.5,12,14,16,17.74].map(front),'road')
  const {x,shoulder:neck,end,back,elbow,front:lip,top}=signPad
  const edgeDoor=tableBed[0]
  const paved=(a:number,b:number,zs:number[])=>{
    const path=(u:number)=>zs.map(v=>{
      const rise=(streetRoad(u)+1.087)*Math.max(0,v-26.08)/2.38
      return walk(u,v,v===21?streetFloor:-1.087+rise)
    })
    f.strip(path(a),path(b),'walk')
  }
  paved(x,edgeDoor,[21,23.98,back])
  paved(neck,edgeDoor,[back,26.08,elbow])
  paved(end,edgeDoor,[elbow,lip])
  paved(x,edgeDoor,[lip,28.46])
  f.stair(east(x,back),east(neck,back),east(neck,elbow),east(x,elbow),top)
  f.stair(east(x,elbow),east(end,elbow),east(end,lip),east(x,lip),top)
  const table=(s:number)=>[s===portico.end?knot(bow(arc.hall,portico.to),streetFloor):walk(s,21,streetFloor),walk(s,23.98,slope(s)),walk(s,26.08,slope(s)-.034)]
  f.rows([tableBed[0],23.8,26.9,29.96,32.4,34.35].map(table),'walk')
  f.rows(tableBed.map(s=>[walk(s,26.08,-.735),walk(s,30.74,-.735)]),'earth')
  const far=(s:number)=>[...table(s),walk(s,30.74,streetRoad(s))]
  f.rows([34.35,37.57,39.75,portico.end].map(far),'walk')
}
// End the HIB paving on the first transverse joint of the bridge.
const bridgeSeam=mallRow(mallWest).map(([u,y,v]):Station=>
  knot(metric(mallGrid,...plan(jaoGrid,u,v)),y))
export const ringRail:Station[]=[]
export const ringWall:Station[]=[]
export const gardenEnd:Station[]=[]
function porticoWalk(f:MallGrade){
  const curve=line(portico.from,portico.to,10)
  const wall=curve.map(t=>knot(bow(arc.hall,t),streetFloor))
  const hedge=curve.map(t=>knot(bow(arc.hall+1.29,t),-1.14))
  const rail=curve.map(t=>knot(bow(arc.hall+2.33,t),-1.218))
  const base=curve.map((t,i)=>knot(bow(arc.hall+2.36,t),[-4.641,-4.526,-4.184,-3.96,-3.715,-3.578,
    -3.151,-2.862,-2.776,-2.595,-2.541][i]))
  f.strip(wall,hedge,'walk')
  f.strip(hedge,rail,'earth')
  ringRail.push(...rail)
  gardenEnd.push(...base)
  const end=portico.end
  const west=[walk(end,23.98,slope(end)),walk(end,26.08,slope(end)-.034),walk(end,30.74,streetRoad(end))]
  const south=[wall[10],hedge[10],rail[10]]
  f.area([...south,walk(44.54,24,-1.173),walk(44.9,27.3,-1.119),walk(44.3,30.74,-1.039),...west.reverse()],'road')
  const finish=[walk(44.54,24,-1.173),walk(44.9,27.3,-1.119),walk(44.3,30.74,-1.039)]
  ringRail.push(...finish)
  gardenEnd.push(walk(44.6,24,-2.008),walk(44.96,27.3,-1.566),walk(44.36,30.74,-1.34))
  const foot=walk(44.3,30.74,-1.039)
  ringWall.push(foot)
  ringWall.push(bridgeSeam[0])
}

export function ringGrade(f:MallGrade){
  verge(f)
  porticoWalk(f)
  const west=[...shoulder.slice(2),cornerJoint]
  const wide=[4.42,6.22,9.5,12,14,16,17.74,19.34,20.75].map(s=>road(s,28.46,edge(s)))
  f.rows([west,...wide],'stall')
  f.area([wide[wide.length-1][0],walk(tableBed[0],28.46,streetRoad(tableBed[0])),
    walk(tableBed[0],30.74,streetRoad(tableBed[0])),walk(20.75,30.74,streetRoad(20.75))],'stall')
  const middle=[20.75,tableBed[0],23.8,26.9,30,32.4,34.35].map(s=>road(s,30.74,38.72))
  f.rows(middle,'stall')
  f.rows([34.35,36.44,39.75,portico.end,44.3].map(s=>road(s,30.74,s<36.44?38.72:edge(s))),'stall')
  f.rows([road(44.3,30.74,edge(44.3)),bridgeSeam],'stall')
  // The southern pocket has a return beside the walk to Krieger Hall.
  const a=[20.75,24,28,32,34.35]
  f.rows(a.map(s=>[walk(s,38.72,-.71),walk(s,42.74,-.682)]),'earth')
  const l=walk(36.44,edge(36.44),south(36.44))
  const r=walk(34.35,38.72,south(34.35))
  f.area([r,l,walk(36.44,44.37,-1.028),walk(34.35,44.37,-.947)],'walk')
  const front=wide.map(r=>r[4]),last=walk(20.75,44.37,-.87)
  f.strip(front,front.map((p,i)=>i===front.length-1?last:
    [p[0]-.28,p[1]+1.61,p[2]+.015]),'walk')
  f.strip([last,walk(34.35,44.37,-.947)],[walk(20.75,42.74,-.879),walk(34.35,42.74,-.947)],'walk')
}
