import {filterGrade,outsideEdge,recess,stairEdge} from './brandywineCascade'
import {gardenExit,pathLift} from './brandywineGardenPlan'
import {stations,triangulate} from './bonneyGrade'
import {profile,type CourtGrade} from './highBayGrade'
import type {Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {
  eastCut,eastLobby,eastPassage,eastPorch,gardenEnd,gardenY,lobbyJoint,northFace,
  northWest,oval,shopTurn,sideStair,southCorner,southNotch,southStep,stairToe,terrace,
} from './brandywinePlan'

// The five upper treads leave a short level threshold before the
// landing. The lower eleven stop at the low pavement below the towers.
const north=stairEdge,south=eastPorch[1]
const eastBase=13.132,landing=14.794
export const commonsStairs=[
  {a:21.558,end:23.318,north,south,hi:terrace,lo:landing,steps:5},
  {a:30.238,end:33.67,north,south,hi:landing,lo:eastBase,steps:11},
  sideStair,
]
export type Flight=typeof commonsStairs[number]
export const drop=(f:Flight,i:number)=>f.hi+(f.lo-f.hi)*i/f.steps
export const atTread=(f:Flight,i:number)=>f.a+i*(f.end-f.a)/f.steps
export function onEastStair(a:number,b:number){
  return commonsStairs.some(f=>b>=f.north&&b<=f.south&&a>=f.a&&a<=f.end)
}

const northSide=profile([[-33.19,10.145],[-28.627,10.123],[-22.61,10.116],[-17.224,10.137],
  [-14.763,10.201],[-12.909,10.536],[-11.866,10.655]])
const westY:Ground=(a,b)=>northSide(b)+.012*Math.max(0,Math.min(1,(-a-39.121)/4))
const west:XY[]=[[-44.288,northWest[1]],northWest,...shopTurn,northFace[2],
  [-13.518,-32.799],[-35.661,-32.799],[-39.061,-29.929],[-40.448,-28.04],
  [-41.12,-21.37],[-40.31,-15.292],[-43.727,-13.718]]
const northY=profile([[-40.31,11.97],[-34.973,12.401],[-32.023,12.416],[-28.987,12.432],[-23.19,12.817],[-19.238,12.821],
  [-15.21,12.807],[-12.394,12.821],[-10.725,12.882],[-8.773,12.934],[-6.542,13.036],
  [north,eastBase],[south,eastBase],[2.434,13.147],[8.722,13.084],[12.361,12.815],
  [17.496,12.612],[20.121,12.624],[24.194,12.621],[26.29,12.574],[29.419,12.412],[32.017,12.271],[37.151,11.932]])
const eastY:Ground=(a,b)=>{
  if(a<29.615&&b<=northFace[10][1])return northY(b)-.112*Math.min(1,(29.615-a)/2)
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
      field.pad([atTread(f,i),atTread(f,i+1)],[f.north,f.south],()=>y,'step',0)
    }
  }
  const [top,bottom]=commonsStairs
  const cuts=[north,south]
  field.pad([eastCut[0],top.a],cuts,()=>terrace,'walk',.833)
  field.pad([top.end,bottom.a],cuts,()=>landing,'walk',1.744)
  field.pad([bottom.end,39.417],cuts,eastY,'walk',.829)
  field.pad([39.417,42.038],cuts,eastY,'walk',.829)
  filterGrade(field)

  // Continue the low pavement around the outside of the four cells.
  // The bottom of the wall and the recess share the same low grade.
  const northWalk:XY[]=[...northFace.slice(4,9),recess[0],...recess.slice(3).reverse(),
    ...outsideEdge,[39.417,north],[42.038,north],[42.038,eastCut[1]],[42.247,-29.151],[38.297,-35.951],[32.919,-37.664]]
  surface(field,recess,eastY,'earth')
  surface(field,northWalk,eastY,'walk',eastBeds.slice(4))
  const low:XY[]=[eastPassage[1],lobbyJoint,eastLobby,southNotch,southStep,southCorner,
    [sideStair.end,sideStair.north],stairToe,[32.733,gardenExit.start],[32.733,gardenExit.end],gardenEnd,
    [32.733,36.679],[36.513,35.725],[42.538,31.254],
    [42.038,24.01],[42.038,south],[bottom.end,south]]
  surface(field,low,eastY,'walk',eastBeds.slice(0,4))
}
