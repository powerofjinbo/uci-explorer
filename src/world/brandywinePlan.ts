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
export const westNook:XY=[westLanding,-11.99]
export const northWest:XY=[-32.54,-11.99]
export const northFace:XY[]=[northWest,[-32.54,-29.79],[-13.518,-29.79],[25.61,-43.81],
  [29.642,-33.128],[32.36,-34.099],[35.347,-25.523],[32.21,-24.388],[34.238,-18.855],
  [23.736,-15.055],[24.97,-11.63],[21.025,-10.147]]
export const eastPassage:XY[]=[[21.025,-2.78],[25.863,-2.78],[25.863,1.701],[36.128,1.701],
  [36.128,11.745],[32.733,11.745]]
export const northAndEast:XY[]=[westNook,...northFace,...eastPassage]
export const brow=-13.82,gardenEast=32.733
export const gardenStations=[brow,diningEnd,-4,2,7,11.4,14.48,18.06,22.5,27.3,gardenEast]
export function gardenBack(a:number) {return Math.max(19.47,23.547-.35762*a)}
export function gardenFront(a:number) {return front-Math.max(0,a-18.06)*.33297}
export function gardenY(a:number) {
  return terrace-Math.max(0,a-brow)*.0667
}
export const gardenEnd:XY=[gardenEast,gardenFront(gardenEast)]
export const gardenOuter:XY=[18.06,front]
export const lip:XY=[brow,front]
export const outerLine:XY[]=[[westLanding,cheek],...northAndEast,gardenEnd,gardenOuter,bevelB,bevelA,[west,cheek]]
export const brandywineOutline:XY[]=outerLine.map(localPoint)
export const slab:XY[]=[[westLanding,cheek],...northAndEast,...[...gardenStations].reverse().map((a):XY=>[a,gardenBack(a)]),
  lip,bevelB,bevelA,[west,cheek]]
export const lowerWalls:XY[]=[...frontage,gardenOuter,gardenEnd,...[...northAndEast].reverse(),[westLanding,cheek]]
// Only these enclosed cores occupy both levels. The glass walls below the
// upper terrace are resolved by height, keeping the landing traversable.
export const northCore:XY[]=[[-29.91,-12.668],[-29.91,-28.91],[-13.654,-28.91],[25.11,-43.035],
  [33.68,-19.72],[20.481,-14.948],[21.614,-11.665],[16.289,-9.742],[15.626,-11.918]]
export const southCore:XY[]=[[-29.416,15.03],[11.226,.365],[14.736,2.644],[31.357,2.644],
  [31.357,17.412],[12.664,17.412],[-19.853,28.99],[-27.915,23.548]]
export const brandywineWalls=[northCore.map(localPoint),southCore.map(localPoint)]
export const northRoof:XY[]=[northFace[2],northFace[3],northFace[4],[12.668,-28.34],[-13.518,-28.34]]
export const northStudio:XY[]=[[-10.28,-14.06],[5.874,-10.305],[5.917,-9.497],[-10.334,-7.201],[-11.176,-13.859]].map(p=>podiumPoint(p as XY))
export const southStudio:XY[]=[[-23.305,5.043],[-6.68,5.043],[-6.68,7.588],[-22.93,13.245],[-23.305,13.245]]
export const wells:XY[]=[[-21.08,-5.65],[-16.147,-3.102],[-8.607,-4.761],[-2.165,-2.19],[-8.58,.074],[-17.339,3.564]]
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
export function span(p:XY,q:XY){return Math.hypot(q[1]-p[1],q[0]-p[0])}
