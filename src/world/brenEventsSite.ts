import type {Tree} from './campus'
import {brenEventsGrid,metric,type XY} from './surveySites'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {brenEventsLevels as levels,brenEventsSunken as well,brenEventsStair as stair,brenEventsWing as wing,
  brenEventsEast as east,brenEventsNortheast as ne,brenEventsNorthwest as nw,
  brenEventsPorch as porch,brenEventsFence as fence,brenEventsUndercroft as open} from './brenEventsPlan'
import {nearEvents} from './brenEventsAccess'
import {registerTrees} from './registeredTrees'

// A seven-metre difference separates the ticket windows from the lawn
// immediately below them. Keep the two grades on opposite sides of the
// wall all the way to its end, even on the coarse terrain grid.
const f=new CourtGrade()
export const eventsCourt=f
export const brink=7.047,headwall=49.53,tail=74.37
export const wallCap=profile([[headwall,-1.032],[51.4,-1.043],[tail,-2.256]])
const bottom=profile([[headwall,-8.96],[50.15,-8.683],[52.56,-8.205],[55.46,-7.363],[58.52,-6.273],
  [61.43,-5.061],[64.26,-4.128],[67.12,-3.789],[71.26,-3.678],[tail,-3.352]])
export const wallPosts=[headwall,51.4,52.56,55.46,58.52,61.43,64.26,67.12,71.26,tail]
const rim=profile([[49.53,-2.218],[51.4,-2.292],[55.4,-2.458],[59.11,-2.617],[61.64,-2.721],[tail,-3.265]])
const transverse=profile([[headwall,0],[52.56,-.022],[55.46,.019],[58.52,.147],[61.43,.308],[65.4,.448],[72,.362]])
const grade=(u:number,v:number)=>bottom(v)+(u-brink)*transverse(v)

// The finish 'step' denotes surfaces already drawn in the building
// mesh. Their height still cuts the substrate and supports pedestrians.
const underFloor=()=>levels.yard+.06
f.slab([[-39.72,open.back],[-39.72,stair.wall],...wing.slice(0,11),[open.wing,49.504],[open.wing,open.back]],
  underFloor,'step',0)
const lawn=(u:number,v:number)=>{
  if(v<=stair.wall)return underFloor()
  if(u<=stair.east)return stair.foot+Math.max(0,v-38)*.019
  if(u< -5.18)return -9.054-.078*Math.cos((u+9.73)*.429)
  return -8.949+.028*Math.sin(u*.46)
}
f.pad([-43.49,-39.72,-32.2,-23.55,-12,-5.18,1.91],[stair.wall,35.95,39,43.33,46.44],lawn,'earth',.72)
f.pad([-43.49,-39.72],[open.back,stair.wall],underFloor,'walk')
// End the low apron at the tangent to the ticket corner. Sloping a
// single triangle across that tight arc would cut the ground a metre
// below the actual lawn at the base of the wall.
f.slab([[1.91,46.44],...wing.slice(1,12),[brink,49.55],[1.91,49.55]],underFloor,'earth',.42)
f.run([49.55,50.15,...wallPosts.slice(1)],v=>1.91+(v-49.55)*.115,()=>brink,grade,'earth',true,.62)
// Service drive and paired roll-up doors, distinct from the lawn.
const westGrade=profile([[4.874,-9.042],[6.608,-9.077],[10.5,-9.205],[13.609,-9.099],[19.42,-9.032]])
const freight=(u:number,v:number)=>-8.894+(westGrade(v)+8.894)*Math.min(1,Math.max(0,(-u-48.35)/7.978))
f.pad([-58.54,-54.3,-48.35],[4.875,6.608,10.5,13.609],freight,'walk')
f.pad([-58.54,-54.3,-48.35,-43.63,-39.39],[13.609,16.91,19.42],freight,'walk')
f.slab([[-45.46,19.42],[-39.39,19.42],[-39.39,26.7],[-43.49,26.7]],
  (u,v)=>v===26.7?underFloor():freight(u,v),'walk')

// The sunken stair has a 2.18 m landing at the bottom. A second landing
// at the top joins the paved walk running out to the north drive.
f.pad([well.a,well.b],[well.head,well.wall],()=>well.floor,'step',0)
f.pad([well.a-.2,well.b+.2],[well.head-.45,well.head],()=>well.top,'step',0)
const northLevel=profile([[-56.98,-2.619],[-53.63,-2.677],[-50.39,-2.571],[well.head-.45,well.top]])
f.pad([well.a-.2,well.b+.2],[-56.98,-53.63,-50.39,well.head-.45],(_,v)=>northLevel(v),'walk',.32)
const exitWalk=profile([[-56.9,-1.02],[-50,-1.28],[-46.55,-1.578],[-43.991,-1.876],[-41.15,-2.056],[-37.42,-2.07]])
f.run([-56.9,-50,-46.55,-43.991,-41.15,-37.42],v=>-37.6-.27*(v+37.42),v=>-33.55-.27*(v+37.42),
  (_,v)=>exitWalk(v),'walk',true,.44)
