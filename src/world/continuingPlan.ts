// UCI CE1, north to the left on the first three sheets of the DCE
// floor plan. The 3DEP edge returns share the pedestrian bridge's skew.
// Elevations here and on both approaches are absolute campus metres.
import type {XY} from './surveySites'

export const low=10.186,terrace=14.698,third=19.331,fourth=23.458,fifth=27.571
export const roof=31.704
export const north=-34.221,south=29.098,east=-16.028,west=23.229
export const nWing=-17.592,sWing=12.176,inner=-.033
export const rows=[-15.644,-8.024,-.404,7.216,14.836,22.837]
export const columns=[-33.84,-25.59,-17.97,-10.35,-2.73,4.89,12.51,20.13,28.717]
export const pvPosts=[-10.35,-2.73,4.89]
export const stairOpen=7.597,stairEdge=14.455
export const northLanding=-24.542,lobbyStart=-30.906,lobbyEnd=-33.68
export const southGate=-4.592
export const shaft=[-15.26,-11.63,4.292,14.68] as const
export const outline:XY[]=[
  [-34.64,-16.397],[29.52,-16.397],[29.52,23.55],[11.933,23.55],
  [11.933,17.665],[-34.64,17.665],
]
export const piers:XY[]=[
  [-33.84,14.566],...rows.slice(0,4).map((v):XY=>[columns[0],v]),[-25.59,14.836],
  ...columns.slice(2,7).map((u):XY=>[u,-.404]),
  [-17.97,7.216],[-17.97,14.836],[-21.385,14.836],
  [12.51,14.836],[12.51,22.837],
]
export const rectangle=(a:number,b:number,v:number,w:number):XY[]=>[[a,v],[b,v],[b,w],[a,w]]
// Only the enclosure below the projecting wings is solid. The long
// second-floor gallery is open at both ends, as is the stair lobby.
export const lobby:XY[]=[
  [lobbyStart,-13.085],[-22.977,-13.085],[-22.977,3.007],[lobbyEnd,3.007],
]
export const walls:XY[][]=[
  lobby,rectangle(-22.977,south,east,southGate),
  rectangle(16.559,south,inner,west),
  ...piers.map(([u,v])=>rectangle(u-.381,u+.381,v-.381,v+.381)),
  ...pvPosts.map(u=>rectangle(u-.18,u+.18,14.677,15.037)),
]

// Four discrete islands at 16.91 m in the court returns. The chairs
// are movable. Use the circulation aisles in the landscape photographs.
export const lunches:[number,number,string?][]=[
  [-5.12,3.203,'#b64833'],[2.117,3.676,'#c7b294'],[-1.927,9.536,'#c44634'],[4.316,10.327,'#43617c'],
  [-7.302,8.859],[8.513,4.111],[8.9,9.821],[-6.806,12.433],[1.153,12.417],[8.628,13.688],
]
export const benches=[-7.093,-.11,6.772]
