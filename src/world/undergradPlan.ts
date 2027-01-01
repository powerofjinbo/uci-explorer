import type {XY} from './surveySites'

// A single datum at 230, with independent bearings fitted to the ridges.
// All dimensions are metres. Aerial parallax across the site can be over
// a metre, so roof intersections and grades use the 3DEP returns.
export const educationAngle=.763012
export const educationIds={b:184993888,a:184993894,ant:2465618,ce4:184993889,ce3:184993830,small:184993845}
export const rectangle=(l:number,r:number,b:number,f:number):XY[]=>[[l,b],[r,b],[r,f],[l,f]]
export function offset(x:number,z:number,angle:number){
  const c=Math.cos(angle),s=Math.sin(angle)
  return (u:number,v:number):XY=>[x+u*c-v*s,z+u*s+v*c]
}

export const antFloor=12.035
export const antFace=4.27
export const antAxis:XY=[36,-23]
export const antReturn=offset(4,-7,Math.PI/4)
export const antPosts=[-3.03,-.85,1.33,3.51,5.69,7.87,10.05]
export const antRear:XY[]=[[-22.61,-9.24],[6.72,-9.24],[6.72,-6.65],[17.95,-6.65],
  [17.95,.35],[-.2,.35],[-6.9,-5.5],[-22.61,-5.5]]
export const antOutline:XY[]=[
  antReturn(17.95,-6.65),antReturn(6.72,-6.65),antReturn(6.72,-9.24),
  antReturn(-22.61,-9.24),antReturn(-22.61,-5.5),[2.87,-15.91],[1.67,-15.91],[1.67,-7.77],
  [-3.49,-7.77],[-3.49,-2.46],[-4.72,-2.46],[-4.72,1.91],[-3.49,1.91],[-3.49,7.07],
  [11,7.07],antReturn(14.9,5.28),antReturn(20.12,5.28),antReturn(20.12,2.05),
  antReturn(18.15,2.05),antReturn(18.15,.35),antReturn(17.95,.35),
]
export const antCourt:XY[]=[[3.93,1.91],[5.18,1.91],[5.18,-2.46],[3.93,-2.46],
  [3.93,-6.1],[4.41,-6.1],antReturn(14.9,.35),[13.77,4.27],[3.93,4.27]]
export const antWalls=[
  antRear.map(([x,z])=>antReturn(x,z)),rectangle(1.67,4.74,-15.91,-6.1),
  rectangle(-3.49,3.93,-7.77,antFace),rectangle(-4.72,5.18,-2.46,1.91),
  ...[[15.217,5.017],[17.767,5.017],[19.888,5.017],[19.888,2.303]].map(([x,z])=>
    rectangle(x-.078,x+.078,z-.078,z+.078).map(([u,v])=>antReturn(u,v))),
  ...antPosts.map(x=>rectangle(x-.078,x+.078,6.762,6.918)),
  rectangle(11.512,11.668,6.122,6.278),
  ...[4.02,6.2,8.38,10.56].map(x=>rectangle(x-.078,x+.078,4.182,4.338)),
]

// The two-storey arm of 230 spans the existing cycle path. The bounding
// outline includes it, but the ground walls end on each side of the path.
export const westAngle=-12.4*Math.PI/180
export const westCentre:XY=[-8,-6]
export const westPoint=offset(...westCentre,westAngle)
export const crossU=(x:number,z:number)=>(x-Math.sin(westAngle)*(z-westCentre[1]))/Math.cos(westAngle)+westCentre[0]
export const bFloor=12.81,bPass=12.074,upperFloor=15.704
export const bEntryNorth=-3.61,bEntrySouth=3.62
export const bTower=rectangle(-3.094,2.938,-10.441,bEntryNorth)
export const groundB:XY[]=[westPoint(-3.346,bEntrySouth),westPoint(3.128,bEntrySouth),
  [crossU(3.128,-2.205),-2.205],[19.716,-2.205],[19.716,7.468],[crossU(-3.346,7.468),7.468]]
export const bOutline:XY[]=[
  westPoint(-3.094,-10.441),westPoint(2.938,-10.441),westPoint(2.938,-4.143),
  westPoint(3.128,-4.143),...groundB.slice(2),westPoint(-3.346,-4.143),westPoint(-3.094,-4.143),
]
export const bWalls=[bTower.map(([x,z])=>westPoint(x,z)),groundB,rectangle(-8.313,-1.482,7.439,10.006)]

