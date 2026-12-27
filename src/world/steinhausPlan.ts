// Steinhaus Hall. The middle of the roof well is at (0,0), with
// Biological Sciences Plaza on the +v side. Heights are NAVD88 - 24 m.
import type { XY } from './surveySites'

export const bay=4.572,grade=5.84,deck=9.539,flat=20.648
export const terrace={x:30.92,z:21.77,start:9.23,end:23.3}
export const upper={x:27.78,z:18.72}
export const core={x:22.86,z:13.716}
export const exhibit={door:-19.946,back:16.835,left:-18.288,right:-3.718,front:18.288}
export const tower={x:17.65,end:21.46,v:-9.76,front:-1.04,top:28.24}
export const sills=[10.595,14.269,17.945]
export const shades=[12.753,16.412,20.109]

function rectangle(x:number,z:number,w:number,d:number):XY[]{
  return [[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
}

// The first suspended floor overhangs an open colonnade. The walkable
// ground stops at the recessed base and at the individual pier shafts.
export const steinhausOutline=rectangle(0,0,upper.x,upper.z)
export const shafts:XY[]=[]
for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  if(Math.abs(i)===3||Math.abs(j)===2)shafts.push([i*2*bay,j*2*bay])
}
export const steinhausWalls:XY[][]=[
  [[-core.x,-core.z],[core.x,-core.z],[core.x,core.z],[exhibit.right,core.z],
    [exhibit.right,exhibit.front],[exhibit.left,exhibit.front],[exhibit.left,exhibit.back],
    [-21.332,exhibit.back],[-21.332,core.z],[-core.x,core.z]],
  ...shafts.map(([u,v])=>rectangle(u,v,.452,.452)),
]
