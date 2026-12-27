import type {XY} from './surveySites'
import {rect} from './plazaPlan'

// The cross-axis starts at the centre of the glazed entrance on the
// terrace. The bookstore, the road frontage and the upper offices lie
// on the 45 degree grid. A few edges return to the first axis.
export function cross(u:number,v:number):XY{
  return [-29.437127046351222+(u-v)*Math.SQRT1_2,6.874300434006173+(u+v)*Math.SQRT1_2]
}
export const westFloor=-6.697,conferenceFloor=-5.686,retailFloor=-4.492
export const northwest=-84.273,firstStep=-61.346
export const westOfficeY=7.623,crystalY=6.722
export const coveRadius=1.516
export const coveBend:XY[]=Array.from({length:7},(_,i)=>{
  const a=i*Math.PI/12
  return [-13.583+coveRadius*Math.sin(a),-41.186-coveRadius*Math.cos(a)]
})
export const canopyPiers=[-30.662,-22.118,-13.484] as const
export const northwestFace:XY[]=[
  [-82.439,14.153],[northwest,12.313],[northwest,-26.337],[-77.592,-33.018],
  [firstStep,-33.018],[firstStep,-35.403],[-44.721,-35.403],[-44.721,-38.69],
  [-38.244,-38.69],[-38.244,-40.617],[-32.418,-40.617],[-32.418,-42.702],
  ...coveBend,[-9.823,-41.186],[-9.823,-34.861],[-8.69,-34.861],[-8.69,-26.528],
  [-7.946,-26.528],[-7.946,-7.573],
]
export const millEnd=-7.946
export const hillX=67.313,hillOuter=69.961
// The floor plan includes a cubic arc between the two short returns.
// Both the fascia and the lower wall follow the rounded footprint.
export const bookCorner={x:62.743,z:-31.561,radius:5.224,start:61.389,stop:-30.231}
export const bookArc:XY[]=Array.from({length:15},(_,i)=>{
  const a=i*Math.PI/28
  return [bookCorner.x+bookCorner.radius*Math.sin(a),bookCorner.z-bookCorner.radius*Math.cos(a)]
})
// On Ring Mall the brick and coping follow concentric arcs. Fit
// the outside face, then make the two display bays flat chords inside it.
export const hillFace=-6.839,openEnd=82.28915527153714
export const shopCorner=cross(openEnd,hillFace),shopReturn=42.563
export const hillRadius=32.22
export const hillAngle=(x:number)=>Math.asin((x-44.83)/hillRadius)
export const hillArc=(x:number)=>90.42-hillRadius*Math.cos(hillAngle(x))
export const hillThreshold=52.034,hillFloor=-.486,hillLanding=.087
export const cafeMullions=[51.732,56.304,60.876,65.448] as const
export const cafeBeams=[50.647,53.695,56.743] as const
export const cafeBound=67.386
export const hillFlight={left:shopReturn,right:51.933,start:57.234,end:58.578,count:4}
export const hillPiers=[[41.374,42.694,42.107],[46.264,47.261,46.617]] as const
export const hillWindows=[[34.763,37.356],[38.618,41.335]] as const
export const arcStations=[
  shopCorner[0],34.093,34.468,hillWindows[0][0],35.411,36.059,36.707,hillWindows[0][1],
  37.773,38.192,hillWindows[1][0],39.297,39.977,40.656,hillWindows[1][1],
  41.746,42.163,shopReturn,
]
export const hillArcPoints:XY[]=arcStations.map(x=>[x,hillArc(x)])
export const dockTurn:XY[]=[
  [29.323,-7.573],[29.323,-10.478],[32.245,-10.478],[32.245,-34.666],
  [32.635,-35.703],[33.952,-36.173],[bookCorner.start,-36.173],
]
export const bookBrow:XY[]=[
  [bookCorner.start,bookArc[0][1]],...bookArc,[bookArc.at(-1)![0],bookCorner.stop],
]
export const serviceStreet:XY[]=[
  [hillX,bookCorner.stop],[hillX,-14.45],[hillOuter,-14.45],[hillOuter,6.132],[hillX,6.132],
  [hillX,16.863],[hillOuter,16.863],[hillOuter,36.965],[hillX,36.965],[hillX,49.012],
]
export const retailBoundary:XY[]=[
  ...dockTurn,...bookBrow,...serviceStreet,[55.371,49.012],[55.371,hillThreshold],[shopReturn,hillThreshold],
  ...hillArcPoints.slice(1).reverse(),
]
export const centralDoor=.089,frontSet=-7.136,patioSet=-17.487,foodSet=-22.754
export const northPlaza=26.495,foodNorth=38.547,foodSouth=55.564,southPlaza=67.568
// The storefront turns outwards along the side of the portico pier.
// Its diagonal facade and the long gallery meet on a common mitre.
export const galleryZ=15.876
export const westFoodU=1.855,westFoodIn=4.281
export const westFoodOut=(galleryZ-cross(0,0)[1])*Math.SQRT2-westFoodU
export const eastWalk:XY[]=[
  [openEnd,hillFace],[southPlaza,hillFace],[southPlaza,patioSet],
  [foodSouth,patioSet],[foodSouth,foodSet],[foodNorth,foodSet],
  [foodNorth,patioSet],[northPlaza,patioSet],[northPlaza,frontSet],
  [centralDoor,frontSet],[centralDoor,westFoodIn],[westFoodU,westFoodIn],[westFoodU,westFoodOut],
]
export const patioEdge=eastWalk.map(([x,z])=>cross(x,z))
// The stair occupies a notch in the low roof, behind the east
// pier. Two runs share a level intermediate landing.
export const stairIn=-5.28,landingY=3.523
export const portalFlights=[
  {start:4.136,end:-.209,steps:16,top:2.124},
  {start:-1.109,end:-3.339,steps:8,top:landingY},
] as const
export const stairEnd=portalFlights[1].end
export const westMouth:XY[]=[
  [-63.725,galleryZ],[-73.842,5.759]
]
export const skylight=rect(35.348,24.19,41.135,40.227)
// The level-one room continues under the lip of the red roof on three sides.
export const atrium={left:35.348,right:41.926,back:23.337,end:41.726,y:-4.472}
export function insideAtrium(x:number,z:number,r=0){
  const {left,right,back,end}=atrium
  return x>=left-r&&x<=right+r&&z>=back-r&&z<=end+r
}
export const studentMainOutline:XY[]=[...northwestFace,...retailBoundary,...patioEdge,...westMouth]
export const mainRoofOutline:XY[]=[...studentMainOutline.slice(0,-6),
  cross(stairEnd,frontSet),cross(stairEnd,stairIn),cross(centralDoor,stairIn),
  ...studentMainOutline.slice(-5)]