export const aCentre:XY=[-11,-29]
export const aAngle=-38*Math.PI/180
export const aFloor=11.267
export const aOutline:XY[]=[
  [-10.936,-9.702],[-5.365,-9.702],[-5.365,-8.135],[7.546,-8.135],
  [7.546,-6.092],[11.529,-6.092],[11.529,11.287],[8.89,11.287],
  [8.89,13.842],[-.682,13.842],[-.682,11.372],[-.994,11.372],
  [-.994,3.772],[-3.143,3.772],[-3.143,-.241],[-5.16,-.241],
  [-5.16,2.484],[-12.287,2.484],[-12.287,-4.071],[-10.936,-4.071],
]
export const landingPier:XY=[-9.037,8.23]
export const braces:XY[]=[[-3.229,4.222],[-4.359,7.121],[-4.359,10.729]]
export const aWalls:XY[][]=[[...aOutline.slice(0,12),[-.994,-.241],...aOutline.slice(15)],
  ...[landingPier,...braces].map(([x,z])=>rectangle(x-.109,x+.109,z-.109,z+.109))]
export const aUpper:XY[]=[
  [-5.331,-4.063],[9.234,-4.063],[9.234,8.216],[6.272,8.216],[6.272,11.626],
  [-1.267,11.626],[-1.267,3.772],[-3.143,3.772],[-3.143,-.794],[-5.331,-.794],
]

// 232 has two different ridge bearings. CE 3 forms a U around the lower
// of the two wings. The gabled ends shade open porches at their junction.
export const ce4Centre:XY=[34,13],ce4Angle=-Math.PI/4
export const ce3Centre:XY=[45,27],ce3Angle=-34.65*Math.PI/180
export const ceTurn=50.5*Math.PI/180
export const ceSecondary=offset(0,0,ceTurn)
export const ce3To4=offset(-Math.SQRT1_2*3,Math.SQRT1_2*25,ce3Angle-ce4Angle)
export const ceFloor=13.712
export const ce3Outline:XY[]=[
  [-26.041,-16.196],[-11.947,-16.196],[-11.947,-1.959],[13.661,-1.959],[13.661,-13.473],[13.488,-13.473],
  [13.488,-16.24],[22.862,-16.24],[22.862,-7.802],[29.736,-7.802],
  [29.736,12.168],[-22.821,12.168],[-22.821,1.404],[-26.041,1.404],
]
export const ce3Body:XY[]=[
  [-25.694,-15.838],[-12.756,-15.838],[-12.756,-1.513],[14.762,-1.513],
  [14.762,-13.664],[22.437,-13.664],[22.437,-7.419],[29.316,-7.419],
  [29.316,.048],[29.316,11.548],[-22.439,11.548],[-22.439,1.022],[-25.694,1.022],
]
export const ce3Piers:XY[]=[[14.104,-15.961],[22.235,-15.961]]
export const ce4Outline:XY[]=[
  [-10.053,-8.881],[-8.838,-8.881],[-8.838,-10.991],[.258,-10.991],[.258,-8.881],
  [11.135,-8.881],[11.135,.026],[9.288,.026],ceSecondary(13.595,-6.971),
  ceSecondary(13.595,7.778),ceSecondary(-2.657,7.778),[-10.053,2.897],
]
export const ce4Body:XY[]=[
  [-8.804,-8.612],[9.436,-8.612],[9.436,-.619],
  ceSecondary(6.461,-4.12),ceSecondary(13.282,-4.12),ceSecondary(13.282,7.46),
  ceSecondary(-2.892,7.46),[-8.804,2.491],
]
export const ce4Piers:XY[]=[
  [-9.76,-8.583],[-9.76,-3.08],[-9.76,2.421],[-8.508,-10.733],[-.041,-10.733],
  [10.774,-8.476],[10.774,-.377],ceSecondary(8.049,-6.714),ceSecondary(13.106,-6.714),
]
export const ceBins=[5.106,5.926]
export const ceBinWalls=ceBins.map(x=>rectangle(x-.339,x+.339,7.947,8.654).map(([u,v])=>ceSecondary(u,v)))
export const ceWalls=(outline:XY[],piers:XY[])=>[outline,...piers.map(([x,z])=>rectangle(x-.127,x+.127,z-.127,z+.127))]
export const smallCentre:XY=[56,-9]
export const smallBody=rectangle(-1.093,3.212,-1.931,2.245)
