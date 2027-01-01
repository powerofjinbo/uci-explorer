import type {XY} from './surveySites'
import * as hall from './socialLecturePlan'

// The two wings of A are 80 feet apart. The wings of B repeat the
// same cross-shaped plan at different offsets. All dimensions are in the
// common frame of the centre of the north vault on building 211.
export const halfWidth=12.752, halfSide=6.661, moduleWidth=3.048
export const turn=Math.PI*.5
export const joint=8.422
export const floor2=12.041, floorHeight=4.064
export const floors=[floor2,16.105,20.169,24.233]
export const topDeck=28.297
export const southV=24.384, northB=36.576, eastB=54.864
export type Cross={
  u:number
  v:number
  ridge:number
  radius:number
  flat:number
  high:number
  lower?:boolean
}
export const wingA:Cross[]=[
  {u:0,v:0,ridge:32.263,radius:23.45,flat:28.425,high:29.51},
  {u:0,v:southV,ridge:28.193,radius:23.626,flat:24.365,high:25.46,lower:true},
]
export const wingB:Cross[]=[
  {u:northB,v:6.096,ridge:32.264,radius:23.51,flat:28.44,high:29.51},
  {u:eastB,v:southV,ridge:32.255,radius:23.629,flat:28.43,high:29.49},
]
export function archY(x:number,w:Cross){
  return w.ridge-w.radius+Math.sqrt(w.radius*w.radius-x*x)
}

const a=halfWidth,b=halfSide,c=southV,j=joint,s=6.096,l=northB,r=eastB
export const plazaAOutline:XY[]=[
  [a,-b],[b,-b],[b,-a],[-b,-a],[-b,-b],[-a,-b],[-a,b],
  [-j,b],[-j,c-b],[-a,c-b],[-a,c+b],[-b,c+b],[-b,c+a],
  [b,c+a],[b,c+b],[a,c+b],[a,c-b],[j,c-b],[j,b],[a,b],
]
export const plazaBOutline:XY[]=[
  [l-b,s-a],[l-b,s-b],[l-a,s-b],[l-a,s+b],[l-b,s+b],[l-b,s+a],
  [r-a,s+a],[r-a,c+b],[r-b,c+b],[r-b,c+a],[r+b,c+a],[r+b,c+b],
  [r+a,c+b],[r+a,c-b],[r+b,c-b],[r+b,c-a],[l+a,c-a],
  [l+a,s-b],[l+b,s-b],[l+b,s-a],
]
export const signs=[-1,1] as const
export const buff='#d4b895',straw='#d9c1a0',brick='#cfb38f'
export const soldier='#9a7456',chocolate='#713f31',tile='#42302b',denim='#1e2533'
export const sill='#e0dcd1',white='#ece8de',putty='#c5c1b5',flashing='#9c8e80'
export const paving='#bbab97',sand='#ccb99e',ash='#aba095',soffit='#ceb998'
export const oak='#51413a',metal='#85827b',glass='#426476',skyBlue='#6390a9'
export const lamp='#ffe6bd',coal='#423d39',earth='#6b4c37',clay='#ad5547'
export const graphite='#615e59',black='#2d2928',whiteSteel='#dbd8cf'
export function rect(x:number,z:number,xx:number,zz:number):XY[] {
  return [[x,z],[x,zz],[xx,zz],[xx,z]]
}

