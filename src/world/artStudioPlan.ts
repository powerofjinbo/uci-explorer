// Art Studio, Sculpture & Ceramic Studios. The original combined outline
// includes the open air between the two buildings. Keep the common roof
// grid but give the two occupied wings distinct ground plans and labels.
import type {XY} from './surveySites'

export const nixonId=171550895
export const pitch=.9144
export const floor=-1.126,landing=2.522
export const slab=8.085,edge=8.769,membrane=8.643
export const theatreSlab=8.023,theatreEdge=8.713,theatreMembrane=8.586
export const southPier=-10.877,centerPier=southPier+10*pitch,eastPier=centerPier+10*pitch
export const southRow=18.26,middleRow=southRow-10*pitch,northRow=middleRow-10*pitch
export const studioLine=-1.927,studioCorner=5.28,westEdge=-12.68,eastEdge=.824
export const overpass=[5.91,11.932] as const
export const westWall=-21.544,returnWall=17.209
export const stair={left:-5.755,right:-3.377,base:.106,foot:19.225,count:15,going:.3175}
export const rearFlight={left:-.855,right:.974,base:.114,foot:16.093,count:15,going:.315}
export const upperEnd=stair.foot-stair.count*stair.going
export const throat=14.635,terraceWall=25.422,terraceLip=33.785
export const nixonFloor=2.509
export const terraceLine=26.479
export const eastEnd=28.294
export const studioDoors=[7.746,3.813,1.432,-3.235,-7.816,-12.39,-16.036]
const rect=(x:number,z:number,u:number,v:number):XY[]=>[[x,z],[u,z],[u,v],[x,v]]
const pier=(x:number,z:number,l=.37)=>rect(x-l,z-l,x+l,z+l)
export const studioOutline:XY[]=[
  [-21.645,-20.552],[-19.285,-20.552],[-19.285,-21.535],[-8.106,-21.535],
  [-8.106,-25.366],[-1.868,-25.366],[-1.868,-21.535],[.858,-21.535],
  [.858,-20.552],[eastEdge,-20.552],[eastEdge,overpass[0]],[throat,overpass[0]],
  [throat,overpass[1]],[3.49,overpass[1]],[3.49,14.142],[eastEdge,14.142],
  [eastEdge,20.151],[westEdge,20.151],[westEdge,returnWall],[-19.124,returnWall],
  [-19.124,overpass[1]],[-21.776,overpass[1]],[-21.776,overpass[0]],[-13.381,overpass[0]],
  [-13.381,5.37],[-19.774,5.37],[-19.774,1.951],[-21.645,1.951],
]
export const studioWalls:XY[][]=[
  [[westWall,-20.384],[studioLine,-20.384],[studioLine,9.437],[-12.581,9.437],
    [-12.581,5.338],[-19.652,5.338],[-19.652,1.84],[westWall,1.84]],
  rect(-19.012,-21.292,-12.597,-20.376),rect(-8.049,-25.287,-1.948,-20.38),rect(-19.124,10.535,-11.308,returnWall),
  rect(1.139,11.925,3.49,14.142),
  pier(southPier,southRow),pier(centerPier,southRow),pier(southPier-10*pitch,10.107),
  pier(eastPier,middleRow),pier(centerPier,middleRow),pier(centerPier,northRow),pier(centerPier,northRow-10*pitch),
  rect(stair.left-.195,upperEnd,stair.left,stair.foot),rect(stair.right,upperEnd,stair.right+.195,stair.foot),
  rect(-14.928,-30.391,-2.205,-25.344),
]
export const nixonOutline:XY[]=[
  [throat,-11.741],[22.267,-11.741],[22.267,-15.742],[27.729,-15.742],[27.729,-20.711],
  [30.263,-20.711],[30.263,-31.543],[43.735,-31.543],[43.735,-29.864],[46.704,-29.864],
  [46.704,-15.825],[38.224,-15.825],[38.224,-11.918],[terraceLip,-11.918],[terraceLip,1.427],
  [34.489,1.427],[34.489,1.52],[38.656,1.52],[38.656,8.267],[39.479,8.267],
  [39.479,13.716],[34.443,13.716],[34.443,19.851],[30.912,19.851],[30.912,24.828],
  [22.974,24.828],[22.974,20.247],[throat,20.247],
]
export const nixonWalls:XY[][]=[
  [[throat,-11.704],[19.45,-11.704],[19.45,-11.231],[terraceLip-.15,-11.231],
    [terraceLip-.15,1.501],[28.014,1.501],[28.014,17.125],[throat,17.125]],
  rect(22.335,-15.661,37.91,-11.859),rect(27.828,-20.651,30.824,-15.67),
  rect(32.082,-29.793,46.617,-15.787),rect(22.226,-31.482,32.085,-15.762),
  rect(30.263,-31.543,43.735,-29.792),
  rect(28.032,1.382,34.337,13.621),rect(34.307,8.308,39.386,13.601),
  rect(34.315,1.574,38.603,8.307),rect(28.001,19.424,34.447,19.743),
  rect(23.069,20.728,30.836,24.738),
  pier(16.584,18.32),pier(25.718,18.32),rect(39.219,-15.794,39.491,-12.526),
]
