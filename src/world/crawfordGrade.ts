import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {crawfordHallGrid,metric} from './surveySites'
import {deck,guardS,gymU,gymV,gymWall,hallAt,hallV,linkU,passage,southGate,stair} from './crawfordHallPlan'
import {eastDoor,eastReturn,lowerRuns,edge,flights,cuts,onRun,poolExit,poolSteps} from './crawfordRuns'
import {poolLevel,floorY,left,right,north,south,inWater,water,driveU,standU,fenceV,hedgeU,returnV} from './aquaticsPlan'

export const nearCrawford=(x:number,z:number)=>x> -576&&x< -388&&z> -329&&z< -141
const f=new CourtGrade()
export const grounds=f
const y0=()=>deck
// The slabs on all sides are part of the two buildings. Fit the paving
// between them, ending flush with each side of the arch.
export const inner=gymU-.84,first=gymV+gymWall,last=hallAt-hallV+.2
f.pad([-inner,-linkU],[first,last],y0,'red',.42)
f.pad([linkU,7.46,28.34,inner],[first,18.81,31.63,last],y0,'walk',.42)

// West access. The deep approach to the academic centre is specifically
// below the dark awning and the high court. The asphalt road on the far
// side of its retaining wall is a full 1.5 m higher.
export const west=profile([[-51.11,-1.584],[-49.48,-1.596],[-45.53,-1.86],[-41.389,-1.988],
  [-38.404,-2.19],[-35.86,-2.434],[-34.279,-2.573],[-32.563,-2.729],[-29.79,passage.floor]])
export const walkNorth=14.598,walkSouth=17.191
const lowerLip=profile([[-51.11,12.947],[-48,14.18],[-44.66,14.508],[-37.079,14.508],[-33.28,walkNorth]])
const upperLip=profile([[-51.11,18.8],[-48.38,17.484],[-43.537,walkSouth],[-33.85,walkSouth]])
const westStations=[-51.11,-49.48,-48.38,-45.53,-44.66,-43.537,-41.389,-38.404,-37.079,-35.86,-34.279,-32.563,-29.797]
f.run(westStations,lowerLip,upperLip,west,'walk',false,.654)
f.pad([-29.797,passage.depth-gymU],[passage.wall,passage.right],()=>passage.floor,'step',0)
const alley=profile([[-.36,-.139],[4.55,-.835],[8.8,-1.281],[12.947,-1.591]])
f.run([-51.11,-49.48,-49.27],()=>8.8,lowerLip,(u,v)=>v<=8.81?alley(v):west(u),'walk',false,.46)
f.pad([-51.11,-49.27],[-.36,4.55,8.8],(_,v)=>alley(v),'walk',.455)
const seat=profile([[-41.389,-1.37],[-37.079,-1.996],[-34.279,-2.056],[-32.563,-2.095],[-29.22,-2.181]])
f.run(westStations.slice(6),()=>11.276,lowerLip,u=>seat(u),'stone',false,.93)
f.pad([-41.389,-37.079,-34.279,-32.563,-29.797],[8.044,11.276],(u,v)=>seat(u)+(11.276-v)*.29,'earth',.49)
const westGate=profile([[-51.11,-.207],[-44.4,-.17],[-40.53,-.152],[-36.536,-.1]])
f.pad([-51.11,-44.4,-40.53,-36.536],[25.558,28.643,31.664],westGate,'walk',.342)
f.pad([-51.11,-46.637,-36.62],[31.664,44.147,54.205,62.414],(u,v)=>westGate(u)+(v-32)*.001,'walk',.412)

// The lower stairs and the two upper flights all need a cut beneath
// each tread. A single sloping cut shows through at the leading edges.
for(const [k,r] of flights){
  const span=[stair.v-stair.half,stair.v+stair.half]
  f.pad([k*edge,k*r.start],span,u=>deck+(r.top-deck)*(Math.abs(u)-edge)/(r.start-edge),'step',0)
  for(let i=1;i<r.count;i++){
    const u=r.start+r.tread*(i-1)
    f.pad([k*u,k*(u+r.tread)],span,()=>r.top-(r.top-r.low)*i/r.count,'step',0)
  }
}

