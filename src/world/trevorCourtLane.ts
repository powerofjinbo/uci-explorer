import {type CourtGrade} from './highBayGrade'
import type {Ground} from './studentGradeField'
import {dock,eaves,house,northBlock,stage,terrace,upper} from './trevorTheatrePlan'
import {arts,add,atU,atV,flat,mix,prop,rect,ribbon,sections,stair,vertex,type Bed,type Flight} from './trevorCourtPlan'
import type {XY} from './surveySites'

// Two very different sections meet under the south return of 721. West of
// the stair the garden is one storey below the walk beside the brick wall.
export const gardenJoin=-23.54
export const shortToe=arts(26.6,11.4),shortEnd=arts(28.23,11.4),shortInside=arts(28.23,9.35)
export const sideToeX=(z:number)=>atV(shortToe,shortEnd,z)
export const courtEdge=arts(27.83,9.3),courtReturn=arts(27.83,-3.49)
export const wingZ=(x:number)=>atU(courtEdge,courtReturn,x)
export const laneTop=shortEnd[1]
export const laneStart=-7.81,laneTurn=-10.31,laneEnd=-15.60
export const eastGate=8.49
export const gateFlights:Flight[]=[
  {start:-2.744,end:1.756,n:16,bottom:-3.532,top:-1.252,near:laneEnd,far:eaves.n},
  {start:6.99,end:eastGate,n:6,bottom:-1.226,top:-.474,near:-20.37,far:eaves.n},
]
const bushBack=-20.368,island=-16.75,westEdge=-19.63
const westSide:XY[]=[[westEdge,bushBack],[laneTurn,bushBack],[laneTurn,island],[-15.88,island],
  [-15.88,northBlock.n],[-15.96,stage.n],[-21.77,stage.n],[-21.77,-15.86],[westEdge,-15.86]]
const bankEdge:XY[]=[[laneStart,gardenJoin],[1.756,gardenJoin],[1.756,-20.37],[1.756,laneEnd],[laneStart,laneEnd]]
export const backBeds:Bed[]=[
  {name:'Scene shop service bed',ring:westSide},
  {name:'Theatre stair terrace',ring:bankEdge},
  {name:'Garden stair pocket',ring:rect(1.756,gardenJoin,4.571,-21.79)},
  {name:'Wing sycamores',ring:[[10.52,-17.34],[21.34,-17.34],[21.34,-19.125],[22.97,-19.125],
    [22.97,-17.34],[26.91,-17.34],[26.91,eaves.n],[10.52,eaves.n]]},
]

// Cohen's service paving ends along this measured pair of corners. Keep
// the small skew and join at the concrete face, not the nominal footprint.
const cohenA:XY=[-35.00612,-12.84813],cohenB:XY=[-29.0961,-12.84703]
const westGrade=sections([-35,-29,-26,-23,-21,-19.63,-16,laneTurn,laneStart,1.76],[
  gardenJoin,bushBack,island,-14.8,-12.85,stage.n,
],[
  [-357,-358,-360,-361,-360,-361,-373,-397,-402,-405],
  [-358,-361,-364,-363,-361,-360,-364,-394,-397,-398],
  [-360,-362,-367,-364,-361,-359,-357,-359,-358,-358],
  [-364,-363,-362,-362,-360,-355,-354,-356,-356,-353],
  [-364.5,-364.5,-362,-362,-360,-355,-349,-355,-355,-354],
  [-362,-358,-356,-357,-358,-355,-350,-355,-355,-354],
])
export const edgeGrade=(u:number)=>westGrade(u,gardenJoin)
const islandY:Ground=(u,v)=>mix(-3.46,-3.53,prop(v,bushBack,island))-.035*Math.abs(u+14)/6

function serviceYard(f:CourtGrade){
  // Refuse and loading court. The ribbed drain is across the change
  // from the darker brushed apron to the pale garden paving.
  f.run([cohenA[0],-32,cohenB[0]],()=>gardenJoin,x=>atU(cohenA,cohenB,x),
    (x,z)=>Math.abs(z-atU(cohenA,cohenB,x))<.001?-3.645:westGrade(x,z),'road')
  const us=[cohenB[0],stage.w,-26,-23.42,-21.77]
  add(f,us,[gardenJoin,bushBack,-17.01,-14.6,cohenB[1],stage.n],westGrade,'road')
  add(f,[-21.77,westEdge],[gardenJoin,bushBack,-15.86],westGrade,'walk')
  add(f,[westEdge,-17.5,-15,-12.5,laneTurn,laneStart],[gardenJoin,-21.95,bushBack],westGrade)
  add(f,[westEdge,-17,-14,-12,laneTurn],[bushBack,-18.41,island],islandY,'earth')
  f.polygon([[-21.77,-15.86],[westEdge,-15.86],[westEdge,island],[-15.88,island],
    [-15.88,northBlock.n],[-15.96,stage.n],[-21.77,stage.n]],islandY,'earth')
  f.polygon([[-15.88,northBlock.n],[-15.96,stage.n],[northBlock.w,stage.n],[northBlock.w,northBlock.n]],westGrade,'walk')
  add(f,[laneTurn,laneStart],[bushBack,-19.8,-18.18,island],(_,z)=>
    z<bushBack+.001?-3.942:z<-19.75?-3.891:z<-18?-3.694:-3.588)
  // Three strata of returns here: service door below two steel grids.
  // The approach to the lower door runs beneath the projecting ledge.
  add(f,[-15.88,dock.w+.63,-13.95,-12,-10.85,laneTurn,laneStart],[island,-15.61,northBlock.n],westGrade)
  add(f,[terrace.w,laneTurn,laneStart],[northBlock.n,terrace.edge],westGrade)
}

