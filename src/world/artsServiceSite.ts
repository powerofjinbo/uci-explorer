import {arcade,flightHead,flightRun,floors,halfLanding,landing,landings,northDoor,planes,risers,slot,tower,washroom,wellFloor,westDoor,yard,yardPad} from './artTechnologyPlan'
import {platform,south} from './gillespiePlan'
import {courtSurface,profile} from './highBayGrade'
import {laneGrade} from './artsServiceGrade'
import {artStudioGrid,artTechnologyGrid,gillespieGrid,metric} from './surveySites'

const surface=courtSurface(laneGrade,artStudioGrid,105)
export const underArtsService=surface.under
const near=(x:number,z:number)=>Math.abs(x-artStudioGrid.x)<105&&Math.abs(z-artStudioGrid.z)<105
const sill=profile(arcade.bays.map(([u,v],i)=>[(u+v)/2,arcade.floor[i]]))
const fall=(x:number,a:number,b:number,y:number,edge:number)=>y+(edge-y)*(x-a)/(b-a)
const centre=(slot.west+slot.eastBlock)/2
const upper=[halfLanding,floors[1],floors[2]]
const outer=[wellFloor.rear,...landings]
function pad(u:number,v:number){
  const {west,edge,rear,rise:[a,b],fold}=wellFloor
  const r=(u-slot.west)/(slot.eastBlock-slot.west)
  if(v>=fold)return fall(v,fold,tower.south-.01,rear,edge)
  return rear+(west-rear)*Math.max(0,1-r-Math.max(0,(v-a)/(b-a)))
}
// Each landing is also the final tread of a flight. The wall-side rail
// continues over the full flight. At each turn retain the nearer deck.
function stair(u:number,v:number,previous:number|undefined,ceiling:number){
  if(u<slot.west||u>slot.eastBlock||v<slot.back||v>landing.front)return
  const west=u<centre,inside=v<flightHead,outside=v>=landing.back
  const k=Math.max(0,Math.floor(1e-8+(v-flightHead)/flightRun))
  let best:number|undefined
  const consider=(h:number)=>{
    if(h>ceiling)return
    if(previous===undefined){
      if(best===undefined||best>h)best=h
    }else if(h<previous+.58&&(best===undefined||Math.abs(h-previous)<Math.abs(best-previous)))best=h
  }
  if(v<tower.south&&(!west||inside||k>=risers[0]-1))consider(pad(u,v))
  for(let i=0;i<3;i++){
    if(inside)consider(upper[i])
    else if(outside){if(i)consider(outer[i])}
    else if(west&&k<risers[2*i]-1)consider(upper[i]-(upper[i]-outer[i])*(k+1)/risers[2*i])
    else if(!west&&i<2)consider(upper[i]+(outer[i+1]-upper[i])*(k+1)/risers[2*i+1])
  }
  return best
}

export function artsServiceLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [u,v]=metric(artTechnologyGrid,x,z)
  if(u>=-31.2&&u<=34.5&&v>=-7.25&&v<=10.4){
    const h=stair(u,v,previous,ceiling)
    if(h!==undefined&&!(v>tower.south&&previous===undefined))return h
    if(u>=westDoor.back-1.7&&u<=westDoor.back&&v>=westDoor.a&&v<tower.north)return fall(u,westDoor.back,planes.westBlock-.02,westDoor.floor,westDoor.edge)
    if(u>=northDoor.a&&u<=northDoor.b&&v<=northDoor.back&&v>=planes.northBlock-.02)return fall(v,northDoor.back,planes.northBlock-.02,northDoor.floor,northDoor.edge)
    if(u>=washroom.a&&u<=washroom.b&&v>=washroom.back&&v<=planes.southBlock+.02)return fall(v,washroom.back,planes.southBlock+.02,washroom.floor,washroom.edge)
    if(u>=arcade.bays[0][0]&&u<=planes.southEast&&v>=arcade.back&&v<=planes.southBlock+.03)return fall(v,arcade.back,planes.southBlock+.03,sill(u),sill(u)-.025)
    if(u>yard.west&&v>planes.lowSouth&&u<yard.east&&v<yard.south)return yardPad(v)
  }
  return surface.level(x,z)
}

export function artsServiceObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [a,b]=metric(gillespieGrid,x,z)
  if(a>platform.a-r&&a<platform.b+r&&b>south-r&&b<platform.front+r&&y<platform.top)return true
  const [u,v]=metric(artTechnologyGrid,x,z)
  if(u>slot.west-r&&u<slot.eastBlock+r&&v>slot.back-r&&v<landing.front+r){
    if(v>flightHead-r&&v<landing.back+r&&Math.abs(u-centre)<r+.098)return true
    if(v<=flightHead&&v>flightHead-r&&y>10.7&&u>centre-r)return true
    if(y>2.1&&v>tower.south-r&&(v>landing.front-.055-r||u<landing.west+.04+r||u>landing.east-.04-r))return true
  }
  const [p,q]=metric(artStudioGrid,x,z)
  return p> -55.25-r&&p<21.62+r&&Math.abs(q+77.61)<.1+r
}