// Santora's short sloping path joins a gap in the parapet. It continues
// beside the long bank to the drive at the back of the hall.
const tail=profile([[guardS-.1,deck],[58.92,1.264],[61.737,1.073],[62.54,.944],[64.15,.947]])
f.pad([southGate.left,southGate.right],[guardS-.1,58.92,61.737,62.54,64.15],(_,v)=>tail(v),'walk',.32)
const lane=profile([[7.568,-.044],[12.47,.076],[18.32,.546],[23.6,.944]])
f.pad([7.568,12.47,18.32,southGate.left],[62.497,64.15],lane,'walk',.41)

// The two east flights turn at a flat landing. Each individual tread
// is also the height field, so no diagonal interpolates across a riser.
for(const r of lowerRuns)for(const {from,to,y} of cuts(r))
  f.slab([onRun(r,r.a,from),onRun(r,r.b,from),onRun(r,r.b,to),onRun(r,r.a,to)],()=>y,'step',0)

const returnBase=()=>eastDoor.top
f.pad([eastDoor.to,eastReturn.a],[eastDoor.a,eastDoor.b],returnBase,'walk',.375)
f.pad([eastReturn.a,eastReturn.b],[eastDoor.a,eastDoor.b,eastReturn.from],returnBase,'walk',.452)
f.pad([eastReturn.a,eastReturn.b],[eastReturn.to,22.547,25.783],()=>eastReturn.top,'walk',.36)
const gate=(u:number,v:number)=>.38-Math.max(0,u-40.346)*.007-Math.max(0,v-31.24)*.021
f.pad([40.346,43.174,46.621],[22.547,25.783],gate,'walk',.38)
f.pad([35.25,37.968,40.346,43.174,46.621],[25.783,28.668,31.431,33.62],gate,'walk',.402)
f.pad([29.081,32.525],[eastDoor.a,eastDoor.b],()=>eastDoor.low,'walk',.49)
const eastBase=profile([[-22.81,-2.686],[-18.531,-2.662],[-10.687,-2.654],[-.638,-2.681],[7.25,-2.629],[14.79,eastDoor.low]])
f.pad([29.081,32.525,34.115],[-22.81,-18.531,-10.687,-.638,7.25,14.79],(_,v)=>eastBase(v),'walk',.592)

// Paired ramps below the east wall. The upper landing is shared with
// the gym entrance, the intermediate one with the opposite run.
export const bends=[34.115,36.451,38.66]
const rise=profile([[-18.127,-3.459],[-15.828,-3.445],[-5.8,-2.812],[-3.938,-2.704],[.812,-2.681]])
const fall=profile([[-18.127,-3.459],[-15.828,-3.445],[-5.8,-4.11],[-3.938,-4.12],[.812,-4.438]])
const approach=[-18.127,-15.828,-12.373,-8.123,-5.8,-3.938,.812]
f.pad(bends.slice(0,2),approach,(_,v)=>rise(v),'walk',.438)
f.pad(bends.slice(1),approach,(_,v)=>fall(v),'walk',.472)
// The asphalt below the eastern seating drops another 1.8 m down
// the back of the scoreboard. Only the short perpendicular flight
// crosses the 1.33 m difference between it and the concrete path.
const drive=profile([[-64.477,-5.815],[-56,-5.715],[-48.553,-5.387],[-42.736,-4.945],
  [returnV,-4.462],[-27.51,-4.276],[-24.749,-4.225],[-22.81,-4.148],[poolSteps.a,poolSteps.low]])
