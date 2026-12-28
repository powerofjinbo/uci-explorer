// At the end of the lecture arcade are two short curved seats, a
// planted crescent and a few parked bicycles. The larger racks follow
// the angle of a separate apron on the western garden path.
import type {MallGrade} from './humanitiesMallGrade'
import type {XY} from './surveySites'
import {at,offset,type Station} from './humanitiesMallPlan'
import {upperPath,lowerPath} from './humanitiesMallLawn'
import {endBank,laneLeft,laneRight,northRing} from './humanitiesMallSouth'

export const groveCentre:XY=[-69.006,14.981]
export const groveRadius=4.668
export const groveArcs=[
  [20.875,43.185,.112],[64.605,115.19,.124],[125.641,163.495,.068],
]
export function groveSeat(u:number,v:number){
  if(u< -74.3||u> -63.73||v<16||v>20.4)return
  const x=u-groveCentre[0],z=v-groveCentre[1]
  if(Math.abs(Math.hypot(x,z)-groveRadius)>.31)return
  const a=Math.atan2(z,x)*180/Math.PI
  for(const [start,end,h] of groveArcs)if(a>=start&&a<=end)return h
}
export const bikeCorner:XY=[-94.986,43.999],bikeAngle=-.2216
export const bikePoint=(u:number,v:number)=>offset(offset(bikeCorner,bikeAngle,u),bikeAngle+Math.PI/2,v)
const edge=(u:number,v:number):Station=>[...bikePoint(u,v),-.992+.0327*u+.004*v]
const apron=[0,2.56,5.52,8.286]
export const bikeRows=[1.364,5.42]
export const bikeStands=[1.086,2.221,3.356,4.491,5.626]
export const groveLamps:XY[]=[[-86.032,43.22],[-73.898,15.794],[-81.643,71.796]]

export const gravelA:Station[]=[at(laneLeft[1],laneLeft[2],.084),[-85.996,72.232,.015],[-89.523,74.504,.072]]
export const gravelB:Station[]=[at(laneLeft[1],laneLeft[2],.435),[-85.361,73.235,.037],[-88.906,75.522,.093]]
const bedEdge:Station[]=[[-87.222,70.397,-.035],[-90.399,72.669,.099]]
const trail:Station[]=[at(laneLeft[1],laneLeft[2],.838),[-84.066,74.944,.006],[-87.558,77.121,.059]]

function westLane(f:MallGrade){
  const lane:Station[]=[[-98.593,49.129,-1.128],[-94.354,51.742,-.883],[-88.737,56.017,-.468],
    [-86.117,57.353,-.237],laneRight[0]]
  const edge:Station[]=[[-101.068,53.776,-1.247],[-96.027,57.878,-.878],[-92.599,58.91,-.672],
    [-90.526,60.033,-.577],laneLeft[0]]
  f.strip(lane,edge,'stall')
  f.area([lane[0],lane[1],[-98.405,48.932,-1.126]],'earth')

  // A narrow gravel path cuts across a pocket of native grasses
  // diagonally opposite the tall glazed slot in the end of the wing.
  f.area([edge[3],laneLeft[0],laneLeft[1],gravelA[0],gravelA[1],...bedEdge,[-92.381,68.939,-.148]],'road')
  f.area([bedEdge[0],bedEdge[1],gravelA[2],gravelA[1]],'earth')
  f.strip(gravelA,gravelB,'stone')
  f.strip(gravelB,trail,'earth')
  f.area([trail[0],laneLeft[2],laneLeft[3],laneLeft[4],northRing[0],[-85.764,81.889,-.236],
    trail[2],trail[1]],'road')
}

export function grove(f:MallGrade){
  westLane(f)
  const a=apron.map(u=>edge(u,0)),b=apron.map(u=>edge(u,6.353))
  const north=upperPath[0],south=lowerPath[0]
  f.strip(a,b,'walk')
  f.area([a[3],north,south,at(a[3],b[3],.268)],'walk')
  f.area([at(a[3],b[3],.268),south,endBank,b[3]],'road')
  f.area([a[0],[-96.067,43.51,-1.06],[-98.186,42.725,-1.148],[-98.135,45.57,-1.121],edge(0,1.992)],'walk')
  f.area([edge(0,1.992),[-98.135,45.57,-1.121],[-98.405,48.932,-1.126],[-94.354,51.742,-.883],b[0]],'earth')
  f.area([b[0],[-94.354,51.742,-.883],[-88.737,56.017,-.468],[-86.117,57.353,-.237],endBank,
    ...b.slice(1).reverse()],'road')
}
