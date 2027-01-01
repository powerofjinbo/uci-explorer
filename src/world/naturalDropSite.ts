import {bisonGrid,metric,naturalGrid,naturalOneGrid,pivot,plan,type Axis,type XY} from './surveySites'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {stations,triangulate} from './bonneyGrade'
import {includes} from './plazaSite'
import {curtainAngles,east,hub,northEast,ground,stair} from './naturalPlan'
import {naturalPads,thresholdPoint} from './naturalTwoSite'
import {arcAt,dropOff,lower,upper} from './naturalOneSite'
import {drakeExit} from './naturalDrive'
import {centre,crown,inside,walkHeight} from './bisonDrive'

// One shared turning circle between the two laboratories. Use the axis
// through both centres, from the drum of NS II to the kerb at NS I.
export const dropGrid=pivot(naturalGrid,...hub,-.42249)
const at=(grid:Axis,u:number,v:number)=>metric(dropGrid,...plan(grid,u,v))
export const dropExit=(u:number,v:number)=>at(naturalOneGrid,u,v)
const north=dropExit
const south=(u:number,v:number)=>at(naturalGrid,u,v)
const lane=(v:number)=>at(bisonGrid,121,v)
const [x,z]=north(dropOff.u,dropOff.v),radius=dropOff.r
export const rim=(t:number,r=radius):XY=>[x-r*Math.cos(t),z+r*Math.sin(t)]
export const dropField=new CourtGrade()
const f=dropField

// Finish the circle at the edges of the existing NS I apron. The
// approach starts on the same crowned strip as the rest of the street.
const west=54.35,e=68.72,stop=28.426
const a=north(west,stop),b=north(e,stop),c=north(west,arcAt(west)+.311)
const corner=north(west,arcAt(west))
const begin=-.332,last=1.614,n=30
const ring=(r:number)=>Array.from({length:n+1},(_,i)=>rim(begin+(last-begin)*i/n,r))
const kerb=ring(radius),gutter=ring(radius-.293)
const start=centre(121),streetEnd=lane(start+2.984),walkEnd=lane(inside(121))
// The concrete circle is trimmed by a straight road returning towards
// the east. Extending the arc across it would put two trees in the lane.
const end:XY[]=[north(67.64,37.468),north(e,37.468),b]
const join:XY[]=[[54.35,arcAt(west)],[52.043,22.74],[49.766,22.316],[44.347,21.21],[38.823,18.135],[34.76,17.62]]
const westEdge:XY[]=[streetEnd,[25.136,-8.284],kerb[0]]
const eastEdge:XY[]=[lane(start-2.984),[28.566,-16.744],[36.732,-12.909],[41.227,-10.849],c]
const drive=(u:number,v:number)=>{
  if(u===a[0])return 11.15+.0025*(west-60)
  if(u===b[0]||u===end[1][0])return 11.15+.0025*(e-60)
  if(u===c[0])return lower(west,arcAt(west))-.019
  if(u===end[0][0])return 11.165
  if(u===streetEnd[0]||u===eastEdge[0][0])return crown(121)-.047
  if(u===lane(start)[0])return crown(121)
  return 11.136+.05*Math.max(0,1-Math.abs(u-38)/12)-.0029*(u-39)+.0026*v
}
f.polygon([...westEdge,...gutter,...end,a,...eastEdge.slice().reverse(),lane(start)],drive,'stall')
drakeExit(f,north)
const edgeGrade=(u:number,v:number)=>drive(u,v)+.014
for(let i=1;i<kerb.length;i++){
  const p=kerb[i-1],q=kerb[i],l=gutter[i-1],r=gutter[i]
  f.patch([p[0],edgeGrade(...p),p[1]],[q[0],edgeGrade(...q),q[1]],
    [r[0],drive(...r),r[1]],[l[0],drive(...l),l[1]],'gutter')
}
// The short straight gutters close off the two gaps between the curved
// lips and the first station of the descending road.
const point=([u,v]:XY,h:number):[number,number,number]=>[u,h,v]
const kerbEnd=kerb[n],gutterEnd=gutter[n]
f.patch(point(gutterEnd,drive(...gutterEnd)),point(kerbEnd,edgeGrade(...kerbEnd)),
  point(north(67.879,37.715),11.178),point(end[0],11.165),'gutter')
const cornerW=north(67.879,37.715)
f.patch(point(end[0],11.165),point(cornerW,11.178),
  point(north(e,37.715),11.1858),point(end[1],11.1718),'gutter')
const turn=arcAt(e)+.311,low=lower(e,arcAt(e))-.019
f.patch(point(north(e,turn),low),point(north(e+.271,turn),low+.014),
  point(north(e+.271,stop-.271),11.1858),point(b,drive(...b)),'gutter')
const capped=(a:XY,b:XY,c:XY,d:XY,y:number,h:number)=>{
  const l=point(a,y),r=point(b,h),p=point(c,h+.005),q=point(d,y+.005)
  f.patch(l,r,p,q,'curb')
  f.side(l,r,.153)
  f.side(p,q,.48)
}
capped(north(e+.271,turn),north(e+.271,stop-.271),north(e+.468,stop-.468),
  north(e+.468,turn),low+.144,11.3158)
