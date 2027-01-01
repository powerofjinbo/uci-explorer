import type {XY} from './surveySites'

// Anteater Instruction & Research Building (653). The long face looks
// towards East Peltason. The building shares its back wall and an axis
// with the Anteater Parking Structure. Coordinates in metres relative to
// the original footprint centroid, y relative to 24 m NAVD88.
export const airbAngle=.2691
export const floor=17.315
export const west=-36.49,east=43.49,south=9.968,north=-7.91
export const depth=.686,cap=31.31,coping=35.856
export const threshold={a:-1.02,b:4.12,centre:1.55}
export const glass={a:-.737,b:3.81}
export const head=20.54
export const sill=[17.83,22.898,26.87,31.32]
export const lintel=[20.005,25.015,28.876,33.322]
export const shadeY=[20.069,25.074,33.389]
export const bands=[22.065,26.262,30.479]
export const plant={start:-25.154,end:30.938,v:6.218,top:38.082}
export const lift={a:-31.515,b:-19.60,front:-3.528,top:39.67}
export const pack={a:8.006,b:26.815,v:.56,d:4.802,top:38.18}
export const membrane=(v:number)=>34.615+Math.max(.02295*(7.31-v),.026*(v-7.31))

// The 40 ft module is interrupted at the middle of each long opening
// by a narrow pier. The first half bay wraps the west corner.
export const bayPitch=12.192
export const piers=Array.from({length:7},(_,i)=>-30.337+bayPitch*i)
export const bayHalf=1.385
export const pierHalf=.41
export const corner=-31.719
export const backEdge=piers[6]-bayHalf
export type Bay=[left:number,right:number]
export const sideBays:Bay[]=[[west,corner],...piers.slice(1).flatMap((p,i):Bay[]=>{
  const middle=p-bayPitch/2
  return [[piers[i]+bayHalf,middle-pierHalf],[middle+pierHalf,p-bayHalf]]
})]
// End elevations in clockwise wall axes. Positive x on the entry face
// follows v. On the opposite end x follows -v instead.
export const frontBays:Bay[]=[[-4.78,-3.051],[5.959,south]]
export const eastBays:Bay[]=[[-7.227,-4.494],[-3.68,.53],[1.419,4.512]]
const left=west-depth,right=east+depth,front=south+depth
export const airbOutline:XY[]=[[left,north],[right,north],[right,front],[left,front]]
export const airbWalls:XY[][]=[[
  [left,north],[right,north],[right,front],[backEdge,front],[backEdge,south],
  ...piers.slice(0,6).reverse().flatMap((p):XY[]=>[
    [p+bayHalf,south],[p+bayHalf,front],[p-bayHalf,front],[p-bayHalf,south],
  ]),
  [west,south],[west,frontBays[1][0]],[left,frontBays[1][0]],[left,threshold.b],
  [west,threshold.b],[west,threshold.a],[left,threshold.a],
]]
