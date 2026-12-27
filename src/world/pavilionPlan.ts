import type {XY} from './surveySites'

// ALP, local wall coordinates. +u runs to the point of the glass prow,
// +v across the open stairs to the two stacked oval lecture halls.
export const low=.217,first=1.913,second=6.922,third=11.354,high=16.911
export const levels=[first,second,third,high]
export const back=-24.632,front=-1.047,ledge=4.289,west=-35.492,stop=-8.963
export const bend=-22.992,east=45.812+.5*bend,point=45.812+.5*front
export const westCut=(v:number)=>-31.298+.4128*v
export const left=westCut(front)
export const framePosts=[-29.313,-21.619,-13.961,-6.586,1.945,10.536,19.116,27.696,36.281]
export const center=-3.004,axisV=17.588
export const halfPi=Math.PI*.5,turn=Math.PI*2
export const wallRx=19.476,wallRz=14.94,upperRx=17.383,upperRz=12.826
export const stations=[-.634,-.319,0,.319,.634,.921,1.184,1.442,1.7,1.958,2.221,2.508,2.823,Math.PI,3.461,3.776]
export const ellipse=(t:number,r=0):XY=>[center+(wallRx+r)*Math.cos(t),axisV+(wallRz+r)*Math.sin(t)]
export const upperOval=(t:number,r=0):XY=>[center+(upperRx+r)*Math.cos(t),axisV+(upperRz+r)*Math.sin(t)]
// The hall roof, face of the upper balcony and perforated shade are
// three independent inclined lines. The shade steps abruptly on the west.
export const ovalRoof=(v:number)=>15.067-.056*v
export const balcony=(v:number)=>8.02-.03466*v
export const shadeTop=(a:number)=>a>=1.958?11.354:11.5-.5285*a
export const deckTop=16.911
export const parapet:XY[]=[
  [-36.107,-25.14],[30.743,-25.14],[30.743,-23.418],[35.667,-23.418],
  [47.103,-.483],[36.744,-.483],[36.744,4.847],[-29.926,4.847],[-29.926,-.488],
  [-32.447,-.488],[-35.785,-8.432],[-36.107,-8.432],
]
export const wallBase:XY[]=[
  [west,back],[31.394,back],[31.394,bend],[east,bend],[point,front],[13.211,front],
]
export const leftBase:XY[]=[[left,front],[westCut(stop),stop],[west,stop]]
export const neck=-.812
// The egress stair on the back of the lecture hall has its own outer
// brick wall. Its radius grows toward the lower landing.
export function rump(t:number){
  // The last two bays are concentric to within a few cm. The earlier
  // section widens progressively as the upper landing leaves the drum.
  return Math.min(3.194,Math.max(0,Math.min((t-.643)*3.572,.956+2.074*(t-.815))))
}
export function drumEdge(t:number):XY{
  const offset=t>.643&&t<2.339?rump(t):0
  return ellipse(t,offset)
}
export const courtWalls:XY[]=[
  ...wallBase,
  ...Array.from({length:81},(_,i)=>drumEdge(neck+(Math.PI-2*neck)*i/80)),
  [-19.071,front],...leftBase,
]
export const outline:XY[]=[
  ...parapet.slice(0,7),[10.935,4.847],[10.698,6.725],
  ...Array.from({length:61},(_,i)=>drumEdge(neck+(Math.PI-2*neck)*i/60)),
  [-16.708,6.725],[-16.945,4.847],...parapet.slice(7),
]
export const stone='#ba9d79',sand='#c7ae8c',wall='#dcd5c8',ash='#b8af9f',concrete='#b9af9e'
export const iron='#526063',ink='#343e40',steel='#8c989a',silver='#bebfb9',chalk='#d5d5ce'
export const glass='#4f7382',aqua='#62858b',smoke='#355260',light='#fff1cf',white='#dfddd5'
export const brick='#b36c4d',clay='#ac7359',plinth='#595550',mortar='#b4a995',timber='#926b48'