capped(kerbEnd,cornerW,north(68.08,37.916),north(67.814,43.636),edgeGrade(...kerbEnd)+.13,11.308)
capped(cornerW,north(e,37.715),north(e,37.916),north(68.08,37.916),11.308,11.3158)
const approach:XY[]=[...eastEdge,...join.map(([u,v])=>north(u,v)),walkEnd]
const bend=(u:number,v:number)=>{
  if(u===walkEnd[0])return walkHeight(121)
  if(u===corner[0])return lower(west,arcAt(west))
  for(const q of join)if(u===north(...q)[0])return upper(...q)
  if(eastEdge.some(([x])=>Math.abs(x-u)<.0001))return drive(u,v)
  return 11.132+.009*Math.max(0,-v-13.1)-.002*(u-25)
}
triangulate(f,stations(approach),[],bend,'walk')
f.skirt(approach,bend,.615)
f.skirt(eastEdge,drive,.361)

// Rectangular planters meet the radial scoring of the plaza. Ground
// returns and both entrance photographs distinguish the higher faces of
// the planters from the curved and gently sloping walk between them.
export const planterA:XY[]=[[24.266,-1.939],[31.048,-1.939],[31.554,-4.053],[25.451,-7.391],[24.77,-5.225]]
export const planterB:XY[]=[[24.373,4.438],[31.499,4.438],[32.139,6.116],[33.426,8.003],
  [31.275,9.812],[28.202,11.412],[26.592,9.271],[25.149,6.893]]
export const planterC:XY[]=[[19.814,9.922],[21.403,10.714],[24.656,15.733],[23.023,18.212],
  [18.178,17.721],[19.762,13.01]]
export const planters=[planterA,planterB,planterC]
const mainDrop=profile([[13.065,11.676],[16,11.629],[19,11.604],[23,11.554],[25,11.507],
  [27,11.415],[29,11.314],[31.412,11.234],[36,11.182],[43.31,11.142]])
const trim=(t:number)=>Math.max(0,Math.min(1,t))
export function plazaY(u:number,v:number){
  const d=Math.hypot(u,v)
  // The first outdoor stair landing reaches beyond the short blade
  // between the two stair flights, level with the glazed doorway.
  if(d<stair.outer+.56){
    const landing=naturalPads.level(...metric(naturalGrid,...plan(dropGrid,u,v)))
    if(landing!==undefined)return landing
    if(v< -2.65)return ground
  }
  if(Math.abs(Math.hypot(u-x,v-z)-radius)<.009)return edgeGrade(u,v)
  const base=mainDrop(u)+.0097*Math.max(-1.2,Math.min(5,v))*trim((u-19)/9.71)
  const side=trim((-v-2.394)/7)
  return base+(11.114-base)*side*trim((u-14.65)/5)
}
export const soil=(u:number,v:number)=>plazaY(u,v)+.451
const lip=curtainAngles.slice(0,10).map(t=>south(...thresholdPoint(13.065,t)))
const stairArc=curtainAngles.slice(9,14)
const outer=stairArc.map(t=>south(...thresholdPoint(stair.outer+.296,t)))
const blade=stairArc.map(t=>south(...thresholdPoint(16.085,t)))
f.polygon([...outer,...blade.reverse()],()=>ground,'stone')
const far:XY[]=[[42.451,17.623],[39.817,19.421],[34.011,17.673],[28.775,15.637],
  [25.736,14.752],[24.051,19.366],south(east,5.725),south(east,northEast(east))]
const verge:XY[]=[[16.301,-9.822],[18.61,-8.895],[21.93,-9.571]]
const border:XY[]=[...lip,...outer,...verge,...westEdge,...kerb.slice(1),...far]
export const vergeBed:XY[]=[outer.at(-1)!,...verge,streetEnd,[14.87,-13.86]]
triangulate(f,stations(vergeBed),[],(u,v)=>plazaY(u,v)+.074,'earth')
triangulate(f,stations(border),planters.map(stations),plazaY,'red')
f.skirt(far,plazaY,.691)
f.skirt([...outer.slice(-1),...verge,...westEdge],plazaY,.546)
for(const p of planters)triangulate(f,stations(p),[],soil,'earth')

export const beacons:XY[]=[[19.918,4.176],[19.407,-4.271]]
export const bollards=Array.from({length:10},(_,i)=>rim(.459+.1096*i,radius+.44))
const surface=courtSurface(f,dropGrid,88)
export const dropLevel=surface.level,underDrop=surface.under
export function dropObstacle(x:number,z:number,r:number){
  if(Math.abs(x-dropGrid.x)>57||Math.abs(z-dropGrid.z)>57)return false
  const [u,v]=metric(dropGrid,x,z)
  if(u<17||u>46||Math.abs(v)>20)return false
  const near=(d:number)=>([x,z]:XY)=>Math.hypot(u-x,v-z)<r+d
  if(beacons.some(near(.259))||bollards.some(near(.091)))return true
  for(const path of planters){
    if(includes(path,u,v))return true
    for(let i=0;i<path.length;i++){
      const [a,b]=path[i],[c,d]=path[(i+1)%path.length],m=c-a,n=d-b
      const t=trim(((u-a)*m+(v-b)*n)/(m*m+n*n))
      if(Math.hypot(u-a-t*m,v-b-t*n)<r+.01)return true
    }
  }
  return false
}
