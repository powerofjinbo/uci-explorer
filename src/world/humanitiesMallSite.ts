import {courtSurface} from './highBayGrade'
import {arc,floors,gallery,porch} from './instructionalPlan'
import {porchFloor,stair} from './instructionalGallery'
import {instructionalGrid,metric} from './surveySites'
import {MallGrade} from './humanitiesMallGrade'
import {hub,mallBowls,mallGrid,mallWells,star} from './humanitiesMallPlan'
import {instructionalWalk} from './humanitiesMallWalk'
import {northernRamps} from './humanitiesMallRamp'
import {gardenGrade} from './humanitiesMallGarden'
import {ringGrade} from './humanitiesMallRing'
import {gatewayBeds,seatHeight} from './humanitiesMallGateway'
import {gatewayLawn} from './humanitiesMallLawn'
import {gatewayApproach} from './humanitiesMallApproach'
import {grove,groveSeat} from './humanitiesMallGrovePlan'
import {gatewaySouth} from './humanitiesMallSouth'
import {delivery} from './humanitiesMallBay'

export const mallGrade=new MallGrade()
instructionalWalk(mallGrade)
northernRamps(mallGrade)
gardenGrade(mallGrade)
ringGrade(mallGrade)
delivery(mallGrade)
gatewayLawn(mallGrade)
gatewayApproach(mallGrade)
gatewaySouth(mallGrade)
grove(mallGrade)
const surface=courtSurface(mallGrade,mallGrid,166)
export const underHumanitiesMall=surface.under

const surrounds=[...mallWells,...mallBowls,...gatewayBeds]
function planter(u:number,v:number){
  if(v<1||v>87||u< -51||u>33)return
  if(v>71){
    const a=Math.abs(u-star.u),b=Math.abs(v-star.v)
    // The masonry is the outline of the union of two rotated squares.
    const d=Math.min(Math.max(a,b),(a+b)/Math.SQRT2)
    if(d<star.outer)return d<star.inner?star.soil:star.top
  }
  for(const c of surrounds){
    const d=(u-c.u)**2+(v-c.v)**2
    if(d<c.outer*c.outer)return d<c.inner*c.inner?c.soil:c.top
  }
}

const turn=(mallGrid.angle-instructionalGrid.angle)*180/Math.PI
function raised(u:number,v:number,previous:number){
  const x=u-hub[0],z=v-hub[1],r=Math.hypot(x,z)
  if(r<stair.inner||r>porch.back)return
  const t=Math.atan2(z,x)*180/Math.PI+turn
  if(t>=stair.head&&t<=stair.foot&&r<=stair.outer){
    const n=Math.min(stair.n,Math.floor((stair.foot-t)*stair.n/(stair.foot-stair.head))+1)
    return porchFloor+n*(floors[0]-porchFloor)/stair.n
  }
  if(t>=stair.head-2.3&&t<=stair.head&&r<=arc.plaza)return floors[0]
  if(t>=gallery.from&&t<=gallery.to&&r>=arc.plaza&&previous>floors[0]-.63)return floors[0]
}

export function humanitiesMallLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(x< -251||x> -13||z< -349||z> -165)return
  const [a,b]=metric(mallGrid,x,z)
  // Round off the inverse rotations before the two-metre cell lookup.
  const u=Math.round(a*1e9)*1e-9,v=Math.round(b*1e9)*1e-9
  if(previous!==undefined&&u>=8&&u<=35&&v>=42&&v<=68){
    const h=raised(u,v,previous)
    if(h!==undefined&&h<=ceiling&&Math.abs(h-previous)<.64)return h
  }
  const y=planter(u,v)??seatHeight(u,v)??groveSeat(u,v)??mallGrade.level(u,v)
  if(y!==undefined&&y<=ceiling)return y
}
