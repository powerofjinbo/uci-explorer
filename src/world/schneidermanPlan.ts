import type {XY} from './surveySites'

// 501, looking south from the patio. The UCI classroom plan gives five
// 15-foot bays across the entry and eight along the auditorium. The two
// long faces of the hip establish a more precise centre than the map polygon.
export const bay=4.572,short=2.5*bay,long=4*bay
export const grade=9.555,soffit=14.075,shoulder=14.35,crest=16.02
export const side=9.756,end=16.755,entry=16.19,portal=6.96
export const ridge=16.857,halfRidge=11.735,fall=.171392,hipFall=.299067
export const roofY=(u:number,v:number)=>ridge-Math.max(Math.abs(u)*fall,(Math.abs(v)-halfRidge)*hipFall)
export const tileX=11.254,tileZ=halfRidge+tileX*fall/hipFall
export const apron=1.172
const a=short+apron,b=long+apron,k=1.34
export const schneidermanOutline:XY[]=[
  [-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k],
]

// +v in each local face points outside. The folded corner piers bisect
// the angle between the two adjoining canopies.
export const supports:[u:number,v:number,turn:number][]=[]
for(const d of [-1,1]){
  for(let i=-1.5;i<=1.5;i++)supports.push([i*bay,d*long,d===1?0:Math.PI])
  for(let i=-3;i<=3;i++)supports.push([d*short,i*bay,-d*Math.PI/2])
  for(const e of [-1,1])supports.push([e*short,d*long,Math.atan2(-e,d)])
}

export const schneidermanWalls:XY[][]=[[
  [-side,-end],[-portal,-end],[-portal,-entry],[portal,-entry],[portal,-end],[side,-end],
  [side,end],[6.2,end],[6.2,entry],[-3.02,entry],[-3.02,end],[-side,end],
  [-side,13.45],[-8.41,13.45],[-8.41,11.3],[-side,11.3],
]]
// Walk between the blades and the walls. Include the width of the tapers
// at shoulder height instead of blocking the whole overhanging eave.
for(const [x,z,t] of supports){
  const c=Math.cos(t),s=Math.sin(t)
  schneidermanWalls.push([[-.427,.39],[0,.17],[.427,.39],[.454,.219],[0,-.207],[-.454,.219]]
    .map(([u,v]):XY=>[x+u*c-v*s,z+u*s+v*c]))
}

// Perimeter of the cantilever on the Aldrich Park side. The stairs and
// landscape on the other side of these lines belong to the adjacent court.
export const slabX=11.925,slabZ=18.763
export const balcony={east:14.78,north:-21.63,south:21.63,start:6.32,depth:.385,top:10.645}
const {east,north,south,start,depth}=balcony
export const balconyEdges:XY[]=[[start,north],[east,north],[east,south],[start,south]]
export const schneidermanDeck:XY[]=[
  [-slabX,-slabZ],[start,-slabZ],...balconyEdges,[start,slabZ],[-slabX,slabZ],
]
schneidermanWalls.push([
  ...balconyEdges,[start,south-depth],[east-depth,south-depth],
  [east-depth,north+depth],[start,north+depth],
])
