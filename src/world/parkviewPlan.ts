// Parkview's lecture rooms step along the hillside. The tan block
// projects past each red corner, with its own lower coping.
import type {XY} from './surveySites'

export const rear=8.865,lowRim=13.655,highRim=14.65
export const lowCap=13.052,highCap=14.069
export const bottom=4.02
export type Wing={
  a:number,b:number,v:number,front:number,
  left:number,right:number,cap:number,rim:number,
  glass:[number,number],sill:number,head:number,
  canopy:{a:number,b:number,v:number,d:number,y:number}
}
export const lower:Wing={
  a:1.268,b:17.712,v:-12.788,front:-13.112,
  left:13.7314,right:1.133,cap:highCap,rim:highRim,
  glass:[2.56,4.968],sill:5.88,head:8.926,
  canopy:{a:-.687,b:5.082,v:-13.263,d:-8.904,y:9.244},
}
export const middle:Wing={
  a:-9.704,b:lower.a,v:-5.521,front:-5.854,
  left:-.4926,right:-9.8398,cap:lowCap,rim:lowRim,
  glass:[-8.724,-7.54],sill:6.69,head:9.73,
  canopy:{a:-11.712,b:-6.923,v:-6.052,d:-1.69,y:10.06},
}
export const upper:Wing={
  a:-20.62,b:middle.a,v:-1.68,front:-2.015,
  left:-11.4654,right:-20.8126,cap:lowCap,rim:lowRim,
  glass:[-19.51,-18.326],sill:7.46,head:10.54,
  canopy:{a:-22.49,b:-17.613,v:-2.238,d:2.023,y:10.879},
}
export const wings=[lower,middle,upper]
export const parkviewMainSteps={a:11.53,b:17.66,v:-18.09,d:-16.51,low:4.81,high:5.71,n:6}
export const parkviewWestSteps={a:-22.18,b:upper.a,v:3.16,d:6.93,low:7.37,high:9.79,n:15}

export const entrance={a:13.7314,b:15.988,v:-12.436}
export const parkviewDoors=[
  {u:14.925,v:entrance.v,y:5.805,w:2.012,pair:true},
  {u:lower.a,v:-11.397,y:5.805,w:2.014,pair:true},
  {u:.602,v:middle.v,y:5.975,w:1.015,pair:false},
  {u:middle.a,v:-4.59,y:6.625,w:1.018,pair:false},
  {u:-10.462,v:upper.v,y:6.665,w:1.02,pair:false},
  {u:upper.a,v:-1.03,y:7.355,w:1.014,pair:false},
]
export const parkviewOutline:XY[]=[[upper.a,rear]]
for(const w of [upper,middle,lower]){
  parkviewOutline.push([w.a,w.v],[w.right,w.v],[w.right,w.front],[w.left,w.front],
    [w.left,w.v],[w.b,w.v])
}
parkviewOutline.push([lower.b,rear])
export const parkviewWalls:XY[]=[
  ...parkviewOutline.slice(0,-3),
  [entrance.a,entrance.v],[entrance.b,entrance.v],[entrance.b,lower.v],
  [lower.b,lower.v],[lower.b,rear],
]
