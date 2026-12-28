import type { XY } from './surveySites'

// The survey origin is shared with both towers. The podium, stair and south
// retaining wall follow a different bearing to the southern dormitory.
export const brandywineId=781126068
export const podiumTurn=.214
const c=Math.cos(podiumTurn),s=Math.sin(podiumTurn)
export function localPoint([a,b]:XY):XY {return [a*c-b*s,b*c+a*s]}
export function podiumPoint([u,v]:XY):XY {return [u*c+v*s,v*c-u*s]}
export const diningFloor=10.184,soffit=14.154,terrace=15.586,parapet=15.835,upperRoof=19.53
export const west=-32.61,front=34.38,cheek=2.22
export const bevelA:XY=[west,27.13],bevelB:XY=[-21.262,front]
export const bevelLength=Math.hypot(bevelB[0]-west,front-bevelA[1])
export const bevelTurn=Math.atan2(front-bevelA[1],bevelB[0]-west)
export function onBevel(t:number,n=0):XY {
  const r=Math.cos(bevelTurn),q=Math.sin(bevelTurn)
  return [west+t*r-n*q,bevelA[1]+n*r+t*q]
}
// Measured from the underside of the cantilever. The storefront is in two
// planes separated by the Side Door blade, not on the face of its parapet.
export const shopSetback=3.64
export const shopA=onBevel(.078,-shopSetback),shopB=onBevel(10.846,-shopSetback)
export const pierEnd=onBevel(11.766,-shopSetback)
export const diningEnd=-10.874
export const marketDoor=6.023,hallDoor=2.857
export const glassEnd:XY=[diningEnd,front-.392]
const rake=Math.atan2(glassEnd[1]-pierEnd[1],glassEnd[0]-pierEnd[0])
export const hallCos=Math.cos(rake),hallSin=Math.sin(rake)
export function hallPoint(t:number,n:number):XY {
  return [pierEnd[0]+t*hallCos-n*hallSin,pierEnd[1]+t*hallSin+n*hallCos]
}
export const frontage:XY[]=[[shopA[0],cheek],shopA,shopB,pierEnd,glassEnd,[diningEnd,front]]
export const westLanding=-25.785
// The two dormitory wings bend by 20°. These are the surveyed bearing
// faces of the precast, not the noses of the glass sunshades above them.
function support(angle:number){
  const c=Math.cos(angle-podiumTurn),s=Math.sin(angle-podiumTurn)
  return (u:number,v:number):XY=>[u*c-v*s,u*s+v*c]
}
const A=support(.2133),B=support(.2133-Math.PI/9)
export const westNook:XY=[westLanding,-11.871]
export const northWest=A(-32.938,-11.889)
export const nwJoin=A(-32.938,-19.24)
export const nwCanopy:XY=[-32.958,-29.79]
export const shopGrade=10.161
export const shopTurn:XY[]=[nwJoin,[-31.729,nwJoin[1]],[-31.729,-28.624],[-23.401,-28.624],[-23.401,-29.79]]
export const eastCut:XY=[21.025,-10.725]
export const northFace:XY[]=[northWest,nwCanopy,[-13.518,-29.79],[25.61,-43.81],
  B(38.96,-21.656),B(42.688,-21.656),B(42.688,-15.3),B(39.928,-15.3),B(39.928,-5.916),
  B(28.35,-5.916),B(28.35,-2.85),eastCut]
export const southStep=A(34.489,8.755),southNotch=A(38.005,8.755)
export const southCorner=A(34.489,18.198),eastLobby=A(38.005,2.44)
export const eastPorch:XY=[21.025,A(26.6,-1.05)[1]]
export const lobbyJoint=A(26.6,2.44)
export const eastPassage:XY[]=[eastPorch,A(26.6,-1.05),lobbyJoint,eastLobby,southNotch,southStep,southCorner]
export const northLobbyA=northFace[5],northLobbyB=northFace[6]
export const streetEntries=[
  {from:northLobbyB,to:northLobbyA,y:12.438},
  {from:southNotch,to:eastLobby,y:13.143},
  {from:shopTurn[2],to:shopTurn[1],y:shopGrade},
]
export const stairToe:XY=[32.733,20.121]
export const sideStair={a:27.3,end:32.733,lo:12.624,hi:terrace,steps:18,north:18.187,south:stairToe[1]}
const stepNotch:XY[]=[[sideStair.end,sideStair.north],[sideStair.a,sideStair.north]]
export const northAndEast:XY[]=[westNook,...northFace,...eastPassage]
export const brow=-13.82,gardenEast=32.733
export const gardenStations=[brow,diningEnd,-4,2,7,11.4,14.48,18.06,22.5,27.3,gardenEast]
export function gardenBack(a:number) {return Math.max(19.47,23.547-.35762*a)+.651*Math.max(0,Math.min(1,(a-22.5)/4.8))}
export function gardenFront(a:number) {return front-Math.max(0,a-18.06)*.33297}
// Lower laser returns along the garden path give an eastward fall of 6.26%.
export function gardenY(a:number) {
  return terrace-Math.max(0,a-brow)*.06264
}
export const gardenEnd:XY=[gardenEast,gardenFront(gardenEast)]
export const gardenOuter:XY=[18.06,front]
export const lip:XY=[brow,front]
export const outerLine:XY[]=[[westLanding,cheek],...northAndEast,stairToe,gardenEnd,gardenOuter,bevelB,bevelA,[west,cheek]]
export const brandywineOutline:XY[]=outerLine.map(localPoint)
export const slab:XY[]=[[westLanding,cheek],...northAndEast,...stepNotch,...gardenStations.slice(0,-1).reverse().map((a):XY=>[a,gardenBack(a)]),
  lip,bevelB,bevelA,[west,cheek]]
