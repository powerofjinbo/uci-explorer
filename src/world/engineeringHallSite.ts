import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {ehGrid,metric} from './surveySites'
import {eastFlight,southFlight,terrace,exitStair,notchU,notchV,south,tower,portalSide} from './engineeringHallPlan'
import {steelHalf,steelWidth,steelInner,steelOuter,steelLocal,steelPlan} from './engineeringHallBounds'
import type {Grade} from './terraces'

const mix=(a:number,b:number,k:number)=>a+(b-a)*Math.max(0,Math.min(1,k))
export const plazaY=10.403,ehWalk=37.008
export const eastRise:Grade[]=[
  [1.421,3.017,10.493,11.165,5,3.31],
  [10.713,12.637,11.246,11.969,5,3.31],
  [20.123,21.813,12.079,12.684,4,3.31],
]
export function eastWalk(v:number){
  let start=0,y=10.472
  for(const [a,b,lo,hi,n] of eastRise){
    if(v<a)return mix(y,lo,(v-start)/(a-start))
    if(v<=b)return lo+(hi-lo)*Math.ceil(n*(v-a)/(b-a))/n
    start=b;y=hi
  }
  return 12.684+.0079*(v-21.813)
}

// Returns between the laboratory plinth and the raised planters describe
// a continuous sloping route, separate from the three stair flights.
export const rampStations:[number,number][]=[
  [.126,10.486],[1.014,10.559],[3,10.721],[6.8,11.032],[9.77,11.281],
  [11.3,11.318],[15,11.628],[19.75,12.023],[21.37,12.06],
  [25,12.351],[28.82,12.663],[30.327,12.777],
]
export const eastRamp=profile(rampStations)
export const eastStart=36.46,eastEnd=ehWalk+3.318
export const planterBreaks=[.55,9.49,19.42,30.327]
export const planterY=[11.388,12.226,12.995]
export const northGrade=(u:number)=>Math.min(12.504,10.889+Math.max(0,1.175-u)*.0633)
export const entrance=(u:number)=>mix(10.885,10.435,(u-2.9)/15.1)
export const entryY=12.51
export const courtSteps=[5.293,5.607,5.921,6.235,6.551]
export const eastDoorY=10.398
export const eastBrickEnd=40.32
const grid=new CourtGrade()
export const hallGrade=grid

// Crown below the glazed entry. At the far edge the adjoining Rockwell
// apron retains its own level, including the short extension of each tread.
const xs=[portalSide,18,19.31,19.69,21,24,27,30,33,36,38.5,eastBrickEnd]
const rows:[number,number[]][]=[
  [-22.634,[10.35,10.35,10.366,10.369,10.351,10.335,10.305,10.29,10.284,10.303,10.312,plazaY]],
  [-20.8,[10.41,10.41,10.398,10.398,10.405,10.379,10.348,10.319,10.304,10.287,10.284,plazaY]],
  [-15,[10.41,10.41,10.398,10.398,10.448,10.417,10.355,10.29,10.238,10.205,10.241,plazaY]],
  [-10.66,[10.453,10.413,10.398,10.398,10.446,10.424,10.369,10.326,10.304,10.29,10.293,plazaY]],
  [-7.9,[10.491,10.436,10.423,10.428,10.444,10.421,10.387,10.38,10.358,10.354,10.344,plazaY]],
  [-4.9,[10.502,10.437,10.43,10.431,10.462,10.441,10.412,10.396,10.413,10.409,10.402,plazaY]],
  [.126,[10.502,10.435,10.427,10.427,10.433,10.435,10.414,10.413,10.486,10.476,10.455,plazaY]],
]
const paving=(u:number,v:number)=>rows.find(([z])=>z===v)![1][xs.indexOf(u)]
const north=tower.south
grid.pad(xs.slice(2),rows.slice(0,4).map(([v])=>v),paving,'step')
grid.pad(xs,rows.slice(3).map(([v])=>v),paving,'step')
grid.pad([6.41,8.72],[-22.634,-20.05,-18.95],(_,v)=>mix(10.286,10.386,(v+22.634)/2.56),'walk')
grid.pad([8.72,19.31],[-22.634,-21.527],(u,v)=>mix(10.286,10.366,(u-8.72)/10.59)+.042*(v+22.634),'walk')
// The cover ends at the glazing. No plaza slab passes through the lobby.
const through=(u:number)=>entrance(u)
grid.pad([1.12,2.9,5.5,10,portalSide],[north,-5.74,-1.3,.126,4.72,6.883],through,'stone')
grid.pad([portalSide,18.1],[.126,6.883],through,'stone')