// Separate the lowered paved corner from the roof membrane. Both
// outlines share the seam under the office walls and by the portico.
export const terraceJoint:XY[]=[
  cross(centralDoor,(7.691-cross(0,0)[1])*Math.SQRT2-centralDoor),
  [-40.038,7.691],[-40.038,galleryZ],
]
export const westBalcony:XY[]=[
  ...terraceJoint.slice().reverse(),...patioEdge.slice(-3),
]
export const steppedRoof:XY[]=[
  ...mainRoofOutline.slice(0,-5),...terraceJoint,...westMouth,
]
export const lobbyLower:XY[]=[
  [-67.811,11.58],[-73.842,5.759],[-82.439,14.153],...northwestFace.slice(1,11),
  [-32.418,-41.772],[-27.473,-41.772],[-27.473,-42.702],...coveBend,
  ...northwestFace.slice(-6,-2),
  [millEnd,-26.528],[millEnd,-11.994],[-14.036,-11.994],[-14.036,-7.573],
  [4.691,-7.573],[4.691,-5.912],[10.843,-5.912],[10.843,-7.573],[15.693,-7.573],[15.693,1.061],
  [-8.41,1.061],[-14.876,8.12],[-19.782,3.058],[-24.771,3.058],
  [-29.434,-1.591],[-34.744,3.791],[-37.946,3.791],[-37.946,12.492],
  [-41.293,15.842],[-63.744,15.842]
]
export const westHigh:XY[]=[
  [-59.339,-12.473],[-50.786,-12.473],[-50.786,-25.241],[-34.506,-25.241],
  [-34.506,-1.907],[-37.632,-1.907],[-37.632,7.816],[-39.908,7.816],
  [-39.908,15.867],[-63.712,15.867],[-68.387,11.192],[-63.646,6.451],
  [-59.339,6.451],
]
export const elevator=rect(-61.346,-35.403,-52.295,-29.615)
// The high band at the north edge is a mono-pitch clerestory.
export const glassService=rect(-34.505,-12.322,-22.311,-1.926)
export const crystal=rect(-22.311,-16.933,-7.693,-1.787)
// Two distinct flat housings. The tall return is a narrow screen with
// low roof visible on both sides rather than an extension of either cap.
export const eastMid=rect(29.674,-10.791,41.947,-7.126)
export const eastPod=rect(39.627,1.226,42.733,5.543)
export const eastDivider:XY[]=[[35.665,-7.141],[35.665,1.734],[39.664,1.734]]
export const westHVAC=rect(-71.642,-9.473,-61.526,6.326)
export const rooftopWalk=rect(-7.916,-7.269,10.964,.948)

const frontWalls:XY[]=eastWalk.slice(0,-3).map(([u,v])=>cross(u,v-.388))
export const studentMainWalls:XY[][]=[
  lobbyLower,
  // The mezzanine projects nine metres over the delivery court. Leave
  // the covered apron, the steps and the two entry recesses open below it.
  [[29.323,-10.531],[41.756,-10.531],[41.756,-30.982],[32.245,-30.982],
    ...dockTurn.slice(3),...bookBrow,
    ...serviceStreet,[55.371,49.012],[43.527,49.472],[43.527,-7.043],[29.323,-7.043]],
  [[-7.4,-5.912],[10.843,-5.912],[10.843,-7.573],[20.322,-7.573],
    [20.322,-5.069],[23.065,-5.069],[23.065,-7.573],[34.715,-7.573],
    [34.715,22.702],[34.615,40.199],
    ...frontWalls.slice(1),[-22.821,-2.569],[-12.713,-2.569]],
  [cross(-1.724,-5.13),cross(-1.724,westFoodIn),cross(westFoodU-.51,westFoodIn),
    cross(westFoodU-.51,westFoodOut+.331),[-41.424,15.841],[-46.524,13.26],[-43.016,.108]],
  [cross(-65.513,-1.497),cross(-65.513,6.291),cross(-61.082,6.291),cross(-61.082,-1.497)],
  [cross(openEnd-.37,hillFace-.379),cross(southPlaza-.58,hillFace-.379),
    [33.75,39.44],[34.941,39.44],[34.941,atrium.end],[42.179,atrium.end],[42.179,57.85],[38.857,58.211],[36.738,58.722]],
  ...canopyPiers.map(z=>rect(32.306,z-.28,32.844,z+.28)),
  ...hillPiers.map(([a,b])=>rect(a,59.275,b,61.026)),
  rect(atrium.left-.337,atrium.back,atrium.left,atrium.end),
  rect(atrium.right,atrium.back,atrium.right+.29,atrium.end),
  rect(atrium.left,atrium.back-.174,atrium.right,atrium.back),
  rect(atrium.left,atrium.end,atrium.right,atrium.end+.215),
]
