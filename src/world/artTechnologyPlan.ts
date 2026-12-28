// Art, Culture and Technology (727) on the grid of its long walls, in
// metres. +u runs east along the building and +v faces the south court.
// Wall planes, roofs and landings are fits to 3DEP returns (3-8 mm standard
// error on the long walls). Openings of the south and west elevations were
// measured in the campus map photograph, resected on the laser corners to
// 1.3 pixels. See the hand-over for what is inferred.
export type ArtTechnologyPoint=[number,number]
type P=ArtTechnologyPoint
// An opening on one elevation: its extent along the wall and in height.
export type ArtTechnologyHole={a:number,b:number,lo:number,hi:number}
type Hole=ArtTechnologyHole

export const artTechnologyOrigin:[number,number,number]=[-195.78,-512.39,-.468607]
export const bay=4.572
// Finished floors, sixteen feet apart above the tall studio storey.
export const floors=[-.78,6.13,11.0] as const
export const foot=-1.75
// The block storey stops below a blue flashing; stucco starts above it.
export const ledge={under:4.9,top:5.01}
export const rim={under:16.78,top:16.93,inset:.38}
export const planes={
  south:9.07,southBlock:9.184,north:-7.03,northBlock:-7.12,step:-5.486,
  west:-30.738,westBlock:-30.846,east:25.061,stepWest:-2.245,southEast:20.499,
  lowEast:34.22,lowEastBlock:34.307,lowSouth:.82,
}
export const tower={west:-30.833,east:-24.785,north:3.3,south:9.19,under:20.8,top:20.95,inset:.4,plinth:.2032}
// Exterior stair between the tower and the long south wall.
export const slot={west:tower.east,east:-21.76,eastBlock:-21.84,head:5,back:3.55,soffit:15.35}
// Two stair and lift housings step out at the east end.
export const housings={
  a:{west:24.47,east:29.174,north:.511,south:4.5,roof:16.58,under:19.24,top:19.39,inset:.49},
  b:{west:20.13,east:27.91,north:4.275,south:7.548,roof:18.84,under:19.18,top:19.33,inset:.38},
}
export const lowRoof={under:6.17,top:6.32,strip:6.15,inset:.35}

// Upper storeys of the south wall. Tall windows start at the floor.
export const tallWidth=1.57,tallHeight=3.44
export const tallWindows=[-17.82,...[0,1,2,3,4].map(k=>-.5+bay*k)]
export const tallRails=[1.09,2.62]
const square=.375
export const squareColumns=[-13.565,-12.76,-11.1,-10.295]
export const squareRows=[[1.22,1.625],[2.035,2.44]] as const
export const southLoggia={a:-6.12,b:-3.35,rise:4.41,back:7.05}
export const westLoggia={a:1.33,b:3.06,rise:4.41,back:-28.7}
export const westWindow={a:-3.5,b:-2.17,sill:1.38,head:3.165}
export const towerColumns=[-28.335,-27.505],towerWest=[5.93,6.75]
export const towerRows=[[1.65,2.67],[3.07,3.485]] as const
// North light: pairs in every bay. The wall is not visible in a photograph.
// Laser returns fold onto this rhythm (4.572 m beats 4.27 m by 117 nats).
export const northWidth=1.2,northSill=[8.86,13.66],northRise=1.5,northHood={rise:.27,out:.13}
export const northPair=[-1.52,.48]
export const northMain=[-6,-5,-4,-3,-2,-1].flatMap(k=>northPair.map(c=>c+k*bay))
export const northStep=[-1.35,.48,...[1,2,3,4,5].flatMap(k=>northPair.map(c=>c+k*bay))].filter(c=>c<24.3)