// West side of the court canopy. Accessible from the high end of the
// longitudinal ramp. The lower edge falls in short treads under the shade.
const courtX=[-26.13,-24.048,-23.608,-22.41,-21.96,-20.62,-18.2,-15.73,-14.213]
const porch=(u:number)=>mix(northGrade(u),entryY,(u+24.048)/.44)
const drop=(u:number)=>mix(northGrade(u),entryY,Math.min(1,(u+24.048)/.44)*Math.min(1,Math.max(0,(-u-20.62)/1.34)))
const shoulder=(u:number)=>Math.min(entryY,northGrade(u)+.147)
export const courtToe=(u:number)=>Math.max(drop(u),shoulder(u))
grid.pad(courtX,[1.579,3.442],porch,'walk')
grid.pad(courtX,[3.442,courtSteps[0]],(u,v)=>mix(porch(u),entryY,(v-3.442)/1.851),'walk')
for(let i=1;i<courtSteps.length;i++){
  const h=(u:number)=>mix(entryY,courtToe(u),i/4)
  grid.pad(courtX,[courtSteps[i-1],courtSteps[i]],h,'stone',.31)
}
grid.pad(courtX,[6.551,7.456],northGrade,'walk')
grid.skirt([[-14.213,1.579],[-14.213,3.442],[-14.213,5.293]],()=>entryY,.787)

// Model the flat landings and exact projecting tread lips separately.
const run=[eastStart,eastEnd]
let at=.126
for(const [a,b,lo,hi,n] of eastRise){
  grid.pad(run,[at,a],(_,v)=>eastWalk(v),'walk')
  for(let i=0;i<n;i++)grid.pad(run,[a+i*(b-a)/n,a+(i+1)*(b-a)/n],
    ()=>lo+(hi-lo)*(i+1)/n,'stone',.347)
  at=b
}
grid.pad(run,[at,30.327,34.196],(_,v)=>eastWalk(v),'walk')
grid.pad([32.35,32.96,34.51],rampStations.map(([z])=>z),(_,v)=>eastRamp(v),'walk')
grid.pad([34.51,eastStart],[.126,planterBreaks[0]],(_,v)=>mix(10.481,eastWalk(v),(v-.126)/.424),'walk')
for(let i=0;i<3;i++)grid.pad([34.51,eastStart],[planterBreaks[i],planterBreaks[i+1]],()=>planterY[i],'earth',1.38)

// Join the toe of the terrace stairs to the 321 crossing. Its northern
// edge is oblique by 0.17 milliradians in this survey frame.
const gateway=(u:number)=>36.75206942+.00017*u
const crossing=profile([[10,13.33],[13.12,13.259],[15.3,13.216],[20.5,13.111],[27.7,12.973],
  [29.78,12.922],[31.98,12.882],[34,12.841],[37,12.784],[eastEnd,12.745]])
const approachX=[eastFlight.u1,terrace.east,32.35,34.51,eastStart,eastEnd]
const approachY=(u:number,v:number)=>{
  const y=u<=eastStart?mix(12.777,eastWalk(30.327),(u-34.51)/1.95):eastWalk(30.327)
  const h=u<=32.35?12.858:u<=eastStart?mix(12.819,eastWalk(34.196),(u-34.51)/1.95):eastWalk(34.196)
  return v<34.196?mix(y,h,(v-30.327)/3.869):mix(h,crossing(u),(v-34.196)/(gateway(u)-34.196))
}
grid.pad([terrace.east,32.35],[notchV,30.327],(_,v)=>eastRamp(v),'walk')
grid.pad(approachX.slice(1,-1),[30.327,terrace.edge,34.196],approachY,'walk')
grid.pad([eastFlight.u1,terrace.east],[terrace.edge,34.196],approachY,'walk')
grid.run(approachX,()=>34.196,gateway,approachY,'walk',false,.52)
const toe=southFlight.to
const crossY=(u:number)=>crossing(u)+.014
const foot=(u:number)=>mix(crossY(u),southFlight.low,(u-13.12)/(toe-13.12))
const lowSide=[10,12.1,13.12,toe]
grid.pad(lowSide,[south,southFlight.v0],(u,v)=>
  mix(crossing(u)+.061,foot(u),(v-south)/(southFlight.v0-south)),'walk',.63)
