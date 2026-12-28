import type {Path} from './campus'
import {plan} from './surveySites'
import {jaoGrid,pathAxis,pathHalf} from './jaoBridgePlan'

type Station=[x:number,z:number,width:number]
const fork:Station=[-10.436,-184.26,5.65]
const park:Station=[-8.91,-163.28,3.75]
const fromArch=(v:number):Station=>[...plan(jaoGrid,pathAxis(v),v),2*pathHalf(v)]
const approach:Station[]=[
  [-22.7,-243.55,3.14],...[16,21,25,28,31,35,39,43,47].map(fromArch),[-15.388,-204,3.215],
  [-14.151,-200,3.517],[-12.697,-195,3.528],[-11.506,-191.05,3.57],[-10.776,-188.4,4.32],fork,
]
const west:Station[]=[
  fork,[-11.431,-182.66,3.968],[-12.118,-181.13,3.654],[-12.517,-179.323,3.395],
  [-12.87,-177.373,3.19],[-12.942,-175.96,2.985],[-12.469,-172.412,3.019],
  [-11.861,-169.701,3.04],[-11.14,-167.598,3.238],[-10.089,-165.29,3.54],park,
]
const east:Station[]=[
  park,[-7.385,-165.567,3.517],[-6.352,-167.92,3.15],[-5.738,-169.412,3.11],
  [-6.207,-172.47,3.249],[-6.972,-176.21,3.053],[-7.888,-179.04,3.335],
  [-8.624,-181.144,3.808],[-9.426,-182.875,4.1],fork,
]

// The source lines have no OSM ids. Their directed endpoints and first
// intermediate vertices distinguish the two branches of the same loop.
// Keep the outer endpoints for the through route and the side path.
export function reconcileJaoPaths(paths:Path[]){
  for(const path of paths){
    if(path.k!=='bike'||path.bridge)continue
    const p=path.p
    const match=(length:number,a:number,b:number,c:number,d:number,e:number,f:number)=>
      p.length===length&&p[0]===a&&p[1]===b&&p[2]===c&&p[3]===d&&p[length-2]===e&&p[length-1]===f
    const row=match(10,-22.7,-243.55,-21.82,-229.12,-11.6,-184.26)?approach:
      match(12,-11.6,-184.26,-13.46,-181.26,-8.91,-163.28)?west:
      match(12,-8.91,-163.28,-7.87,-167.09,-11.6,-184.26)?east:undefined
    if(!row)continue
    path.p=row.flatMap(([x,z])=>[x,z])
    path.widths=row.map(t=>t[2])
  }
}
