import type {XY} from './surveySites'

// The former Central Housing Office. Coordinates follow the long
// blockwork facade. +v is the colonnade facing East Peltason Drive.
export const tip=-33.391,north=-31.332,south=33.563,porch=-2.608
export const east=-7.132,west=3.617,recess=.125,back=-5.871
export const door=[3.817,5.773] as const
export const ground=4.232,top=15.639
export const outline:XY[]=[[tip,east],[1.036,east],[1.036,back],[2.693,back],[2.693,east],
  [south,east],[south,west],[tip,west]]
export const columns:XY[]=[[-32.714,2.181],[-31.43,2.705],[-23.54,2.716],[-21.783,2.716],
  [-13.119,2.723],[-11.245,2.723]]
export const walls:XY[][]=[[
  [north,east],...outline.slice(1,7),[porch,west],[porch,recess],[north,recess],
],...columns.map(([u,v]):XY[]=>[[u-.226,v-.226],[u+.226,v-.226],[u+.226,v+.226],[u-.226,v+.226]])]

// Five planes fit the returns. A and B meet on a diagonal ridge.
// The raised gables have double that pitch. The fifth plane runs
// crosswise over the north canopy and reappears in its folded hip.
export const a=(u:number,v:number)=>11.06114+.0424*u-.33306*v
export const b=(u:number,v:number)=>14.73814-.04206*u+.32603*v
export const c=(u:number,v:number)=>12.75513+.07128*u-.6652*v
export const d=(u:number,v:number)=>15.0307+.07115*u+.66542*v
export const e=(u:number,v:number)=>20.20242+.37241*u+.00359*v
export const soffit=(u:number)=>a(u,west)-.367
