import type {XY} from './surveySites'
import {type FireStair,halfSide as side,halfWidth as arm,rect,pierWidth,
  shaftRadius,posts,turn} from './plazaPlan'

// The long and short vaults share a centreline running east. The high
// wing has two crosses on 80 ft centres and the low wing is one storey.
// Store the building footprint separately from the recessed arcade.
export const bayOffset=12.192,mainEnd=bayOffset+arm,junction=8.283
export const eastCourt=36.576,centreEast=eastCourt+arm
export const westFloor=7.638,eastFloor=6.472
export const highFlat=20.264,highCap=21.413,lowFlat=12.128,lowCap=13.063
export type Vault={a:number,b:number,radius:number,ridge:number,flat:number}
const b=side,d=bayOffset+b,c=bayOffset-b,e=eastCourt,g=junction
export const vaults:Vault[]=[
  {a:-d,b:d,radius:22.899,ridge:24.121,flat:highFlat},
  {a:e-b,b:e+b,radius:22.857,ridge:15.788,flat:lowFlat},
]
export const vents=[-4.128,-1.524,1.524,4.128]
export const stackU=4.317
export const stairsWest:FireStair={x:-22.334,z:10.371,theta:turn,reverse:false,from:1,to:12}
export const stairsEast:FireStair={x:6.437,z:-11.831,theta:Math.PI,reverse:false,from:-2,to:8}
export const northReturn=11.558
export const ecologyOutline:XY[]=[
  [-mainEnd,-b],[-d,-b],[-d,-arm],[-c,-arm],[-c,-g],
  [c,-g],[c,-arm],[e+b,-arm],[e+b,-b],[centreEast,-b],
  [centreEast,b],[e+b,b],[e+b,arm],[c,arm],[c,g],
  [-c,g],[-c,arm],[-d,arm],[-d,b],[-mainEnd,b],
]
export type Portico={u:number,v:number,angle:number,grade:number,roof:number,bays:number,west?:boolean}
export const portals:Portico[]=[
  {u:-mainEnd,v:0,angle:turn,grade:westFloor,roof:highCap,bays:4,west:true},
  {u:-bayOffset,v:arm,angle:0,grade:8.732,roof:highCap,bays:4},
  {u:-bayOffset,v:-arm,angle:Math.PI,grade:westFloor,roof:highCap,bays:4},
  {u:bayOffset,v:arm,angle:0,grade:8.387,roof:highCap,bays:4},
  {u:15.206,v:-arm,angle:Math.PI,grade:eastFloor,roof:highCap,bays:2},
  {u:e,v:arm,angle:0,grade:6.986,roof:lowCap,bays:4},
  {u:e,v:-arm,angle:Math.PI,grade:eastFloor,roof:lowCap,bays:4},
  {u:centreEast,v:0,angle:-turn,grade:eastFloor,roof:lowCap,bays:4},
]
export const inset=3.078
export const ecologyWalls:XY[][]=[
  rect(-mainEnd+inset,-b,centreEast-inset,b),
  rect(-d,-arm+inset,-c,arm-inset),
  rect(-g,-g+.296,g,-b),
  rect(-g,b,g,g-.296),
  rect(c,-b,d,arm-inset),rect(northReturn,-arm+inset,d,-b),
  rect(d,-arm,e-b,arm),rect(e-b,-arm+inset,e+b,arm-inset),
]
for(const {u,v,angle,bays} of portals){
  for(const x of posts.slice((4-bays)/2,3+bays/2)){
    const h=pierWidth/2
    const a=u+x*Math.cos(angle)+h*Math.sin(angle),b=v+x*Math.sin(angle)-h*Math.cos(angle)
    ecologyWalls.push(rect(a-h,b-h,a+h,b+h))
  }
}
for(const {x,z} of [stairsWest,stairsEast]){
  const h=shaftRadius
  ecologyWalls.push(rect(x-h,z-h,x+h,z+h))
}