f.pad([standU,39.257,42.371],[-64.477,-56,-48.553,-42.736,returnV],(_,v)=>drive(v),'stall',.418)
const turn=[returnV,-30.108,-27.51,-24.749,-22.81,poolSteps.a]
f.pad([driveU,standU,39.257,42.371],turn,(_,v)=>drive(v),'stall',.318)
f.pad([42.371,45.681,48.151],turn.slice(2),(_,v)=>drive(v),'stall',.32)
f.pad([driveU,poolSteps.to],[poolSteps.a,poolSteps.b],()=>poolSteps.top,'walk',.421)
f.pad([poolSteps.from,38.66,42.371],[poolSteps.a,poolSteps.b],()=>poolSteps.low,'walk',.523)
const pavement=profile([[poolSteps.b,poolSteps.low],[-14.85,-4.102],[-8,-4.155],[-4.084,-4.117]])
f.pad([38.66,40.769,43.673],[poolSteps.b,-14.85,poolExit.a,poolExit.b,-6.432,-4.084],(_,v)=>pavement(v),'walk',.356)
const down=(u:number)=>-4.438-(u-36.451)*.056
f.pad([36.451,38.66,43.105,46.5,48.033,50.32],[.812,2.826],down,'walk',.432)

// Stand, pool and perimeter share a level deck. The inner deck slopes
// away from the coping. The pool itself gets its own animated material.
export const deckN=-58.94,deckS=-29.86,deckE=right+2.928,deckW=left-2.987
const us=[deckW,left-1.28,left,right,right+1.28,deckE]
f.pad(us,[deckN,north-1.25,north],poolLevel,'step',0)
f.pad(us,[south,south+1.25,deckS],poolLevel,'step',0)
for(const xp of [us.slice(0,3),us.slice(3)])
  f.pad(xp,[north,south],poolLevel,'step',0)
f.pad([left,right],[north,south],()=>water,'step',0)
const flat=()=>floorY
f.pad([hedgeU,deckW,-22,-7.7,-1,13.31,deckE,standU],[fenceV,deckN],flat,'walk',.494)
f.pad([hedgeU,deckW],[deckN,north,south,deckS],flat,'walk',.436)
f.pad([deckE,33.494,driveU],[deckN,north,returnV,south,deckS],flat,'walk',.516)
f.pad([driveU,standU],[deckN,north,returnV],flat,'walk',.376)
const poolwalk=(u:number,v:number)=>floorY+Math.max(0,v-deckS)*.01+Math.max(0,Math.abs(u)-20)*.002
f.pad([-31.472,-21.15,-10,1.93,13.24,25.088,29.081],[deckS,-27.51,-24.749,-22.81,-17.073],poolwalk,'walk',.395)
f.pad([29.081,32.126,34.115],[deckS,-27.51,-24.749,-22.81],poolwalk,'walk',.412)
f.pad([-36.22,-31.472],[deckS,-27.51,-22.14],poolwalk,'walk',.612)
const field=courtSurface(f,crawfordHallGrid,95)
export const crawfordFoot=field.level

export function underCrawford(x:number,z:number,raw:number){
  if(!nearCrawford(x,z))return raw
  const [u,v]=metric(crawfordHallGrid,x,z)
  let h=field.under(x,z,raw)
  // Leave a full grid cell behind each glass reveal, otherwise a
  // triangle rising inside the room appears in front of the lettering.
  if(u>=-31.41&&u< -22.672&&v>9.82&&v<18.38)h=Math.min(h,passage.floor-.099)
  if(inWater(u,v))return Math.min(h,water-.21)
  if(Math.abs(u)<32.27&&v> -21.02&&v<58.42){
    if(v>17.3&&v<57.42)return Math.min(h,1.082)
    if(v>=passage.wall-.84&&v<=passage.right+1.18&&u>=-31.38&&u< -17.96)return Math.min(h,passage.floor-.088)
    return Math.min(h,.64)
  }
  return h
}
