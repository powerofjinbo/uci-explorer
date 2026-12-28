import type {XY} from './surveySites'
import type {Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {east,hall,north,yard} from './merageTwoPlan'
import {atV,atX,eastCorner,eastBase,eastTip,eastTop,interpolate,type Bed} from './merageCampusPlan'
import {mallEnd} from './merageCampusSouth'

// The loading bays sit a full storey below the south walk. The service
// drive climbs again eastward between the long wall and the stair tower.
export const driveEdge=53.52,bankToe=yard.back+.049
const apron=profile([[east,6.39],[hall.u,6.395],[33.241,6.384],[36.43,6.405],[41.66,6.421],
  [43.19,6.455],[45.58,6.632],[47.448,6.782],[49.795,7.279],[51.67,7.672],[driveEdge,7.795]])
const sill=profile([[hall.u,6.471],[31.32,6.524],[33.8,6.464],[37.4,6.422],[41.21,6.39],
  [43.24,6.366],[45.18,6.548],[47.19,6.807],[49.36,7.058],[51.427,7.392],[driveEdge,7.684]])
export const yardGrade:Ground=(x,z)=>interpolate(apron(x),sill(x),(z+9.884)/5.02)
  +interpolate(0,.129,(x-48)/3.71)*Math.max(-1,Math.min(1,-(z+4.9)*.33))
const edge=profile([[-28.1,6.563],[-24.64,6.741],[-20.11,6.805],[-14.21,6.818],[-11.561,6.842],[-10.27,7.39]])
const street=profile([[-28.1,6.802],[-24.67,6.923],[-22.23,7.068],[-18.568,7.265],
  [-15.66,7.491],[-12.33,7.642],[-10.27,7.924]])
const streetGrade:Ground=(x,z)=>interpolate(edge(z),street(z),Math.pow(Math.max(0,(x-eastTip[0])/(driveEdge-eastTip[0])),.61))
export const island:XY[]=[[44.598,-10.18],[45.322,-9.296],[46.142,-8.575],[47.041,-8.209],
  [48.228,-8.089],[49.352,-8.297],[50.675,-8.803],[51.487,-9.336],[52.2,eastTip[1]]]
const bedBase=(u:number)=>atX(eastBase,eastTip,u)
const bedEnd=(u:number)=>Math.max(eastTip[1],bedBase(u))
export const islandEdge=profile(island)
const islandSoil:Ground=(x,z)=>yardGrade(x,z)+.091
const sideBed:Bed={name:'loading island',ring:[...island,[eastTip[0],eastTip[1]]],height:islandSoil}

const rows:[number,number[]][]=[
  [bankToe,[8.443,8.423,8.277,7.998,7.716,7.393,7.176,7.243,7.773]],
  [1.071,[8.542,8.573,8.472,8.182,7.952,7.855,7.715,7.534,8.16]],
  [2.457,[9.168,9.126,8.866,8.68,8.544,8.462,8.457,8.596,8.831]],
  [4.115,[9.743,9.723,9.514,9.364,9.222,9.294,9.211,9.047,9.269]],
  [5.778,[10.355,10.348,10.207,10.026,9.982,9.926,9.775,9.764,9.701]],
  [7.712,[10.497,10.652,10.422,10.456,10.331,10.241,10.202,9.921,9.792]],
  [10.236,[10.507,10.734,10.391,10.706,10.683,10.416,10.378,10.106,10.049]],
  [12.54,[10.464,11.06,10.671,10.857,10.918,10.493,10.391,10.348,10.412]],
  [15.735,[10.897,11.221,11.097,11.154,10.918,10.821,10.673,10.531,10.451]],
  [18.377,[10.994,11.396,11.314,11.098,11.056,11.009,10.887,10.716,10.658]],
  [21.042,[10.993,11.56,11.421,11.392,11.312,11.186,11.097,11.043,11.101]],
  [mallEnd,[10.992,11.482,11.488,11.577,11.453,11.272,11.266,11.422,11.443]],
]
const xs=[hall.u,33.012,36.677,40.156,43.142,45,47.721,50.132,driveEdge]
const zSections=xs.map((_,i)=>profile(rows.map(([v,controls])=>[v,controls[i]])))
export const eastBankGrade:Ground=(x,v)=>profile(xs.map((x,i)=>[x,zSections[i](v)]))(x)
const right=profile([[bankToe,driveEdge],[7.712,driveEdge],[12.54,50.475],[mallEnd,43.15]])
const outer=rows.map(([z]):XY=>[right(z),z])
const lawn:Bed={name:'east of 221',ring:[[hall.u,bankToe],...outer,[hall.u,mallEnd]],height:eastBankGrade}
export const eastBeds:Bed[]=[sideBed,lawn]

export function eastCourt(field:CourtGrade){
  const xs0=[east,hall.u,31.32,33.8,eastCorner[0]]
  field.pad(xs0,[north,-hall.v],yardGrade,'walk',.417)
  const xs1=[eastCorner[0],37.4,41.21,43.24,island[0][0]]
  field.run(xs1,bedBase,()=>-hall.v,yardGrade,'road',false,.435)
  // Split around the rounded triangular island beneath the projecting wing.
  const nodes=[...island.map(([u])=>u),eastTip[0]].sort((a,b)=>a-b)
  const front=(x:number)=>Math.max(bedEnd(x),islandEdge(x))
  field.run(nodes,bedEnd,front,islandSoil,'earth',false,.209)
  field.run([...nodes,driveEdge],front,()=>-hall.v,yardGrade,'stall')
  const laneZ=[eastTop[1],-24.64,-22.23,-20.11,-18.568,-15.66,-14.21,-12.33,-11.561,eastTip[1]]
  const left=(z:number)=>atV(eastTop,eastTip,z)
  for(const [l,r] of [[left,()=>50.477],[()=>50.477,()=>51.7],[()=>51.7,()=>driveEdge]])
    field.run(laneZ,l,r,streetGrade,'stall',true,.531)
  field.skirt([[eastTip[0],eastTip[1]],[50.477,eastTip[1]],[51.7,eastTip[1]],[driveEdge,eastTip[1]]],yardGrade,.584)
  const ramp=[-hall.v,yard.v,-5.676,-3.947,-1.662,bankToe]
  field.pad([hall.u,31.32,33.8,37.4],ramp,yardGrade,'road')
  field.pad([37.4,41.21,43.24,45.18,47.19,49.36,51.427,driveEdge],ramp,yardGrade,'stall')
  for(let i=1;i<xs.length;i++){
    const l=(v:number)=>Math.min(xs[i-1],right(v)),r=(v:number)=>Math.min(xs[i],right(v))
    const z=rows.map(([v])=>v)
    for(const x of [xs[i-1],xs[i]])for(let j=1;j<outer.length;j++){
      const a=outer[j-1],b=outer[j]
      if(x<a[0]&&x>b[0])z.push(atX(a,b,x))
    }
    field.run(z.sort((a,b)=>a-b),l,r,eastBankGrade,'earth',true,1.112)
  }
}
