// Production Studio 723. This frame follows the long hall rather than
// the oblique street wall or the curb, which curves around the drive.
import {axis,cohenTheatreGrid,contemporaryGrid,metric,plan,type XY} from './surveySites'
import {planter} from './cohenTheatreSite'
import {profile,type CourtGrade} from './highBayGrade'
import {atU,atV,cuts,gardenUV,grid,ribbon,vertex} from './trevorCourtPlan'
import {backWalk,fourthU,gardenY,laneU} from './trevorCourtLawn'
import {edgeGrade,gardenJoin} from './trevorCourtLane'

export const productionGrid=axis(-280.57,-420,1.1016)
export const production=(x:number,z:number)=>metric(grid,...plan(productionGrid,x,z))
export const cohenPoint=(u:number,v:number)=>metric(productionGrid,...plan(cohenTheatreGrid,u,v))
export const cohenU=(u:number,v:number)=>metric(cohenTheatreGrid,...plan(productionGrid,u,v))[0]
export const fromGallery=(u:number,v:number)=>metric(productionGrid,...plan(contemporaryGrid,u,v))
const fromTheatre=(x:number,z:number)=>metric(productionGrid,...plan(grid,x,z))
export const house723={w:-17.72,e:17.66,n:-13.39,s:-.81}
export const annex723={w:9.33,e:21.51,n:1.55,s:13.96}
export const dock723={w:-24.6,n:-10.6,s:-.80,y:-3.53}
export const streetV=(u:number)=>10.802+.15362*u
export const gardenWest=fromGallery(fourthU(backWalk),backWalk)
export const gardenEast=fromGallery(laneU(backWalk),backWalk)
export const serviceEast=fromTheatre(-35.00612,gardenJoin)
export const serviceWest=fromTheatre(-35.00612,-12.84813)
export const gardenBorder=(x:number)=>atU(gardenWest,gardenEast,x)
export const serviceBorder=(z:number)=>atV(gardenEast,serviceEast,z)
export const serviceZ=(x:number)=>atU(serviceEast,serviceWest,x)
export const planterRing=planter.path.map(([u,v])=>cohenPoint(u,v))
export const plantingEdge=(u:number)=>atU(planterRing[0],planterRing[1],u)
export const landingEdge:XY[]=[
  [-22.6,.2],[-21.76,8.2],[-21.6,10.1],[-21.45,11.28],
  [-21.22,13.7],[-21.02,14.87],[-20.87,17.38],
].map(([u,v])=>cohenPoint(u,v))
export const rightEdge=profile(landingEdge.map(([x,z])=>[z,x]))
export const forecourt=cohenPoint(-20.65,.2)
export const wallX=(v:number)=>atV(serviceWest,forecourt,v)

// The face nearest the lawn is uninterrupted. Extend the narrow strip
// of paving around its eastern return, keeping the real corners at both
// ends of the crosswalk rather than snapping them to a common heading.
export function backGrade(x:number){
  const [u]=gardenUV(...production(x,gardenBorder(x)))
  return gardenY(u,backWalk)
}
export const rearLine=profile([
  [gardenWest[0],-3.66],[-28,-3.52],[-26,-3.49],[-24,-3.65],[-22,-3.552],
  [-20,-3.534],[-17.72,-3.55],[-14,-3.56],[-8,-3.52],[0,-3.55],[6,-3.53],
  [12,-3.57],[16,-3.58],[17.66,-3.59],[18.62,edgeGrade(production(serviceBorder(house723.n),house723.n)[0])],
])
const returnX=fromGallery(24.59,backWalk)[0]
export function rearGarden(f:CourtGrade){
  const n=house723.n
  const us=cuts(...[-15.37,-14,-9,-6,0,5,10,15,20,24].map(u=>fromGallery(u,backWalk)[0]),
    gardenWest[0],-28,-26,-24,-22,-20,-17.72,-14,-8,0,6,12,16,returnX)
  for(const [i,x] of us.entries()){
    if(!i)continue
    ribbon(f,[us[i-1],x].map(u=>[
      vertex([u,gardenBorder(u)],backGrade(u)),vertex([u,n],rearLine(u)),
    ]),x<=fromGallery(-15.37,backWalk)[0]?'earth':'road')
  }
  ribbon(f,[returnX,house723.e,gardenEast[0]].map(u=>{
    const l=u===gardenEast[0]?serviceBorder(n):u
    return [vertex([u,gardenBorder(u)],backGrade(u)),vertex([l,n],rearLine(l))]
  }))
}

// Back of the measured Mesa Road curb. The asphalt belongs to the road
// network, except for the recessed loading drive cutting across the walk.
export const mesa:XY[]=[
  [-32.24,7.31],[-30.15,8.37],[-28.5,9.12],[-26.9,9.81],[-24,10.91],
  [-21,11.93],[-19,12.49],[-17.72,12.83],[-16,13.29],[-15,13.54],[-12,14.19],
  [-9,14.82],[-6,15.36],[-3,15.86],[0,16.36],[3,16.87],[6,17.38],
  [9,17.89],[12,18.40],[15,18.91],[18,19.42],[21,19.93],[24,20.44],[27,20.95],[30,21.46],[33,22.03],[36,22.61],[39,23.16],[42,23.72],
]
export const mesaV=profile(mesa)
export const curbY=profile([
  [-32.24,-3.802],[-30.15,-3.858],[-28.5,-3.89],[-26.9,-3.929],[-24,-3.97],[-21,-4.01],
  [-19,-4.022],[-17.72,-4.027],[-16,-4.017],[-15,-4.027],[-12,-4.045],[-9,-4.103],
  [-6,-4.18],[-3,-4.185],[0,-4.21],[3,-4.217],[6,-4.238],[9,-4.32],
  [12,-4.353],[15,-4.365],[18,-4.391],[21,-4.414],[24,-4.467],[27,-4.49],[30,-4.544],[33,-4.598],[36,-4.635],[39,-4.669],[42,-4.718],
])