const span=(c:number,w:number,lo:number,hi:number):Hole=>({a:c-w/2,b:c+w/2,lo,hi})
const upper=[floors[1],floors[2]]
export const tallHoles=upper.flatMap(y=>tallWindows.map(c=>span(c,tallWidth,y,y+tallHeight)))
export const squareHoles=upper.flatMap(y=>squareRows.flatMap(([l,h])=>squareColumns.map(c=>span(c,square,y+l,y+h))))
export const southLoggias=upper.map(y=>({a:southLoggia.a,b:southLoggia.b,lo:y,hi:y+southLoggia.rise}))
export const westLoggias=upper.map(y=>({a:westLoggia.a,b:westLoggia.b,lo:y,hi:y+westLoggia.rise}))
export const westHoles=upper.map(y=>({a:westWindow.a,b:westWindow.b,lo:y+westWindow.sill,hi:y+westWindow.head}))
const towerHoles=(list:number[],w:number)=>upper.flatMap(y=>towerRows.flatMap(([l,h])=>list.map(c=>span(c,w,y+l,y+h))))
export const towerSouthHoles=towerHoles(towerColumns,.39),towerWestHoles=towerHoles(towerWest,.34)
const lights=(list:number[])=>northSill.flatMap(y=>list.map(c=>span(c,northWidth,y,y+northRise)))
export const northHoles=lights(northMain),stepHoles=lights(northStep)

// Vertical reveals of the stucco, seen on the south wall.
export const southJoints=[-11.85,southLoggia.a,southLoggia.b,6.46,15.5]
export const jointLevels=[6.13,9.57,11,14.44]

// Ground floor in ground-face block with pairs of ochre courses.
export const bandLevels=[.2032,.4064,1.3208,1.524,2.4384,2.6416,3.556,3.7592,4.6736]
export const bandHeight=.1016
export const louvers:Hole[]=[{a:-19.35,b:-16.36,lo:3.22,hi:4.32},{a:-13.47,b:-12.87,lo:3.41,hi:4.1}]
// Recess paving falls outwards. Lane returns set each threshold, including
// the crossfall along the six bays. The top of each sill is slightly higher.
export const washroom={a:-19.36,b:-16.34,hi:2.06,back:7.65,floor:-.749,edge:-.779,door:[7.79,8.86] as P}
export const arcade={head:3.18,back:8.04,pier:.4,
  bays:[[-6.14,-3.35],...[0,1,2,3,4].map(k=>[-2.27+bay*k,1.23+bay*k])] as P[],
  floor:[-.853,-.893,-.983,-1.083,-1.093,-1.113],edge:[-.878,-.918,-1.008,-1.108,-1.118,-1.138],ends:{floor:[-.853,-1.113],edge:[-.878,-1.138]}}
export const northDoor={a:-6.1,b:-3.2,hi:2.05,back:-5.6,floor:-.846,edge:-.875}
export const westDoor={a:1.36,b:tower.north,hi:2.42,back:-29.2,floor:-.425,edge:-.452}
export const towerDoor={a:-28.32,b:-27.33,hi:2.02,floor:-.6}

// Steel canopies hung from rods, and the stair with its two landings.
export const westCanopy={out:-32.85,a:-.68,b:3.81,top:2.71,deep:.3,rods:[-.3,3.2]}
export const towerCanopy={out:11.2,a:-29.03,b:-26.79,top:2.74,deep:.33,rods:[-28.7,-26.85]}
export const landings=[3.74,8.58],landing={west:slot.west+.02,east:-22,back:8.7,front:10.28,deep:.27}
export const stairRoof={high:15.83,low:13.46,knee:8.75,flat:13.41,front:10.3,deep:.24}
export const flightRun=.28,flightHead=5.06
// Paving of the stair well, the intermediate landing and the five flights.
export const wellFloor={west:-.599,rear:-.614,edge:-.646,rise:[6.9,7.8],fold:8.75}
export const halfLanding=1.3,risers=[11,14,14,14,14]

// Covered service yard in the south-east corner.
export const yard={
  roof:[4.98,4.74] as const,deep:.3,west:planes.southEast,east:34.25,south:9.07,
  screen:{top:1.4,a:27.9,thick:.24},pad:[-1,-1.18] as const,columns:[[21.1,8.86],[27.98,8.86],[31.1,8.86],[34.02,8.86],[34.02,4.7]] as P[],
}

// The slab is level beside the housings and falls to the court.
export const yardPad=(v:number)=>yard.pad[0]+(yard.pad[1]-yard.pad[0])*Math.max(0,(v-housings.a.south)/(planes.southBlock-yard.screen.thick-housings.a.south))