const bankY=sections([laneStart,-6,-3,-1,1.76],[gardenJoin,-21.6,-19.5,-17.5,laneEnd],[
  [-303,-307,-294,-271,-286],[-305,-296,-287,-264,-183],[-293,-279,-261,-231,-156],
  [-281,-273,-264,-245,-153],[-294,-287,-283,-225,-144],
])
const centre=sections([1.756,3.9,6.99],[-20.37,-17,laneEnd,eaves.n],[
  [-128,-125,-122.6],[-125,-126,-122.6],[-125.2,-124,-122.6],[-125.2,-120,-122.6],
])
const sycamores=sections([eastGate,11,14,17,21,24,26.91],[-20.37,-18,-16.45,eaves.n],[
  [-50,-46,-51,-53,-55,-52,-53],[-52,-51,-54,-53,-56,-58,-51],
  [-51,-50,-53,-55,-56,-55,-50],[-51,-47,-49,-52,-51,-51,-50],
])
export function crossing(f:CourtGrade){
  serviceYard(f)
  const [lower,upperRun]=gateFlights
  add(f,[laneStart,-6,-3,-1,1.756],[gardenJoin,-21.6,-19.5,-17.5,laneEnd],bankY,'earth')
  // The top of the short stair has a return over the terraced bed.
  const toe=-21.79
  f.run([gardenJoin,shortToe[1],-22.03,toe],()=>1.756,sideToeX,(x,z)=>
    mix(-2.962,-2.804,prop(z,gardenJoin,toe))-.46*prop(x,2.55,4.57),'earth',true)
  f.run([toe,laneTop],()=>1.756,sideToeX,flat(-1.26),'walk',true)
  f.polygon([[1.756,laneTop],shortEnd,shortInside,[upperRun.start,laneTop],
    [upperRun.start,-20.37],[1.756,-20.37]],flat(-1.26),'walk')
  add(f,[laneStart,-5.5,-3.9,lower.start],[laneEnd,-14.8,terrace.edge],(x,z)=>
    x===lower.start?lower.bottom:westGrade(x,z))
  add(f,[lower.start,eaves.w],[eaves.n,terrace.edge],flat(-3.53))
  add(f,[terrace.e,eaves.w],[terrace.edge,house.n],flat(-1.12))
  stair(f,lower)
  add(f,[lower.end,3.9,upperRun.start],[-20.37,-17,laneEnd,eaves.n],centre)
  stair(f,upperRun)
  const island=[10.52,11,14,17,21,21.34,22.97,24,26.91]
  add(f,[eastGate,10.52],[-20.37,-17.34,eaves.n],(x,z)=>x===eastGate?upperRun.top:sycamores(x,z))
  add(f,island,[-20.37,-19.125],sycamores)
  add(f,island.slice(0,6),[-19.125,-17.34],sycamores)
  add(f,island.slice(5,7),[-19.125,-17.34],(u,v)=>sycamores(u,v)-.036,'earth')
  add(f,island.slice(6),[-19.125,-17.34],sycamores)
  add(f,island,[-17.34,-16.45,eaves.n],sycamores,'earth')
  // The short strip under the theatre eaves falls towards the passage,
  // while the doorway on the recessed north wall stays at court grade.
  for(let i=0;i<4;i++){
    const v=eaves.n+i*.3
    add(f,[eastGate,upper.w],[v,v+.3],flat(-.474-(i+1)*.1615),i===3?'step':'stone')
  }
  add(f,[upper.w,13,17,21,24,26.91],[eaves.n,upper.n],(x,z)=>
    mix(sycamores(x,eaves.n),-.475,prop(z,eaves.n,upper.n)))
  const wallStart=shortInside[0]
  f.polygon([shortInside,[wallStart,wingZ(wallStart)],[upperRun.start,wingZ(upperRun.start)],
    [upperRun.start,laneTop]],flat(-1.26),'walk')
  // Ground beneath the exterior stair. Its separate flights are owned
  // by 721 and are reached from the high side of this inclined passage.
  const xs=[upperRun.start,7.53,eastGate,11,14,16.28,courtReturn[0]]
  ribbon(f,xs.map(x=>{
    const top=mix(-1.244,-.474,prop(x,upperRun.start,eastGate))
    return [vertex([x,wingZ(x)],top),vertex([x,-20.37],x<eastGate?top:sycamores(x,-20.37))]
  }))
}
