import type {XY} from './surveySites'

// Common control with Murray Krieger Hall. The structure has five bays
// each way, 30 by 25 feet. A five-foot module fits both cladding runs.
export const bay=1.524,span=6*bay,depth=5*bay
export const u=(i:number)=>-13.688+span*i
export const v=(j:number)=>36.994+depth*j
export const east=u(5),west=u(0),north=v(0),south=v(5)
export const lower=-1.7584,middle=2.204,terrace=6.1664,ceiling=10.318
export const deck={left:-17.069,right:35.509,front:33.832,back:78.394}
export const bridgeEnd=-10.363
export const coping=3.323
export const leftGap=[68.934,70.691],rightGap=[75.057,76.722]
export const rails:Area[]=[
  [deck.right,deck.front,bridgeEnd,deck.front],
  [deck.left,deck.front,deck.left,leftGap[0]],[deck.left,leftGap[1],deck.left,deck.back],
  [deck.left,deck.back,deck.right,deck.back],
  [deck.right,deck.back,deck.right,rightGap[1]],[deck.right,rightGap[0],deck.right,deck.front],
]
export const stairRise=middle-lower
// Shared levels and furniture centres are also needed by the terrain
// and collision queries, before the render geometry is initialised.
export const steps=12
export const riser=stairRise/(2*steps)
export const tables=[[-9.383,40.382,middle],[-6.792,35.437,middle],[-9.281,41.435,terrace]]
export type Area=[left:number,front:number,right:number,back:number]
export function rect([a,b,c,d]:Area):XY[]{return [[a,b],[c,b],[c,d],[a,d]]}
export const envelope=rect([west-.946,north-.946,east+.946,south+.946])
export const deckOutline=rect([deck.left,deck.front,deck.right,deck.back])

// Stair location and winding follow the two public floor diagrams.
// In the terrace stair the visible half landing and both flights are
// also picked up through the cross-braced opening in the canopy.
export type Stair={x:number,z:number,width:number,base:number,run:number,landing:number}
export const lowerStair:Stair={x:-10.142,z:67.912,width:3.183,base:lower,run:3.247,landing:1.594}
export const upperStair:Stair={x:-9.119,z:45.853,width:3.981,base:middle,run:3.186,landing:1.556}
export const innerStair:Stair={x:21.035,z:67.872,width:2.996,base:middle,run:3.378,landing:1.512}
export const stairs=[lowerStair,upperStair,innerStair]
export const stairBounds=({x,z,width,run,landing}:Stair):Area=>[x-width/2,z,x+width/2,z+run+landing]

// The first-floor classrooms flank a central passage open all the way
// to the rear hall. The upper classroom strip leaves the Ring Mall
// corner open, looking straight at the opposite end of the bridge.
export const groundRooms:Area[]=[
  [west,north,11.167,53.898], [4.036,53.898,11.167,56.785],
  [13.773,north,east,59.267],[13.773,59.267,east,72.765],
  [3.827,59.394,11.167,69.591],[west,60.231,3.827,67.264],
  [-5.254,67.264,3.827,south],[west,70.128,-11.946,south],
  [-8.272,70.163,-5.254,south],
]
export const upperRooms:Area[]=[
  [-6.218,north,25.519,44.285],[25.519,north,east,south],
  [-6.302,44.285,22.741,64.956],
  [-1.939,67.358,19.493,south],[-4.651,68.48,-1.939,south],
  [22.675,67.205,25.519,73.226], [west,70.413,-11.916,south],
  [-8.395,70.413,-6.278,south],
]
// The three exposed sides of the roof terrace surround the enclosed
// classroom and plant volumes. The long central light court is open.
export const roofRooms:Area[]=[
  [u(1),north+1.944,east-1.905,v(2)],[u(1),v(2),7.581,v(2)+2.28],
  [u(1),v(2)+5.107,7.581,v(3)],
  [u(4),v(2),east-1.905,v(3)],[u(1),v(3),u(2),v(4)],
  [u(2),v(3),19.137,south-2.054],[22.839,v(3),east-1.905,south-2.054],
  [west+1.905,v(4),u(2),south-2.054],
]
export const columnCenters:XY[]=[]
for(let i=0;i<=5;i++)for(let j=0;j<=5;j++){
  if(!i||!j||i===5||j===5||i===1||j===2||j===3)columnCenters.push([u(i),v(j)])
}

// Only the through columns occupy identical positions on every level.
// The enclosure and stair-rail collisions depend on the current floor.
export const groundWalls=columnCenters.map(([x,z])=>rect([x-.242,z-.242,x+.242,z+.242]))
