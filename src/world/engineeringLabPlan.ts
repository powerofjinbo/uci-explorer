import type { XY } from './surveySites'

// Engineering Laboratory Facility, no. 323. The long axis faces the
// test court (+v) and the NFCRC lawn (-v). Levels are NAVD88 minus 24 m.
export const half=30.64,depth=18.334,pitch=6.096
export const sill=11.932,head=20.017,parapet=21.834
export const entry={inner:18.288,outer:22.777,back:15.568}
export const pocket={a:6.143,b:12.097,x:-28.273}
export const stacks=[-14.487,-8.393,-2.297,3.799,10.003,15.621,22.63]
export const stackU=-27.956,stackTop=30.392
export const canopy={x:-23.381,u:-8.562,z:depth,v:28.053}
export const workshop={x:3.015,u:15.326,z:23.134,v:32.728}
export const stone='#dfd3b8',cream='#e6dbc4',lip='#ded0b4',joint='#a69983'
export const maroon='#803e35',scarlet='#9e4a3d',frame='#dad7c7',glass='#3a4141'
export const charcoal='#4b4945',metal='#a9a69c',tarmac='#655352'

const {inner,outer,back}=entry
const {a,b,x}=pocket
export const labPlan:XY[]=[
  [-half,-depth],[half,-depth],[half,depth],[canopy.u,depth],[canopy.u,canopy.v],
  [canopy.x,canopy.v],[canopy.x,24.582],[-half,24.582],[-half,b],[x,b],[x,a],[-half,a],
]
const rect=(x:number,z:number,u:number,v:number):XY[]=>[[x,z],[u,z],[u,v],[x,v]]
// Retain the two portals and the open test frame on the service side.
export const labWalls:XY[][]=[
  [[-half,-depth],[-outer,-depth],[-outer,-back],[-inner,-back],[-inner,-depth],
    [inner,-depth],[inner,-back],[outer,-back],[outer,-depth],[half,-depth],
    [half,depth],[-half,depth],[-half,b],[x,b],[x,a],[-half,a]],
  rect(-33.558,-16.922,-33.26,31.124),
  rect(-30.643,21.179,-23.416,24.584),
  rect(workshop.x,workshop.z,workshop.u,workshop.v),
  rect(-18.572,-25.727,-18.189,-23.43),
]