const service=[-37.44,-40.5,-43.35,well.head,well.head-.45].reverse()
const bed=(u:number,v:number)=>-2.121-Math.max(0,-v-42)*.056+.022*Math.cos(u)
for(const [l,r] of [[.427,well.a-.171],[well.b+.171,12.693]]){
  f.pad([l,r],service,bed,'earth',.82)
}

// The three vestibules and the light wells are level. Beyond the
// soffits, the pavement drains across the width of each approach.
const threshold=()=>levels.door
f.pad([east.a,east.b],[east.glass,east.front],threshold,'step',0)
f.pad([ne.glass,ne.front],[ne.b,ne.a],threshold,'step',0)
f.pad([nw.glass,nw.front],[nw.b,nw.a],threshold,'step',0)
f.pad([porch.back,porch.front],[porch.b,porch.a],()=>levels.court,'step',0)
f.pad([porch.front,35.57,fence.u],[porch.b,0,porch.a],u=>levels.court-(u-porch.front)*.0147,'stone',.282)
const northWalk=(u:number,v:number)=>levels.door-(u-nw.front)*(.032-.0009*(v+28.22))
const nearWalk=(u:number,v:number)=>levels.door-(u-ne.front)*(.041+.00134*(v-25.516))
f.pad([nw.front,39.91,43.27,47.93,52.241],[nw.b,-29.458,nw.a],northWalk,'walk',.47)
f.pad([ne.front,42.98,46.22,48,52.4],[ne.b,24.62,ne.a],nearWalk,'walk',.51)

const slope=profile([[east.front,-2.06],[49.53,-2.183],[51.4,-2.264],[55.4,-2.41],[59.11,-2.567],[61.64,-2.67]])
const apron=(u:number,v:number)=>slope(v)+Math.min(0,u-east.a)*.0048
f.pad([east.a,23.847,east.b],[east.front,49.53],apron,'walk')
const walk=(u:number,v:number)=>u<=11.9?rim(v):apron(u,v)
f.pad([brink,11.9,east.a,23.847,east.b],[49.53,51.4,55.4,59.11,61.64],walk,'walk',.65)
f.pad([brink,11.9,14.086],[61.64,66.729,71.26,tail],
  (u,v)=>rim(v)+Math.max(0,u-11.9)*.005,'walk',.69)
// East walk fans out beyond a bench set into the corner of the lawn.
const lip=profile([[49.53,30.785],[51.85,30.785],[53.35,32.411],[55.4,34.572]])
const cross=profile([[28.45,-2.521],[31.44,-2.806],[34.572,-3.027],[41.28,-3.315],[46.2,-3.632],[51.2,-3.788]])
const fall=(u:number,v:number)=>u<=east.b?apron(u,v):v<=55.4?
  apron(u,v)-(.01+.056*(v-49.53)/5.87)*(u-east.b):
  cross(u)-.026*(v-59.52)+Math.max(0,1-(u-east.b)/3.42)*.046
f.run([49.53,51.85,53.35,55.4],()=>east.b,lip,fall,'walk',true,.412)
f.pad([east.b,31.44,34.572,41.28,46.2,51.2],[55.4,59.11,61.64],fall,'walk',.34)

const field=courtSurface(f,brenEventsGrid,109)
export const eventsLevel=field.level
export function underEvents(x:number,z:number,raw:number){
  if(!nearEvents(x,z))return raw
  raw=field.under(x,z,raw)
  const [u,v]=metric(brenEventsGrid,x,z)
  if(v>26.11&&v<49.75&&u> -40&&u<7.22)raw=Math.min(raw,-9.049)
  if(v>well.head+.16&&v<=well.wall+.3&&u>well.a&&u<well.b)raw=Math.min(raw,well.floor-.09)
  return raw
}
export function eventsTrees(trees:Tree[]){
  // Remove roof and guard echoes over the lawn and at the end of the
  // ticket counter. No returns above the lawn at v 51–54, unlike the
  // tall eucalyptus immediately behind them at v 59.
  // Along the outside turn, tree inventory ellipses merged the canopy
  // across the stairs. The laser returns end at the outside of the
  // guard and leave the landing visible in both aerials.
  registerTrees(trees,brenEventsGrid,[
    [[-382.16,-326.61],[-43.92,43.68,10.61,'bloom',11.24,7.08,.491,4,28,2841010609,1319351336,2221448155]],
    [[-376.99,-329.37],[-39.16,47.52,3.41,'bloom',3.46,2.69,-1.08,5,12,2254726500,2930033883,3679443931]],
    [[-374.33,-331.26],[-35.36,48.49,4.03,'bloom',4.84,3.85,-1.083,5,11,2592423057,3683769307,3682982875]],
  ],[[-387,-336],[-374,-359],[-371,-364],[-379,-349],[-350,-365]])
}
export const eventsMargins:XY[][]=[
  [[brink-.148,headwall],[brink+.166,headwall],[brink+.166,tail],[brink-.148,tail]],
  ...[well.a-.1,well.b+.1].map((u):XY[]=>[[u-.1,well.head],[u+.1,well.head],[u+.1,well.wall],[u-.1,well.wall]]),
]
