import {merageOneGrid,merageTwoGrid,plan,metric,type XY} from './surveySites'
import {court,hallEnd,hallLine,cafe,cornerSW,southWall,wingCourt,shopLine,drumLine,
  groundNorth,barEast,north,arcCentre,onArc} from './merageOnePlan'
import type {Ground} from './studentGradeField'
import {profile} from './highBayGrade'

// Lay out both courts in 221's frame. The skew of the stair towers on
// Merage I misses this axis by 0.007 rad, enough to move a corner 25 cm.
export const campusGrid=merageTwoGrid
export const fromOne=(x:number,z:number):XY=>metric(campusGrid,...plan(merageOneGrid,x,z))
export const toOne=(x:number,z:number):XY=>metric(merageOneGrid,...plan(campusGrid,x,z))
export const oneAngle=merageOneGrid.angle-campusGrid.angle
export const interpolate=(a:number,b:number,t:number)=>a+(b-a)*Math.min(1,Math.max(0,t))
export const between=([x,z]:XY,[u,v]:XY,t:number):XY=>[x+(u-x)*t,z+(v-z)*t]
export const atX=([x,z]:XY,[u,v]:XY,p:number)=>z+(v-z)*(p-x)/(u-x)
export const atV=([x,z]:XY,[u,v]:XY,q:number)=>x+(u-x)*(q-z)/(v-z)
export const rect=(x:number,z:number,u:number,v:number):XY[]=>[[x,z],[u,z],[u,v],[x,v]]
export const circle=(x:number,z:number,r:number,n=32):XY[]=>Array.from({length:n},(_,i)=>{
  const a=2*Math.PI*i/n
  return [x+r*Math.cos(a),z+r*Math.sin(a)]
})
export type Bed={name:string,ring:XY[],height:Ground}
export const SW=fromOne(...cornerSW),back=fromOne(wingCourt,southWall(wingCourt))
export const hallL=fromOne(wingCourt,hallLine(wingCourt)),hallR=fromOne(hallEnd,court)
export const shopL=fromOne(hallEnd,cafe.v),shopR=fromOne(cafe.u[1],cafe.v)
export const cafeS=fromOne(cafe.u[1],court),eastCorner=fromOne(35.57,court)
export const eastBase=fromOne(38.65,10.19),eastTip=fromOne(50.45,3.92)
export const eastTop=fromOne(barEast,north),northEnd=fromOne(41.9,groundNorth)
export const shop=shopLine.map(p=>fromOne(...p))
export const drum=drumLine.map(p=>fromOne(...p))
export const center=fromOne(...arcCentre)
export const westArc=(s:number,r:number)=>fromOne(...onArc(s,r))
export const hallZ=(x:number)=>atX(hallL,hallR,x)
export const innerEdge=profile([SW,back,hallL,hallR,cafeS,eastCorner])
export const walkX=-36.016
export const southHead=13.616,southFoot=16.807413623164855