// Drained roof membranes: heights fitted at the nodes of a coarse grid.
type Field={u:number[],v:number[],y:number[][]}
export const mainDeck:Field={
  u:[-30.36,-27.5,-24.75,-21.38,-17,-12.5,-8,-4,-1.87,2,6.5,11,15.5,20.2,24.68],
  v:[-6.65,-5.1,-2.6,-.3,2.2,4.95,7,8.69],
  y:[
    [16.13,16.13,16.12,16.15,16.16,16.16,16.15,16.17,16.16,16.12,16.11,16.10,16.09,16.04,16.02],
    [16.07,16.05,16.05,16.13,16.09,16.07,16.07,16.14,16.15,16.09,16.10,16.11,16.12,16.01,16.01],
    [15.95,15.95,16.00,16.13,16.04,15.95,16.01,16.11,16.12,16.02,15.95,16.01,16.11,15.94,15.94],
    [15.92,15.96,16.04,16.14,16.05,15.89,16.00,16.12,16.11,16.01,15.89,15.98,16.11,15.93,15.91],
    [16.02,16.05,16.10,16.16,16.05,15.94,15.99,16.13,16.12,16.03,15.97,16.04,16.09,16.00,16.05],
    [16.10,16.12,16.14,16.18,16.04,16.02,16.04,16.12,16.11,16.04,16.05,16.06,16.10,16.09,16.11],
    [16.14,16.17,16.17,16.16,16.08,16.10,16.08,16.13,16.13,16.11,16.11,16.11,16.12,16.13,16.13],
    [16.17,16.19,16.19,16.18,16.16,16.18,16.17,16.18,16.18,16.18,16.17,16.17,16.17,16.17,16.15],
  ],
}
export const eastDeck:Field={u:[25.06,28,31,33.93],v:[-6.65,-4.5,-2,.44],
  y:[[6.16,6.14,6.14,6.16],[6.11,6.07,6.06,6.13],[6.07,5.99,5.98,6.10],[6.04,5.98,6.00,6.12]]}
export function deckLevel(f:Field,u:number,v:number){
  const cell=(x:number[],t:number):[number,number]=>{
    let i=0
    while(i<x.length-2&&t>x[i+1])i++
    return [i,Math.max(0,Math.min(1,(t-x[i])/(x[i+1]-x[i])))]
  }
  const [i,s]=cell(f.u,u),[j,t]=cell(f.v,v),q=f.y
  return (q[j][i]*(1-s)+q[j][i+1]*s)*(1-t)+(q[j+1][i]*(1-s)+q[j+1][i+1]*s)*t
}

const {southBlock:sb,northBlock:nb,westBlock:wb,lowEastBlock:eb}=planes,{a:ha,b:hb}=housings
export const artTechnologyOutline:P[]=[
  [planes.west,planes.north],[planes.lowEastBlock,planes.north],[planes.lowEastBlock,planes.south],
  [slot.east,planes.south],[slot.east,slot.head],[slot.west,slot.head],
  [tower.east,tower.south],[tower.west,tower.south],[tower.west,tower.north],[planes.west,tower.north],
]
const rect=(a:number,c:number,b:number,d:number):P[]=>[[a,c],[b,c],[b,d],[a,d]]
// Solid at eye level. The arcade, the stair well, three door recesses and
// the covered yard stay open.
export const artTechnologyWalls:P[][]=[
  [[wb,nb],[northDoor.a,nb],[northDoor.a,northDoor.back],[northDoor.b,northDoor.back],[northDoor.b,nb],
    [eb,nb],[eb,planes.lowSouth],[ha.east,planes.lowSouth],[ha.east,ha.south],[hb.east,ha.south],[hb.east,hb.south],
    [planes.southEast,hb.south],[planes.southEast,arcade.back],[arcade.bays[0][0],arcade.back],[arcade.bays[0][0],sb],
    [washroom.b,sb],[washroom.b,washroom.back],[washroom.a,washroom.back],[washroom.a,sb],[slot.eastBlock,sb],
    [slot.eastBlock,slot.back],[slot.west,slot.back],[tower.east,tower.south],[tower.west,tower.south],[tower.west,tower.north],
    [westDoor.back,tower.north],[westDoor.back,westDoor.a],[wb,westDoor.a]],
  ...arcade.bays.map(([,b],i)=>rect(b,sb-arcade.pier,arcade.bays[i+1]?.[0]??planes.southEast,sb)),
  rect(yard.screen.a,sb-yard.screen.thick,eb,sb),rect(eb-yard.screen.thick,planes.lowSouth,eb,sb),
]
