import type {Section} from './construction'
import {crossFalls} from './culturalFalls'
import {membraneY} from './roofSurface'
import {exhaust} from './roofWorks'
import {nickel} from './culturalMaterials'
import {plantBank,type Plant} from './plantBank'

export const middleUnits:Plant[]=[
  [25.395,-12.091,2.721,1.474,7.011,1],
  [25.415,-9.376,2.552,1.379,6.838,1],
  [24.632,-6.163,2.558,1.392,6.794,-1],
]
export const lobbyUnits:Plant[]=[
  [8.671,-5.088,2.51,1.471,7.74,-1],
  [10.742,-2.84,2.511,1.424,7.75,1],
]
export const hallUnits:Plant[]=[
  [26.362,7.474,1.484,2.105,10.466,-1],
  [30.966,7.13,2.116,1.496,10.468,-1],
  [29.697,9.776,1.57,2.148,10.353,1],
  [26.968,11.615,2.092,1.556,10.308,1],
  [30.912,12.089,1.405,1.014,10.388,0],
  [33.917,11.918,1.387,1.416,9.612,0],
]

export function culturalPlant(s:Section,p:Section,detail:boolean){
  plantBank(s,crossFalls.middle,middleUnits,detail)
  plantBank(p,crossFalls.lobby,lobbyUnits,detail)
  plantBank(s,crossFalls.rear,hallUnits,detail)
  if(!detail)return
  for(const [x,z,r,h] of [[26.495,2.97,.283,10.076],[28.118,3.281,.403,10.172],
      [32.195,2.8,.222,10.014],[33.781,2.911,.234,10.092]]){
    const y=membraneY(crossFalls.rear,x,z)-.041
    exhaust(s,x,z,y,r,h-y-.041,nickel)
  }
  for(const [x,z] of [[29.99,-10.52],[29.99,-8.855],[21.953,-3.08],[25.319,-3.06]]){
    exhaust(s,x,z,membraneY(crossFalls.middle,x,z)-.056,.241,.41,nickel)
  }
}
