import type {XY} from './surveySites'

// Social Sciences, all three structures and the elevated walks share
// this frame. The outside faces of the four tower cores define the origin.
// Several measured spacings agree with a 5 ft planning module.
export const unit=1.524
export const floor=10.766, parapet=11.864, pavement=6.437
export const hallU=15.248,hallV=27.449,labU=15.25,labV=64.033
export const bay=unit,towerWidth=18*bay,towerEnd=22*bay
export const towerWindow=8.865, towerFace=9.213, towerFin=10.479
export const corner=6.127,voidHalf=3.013,endFace=29.725
export const shades=[18.53,22.34,26.15,29.96,33.77]
export const towerRoof=35.304,towerTop=38.398
export const labRoof=24.812,labTop=28.115
export const hallRoof=14.58273,capY=12.865
export const labX=18.346,labZ=18.334
export const labSide=14.862,labEnd=18.346
export const labFloors=[10.766,15.034,19.303,23.569]
export const plusMinus=[-1,1]
export const ninety=Math.PI/2
export const white='#e2dfd4',cream='#d7d0be',plaster='#e0dcd0',chalk='#ebe8df',shade='#b9af9c'
export const fog='#c3beb2',beige='#b7ac99',concrete='#b7ad9c',grout='#897f6e'
export const coping='#e5e1d5',iron='#434341',glass='#344953',grey='#545859',bronze='#625042'
export const dark='#353330',sand='#b6a891',zinc='#999b93',light='#fff0c8',brick='#ad634a',clayRoof='#a25f49'
export const red='#914130',ochre='#a8704e',ink='#242627',navy='#26425e'

export function bounds(rx:number,rz:number):XY[]{
  return [[-rx,-rz],[rx,-rz],[rx,rz],[-rx,rz]]
}
function reentrant(x:number,z:number,a:number,b:number,r:number,k:number):XY[]{
  // The setback between the two end towers is independent of the
  // projection on the long face. Mirror in both axes, in winding order.
  const q:XY[]=[[a,b],[a,z],[x,z],[x,k],[r,k]]
  const other=q.slice().reverse().map(([u,v]):XY=>[u,-v])
  const edge=[...q,...other]
  return [...edge,...edge.map(([u,v]):XY=>[-u,-v])]
}
export const towerOutline=reentrant(towerEnd,towerFace,towerWidth,towerFin,endFace,voidHalf)
export const towerWalls=reentrant(towerEnd,towerFace,towerWidth,8.587,28.872,voidHalf)
export const hallOutline=bounds(9.103,9.097)
// Follow the two folded legs at each corner as well as the door pockets.
// A straight line across the hall would cut through both landings.
const hallQuadrant:XY[]=[
  [2.038,8.493],[2.038,7.91],[7.225,7.91],[7.225,9.097],
  [7.867,9.097],[7.867,7.867],[9.097,7.867],[9.097,7.225],
  [8.545,7.225],
]
const hallRight=[...hallQuadrant,...hallQuadrant.slice().reverse().map(([u,v]):XY=>[u,-v])]
export const hallWalls:XY[]=[...hallRight,...hallRight.map(([u,v]):XY=>[-u,-v])]
export const labOutline=reentrant(labX,labZ,labX-6.124,labEnd,labSide,labZ-6.14)
export const labGlass=14.988,labJamb=12.079,labWall=12.19
export const labBase=17.96,labCheek=9.162,labLowerDoor=14.594
export const labWalls=reentrant(labX,labZ,12.218,labLowerDoor,labWall,12.217)

// Inside the two first-floor recesses, carry the court to the door.
// The west landing meets the covered walk slightly before the stair core.
export const labEntryEdge=46.857,labWalkEdge=3.406
export function onLabLanding(u:number,v:number,r=0){
  const x=Math.abs(u-labU)
  return v>=labEntryEdge-r&&v<=labV-labLowerDoor+r&&x>=labCheek-r&&x<=12.218+r
}

// SSL 105–119 and 155–171 occupy the entire depth beneath both outdoor
// galleries. Their walls must not block the upper promenade. The north
// entrance pair at grade sits to either side of rooms 129 and 145.
export function labLevelObstacle(u:number,v:number,y:number,r=.24){
  const x=Math.abs(u-labU),z=v-labV
  if(x>=labX+r||Math.abs(z)>=labZ+r)return false
  if(y>=floor-.63)return x<12.218+r &&
    (Math.abs(z)<labGlass+r || x>labJamb-r)
  return x<labBase+r && Math.abs(z)<12.217+r ||
    z>labLowerDoor-r || z< -labLowerDoor+r && x<labCheek+r
}
