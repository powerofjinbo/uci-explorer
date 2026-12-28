import {gardenExit,pathLift} from './brandywineGardenPlan'
import {stations,triangulate} from './bonneyGrade'
import {profile,type CourtGrade} from './highBayGrade'
import type {Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {
  eastCut,eastLobby,eastPassage,eastPorch,gardenEnd,gardenY,lobbyJoint,northFace,
  northWest,oval,shopTurn,sideStair,southCorner,southNotch,southStep,stairToe,terrace,
} from './brandywinePlan'

const north=eastCut[1],south=eastPorch[1]
const second=(b:number)=>30.214+.5382*Math.min(0,b+2.384)
const first=()=>21.025
const eastBase=13.087
export const commonsStairs=[
  {left:first,width:1.685,north,south,hi:terrace,lo:14.816,steps:5},
  {left:second,width:3.693,north,south,hi:14.816,lo:eastBase,steps:11},
  {left:()=>sideStair.a,width:sideStair.end-sideStair.a,...sideStair},
]
export type Flight=typeof commonsStairs[number]
export const axisCuts=(f:Flight)=>f===commonsStairs[2]?[f.north,f.south]:[north,-7.47,-4.241,-2.384,south]
export const drop=(f:Flight,i:number)=>f.hi+(f.lo-f.hi)*i/f.steps
export const atTread=(f:Flight,i:number,b:number)=>f.left(b)+i*f.width/f.steps
export function onEastStair(a:number,b:number){
  for(const f of commonsStairs)if(b>=f.north&&b<=f.south&&a>=f.left(b)&&a<=f.left(b)+f.width)return true
  return false
}

const northSide=profile([[-33.19,10.145],[-28.627,10.123],[-22.61,10.116],[-17.224,10.137],
  [-14.763,10.201],[-12.909,10.536],[-11.866,10.655]])
const westY:Ground=(a,b)=>northSide(b)+.012*Math.max(0,Math.min(1,(-a-39.121)/4))
const west:XY[]=[[-44.288,northWest[1]],northWest,...shopTurn,northFace[2],
  [-13.518,-32.799],[-35.661,-32.799],[-39.061,-29.929],[-40.448,-28.04],
  [-41.12,-21.37],[-40.31,-15.292],[-43.727,-13.718]]
const northY=profile([[-40.31,11.97],[-34.973,12.401],[-32.023,12.416],[-28.987,12.432],[-23.19,12.817],[-19.238,12.821],
  [-15.21,12.873],[-10.725,eastBase],[-1.065,eastBase],[2.434,13.147],[8.722,13.084],[12.361,12.815],
  [17.496,12.612],[20.121,12.624],[24.194,12.621],[26.29,12.574],[29.419,12.412],[32.017,12.271],[37.151,11.932]])
const eastY:Ground=(a,b)=>{
  const spread=Math.min(1,Math.max(0,(a-34.8)/7.6))
  const vary=.223*Math.max(0,Math.min(1,(b-8.77)/6.41,(23.51-b)/4.8))
  if(b>=20.121&&a<=36.53) {
    const k=Math.max(0,Math.min(1,(a-32.733)/3.797))
    const centre=b<22.991?12.624:b<=gardenExit.end?gardenY(32.733)+pathLift:Math.max(11.839,12.219-.066*(b-28.065))
    return centre+(northY(b)-centre)*k
  }
  return northY(b)+vary*spread
}

// Elliptical beds along the east entry follow the crown and curb
// returns. The elongated one sits alongside the grated utility vault.
export const eastBeds:XY[][]=[
  oval(38.578,11.502,1.454,1.132,.217,14),
  oval(38.606,17.771,1.437,1.537,.71,14),
  oval(39.786,22.618,1.338,1.421,-.403,14),
  [[33.891,20.584],[35.619,20.584],[36.052,20.766],[36.391,21.161],[37.51,23.731],
    [37.569,24.398],[37.32,24.855],[36.808,25.154],[34.641,25.461],[33.847,24.801]],
  oval(35.584,-11.978,1.628,1.062,-.094,16),
  oval(41.204,-9.868,.683,.706,0,14),
]
function surface(field:CourtGrade,path:XY[],h:Ground,kind:'walk'|'earth'='walk',beds:XY[][]=[]) {
  const boundary=stations(path)
  const rings=beds.map(stations)
  triangulate(field,boundary,rings,h,kind)
  for(const ring of rings)triangulate(field,ring,[],h,'earth')
  field.skirt([...boundary,boundary[0]],h,.895)
}
export function towerAprons(field:CourtGrade) {
  surface(field,west,westY)
  for(const f of commonsStairs) {
    for(let i=0;i<f.steps;i++){
      const y=drop(f,i+1)
      field.run(axisCuts(f),b=>atTread(f,i,b),b=>atTread(f,i+1,b),()=>y,'step',true)
    }
  }
  const stop=(b:number)=>second(b)+commonsStairs[1].width
  const cuts=axisCuts(commonsStairs[0])
  field.run(cuts,()=>22.71,second,()=>14.816,'walk',true,1.744)
  field.run(cuts,stop,()=>39.417,eastY,'walk',true,.829)
  surface(field,[[39.417,north],[42.038,north],[42.038,south],[39.417,south]],eastY,'walk',[eastBeds[5]])

  // North cheek of the stairs. The long diagonal connects to the
  // landing, leaving the two accessible paths at the lower elevation.
  const northWalk:XY[]=[northFace[4],northFace[5],northFace[6],northFace[7],northFace[8],
    [stop(north),north],[42.038,north],[42.247,-29.151],[38.297,-35.951],[32.919,-37.664]]
  surface(field,northWalk,eastY,'walk',[eastBeds[4]])
  surface(field,[northFace[8],northFace[9],northFace[10],eastCut,[stop(north),north]],(a,b)=>{
    if(b<=northFace[8][1]+.001)return northY(b)
    const run=Math.min(1,Math.max(0,(a-24.113)/6.18))
    return 14.977-run*1.876
  },'earth')
  const low:XY[]=[eastPassage[1],lobbyJoint,eastLobby,southNotch,southStep,southCorner,
    [sideStair.end,sideStair.north],stairToe,[32.733,gardenExit.start],[32.733,gardenExit.end],gardenEnd,
    [32.733,36.679],[36.513,35.725],[42.538,31.254],
    [42.038,24.01],[42.038,south],[stop(south),south]]
  surface(field,low,eastY,'walk',eastBeds.slice(0,4))
}
