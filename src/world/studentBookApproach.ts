import type {XY} from './surveySites'
import {bookCorner,hillX} from './studentMainPlan'
import {closer as curb} from './studentPereiraEast'
import {laneY,storeSet,through,walk} from './studentDockGrade'
import {bankY} from './studentDockBeds'
import {atGrade,divisions,GradeField} from './studentGradeField'

export const vestibuleY=-2.642
export const planter={x:67.102,z:-39.083,r:2.026}
export const firstX=bookCorner.start
export const cutZ=bookCorner.stop
export const lastX=73.126,roadTurn=65.19
export const turnY=curb(roadTurn)+lastX-roadTurn
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
export const entryWallX=68.955,highSoil=71.445

// The two flights meet the same recessed door. The local u coordinate
// increases uphill. Use the measured direction of steepest ascent, since
// the centre line of the path misses the outer nosing by half a metre.
// The survey resolves runs and rises, but cannot guarantee riser counts.
export const bookFlights=[
  {x:0,z:0,a:-Math.PI/2,l:firstX,r:planter.x-planter.r,low:38.932,high:40.994,top:-1.574,n:7},
  {x:67,z:-35.36,a:-.543852,l:-.799,r:1.075,low:1.772,high:4.712,top:-1.261,n:9},
]
export type BookFlight=typeof bookFlights[number]
export const flightXY=(f:BookFlight,u:number,v:number):XY=>[
  f.x+u*Math.cos(f.a)-v*Math.sin(f.a),f.z+u*Math.sin(f.a)+v*Math.cos(f.a),
]
export const stepHeight=(f:BookFlight,j:number)=>vestibuleY+j*(f.top-vestibuleY)/f.n
export const nosing=(f:BookFlight,j:number)=>f.low+(f.high-f.low)*j/(f.n-1)
const [north,east]=bookFlights
const n=(u:number,v:number):XY=>flightXY(north,u,v)
const e=(u:number,v:number):XY=>flightXY(east,u,v)
const inner:XY[]=Array.from({length:16},(_,i)=>{
  const a=3.061-(3.061-1.081)*i/15
  return [planter.x+planter.r*Math.cos(a),planter.z+planter.r*Math.sin(a)]
})
export const islandLip:XY[]=[n(north.low,north.r),...inner,e(east.low,east.l)]
export const streetBend:XY[]=Array.from({length:21},(_,i)=>{
  const a=i*Math.PI/40,r=lastX-roadTurn
  return [roadTurn+r*Math.sin(a),turnY-r*Math.cos(a)]
})
export const buildingPath=(x:number)=>mix(walk(x),-north.high,(x-55.144)/(firstX-55.144))
const wallRidge:XY[]=[
  [storeSet,-2.551],[42.423,-.937],[43.559,-.743],[46,-.707],[49.874,-.796],
  [54.173,-1.218],[57.342,-1.427],[59.271,-1.699],[firstX,-2.391],
]
const halfway:XY[]=[
  [storeSet,-2.289],[42.423,-1.571],[43.56,-1.494],[46,-1.426],[49.874,-1.372],
  [54.173,-1.39],[57.342,-1.541],[59.271,-1.636],[firstX,-1.781],
]
export function bookWalkY(x:number,z:number){
  return laneY(x,z)+mix(0,.073,(x-58.5)/(firstX-58.5))
}
export function vergeY(x:number,z:number){
  const a=buildingPath(x),b=-35.979,c=mix(a,b,.527)
  const h=through(halfway,x)
  const body=z<c?mix(bookWalkY(x,a)-.037,h,(z-a)/(c-a)):mix(h,through(wallRidge,x),(z-c)/(b-c))
  return mix(bankY(storeSet,z),body,(x-storeSet)/.667)
}
export function ringWalkY(x:number,z:number){
  const flat=-1.576+(x-64.6)*.051+.016*(z+41.43)
  const y=mix(flat,Math.min(-1.226,-1.314+.023*(x-70)+.03*(z+39)),(x-65)/4)
  return mix(bookWalkY(x,z),y,(x-firstX)/1.574)
}
export function cornerSoil(x:number,z:number){
  const v=(z+35.304)/(cutZ+35.304)
  const h=mix(east.top,-1.295,v)
  return mix(vestibuleY,h,(x-entryWallX)/mix(2.731,highSoil-entryWallX,v))
}
function bank(g:GradeField){
  const stations=divisions(storeSet,firstX,.741,[...wallRidge.map(([x])=>x),52,55.144,58.5,60])
  const slab=(x:number)=>curb(x)+.176
  g.run(stations,curb,slab,bookWalkY,'curb',false,.692)
  g.run(stations,slab,buildingPath,bookWalkY,'walk',false,.473)
  const edge=(i:number)=>(x:number)=>mix(buildingPath(x),-35.979,i/6)
  for(let i=0;i<6;i++)g.run(stations,edge(i),edge(i+1),vergeY,'earth')
  g.skirt(divisions(buildingPath(firstX),-35.979,.514).map(z=>[firstX,z]),vergeY,1.6)
}
function steps(g:GradeField,f:BookFlight){
  const p=(i:number,v:number)=>flightXY(f,nosing(f,i),v)
  for(let j=1;j<f.n;j++){
    const d=atGrade(()=>stepHeight(f,j))
    const a=d(p(j-1,f.l)),b=d(p(j-1,f.r)),c=d(p(j,f.r)),u=d(p(j,f.l))
    g.patch(a,b,c,u,'step')
    g.side(a,b,.21,'step')
    g.side(b,c,1.541,'step')
    g.side(u,a,1.541,'step')
  }
  g.skirt([p(f.n-1,f.l),p(f.n-1,f.r)],()=>f.top,.253,'step')
}
export function bookApproach(g:GradeField){
  bank(g)
  for(const f of bookFlights)steps(g,f)
  const lowLeft=e(east.low,east.l),lowRight=e(east.low,east.r)
  const highLeft=e(east.high,east.l),highRight=e(east.high,east.r)
  const back:XY=[entryWallX,cutZ],crest:XY=[highSoil,cutZ],side:XY=[lastX,cutZ]
  const x:XY=[firstX,curb(firstX)]
  const northTop=[n(north.high,north.r),n(north.high,north.l)]
  g.polygon([x,...streetBend,side,crest,highRight,highLeft,...islandLip.slice().reverse(),
    ...northTop],ringWalkY,'walk')
  g.skirt([x,...streetBend,side],ringWalkY,.556)
  g.skirt(islandLip,ringWalkY,1.608,'stone')
  g.skirt([lowLeft,highLeft],ringWalkY,1.551)
  g.skirt([crest,highRight],ringWalkY,.409)
  g.polygon([n(north.low,north.l),...islandLip,lowRight,back,[hillX-.161,cutZ],
    [firstX,-35.928]],()=>vestibuleY,'stone')
  g.polygon([lowRight,highRight,crest,back],cornerSoil,'earth')
  g.skirt([lowRight,highRight],cornerSoil,.7,'stone')
}
