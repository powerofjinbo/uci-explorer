import type {MallGrade} from './humanitiesMallGrade'
import {at,knot,type Station} from './humanitiesMallPlan'
import {slot,southEnd,southPoint} from './gatewayHumanitiesPlan'
import {hg,lowerRing,sideOffice,southBlock,streetEnd,undercroft,westSeam} from './humanitiesMallGateway'
import {lowerPath,pathBase} from './humanitiesMallLawn'
import {bankPath,mallBend} from './humanitiesMallApproach'

// The north edge of Ring Mall describes a shallower curve than the wall.
// Paired reference points mark the pale transverse concrete bands.
export const northRing:Station[]=[
  [-82.315,84.463,-.189],[-74.872,82.511,-.151],[-67.814,80.986,-.093],
  [-60.683,79.213,-.096],[-53.543,77.719,-.014],[-46.311,76.314,.092],
  [-39.149,74.993,.164],mallBend[1],
]
export const southRing:Station[]=[
  [-78.612,98.046,-.065],[-71.173,96.435,-.054],[-64.016,94.947,.047],
  westSeam[13],westSeam[10],[-43.003,90.148,.247],[-36.892,89.063,.316],mallBend[4],
]
export const mid:Station[]=[
  [-80.585,90.91,-.171],[-73.151,89.002,-.108],[-66.034,87.539,-.06],
  [-58.851,85.693,.008],[-51.75,84.232,.069],[-44.718,82.866,.151],
  [-38.086,81.664,.244],mallBend[2],
]
const verge=(u:number)=>at(northRing[1],northRing[2],(u-northRing[1][0])/(northRing[2][0]-northRing[1][0]))
export const westCorner=verge(-71.43)
const walkEnd=verge(-73.679)
const pier:Station=knot(streetEnd,-.031)
const upper:Station=knot(lowerRing[0],-.027)
const rim:Station[]=[
  westCorner,northRing[2],northRing[3],northRing[4],northRing[5],northRing[6],[-34.333,73.861,.213],northRing[7],
]
export const planterLine:Station[]=[pier,at(pier,upper,.053),at(pier,upper,.242),at(pier,upper,.437),
  at(pier,upper,.642),at(pier,upper,.845),upper,mallBend[0]]
export const planterLip=rim.map((p,i)=>at(p,planterLine[i],i===7?0:.083))

function ring(f:MallGrade){
  f.strip(northRing,mid,'stone')
  f.strip(mid.slice(0,2),southRing.slice(0,2),'stone')
  f.area([mid[1],mid[2],southRing[2],southRing[1]],'stone')
  f.area([mid[2],mid[3],southRing[3],westSeam[14],southRing[2]],'stone')
  f.area([mid[3],mid[4],southRing[4],westSeam[11],westSeam[12],southRing[3]],'stone')
  f.strip(mid.slice(4,7),southRing.slice(4,7),'stone')
  f.area([mid[6],mid[7],mallBend[3],southRing[7],southRing[6]],'stone')
  const promenade=planterLine.map(([u,v,h],i):Station=>[u,v,i&&i<6?-.009:h])
  f.strip(planterLip,promenade,'earth')
  f.strip(planterLip.slice(0,6),rim.slice(0,6),'curb')
  f.area([planterLip[5],planterLip[6],rim[7],rim[5]],'curb')
  const bank:Station[]=[westSeam[9],[-45.306,95.314,.473],[-38.071,94.77,.559],bankPath[1]]
  f.strip(southRing.slice(4),bank,'earth')
  f.area([...bank,bankPath[2],...westSeam.slice(5,9)],'earth')
}

// At the southwest corner a secondary path reaches two recessed side
// doors. The rounded office wing cantilevers over the first landing.
export const walkwayLeft:Station[]=[
  lowerPath[6],[-79.295,50.677,-.176],[-81.075,55.502,-.105],[-79.172,58.621,-.068],
  [-77.099,61.117,-.048],[-75.46,64.298,-.079],[-74.491,67.592,-.075],
  [-74.255,69.117,-.069],[-73.846,74.351,-.091],walkEnd,
]
export const walkwayRight:Station[]=[
  pathBase[1],[-77.373,52.022,-.124],[-78.396,55.213,-.083],[-77.351,57.139,-.043],
  [-75.098,60.039,-.078],[-73.441,63.581,-.042],[-72.117,67.129,-.033],
  [-71.999,68.961,-.037],[-71.477,74.183,-.049],westCorner,
]
export const endBank:Station=[-85.037,49.18,-.561]
export const laneLeft:Station[]=[
  [-87.655,62.836,-.336],[-82.021,68.921,-.216],[-79.832,72.042,-.112],
  [-78.255,75.798,-.072],at(northRing[0],northRing[1],.762),
]
export const laneRight:Station[]=[
  [-84.169,59.558,-.217],[-78.502,65.859,-.18],[-75.852,69.998,-.091],
  [-74.464,75.176,-.101],walkEnd,
]
function returnWalk(f:MallGrade){
  const a=walkwayLeft,b=walkwayRight
  f.strip(a,b,'walk')
  f.strip(laneLeft.slice(0,4),laneRight.slice(0,4),'stall')
  f.area([laneLeft[3],laneRight[3],walkEnd,northRing[1],laneLeft[4]],'stall')
  f.area([a[0],...lowerPath.slice(0,6).reverse(),endBank,[-86.117,57.353,-.237],
    laneRight[0],...a.slice(1,3).reverse()],'road')
  f.area([laneRight[0],...laneRight.slice(1),...a.slice(2,-1).reverse()],'earth')

  const curve=southBlock.slice(25,43).map((p,i)=>knot(p,.006-.024*i/17))
  f.area([b[0],...pathBase.slice(2,5),undercroft[0],...curve,b[2],b[1]],'road')
  const office=[...southBlock.slice(43,47),sideOffice].map(p=>knot(p,-.013))
  const jamb=(v:number,d=0)=>knot(hg(southPoint(southEnd-d,v)),d?.013:-.013)
  const door=jamb(slot.b),end=jamb(slot.a)
  const pair=jamb(-24.781)
  const run=at(b[5],b[6],.148)
  f.area([b[2],curve[17],...office,b[4],b[3]],'walk')
  f.area([b[4],office[4],pair,run,b[5]],'earth')
  f.panel(run,pair,door,b[6],'walk')
  f.panel(door,jamb(slot.b,slot.deep+.068),jamb(slot.a,slot.deep+.068),end,'walk')
  f.panel(b[6],door,end,b[7],'walk')
  f.area([b[7],end,pier,westCorner,b[8]],'walk')
}
export function gatewaySouth(f:MallGrade){
  ring(f)
  returnWalk(f)
}