const rearLine:XY[]=[westNook,northWest,...shopTurn,...northFace.slice(2),...eastPassage]
export const lowerWalls:XY[]=[...frontage,gardenOuter,gardenEnd,stairToe,[sideStair.a,sideStair.south],...[...stepNotch].reverse(),...[...rearLine].reverse(),[westLanding,cheek]]
export const covered:XY[]=[[west,cheek],bevelA,bevelB,...[...frontage].reverse()]
export const diningRoom:XY[]=[...frontage,[-6.197,front],[-6.197,-7.649],[westLanding,-7.649],[westLanding,cheek]]
// Only these enclosed cores occupy both levels. The glass walls below the
// upper terrace are resolved by height, keeping the landing traversable.
export const northCore:XY[]=[[-29.91,-12.668],[-29.91,-28.502],[-13.654,-28.502],[25.11,-43.035],
  [33.68,-19.72],[20.481,-14.948],[21.614,-11.665],[16.289,-9.742],[15.626,-11.918]]
export const southCore:XY[]=[[-29.416,15.03],[11.226,.365],[14.736,2.644],[31.357,2.644],
  [31.357,17.412],[12.664,17.412],[-19.853,28.99],[-27.915,23.548]]
export const brandywineWalls=[northCore.map(localPoint),southCore.map(localPoint)]
export const northRoof:XY[]=[northFace[2],northFace[3],northFace[4],[12.668,-28.34],[-13.518,-28.34]]
export const northStudio:XY[]=[B(-8.94,-8.75),B(8.9,-8.75),B(8.9,-9.37),B(-8.94,-15.86)]
export const southStudio:XY[]=[A(-23.35,5.5),A(-5.85,5.5),B(-7.38,4.05),B(-26.32,4.05)]
// Low-intensity laser returns independently locate the six glass circles
// in both ortho passes. Every roof and ceiling cut uses these centres.
export const wells:XY[]=[[-20.21,-5.922],[-15.427,-3.524],[-7.837,-5.033],[-1.495,-2.912],
  [-7.91,-.248],[-16.569,3.042]]
export const wellEdge=.888
export const circle=(a:number,b:number,r:number,n=32):XY[]=>Array.from({length:n},(_,i)=>
  [a+r*Math.cos(2*Math.PI*i/n),b+r*Math.sin(2*Math.PI*i/n)])
export const lightOpenings=wells.map(([a,b])=>circle(a,b,wellEdge))
export const upperRooms:XY[][]=[
  [northWest,nwJoin,A(-25.2,-19.24),A(-25.2,-27.686),A(15.1,-27.686),B(24,-21.656),
    ...northFace.slice(5,9),B(18.5,-5.916)],
  [B(-29.942,4.091),B(14.1,4.091),A(16.1,-1.05),A(19,-1.05),A(19,2.44),eastLobby,
    southNotch,southStep,southCorner,A(16.95,18.198),A(16.95,15.05573),B(-29.942,19.945)],
  [B(-32.4,4.8),B(-29.942,4.8),B(-29.942,13.55),B(-32.4,13.55)],
  [A(-28.8,-27.1),A(-25.2,-27.1),A(-25.2,-19.24),A(-28.8,-19.24)],
  northStudio,southStudio,northRoof,
]
export const pillars:XY[]=[[7.1943,-9.6922],[9.9837,-2.045],[17.4779,-2.2772],[17.8945,-7.9125]]
export const flights=[
  {a:-38.959,end:-35.421,lo:10.917,hi:12.572,steps:11},
  {a:-33.786,end:-30.566,lo:12.572,hi:14.079,steps:10},
  {a:-28.871,end:westLanding,lo:14.079,hi:terrace,steps:10},
]
export const stairLeft=-2.21,stairRight=2.095
export function flightY(a:number) {
  for(const f of flights) {
    if(a<f.a)return f.lo
    if(a<f.end)return f.lo+(f.hi-f.lo)*(Math.floor((a-f.a)*f.steps/(f.end-f.a))+1)/f.steps
  }
  return terrace
}
export function oval(a:number,b:number,w:number,d:number,turn=0,n=18) {
  const c=Math.cos(turn),s=Math.sin(turn)
  return Array.from({length:n},(_,i):XY=>{
    const u=w*Math.cos(i*2*Math.PI/n),v=d*Math.sin(i*2*Math.PI/n)
    return [a+c*u-s*v,b+s*u+c*v]
  })
}
export function span(p:XY,q:XY){return Math.hypot(q[1]-p[1],q[0]-p[0])}
