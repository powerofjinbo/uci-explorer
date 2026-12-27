import {laneLevel} from './ecologyWalk'
import {metric,ecologyGrid,type XY} from './surveySites'
import {rect} from './plazaPlan'
import {includes} from './plazaSite'

export const nearEcology=(x:number,z:number)=>x>282&&x<404&&z> -103&&z< -42
export const stairLeft=-40.427,stairRight=-29.347
export const plazaFloor=7.676,flightCount=8,rise=.1425
export const terraceHeight=plazaFloor+rise*flightCount
export const lip=(k:number)=>.913+.416*k
export const rear=13.274,landingEnd=-27.887
// A high return at the top of a riser does not mark the true deck
// elevation. Fit the two landings away from the flight and its rails.
export const southApron=(z:number)=>terraceHeight+.02221*(z-lip(7))
export const drainAt=-6.238
export function northApron(x:number,z:number){
  const drain=7.547+.0068*Math.abs(x+30.208)
  if(z<drainAt)return drain+(drainAt-z)*.0118
  const threshold=plazaFloor-.007*Math.min(3.16,Math.max(0,x-stairRight))
  return drain+(threshold-drain)*Math.min(1,(z-drainAt)/(lip(0)-drainAt))
}
export const lowerPolygon:XY[]=[
  [-42.716,-13.341],[-30.208,-13.341],[-22.655,-13.341],[-22.655,drainAt],[-22.655,lip(0)],[-22.655,13.173],
  [-28.416,13.173],[-28.416,3.91],[stairLeft,3.91],[stairLeft,-4.991],[-42.716,-4.991],[-42.716,drainAt]
]
export const platform:XY[]=[
  [stairLeft,lip(7)],[stairRight,lip(7)],[stairRight,3.428],[landingEnd,3.428],
  [landingEnd,rear],[-39.21,rear],[-39.21,6.681],[stairLeft,6.028]
]
export const meadow=[
  {x:-42.686,z:-2.385,w:2.402,d:2.531,top:8.223,soil:8.063,outer:rect(-45.088,-4.916,-40.284,.146)},
  {x:-42.686,z:2.319,w:2.402,d:2.173,top:9.392,soil:9.079,outer:rect(-45.088,.146,-40.284,4.492)},
  {x:-26.758,z:8.434,w:1.103,d:4.182,top:9.067,soil:8.816,outer:rect(-27.861,4.252,-25.655,12.616)},
]
export const hangingLamp=[-27.4,-3.349,northApron(-27.4,-3.349),Math.PI]
export const lantern=[-41.061,2.917,meadow[1].soil]
export const lanternNeck=.576
export const westEdges=[
  rect(stairRight,.419,stairRight+.334,3.987),
  rect(stairRight,3.399,landingEnd,3.774),
  rect(landingEnd-.179,3.456,landingEnd+.173,12.952),
  rect(landingEnd-.179,.817,landingEnd+.173,3.456),
]
// This is the downslope basin. Its west end is flush with the path
// while its east end is almost a metre lower, beside the first step.
export const grassSlope=(u:number)=>8.845-.207*(u+45.088)
export const grassLevel=(u:number,v:number,i:number)=>i===0?grassSlope(u)+.026*v:meadow[i].soil
export function ecologyLevel(u:number,v:number){
  if(u> -22.6)return laneLevel(u,v)
  if(u>= -48.688&&u<= -45.088&&v>= -5.101&&v<5.003)return 8.853
  if(u< -45.1||v< -13.36||v>13.38)return
  if(includes(meadow[0].outer,u,v))return grassLevel(u,v,0)
  for(const p of meadow)if(includes(p.outer,u,v))return p.soil
  if(includes(platform,u,v))return southApron(v)
  if(u>=stairLeft&&u<=stairRight&&v>=lip(0)&&v<=lip(7))
    return plazaFloor+rise*(1+Math.floor((v-lip(0))/.416))
  if(includes(lowerPolygon,u,v))return northApron(u,v)
}
export function ecologyGround(x:number,z:number){
  if(!nearEcology(x,z))return
  return ecologyLevel(...metric(ecologyGrid,x,z))
}
