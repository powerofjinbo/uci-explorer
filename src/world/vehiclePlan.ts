import type {XY} from './surveySites'

// Engineering grid. The lab is attached to the lower loading court of
// the tower, with a separate electrical enclosure beyond the short wing.
export const vehicleId=952526107
export const west=25.4,elbow=34.11,east=40.88
export const north=4.526,tail=13.582,short=8.991
export const sill=1.788,high=6.268
export const entry={x:30.31,half:.926,head:sill+2.16}
export const ridge={u:30.996,back:7.976,front:10.67}
// Robust plane fits to single returns on each side of the flat crown.
export const cap=(u:number,v:number)=>high+Math.min(0,.1536*(v-ridge.back),
  .1665*(ridge.front-v),.157*(ridge.u-u))
export const lean=(v:number)=>5.637-.0958*(v-6)

export const vehicleOutline:XY[]=[
  [west,north],[east,north],[east,short],[elbow,short],[elbow,tail],[west,tail],
]
const rect=(l:number,r:number,n:number,s:number):XY[]=>[[l,n],[r,n],[r,s],[l,s]]
export const inside={l:west+.22,r:elbow-.19,n:north+.18,s:tail-.18}
export const furniture={back:12.63,right:33.16,table:11.06,seatX:26.878,seatZ:11.706}
// The leaves fold back on the apron. The space up to the workbenches
// inside the open doors is level and accessible in both detail tiers.
export const vehicleWalls:XY[][]=[
  rect(west,inside.l,north,tail),rect(inside.r,east,north,short),
  rect(inside.r,elbow,short,tail),rect(west,elbow,furniture.back,tail),
  rect(west,entry.x-entry.half,north,inside.n),
  rect(entry.x+entry.half,elbow,north,inside.n),
  rect(furniture.right,inside.r,7.24,12.75),
  rect(inside.l,26.43,furniture.table,12.71),
  rect(inside.l,inside.l+.234,9.98,10.429),
  rect(furniture.seatX-.186,furniture.seatX+.186,furniture.seatZ-.186,furniture.seatZ+.186),
]
