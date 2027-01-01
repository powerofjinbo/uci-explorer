import type {XY} from './surveySites'

// Rowland Hall (400). The local origin is Infinity Fountain. +u goes
// towards Aldrich Park, +v across the courtyard towards Reines Hall.
// The dry lab, the roof and the two glazed additions use different bays.
export const origin=[-77.88,142.32,Math.atan2(-.873,.487)] as const
export const cx=-38.602,cz=-37.13
export const labBay=7.925,roofBay=8.098
export const end=4.5*roofBay,side=2.5*labBay,short=3.5*roofBay
export const columns=Array.from({length:6},(_,i)=>cz+(i-2.5)*labBay)
export const frontU=cx+end
export const glassU=20.82,glassV=30.99,kneeV=24.52,kneeU=26.42
export const glassPosts=Array.from({length:6},(_,i)=>cx+(i-2.5)*8.14)
export const arcade=14.65,soffit=18.047,sill=19.278,storey=4.129
export const wingCap=36.15,parapet=36.93,crest=40.784,stackTop=43.91
export const inside=[-71.968,-5.236,-54.12,-20.14] as const
// Read the entry floor separately from the overhanging glazed wings.
// The lobby sits behind the old lab face, with rooms 190 and 192
// projecting successively towards the broad Physical Sciences stairs.
export const lobbyV=cz+side,innerWing=-12.992,room190=-9.17
export const innerPier=[-65.022,-64.091,-13.557,-12.61] as const
export const land={east:1.78,west:-76.155,back:-60.64,front:-13.61}

// 3DEP returns from the steel stair pass through its open stringers.
// The two runs meet on the same rectangular landing, at right angles.
export const corner={u:-11.385,v:-11.971,half:.815,depth:.89,y:12.826}
export const stairFoot=-5.622,stairTop=-15.924
export const ring={start:-79.182,end:land.west,left:-56.835,right:-49.469,y:13.267}
// Fits to the two broad flights at the fountain. The model places the
// drop at the far lip of each tread, half a tread beyond the fitted line.
export const mall={edge:-75.53,top:-30.316,mid:-24.874,turn:-20.712,toe:-15.388}
export const approach=(u:number)=>10.1-(u-mall.toe)*.28/(12.3-mall.toe)
// The loop stands follow two chords of the rounded lawn corner.
export const stands=[
  {u:-85.315,v:-16.775,a:.29,y:14.493,slope:.019,n:7},
  {u:-79.946,v:-14.426,a:.584,y:14.569,slope:.007,n:6}
]
export const westBorder=[[-48.966,-23.791,15.264],[-19.847,-15.517,15.645]] as const
// Start point, heading, run, half width, base, landing, risers.
export type Flight=readonly [number,number,number,number,number,number,number,number]
export const steel:Flight[]=[
  [stairFoot,corner.v,Math.PI,stairFoot-corner.u-corner.half,corner.depth,approach(stairFoot),corner.y,18],
  [corner.u,corner.v-corner.depth,-Math.PI/2,corner.v-corner.depth-stairTop,corner.half,corner.y,arcade,12]
]
export const ringFlight:Flight=[ring.start,(ring.left+ring.right)/2,0,ring.end-ring.start,
  (ring.right-ring.left)/2,ring.y,arcade,9]
export const ringRails=[-1.852,0,1.852]
export const rise=(f:Flight,i:number)=>f[5]+(f[6]-f[5])*i/f[7]

export const outline:XY[]=[
  [-59.422,-68.12],[-17.782,-68.12],[-17.782,-61.65],[-12.182,-61.65],
  [-12.182,-57.72],[-9.85,-57.72],[-9.85,-57.978],[-1.263,-57.978],
  [-1.263,-16.282],[-9.85,-16.282],[-9.85,-16.54],[-12.182,-16.54],
  [-12.182,-12.61],[-17.782,-12.61],[-17.782,-6.14],[-59.422,-6.14],
  [-59.422,-12.61],[-65.022,-12.61],[-65.022,-16.54],[-67.354,-16.54],
  [-67.354,-16.282],[-75.941,-16.282],[-75.941,-57.978],[-67.354,-57.978],
  [-67.354,-57.72],[-65.022,-57.72],[-65.022,-61.65],[-59.422,-61.65],
]
const rect=(a:number,b:number,z:number,v:number):XY[]=>[[a,z],[b,z],[b,v],[a,v]]
const [l,r,n,s]=inside
export const walls:XY[][]=[
  rect(l,r,n,s),rect(-65.022,-17.782,-61.65,n),
  rect(-59.422,-17.782,-68.12,-61.65),
  rect(-66.945,-12.182,s,lobbyV),
  rect(-34.409,-12.182,lobbyV,innerWing),
  rect(-34.409,-26.462,innerWing,room190),
  rect(-26.462,-17.782,innerWing,-6.29),
  rect(...innerPier),rect(-13.054,-12.182,-61.65,-60.682),
]
export const piers:XY[]=[]
for(const sign of [-1,1]){
  for(const z of columns)piers.push([cx+sign*end,z])
  for(const k of [-1,1])piers.push([cx+sign*short,cz+k*side])
}
for(const [x,z] of piers)walls.push(rect(x-.3,x+.3,z-.3,z+.3))
for(const x of glassPosts.slice(0,4))walls.push(rect(x-.445,x+.445,-7.31,-6.14))
