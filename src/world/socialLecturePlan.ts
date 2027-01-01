import type {XY} from './surveySites'

// Social Science Lecture Hall, in the frame of socialLectureGrid. The
// plan is fitted to 3DEP wall returns and two city aerials. Heights at
// the arcade come from four photographs solved together, and agree with
// whole courses of the four-inch brick to about a centimetre.
export const course=.1016
export const bay=3.048,pierHalf=.508,wall=1.016
export const body=2*bay+pierHalf
export const grade=5.219
export const plinthFoot=52*course,plinthSoldier=54*course
export const plinth=62*course,bandTop=64*course
export const soffit=86*course,lintel=88*course
export const ceiling=8.94
export const bayLines=[-2,-1,0,1,2].map(i=>i*bay)

// Arcs of the two barrels, checked independently against 1,801 and
// 3,481 roof returns with median residuals of 13 mm.
export const flat=10.57,spring=-12.215,rear=-25.539
export const front={crown:13.744,radius:25.474,edge:5.85}
export const wide={crown:13.756,radius:23.631,edge:11.626}
export type Vault=typeof front
export const arch=(x:number,v:Vault)=>v.crown-v.radius+Math.sqrt(v.radius*v.radius-x*x)

// Metal copings are 95 mm deep over a cut soldier course. The end walls
// stand clear of the barrels by three different heights.
export const coping=.095,crownBand=.145,copingDepth=.425,lip=.045
export const rise={front:.305,step:.182,rear:.325}
export const cap=11.034,sideCap=13.16

export const flank=12.736,rearEdge=-31.607
export const wing=-1.067,corner=9.9,cornerPier=.813
const tip:XY=[-12.962,-4.129]
export const apex:XY=[-8.8195,-8.2715]
// The east chamfer runs on until it meets the diagonal wall of Plaza A.
export const abutment:XY=[12.11,-3.277]
export const westChain:XY[]=[
  [11.39,-12.659],[flank,-14.005],[flank,-25.532],[6.661,rearEdge],[-6.661,rearEdge],
  [-flank,-25.532],[-flank,-12.188],apex,tip,[-corner,wing],[-body,wing],
]
export const eastChain:XY[]=[[body,wing],[corner,wing],abutment]
// Plaza A closes the remaining side. Its open galleries look onto this
// wall, and roof returns rise to a membrane curb along the same line.
export const partyChain:XY[]=[[11.38,-4.033],[14.373,-6.943],[14.373,-9.672],[11.39,-12.659]]
export const party={top:10.95,depth:.38}
export const roofPlan:XY[]=[[-body,0],[body,0],...eastChain,...partyChain,...westChain.slice(1)]

// The recess has a projecting stucco panel, two brick alcoves beside it
// and a door wall that continues behind both open corner bays.
export const stucco={z:-3.048,half:4.66,tile:grade+.918,joint:1.74}
export const doorWall=-3.658,alcove=5.767,alcoveBack=-5.36
export const westReturn:[XY,XY]=[[-12.057,-3.224],[-11.623,doorWall]]
export const eastEnd=11.76
export const door={mid:7.722,half:.9735,head:7.9,leaf:2.173,frame:.05,set:.045}

// Exit sills at the two rear chamfers. Both approaches show in the
// aerials, but the doors themselves have not been photographed.
export const exits=[{edge:4,u:5.12,sill:3.2},{edge:2,u:4.3,sill:2.98}]

// Brick fins brace the back of the wide barrel. Their copings fall on a
// shallow curve and die into the low parapet.
export const fin={inner:6.19,outer:body,end:-30.466}
export function finTop(z:number){
  const t=z-rear
  return 13.114+.2533*t-.03425*t*t
}

// Every chain runs with the outside of the building on +v. Offset it by
// whole mitres, so copings turn each obtuse, acute and re-entrant corner.
export function offset(path:XY[],d:number):XY[]{
  const normal=(i:number):XY=>{
    const [x,z]=path[i],[a,b]=path[i+1],l=Math.hypot(a-x,b-z)
    return [-(b-z)/l,(a-x)/l]
  }
  return path.map(([x,z],i)=>{
    const a=normal(Math.max(0,i-1)),b=normal(Math.min(path.length-2,i))
    const k=d/(1+a[0]*b[0]+a[1]*b[1])
    return [x+k*(a[0]+b[0]),z+k*(a[1]+b[1])]
  })
}

// Keep the clipped corner in both the pier masonry and its walking boundary.
export function cornerBase(d:number):XY[]{
  const k=Math.SQRT1_2
  const u=d*(corner-cornerPier),x=d*(corner+cornerPier*k),v=wing-cornerPier*k
  return [[u,wing],[d*corner,wing],[x,v],[x-d*wall*k,v-wall*k],[u,wing-wall]]
}