// The columns stand on the 10 ft grid. The enclosed lobby is set back
// behind the open arcade. The middle bays link to adjacent wings in A.
export const lobbyFace=9.674
export const posts=[-2,-1,0,1,2].map(i=>i*moduleWidth)
export const pierWidth=1.13, head=10.915
export function baseY(w:Cross){
  return w===wingA[0]?5.394:w===wingA[1]?7.702:w===wingB[0]?6.482:6.552
}
export function endOpen(w:Cross,i:number){
  return !(w===wingA[0]&&i===0||w===wingA[1]&&i===2)
}
export function pierOpen(w:Cross,i:number,x:number){
  if(!endOpen(w,i))return false
  if(w===wingB[0])return !(i===1&&x< -6||i===0&&x>6)
  if(w===wingB[1])return !(i===2&&x>6||i===3&&x< -6)
  return true
}
// The classroom plan shows a crossing between the two wings. The two
// entry vestibules of 1100 flank a small projection.
// Keep the public faces in order for the masonry and for collision tests.
export const seminarFace=8.636,linkV=12.192
export const seminar:XY[]=[
  [-seminarFace,b],[lobbyFace,b],[lobbyFace,-b],[b,-b],[b,-lobbyFace],[-b,-lobbyFace],
  [-b,-b],[-seminarFace,-b],
]
export const classroom:XY[]=[
  [-2.69,35.102],[2.69,35.102],[2.69,34.316],[b,34.316],[b,30.48],[10.562,27.807],
  [10.562,23.274],[b,19.014],[b,linkV],[-b,linkV],[-b,19.014],[-10.562,23.274],
  [-10.562,27.807],[-b,30.48],[-b,34.316],[-2.69,34.316],
]
export const classroomDoor=4.475
export const stoneSeats=signs.map(d=>rect(d*moduleWidth/2-.903,36.489,d*moduleWidth/2+.903,37.108))
function bases(ws:Cross[]):XY[][] {
  const walls:XY[][]=[]
  const f=lobbyFace,h=pierWidth/2
  for(const w of ws){
    const {u,v}=w
    if(w===wingA[0])walls.push(seminar)
    else if(w===wingA[1]){
      walls.push(classroom,...stoneSeats)
      for(const x of posts)walls.push(rect(x-h,linkV-h,x+h,linkV+h))
    }else walls.push(rect(u-b,v-f,u+b,v+f),rect(u-f,v-b,u+f,v+b))
    for(let i=0;i<4;i++)for(const x of posts){
      if(!pierOpen(w,i,x))continue
      const t=-i*turn,cs=Math.cos(t),sn=Math.sin(t)
      const X=u+x*cs-(a-h)*sn,Z=v+(a-h)*cs+x*sn
      walls.push(rect(X-h,Z-h,X+h,Z+h))
    }
  }
  return walls
}
export type FireStair={x:number,z:number,theta:number,reverse:boolean,from:number,to:number}
export const stairOffset=10.363
export const stairsA:FireStair[]=[
  {x:stairOffset,z:-stairOffset,theta:Math.PI,reverse:true,from:-3,to:20},
  {x:-stairOffset,z:southV+stairOffset,theta:0,reverse:true,from:-1,to:12},
]
export const stairsB:FireStair[]=[
  {x:northB-stairOffset,z:6.096+stairOffset,theta:turn,reverse:false,from:-2,to:20},
  {x:eastB+stairOffset,z:southV+stairOffset,theta:0,reverse:false,from:-1,to:16},
]
export const shaftRadius=.863
export const stairRadius=2.524
function shafts(list:FireStair[]){
  const r=shaftRadius
  return list.map(({x,z})=>rect(x-r,z-r,x+r,z+r))
}
export const wallsA=[...bases(wingA),...shafts(stairsA)]
export const wallsB=[...bases(wingB),...shafts(stairsB),rect(42.277,11.144,49.147,18.292)]

// The lecture hall turns 45 degrees off the Plaza A grid and opens
// onto a polygonal landing. Its two wings have a lower membrane roof.
export const lectureBase=hall.grade
const flank=12.736,rearEdge=-31.607
export const lectureOutline:XY[]=[
  [-b,0],[b,0],[b,-1.145],[10.09,-1.145],[11.466,-2.521],
  [11.466,-4.033],[14.373,-6.943],[14.373,-9.672],[11.39,-12.659],
  [flank,-14.005],[flank,-25.532],[b,rearEdge],[-b,rearEdge],
  [-flank,-25.532],[-flank,-12.188],[-8.685,-8.137],[-flank,-4.086],
  [-9.795,-1.145],[-b,-1.145],
]
// At ground level the alcoves continue behind the brick piers. The wall
// between them stands two feet forward of the two sets of double doors.
const {westReturn,doorWall,alcove,alcoveBack,stucco,eastEnd}=hall
export const lectureLobby:XY[]=[
  ...westReturn,[-alcove,doorWall],[-alcove,alcoveBack],[-stucco.half,alcoveBack],
  [-stucco.half,stucco.z],[stucco.half,stucco.z],[stucco.half,alcoveBack],
  [alcove,alcoveBack],[alcove,doorWall],[eastEnd,doorWall],...hall.partyChain,...hall.westChain.slice(1,-2),
]
export const lectureWalls=[lectureLobby,
  ...hall.bayLines.map(x=>rect(x-hall.pierHalf,-hall.wall,x+hall.pierHalf,0)),
  ...signs.map(hall.cornerBase)]
