import type { XY } from './surveySites'

// The stage shell shares the Gateway Plaza survey grid. The entrance is
// rotated 45 degrees to the hall, on its own 7.5 m structural grid.
export const houseAngle=Math.atan2(-.8009,.5988)
export const entryOrigin:XY=[389.145,-37.677]
export function toHouse(x:number,z:number):XY {
  return [entryOrigin[0]+(x-z)*Math.SQRT1_2,entryOrigin[1]+(x+z)*Math.SQRT1_2]
}
export const pitch=7.494,first=-10.49,corner=first+3*pitch
export const glassFront=-2.325,glassSide=corner
export const lowColumns=[first,first+pitch,first+2*pitch,corner]
export const outerPost=.658,outerSide=corner+outerPost-glassFront
export const frontFascia=-1.87,sideFascia=corner+.455
export const canopyFace=1.034,canopySide=corner+canopyFace-glassFront
export const floor=-2.069,canopyLow=.765,canopyHigh=2.276,headline=5.497,hood=7.423
export const boxEdge=380.18,boxBack=-62.368,boxWest=371.308
export const westFront=toHouse(first,glassFront)[1]
export const eastFront=-46.328,east=427.38,eastBack=-99.27
export const north=-110.19,stageEnd=-94.478,service=400.803
export const flyWest=384.773,flyEast=414.506,flyBack=-89.215,flyFront=-74.24
export const vents=[388.75,392.165,395.52,398.08,401.56,404.024,407.24,410.68]
export const house:XY[]=[
  [386.024,flyFront],[413.036,flyFront],[413.036,-50.193],[410.847,-47.936],
  [406.327,-47.936],[404.795,-46.432],[394.113,-46.432],[392.555,-47.936],
  [388.254,-47.936],[386.024,-50.193],
]
// The wall of the box office and the east wing each end in a diagonal.
// Continue both glass faces to those walls, not to the outside of the eaves.
export const joinEast=(X:number)=>(eastFront-entryOrigin[1])*Math.SQRT2-X
export const joinWest=(Z:number)=>(westFront-entryOrigin[1])*Math.SQRT2-Z
export const sidePitch=(glassFront-joinEast(glassSide))/3
export const sideColumns=lowColumns.map((_,i)=>glassFront-i*sidePitch)
export const upperWest=380.18,upperEast=417.995,upperBack=-56.291
export const left:XY=[boxWest,westFront]
export const wallNear=383.342
export const trellis=375.89,trellisEnd=-88.832,westReturn=378.967
export const serviceY=-3.086
export const dockEnd=-114.549
export const dockOpening=398.341
export const lathStations=[boxBack,-67.725,-73.065,-78.406,-83.738,trellisEnd,stageEnd]
const outside:XY[]=[
  [service,north],[flyEast,north],[flyEast,eastBack],[east,eastBack],[east,eastFront],
]
const interior:XY[]=[
  ...outside,toHouse(glassSide,joinEast(glassSide)),toHouse(glassSide,glassFront),
  toHouse(first,glassFront),left,[boxWest,boxBack],[wallNear,boxBack],[wallNear,flyFront],
  [flyWest,flyFront],[flyWest,trellisEnd],[westReturn,trellisEnd],[westReturn,stageEnd],[service,stageEnd],
]
const rectangle=(u:number,x:number,v:number,z:number):XY[]=>[[u,v],[x,v],[x,z],[u,z]]
export const barclayWalls:XY[][]=[
  interior,
  // The open service court is bounded by a wall, with access at the dock.
  rectangle(384.004,384.306,north,stageEnd),rectangle(384.306,dockOpening,north,north+.224),
  ...lathStations.slice(1).map(z=>rectangle(trellis,trellis+.269,z-.142,z+.142)),
]
export const barclayOutline:XY[]=[
  [service,dockEnd],[flyEast,dockEnd],...outside.slice(1),
  toHouse(canopySide,joinEast(canopySide)),toHouse(canopySide,canopyFace),
  toHouse(joinWest(canopyFace),canopyFace),left,[boxWest,boxBack],
  [trellis,boxBack],[trellis,stageEnd],[service,stageEnd],
]
