import {CourtGrade,courtSurface} from './highBayGrade'
import {contemporaryGrid,metric} from './surveySites'
import {bridge,floorY,house,southBlock,stairWell} from './trevorTheatrePlan'
import {forecourtBeds,galleryEntry} from './trevorCourtEntry'
import {galleryLevel,galleryObstacle} from './trevorCourtClimbs'
import {galleryLawn,lawnBeds} from './trevorCourtLawn'
import {dock723,house723,production,productionGrid,rearGarden} from './trevorCourtStudio'
import {driveBeds,productionDock} from './trevorCourtDock'
import {ivyBed,laneLimit,productionLane} from './trevorCourtMesa'
import {arts,grid,mix,type Bed} from './trevorCourtPlan'
import {crossing,backBeds} from './trevorCourtLane'
import {alleyBeds,equipment,theatreEntry} from './trevorCourtEast'
import {theatreSouth,southBeds} from './trevorCourtSouth'

export const galleryBeds:Bed[]=[...forecourtBeds,...lawnBeds]
export const productionBeds:Bed[]=[...driveBeds,ivyBed]
export const studioGrade=new CourtGrade()
rearGarden(studioGrade)
productionDock(studioGrade)
productionLane(studioGrade)
const productionSurface=courtSurface(studioGrade,productionGrid,95)
export const trevorCourtBeds:Bed[]=[...backBeds,...alleyBeds,...southBeds,
  ...productionBeds.map(b=>({...b,ring:b.ring.map(([u,v])=>production(u,v))})),
  ...galleryBeds.map(b=>({...b,ring:b.ring.map(([u,v])=>arts(u,v))}))]
export const gardenGrade=new CourtGrade()
galleryEntry(gardenGrade)
galleryLawn(gardenGrade)
const gallerySurface=courtSurface(gardenGrade,contemporaryGrid,115)
export const theatreField=new CourtGrade()
crossing(theatreField)
theatreEntry(theatreField)
theatreSouth(theatreField)
const pavement=courtSurface(theatreField,grid,120)
export const underTrevorCourt=(x:number,z:number,raw:number)=>
  productionSurface.under(x,z,gallerySurface.under(x,z,pavement.under(x,z,raw)))
const near=(x:number,z:number)=>Math.abs(x-grid.x)<120&&Math.abs(z-grid.z)<120

// Map the short exposed stair to the upper grate. With no previous
// elevation a visitor on the south path should remain below the bridge.
export function trevorCourtLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const p=metric(grid,x,z)
  const u=Math.round(p[0]*1e9)/1e9,v=Math.round(p[1]*1e9)/1e9
  if(u>=house.e&&u<house.e+1.86&&v>=house.s&&v<=bridge.walk){
    const k=1+Math.floor((u-house.e)/.31)
    const y=mix(bridge.y,floorY,k/7)
    if(y<=ceiling)return y
  }
  if(u>=southBlock.e&&u<house.e&&v>=house.s&&v<=bridge.s&&
     (v<=bridge.walk||u<=bridge.e)&&previous!==undefined&&previous>-.63&&ceiling>=bridge.y)return bridge.y
  if(u>=24.75&&u<30.84&&v>stairWell.v&&v<-3.81){
    const y=mix(-1.09,2.45,(1+Math.floor((u-24.75)/.29))/21)
    if(y<=ceiling)return y
  }
  const [a,b]=metric(contemporaryGrid,x,z)
  const l=Math.round(a*1e9)/1e9,h=Math.round(b*1e9)/1e9
  return galleryLevel(l,h,previous,ceiling)??theatreField.level(u,v)??gardenGrade.level(l,h)??productionSurface.level(x,z)
}

export function trevorCourtObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  if(galleryObstacle(...metric(contemporaryGrid,x,z),y,r))return true
  if(y< -3.32&&x< -245&&z< -357){
    const [a,b]=metric(productionGrid,x,z)
    if(b>5-r&&b<15.139+r&&Math.abs(a-laneLimit+.05)<.059+r)return true
    if(Math.abs(b-dock723.s)<r&&a>dock723.w-r&&a<house723.w+r)return true
    if(b> -1.69-r&&b< -1.69+r&&a> -27.29-r&&a< -25.13+r)return true
  }
  const [u,v]=metric(grid,x,z)
  const box=(a:number,b:number,c:number,d:number)=>u>a-r&&u<b+r&&v>c-r&&v<d+r
  if(box(equipment.w,equipment.e,equipment.n,equipment.s)||
     box(equipment.e,equipment.corner,equipment.cap,equipment.s))return true
  if(y>-.65){
    return box(bridge.e-.2,bridge.e,bridge.walk,bridge.s)||
      box(southBlock.e,bridge.e,bridge.s-.2,bridge.s)||
      box(bridge.e,house.e+1.86,bridge.walk-.07,bridge.walk)
  }
  return box(bridge.e-.2,bridge.e,bridge.walk,bridge.s)||
    box(bridge.e-.2,house.e,house.s,bridge.walk)&&u<house.e-r
}
