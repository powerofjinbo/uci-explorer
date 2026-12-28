import type { XY } from './surveySites'

// Plan and levels of Donald Bren Hall in brenGrid metres. Roofs, sills and
// stair landings come from the 3DEP returns. Openings and trim on the two
// court faces and the north end were read from photographs whose cameras
// were solved against the same wall planes.

// A tall lecture-hall storey carries five equal office storeys. The stair
// landings, window sills and glazing rails all repeat at this spacing.
export const storey=3.98
export const floors=[11.521,16.47,20.45,24.43,28.41,32.39]
export const terraceY=32.39
export const copingY=33.33

// The glazed stair stands in the angle of the two wings.
export const wingFace=5.871,courtFace=.426
export const stairEast=10.5,stairNorth=-4.05,stairTop=39.02

// The registered outline keeps the older, larger stair. Only the wall
// lengths that end at the stair differ from it.
export const facade:XY[]=[
  [wingFace,stairNorth],[wingFace,-29.061],[-24.108,-29.061],[-24.108,2.689],
  [-20.994,2.689],[-20.994,24.125],[26.632,24.125],[37.916,19.35],
  [37.916,courtFace],[stairEast,courtFace],
]

// Paired lights in an 11.5 ft opening, on 20 ft centres.
export const halfBay=1.7525
export type Slot={from:number;to:number;floors:number[]}
export type Side={bays:number[];slot?:Slot;half?:[number,number]}
// Distances run from the first corner of each wall, anticlockwise.
export const sides:Side[]=[
  {bays:[3.55,9.65,15.75],slot:{from:21.65,to:24.55,floors:[1,2,3]}},
  {bays:[13.561,19.686,25.818],slot:{from:.8,to:2.935,floors:[1,2,3]}},
  {bays:[2.59,8.57,14.55,20.53,26.51]},
  {bays:[]},
  {bays:[3.19,9.21,15.23]},
  {bays:[2.977,8.93,14.883,20.837,26.79,32.743,38.697,44.65]},
  {bays:[3.063,9.19]},
  {bays:[4.7,10.75],half:[.45,2],slot:{from:16.45,to:18.33,floors:[2,3,4]}},
  {bays:[8.076,14.056,20.126],slot:{from:.816,to:2.946,floors:[1,2,3,4]}},
]
// The low opening beside the glazed stair leads to a pair of service doors.
export const sideDoor:[number,number]=[24.438,26.866]

// Trim is set out from each floor line.
export const bandFoot=-.53,bandStep=-.04,bandLedge=.17
export const officeGlass=17.595,sillThree=21.47,glassFour=25.5,sillFive=29.33
export const plinthTop=12.47
export const awningTop=15.87,awningFoot=15.66,awningReach=1.7

// Rails of the glazed stair. Its two narrow bays carry every rail, while
// the bays by the walls leave out the second and fourth of each storey.
const upper=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(k=>20.5+k*storey/5)
const crown=[33.5,34.24,35.34,35.76,36.04,36.32,37.48,38.24]
export const narrowRails=[12.55,13.81,14.8,15.76,16.02,16.77,17.53,18.27,19.02,19.76,...upper,...crown]
export const wideRails=[13.81,14.8,15.76,16.02,16.77,17.53,19.02,
  ...upper.filter((_,k)=>k%5!==2&&k%5!==4),33.5,35.34,36.04,36.32,37.48,38.24]
export const northMullions=[9.765,8.628,6.701],eastMullions=[-2.832,-1.515]
export const doorHead=13.72

// Half landings of the open escape stairs, from returns on their treads.
export const northLandings=[14.66,18.48,22.42,26.43,29.88]
export const eastLandings=[15.06,18.6,22.57,26.5]
export const stairDepth=6.35
// The last flight of the north stair climbs through the terrace.
export const stairwell={west:3.98,east:5.45,north:-28.45,south:-23.3}
