import type {XY} from './surveySites'

// Engineering Gateway shares the structural axes of Engineering Laboratory
// Facility. The two lab bars have a common width but different terminal bays.
export const west=-128.12, courtWest=-104.752, courtEast=-66.716, east=-43.348
export const front=22.46,rear=37.91,arch=-80.705,left=arch-6.096,right=arch+6.096
export const northWest=-30.555,northEast=-23.846,southEast=74.322
export const stairSize=6.096
export const towers=[
  {x:-114.81,z:-26.552,base:15.934,cap:25.674},
  {x:-62.675,z:-19.844,base:12.608,cap:25.683},
  {x:-124.057,z:27.164,base:15.957,cap:29.638},
  {x:-62.675,z:64.206,base:17.168,cap:29.718},
] as const
export const labDeck=26.43,labCoping=27.024,bridgeCoping=31.297
export const courtY=13.251,terraceY=15.974
export const northHead=24.673,southHead=28.871,passageCeiling=20.883
export const horiba={edge:-17.136,north:58.548,south:69.066}
export const utility={edge:-37.56,north:-18.45,south:-10.59}
const [nw,ne,sw,se]=towers
// Clockwise from the west bar looking down on the plan. Split the ground
// envelope at the two jambs so the stepped pedestrian route stays traversable.
const westBar:XY[]=[
  [courtWest,rear],[courtWest,35.419],[sw.x+stairSize,35.419],
  [sw.x+stairSize,sw.z+stairSize],[sw.x,sw.z+stairSize],[sw.x,sw.z],[west,sw.z],
  [west,northWest],[nw.x,northWest],[nw.x,nw.z],[nw.x+stairSize,nw.z],
  [nw.x+stairSize,nw.z+stairSize],[courtWest,nw.z+stairSize],[courtWest,front],
]
const eastBar:XY[]=[
  [courtEast,front],[courtEast,ne.z+stairSize],[ne.x,ne.z+stairSize],[ne.x,ne.z],
  [ne.x+stairSize,ne.z],[ne.x+stairSize,northEast],[east,northEast],
  [east,utility.north],[utility.edge,utility.north],[utility.edge,utility.south],[east,utility.south],
  [east,horiba.north],[horiba.edge,horiba.north],[horiba.edge,horiba.south],[east,horiba.south],
  [east,southEast],[se.x+stairSize,southEast],[se.x+stairSize,se.z+stairSize],
  [se.x,se.z+stairSize],[se.x,se.z],[courtEast,se.z],[courtEast,rear],
]
export const engineeringGatewayOutline=[...westBar,...eastBar]
export const engineeringGatewayWalls:XY[][]=[
  [...westBar,[left,front],[left,rear]],
  [...eastBar,[right,rear],[right,front]],
]
