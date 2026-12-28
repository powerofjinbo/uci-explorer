import type {XYZ} from './mesh'
import type {CourtGrade} from './highBayGrade'
import type {XY} from './surveySites'
import {eastCut,northFace} from './brandywinePlan'

// The second of the two stormwater terraces occupies the shaded side
// of the east passage. Each measured cross section records five wall
// centrelines and the four soil surfaces between them. The outer walls
// bend towards the foot of the stair, the two inner walls turn north.
type Row={v:number,u:number[],h:number[]}
const row=(v:number,u:number[],h:number[]):Row=>({v,u,h})
const [toe,back]=northFace[10],[left,bend]=eastCut
export const stairEdge=-3.147
export const filters=[
  row(back,[toe,toe,27.174,28.621,30.478],[14.938,14.267,13.948,13.466]),
  row(bend,[left,26.264,28.112,29.368,31.282],[14.887,14.179,13.979,13.303]),
  row(-9.634,[left,26.662,28.723,30.006,31.906],[14.857,14.229,14.038,13.467]),
  row(-8.567,[left,27.05,29.319,30.837,32.461],[14.801,14.241,13.836,13.403]),
  row(-6.144,[left,27.934,30.677,32.604,33.787],[14.758,14.175,13.882,13.266]),
  row(-5.617,[left,28.126,30.972,32.65,34.079],[14.722,14.171,13.862,13.251]),
  row(-4.413,[left,28.564,31.647,32.65,34.674],[14.706,14.113,13.774,13.249]),
  row(stairEdge,[left,29.025,31.683,32.65,34.674],[14.695,14.091,13.763,13.243]),
]
export const outsideEdge:XY[]=filters.map(({u,v})=>[u[4],v])
export const filterOutline:XY[]=[eastCut,northFace[10],...outsideEdge,[left,stairEdge]]
export const filterBeds:XY[][]=Array.from({length:4},(_,i)=>{
  const line=(n:number):XY[]=>filters.map(({u,v})=>[u[n],v])
  return [...line(i),...line(i+1).reverse().slice(0,i?undefined:-1)]
})

// A separate lower bed sits against the return of the north tower.
// The high canopy returns stop on the roof. Low woody returns are
// confined to this small recess on the lower side of the headwall.
const [a,b]=northFace[9],[x,z]=northFace[8]
const join=28.974
export const recess:XY[]=[[join,b+(z-b)*(join-a)/(x-a)],northFace[9],northFace[10],
  [29.314,back],[29.836,-13.052],[29.672,-14.882]]
export function filterGrade(field:CourtGrade) {
  for(let i=0;i<4;i++){
    const point=({u,v,h}:Row,j:number):XYZ=>[u[j],h[i],v]
    for(let k=1;k<filters.length;k++){
      const a=filters[k-1],b=filters[k]
      field.patch(point(a,i),point(b,i),point(b,i+1),point(a,i+1),'earth')
    }
  }
}