grid.run(lowSide,()=>southFlight.v0,gateway,foot,'walk',false,.63)
// Match the end of the stair exactly, then taper the short apron onto
// the crossing beyond the pergola. Only this upper surface is walkable.
grid.run([13.12,toe],gateway,()=>southFlight.v1,foot,'walk',false,.36)
grid.pad([13.12,toe],[southFlight.v1,38.225],
  (u,v)=>mix(foot(u),crossY(u),(v-southFlight.v1)/(38.225-southFlight.v1)),'walk',.36)
const eastToe=eastFlight.to
grid.pad([eastFlight.u0,30.88,eastFlight.u1],[eastToe,eastToe+.19,eastToe+.731],
  (u,v)=>mix(eastFlight.low,crossY(u),(v-eastToe-.19)/.541),'walk',.23)

// The escape stair is below the adjoining path. Sparse returns put the
// landing near 11.7 and the path at 12.0–12.05. Divide that rise into
// two short steps under the canopy of the adjacent trees.
const exitToe=exitStair.floors[0],exitPath=12.025
function exitPad(a:number,b:number,y:number){
  grid.slab([[steelInner,a],[steelInner,b],[steelHalf,b],[steelHalf,a]].map(
    ([x,z])=>steelPlan(x,z)),()=>y,'stone',.45)
}
exitPad(.02,2.78,exitToe)
exitPad(2.78,3.126,(exitToe+exitPath)/2)
exitPad(3.126,4.16,exitPath)

export const underHallGrade=courtSurface(grid,ehGrid,65).under

function solidRun(t:number,low:number){
  const n=Math.round((terrace.deck-low)/.166)
  return low+(terrace.deck-low)*Math.max(1,Math.min(n,Math.ceil(t*n-1e-8)))/n
}
export function terraceLevel(u:number,v:number){
  // Preserve a boundary sample through a double rotation into world space.
  const e=eastFlight,s=southFlight,t=terrace,eps=1e-7
  if(u>=e.u0-eps&&u<=e.u1+eps&&v>=e.from-eps&&v<=e.to+eps)return solidRun((e.to-v)/(e.to-e.from),e.low)
  if(v>=s.v0-eps&&v<=s.v1+eps&&u>=s.to-eps&&u<=s.from+eps)return solidRun((u-s.to)/(s.from-s.to),s.low)
  if(u>=notchU-eps&&u<=t.east+eps&&v>=notchV-eps&&v<=t.edge+eps)return t.deck
  if(u>=notchU-eps&&u<=e.u0+eps&&v>t.edge&&v<=t.south+eps)return t.deck
  if(u>=t.west-eps&&u<=notchU+eps&&v>=south-eps&&v<=t.south+eps)return t.deck
}

export function hallLevel(u:number,v:number){
  return terraceLevel(u,v)??grid.level(u,v)
}

// Switchbacks face opposite ways. Split treads link the two half-width
// landings beside the doors on levels 2 through 5.
function openRun(t:number,lo:number,hi:number){
  const n=Math.max(2,Math.round((hi-lo)/.168))
  return lo+(hi-lo)*Math.min(n,Math.max(1,Math.ceil(t*n-1e-8)))/n
}
export function engineeringExitLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(x<98||x>111||z<264||z>279)return
  const [a,b]=steelLocal(...metric(ehGrid,x,z))
  if(Math.abs(a)>steelHalf||Math.abs(b)>steelWidth)return
  const levels=exitStair.floors
  let best:number|undefined
  const keep=(y:number)=>{
    if(y<=ceiling&&(previous===undefined||y<=previous+.493))best=y
  }
  for(let i=0;i<levels.length;i++){
    const h=levels[i],next=levels[i+1],split=i?h+exitStair.half:h
    if(a>=steelInner){
      if(b<.045)keep(h)
      else if(next!==undefined){
        const k=Math.min(4,Math.max(1,Math.floor((b-.045)/.075)+1))
        keep(i?h+exitStair.half*k/4:h)
      }
    }else if(next!==undefined){
      const rest=i?h+exitStair.turn:h+(next-h)*.56
      if(a<steelOuter)keep(rest)
      else{
        const t=(a-steelOuter)/(steelInner-steelOuter)
        keep(b>0?openRun(1-t,split,rest):openRun(t,rest,next))
      }
    }
  }
  return best
}
