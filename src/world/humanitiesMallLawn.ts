import {profile} from './highBayGrade'
import type {MallGrade} from './humanitiesMallGrade'
import {knot,type Station} from './humanitiesMallPlan'
import {core,court,entry,innerEdge,lecture,lobby,offices,outerEdge,seatLine,undercroft} from './humanitiesMallGateway'

const pathHeight=profile([[16.655,-.057],[20.482,-.114],[23.1,-.133],[26.6,-.165],[31.1,-.186],
  [35.4,-.153],[39,-.087],[42.5,-.074],[44,-.048]])
export const crossing=outerEdge.map(p=>knot(p,pathHeight(p[1])))
export const quadEdge=innerEdge.map(p=>knot(p,pathHeight(p[1])+.014))
export const bowl=seatLine.map((p,i)=>knot(p,-.181+.094*i/22))
export const courtyardWalk:Station[]=[
  [-85.181,40.842,-.528],[-82.262,40.837,-.571],[-80.712,41.267,-.484],[-79.25,42.191,-.458],
  [-77.82,43.562,-.379],[-76.505,45.36,-.318],[-74.887,47.955,-.203],
]
export const southWalk:Station[]=[
  [-74.887,47.955,-.203],[-72.623,47.216,-.138],[-69.992,46.66,-.098],[-67.389,46.272,-.112],
  [-64.703,46.106,-.106],[-62.56,46.25,-.095],[-60.193,46.592,-.107],[-57.707,47.264,-.111],
  [-55.477,48.124,-.088],
]
export const upperPath=courtyardWalk.map(([x,z,y],i):Station=>[x+(i<2?0:.72),z-(i<2?1.031:.961),y])
export const lowerPath=courtyardWalk.map(([x,z,y],i):Station=>[x-(i<2?0:.781),z+(i<2?1.031:.88),y])
export const lawnFoot=southWalk.map(([x,z,y],i):Station=>[x,z-1.119+(i>6?.16:0),y])
export const pathBase=southWalk.map(([x,z,y]):Station=>[x,z+1.097,y])

// The two paths meet along the oblique join at the edge of the grove.
// The last flagstone narrows slightly under the suspended office wing.
lawnFoot[0]=upperPath[6]
pathBase[0]=lowerPath[6]
pathBase[7]=[-57.707,48.112,-.106]
pathBase[8]=undercroft[3]

function halls(f:MallGrade){
  const front=lobby.map(p=>knot(p,-.014))
  const grade=(i:number)=>i<4?-.021:-.014
  const arcade:Station[]=[...front.slice(0,-1),knot(entry[0],-.019),bowl[22],...bowl.slice(0,22).reverse(),
    ...quadEdge.slice(0,8).reverse(),[lecture[0],16.655,-.023],[-50.23,16.655,-.016],
    [-44.42,16.655,-.025],[-40,16.655,-.031],[-36.746,15.762,-.009]]
  f.area(arcade,'gutter')
  const upper:Station[]=[...quadEdge.slice(7),bowl[22],...bowl.slice(0,22).reverse()]
  f.area(upper,'road')
  f.strip(crossing,quadEdge,'walk')
  const left=crossing[crossing.length-1],right=quadEdge[quadEdge.length-1]
  // The uninterrupted ground-floor passage runs from the lawn to the
  // school-name wall, between the auditorium lobby and the stair core.
  f.area([left,right,bowl[22],knot(entry[0],-.019),knot(entry[1],-.014),knot(entry[2],-.009),
    knot(core[2],-.014),knot(core[3],-.006),knot(core[4],-.011),knot(core[5],-.014)],'gutter')
  const inward=[...court,...offices.slice(1)].map((p,i)=>knot(p,grade(i)))
  f.area([...undercroft,left,...inward.slice(0,-1)],'walk')
  const doors=front.slice(4,13),flank=inward.slice(court.length,-1)
  f.strip(doors,doors.map(([x,z,h])=>[x+.174,z-.084,h]),'gutter')
  f.strip(flank,flank.map(([x,z,h])=>[x+.011,z+.157,h]),'walk')
  const north=[knot(entry[1],-.014),knot(entry[2],-.009)]
  f.strip(north,north.map(([x,z,h])=>[x+.172,z-.081,h]),'gutter')
}

// Four arcs of pale seat walls are on grass at different levels. The
// wall carrying the festoon lights follows the smaller lawn to the east.
function orchard(f:MallGrade){
  const north:Station[]=[[-81.04,16.655,-.516],[-76.2,16.655,-.41],[-72.95,16.655,-.378],
    [-68.66,16.655,-.312],[-64.26,16.655,-.223],[-60,16.655,-.136],crossing[0]]
  const centre:Station[]=[[-81.856,25.92,-.344],[-76.2,25.92,-.147],[-72.95,25.92,-.069],
    [-68.66,25.92,-.034],[-64.26,25.92,-.124],[-60,25.92,-.144],crossing[6]]
  const bottom:Station[]=[[-83.033,34.301,-.478],[-77.2,34.301,-.17],[-72.95,34.301,.064],
    [-68.66,34.301,.156],[-64.26,34.301,-.093],[-60,34.301,-.207],[-53.351,34.301,-.291]]
  f.rows([north.slice(0,6),centre.slice(0,6),bottom.slice(0,6)],'road')
  f.area([north[5],...crossing.slice(0,7),centre[5]],'road')
  f.area([centre[5],...crossing.slice(6,12),bottom[6],bottom[5]],'road')
  f.area([bottom[0],...bottom.slice(1,6),lawnFoot[6],...lawnFoot.slice(0,6).reverse(),
    ...upperPath.slice(0,-1).reverse()],'road')
  f.area([bottom[5],bottom[6],...crossing.slice(11),...undercroft.slice(3).reverse(),
    lawnFoot[8],lawnFoot[7],lawnFoot[6]],'road')
  f.strip(upperPath,lowerPath,'walk')
  f.strip(lawnFoot,pathBase,'walk')
  f.area([undercroft[3],undercroft[2],undercroft[1],undercroft[0],
    ...pathBase.slice(4,8)],'road')
  const lane:Station[]=[[-73.533,13.119,-.409],[-68.66,13.083,-.321],[-64.26,13.083,-.235],
    [-60,13.083,-.128],[-55.86,lecture[1],-.043],knot(lecture,.024)]
  f.strip(lane,[...north.slice(2),[lecture[0],16.655,-.023]],'walk')
  f.area([...north.slice(0,3),lane[0],[-76.272,13.119,-.44],[-80.432,13.119,-.509]],'road')
  f.strip([[-76.272,13.119,-.44],...lane.slice(0,5)],
    [[-76.998,9.11,-.517],[-73.53,9.11,-.447],[-68.66,9.11,-.337],[-64.26,9.11,-.222],
      [-60,9.11,-.188],[-55.848,10.415,-.123]],'road')
}
export function gatewayLawn(f:MallGrade){
  halls(f)
  orchard(f)
}
