// MSTB. Local u runs almost due east. Dimensions are in metres, y is
// the campus datum. Setbacks repeat on the two long faces but the
// glazed doors and canopies occur on only three elevations.
import type {XY} from './surveySites'

export const halfU=40.49,halfV=18.31,returnDepth=.254
export const central=3.24,inner=21.49,outer=27.94,endBay=2.835
export const floor=16.505,sill=17.303,head=19.648,band=21.087
export const upperSill=21.971,upperHead=24.336,crown=25.385,cap=26.512
export const screenTop=29.106
export const moduleWidth=3.048
export const row=(start:number,n:number)=>Array.from({length:n},(_,i)=>start+i*moduleWidth)
export const longRun=row(4.572,6),cornerRun=row(29.32,4),endRun=row(4.136,5)
export const centreOfWing=24.715
export const doorHalf=1.064,doorCentre=1.526,doorDepth=.176
export const mainPorch={half:3.187,face:-21.974,post:-21.54,top:20.386}
export const sidePorch={half:1.714,face:44.255,post:43.914,top:20.386}
export const trellis={
  cols:row(3.048,7),near:-23.311,far:-26.36,head:19.548,soffit:20.096,top:20.447
}
export const shortWall=halfU-returnDepth,longWall=halfV-returnDepth
const north:XY[]=[
  [-halfU,-halfV],[-outer,-halfV],[-outer,-longWall],[-inner,-longWall],
  [-inner,-halfV],[-central,-halfV],[-central,-longWall],
  [central,-longWall],[central,-halfV],[inner,-halfV],[inner,-longWall],
  [outer,-longWall],[outer,-halfV],[halfU,-halfV],
]
const east:XY[]=[[halfU,-endBay],[shortWall,-endBay],[shortWall,endBay],[halfU,endBay]]
const opposite=(p:XY[]):XY[]=>p.map(([u,v])=>[-u,-v])
export const mstbOutline=[...north,...east,...opposite(north),...opposite(east)]
function entry(u:number,v:number):XY[]{
  const l=u-doorHalf,r=u+doorHalf
  return [[l,v],[l,v+doorDepth],[r,v+doorDepth],[r,v]]
}
const eastWall:XY[]=[...east.slice(0,2),...entry(0,-shortWall).map(([v,u]):XY=>[-u,v]),...east.slice(2)]
export const mstbWalls:XY[]=[
  ...north.slice(0,7),...entry(-doorCentre,-longWall),...entry(doorCentre,-longWall),
  ...north.slice(7),...eastWall,...opposite(north),...opposite(eastWall),
]
