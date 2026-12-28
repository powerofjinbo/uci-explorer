import {courtSurface} from './highBayGrade'
import {brandywineGrid,metric,pivot,type XY} from './surveySites'
import {besideSeat,gardenExit,gardenPavers,gardenStair,grating,railRuns} from './brandywineGardenPlan'
import {filterOutline,stairEdge} from './brandywineCascade'
import {commonsStairs,onEastStair} from './brandywineApproach'
import {lowerGrade,shortFlight,southPlanter,stepLine} from './brandywineForecourt'
import {
  brow,diningFloor,eastCut,eastPorch,flightY,flights,gardenBack,gardenEast,gardenFront,gardenY,hallCos,hallDoor,hallSin,
  lowerWalls,marketDoor,outerLine,pierEnd,pillars,podiumTurn,
  shopA,shopB,slab,stairLeft,stairRight,terrace,upperRooms,wellEdge,wells,westLanding,
} from './brandywinePlan'

export const diningGrid=pivot(brandywineGrid,0,0,podiumTurn)
const surface=courtSurface(lowerGrade,diningGrid,69)
const near=(x:number,z:number)=>Math.abs(x-brandywineGrid.x)<61&&Math.abs(z-brandywineGrid.z)<62
const inside=(a:number,b:number,path:XY[])=>{
  let active=false
  for(let i=0,j=path.length-1;i<path.length;j=i++) {
    const [x,z]=path[i],[u,v]=path[j]
    if((z>b)!==(v>b)&&a<(u-x)*(b-z)/(v-z)+x)active=!active
  }
  return active
}
function edge(a:number,b:number,p:XY,q:XY,r:number) {
  const x=q[0]-p[0],z=q[1]-p[1],dx=a-p[0],dz=b-p[1]
  const t=Math.max(0,Math.min(1,(x*dx+z*dz)/(x*x+z*z)))
  return (dx-x*t)**2+(dz-z*t)**2<r*r
}
function fencing(a:number,b:number,r:number,ring:XY[]) {
  for(let i=0;i<ring.length;i++)if(edge(a,b,ring[i],ring[(i+1)%ring.length],r))return true
  return false
}
const stairA=flights[0].a
function stairs(a:number,b:number) {
  return a>=stairA&&a<westLanding&&b>=stairLeft&&b<=stairRight
}
function upper(a:number,b:number) {
  if(b>=gardenStair.start&&a<=gardenEast+.00001){
    if(a>=grating.x&&a<=grating.end&&b>=grating.z&&b<=grating.front)return grating.h
    const walk=gardenPavers.level(a,b)
    if(walk!==undefined)return walk
  }
  if(a>=brow&&a<=gardenEast&&b>=gardenBack(a)&&b<=gardenFront(a))return gardenY(a)
  if(inside(a,b,slab))return terrace
}
// Resolve a position underneath the cantilever from the previous eye level.
// A fresh visit without a previous floor stays on the approach if present.
export function brandywineLevel(x:number,z:number,previous?:number,ceiling=Infinity) {
  if(!near(x,z))return
  const [a,b]=metric(diningGrid,x,z)
  if(stairs(a,b)) {
    const y=flightY(a)
    if(y<=ceiling)return y
    return
  }
  const ground=lowerGrade.level(a,b)
  const h=upper(a,b)
  if(h!==undefined&&h<=ceiling) {
    if(previous!==undefined&&previous>=h-.53)return h
    if(ground===undefined&&previous===undefined&&inside(a,b,lowerWalls))return h
  }
  if(ground!==undefined&&ground<=ceiling)return ground
  if(inside(a,b,lowerWalls)&&diningFloor<=ceiling)return diningFloor
}
export function underBrandywine(x:number,z:number,raw:number) {
  if(!near(x,z))return raw
  const [a,b]=metric(diningGrid,x,z)
  const h=surface.under(x,z,raw)
  return inside(a,b,lowerWalls)?Math.min(h,diningFloor-.143):h
}

function foyer(a:number,b:number,r:number) {
  const dx=a-shopA[0],dz=b-shopA[1],cx=shopB[0]-shopA[0],cz=shopB[1]-shopA[1]
  const length=Math.hypot(cx,cz),t=(dx*cx+dz*cz)/length,d=(dx*cz-dz*cx)/length
  if(d> -r-.071&&d<1.798-r&&Math.abs(t-marketDoor+.461)<.43-r*.773)return true
  const u=a-pierEnd[0],v=b-pierEnd[1],depth=u*hallSin-v*hallCos
  return depth> -r-.072&&depth<2.453-r&&Math.abs(u*hallCos+v*hallSin-hallDoor+.457)<.437-r*.762
}
export function brandywineObstacle(x:number,z:number,y:number,r=.24) {
  if(!near(x,z))return false
  const [a,b]=metric(diningGrid,x,z)
  if(a>=stairA-.334-r&&a<westLanding+.235+r) {
    if(Math.abs(b-stairLeft-.087)<.061+r||Math.abs(b-stairRight+.087)<.061+r)return true
    if(a<westLanding&&b<stairLeft&&b>(a<-35.421?-7.12:-8.127)-r)return true
  }
  if(a>shortFlight.left-r&&a<shortFlight.right+r&&b>stepLine(a)-.42-r&&b<stepLine(a)+shortFlight.run+.39+r&&
    (Math.abs(a-shortFlight.left-.081)<.064+r||Math.abs(a-shortFlight.right+.081)<.064+r))return true
  for(const f of commonsStairs){
    if(a<f.a-r-.342||a>f.end+r+.342)continue
    for(const v of [f.north+.087,f.south-.087])if(Math.abs(b-v)<r+.042)return true
  }
  if(b<stairEdge+r+.084&&a>eastCut[0]-r-.09&&a<35.3+r&&b> -12.64-r&&
     (inside(a,b,filterOutline)||fencing(a,b,r+.079,filterOutline)))return true
  if(stairs(a,b)||onEastStair(a,b))return false
  if(a>=eastCut[0]&&a<commonsStairs[0].a&&b>stairEdge+r&&b<eastPorch[1]-r&&y>terrace-.33)return false
  const planter=southPlanter
  if(y<13.88&&a>planter.start-r&&a<planter.end+r&&b>planter.back-r&&b<planter.edge+r)return true
  // The landscaped ramp meets the exterior walk through a break in
  // the perimeter wall. Test both sides of the joint before the walls.
  if(a>=gardenEast-1.34&&a<gardenEast+r+.09&&b>gardenExit.start+r&&b<gardenExit.end-r&&
    y>gardenY(gardenEast)-.46)return false
  const top=upper(a,b)
  if(top!==undefined&&y>top-.58) {
    for(const p of upperRooms)if(inside(a,b,p)||fencing(a,b,r,p))return true
    for(const [x,z] of pillars)if((a-x)**2+(b-z)**2<(r+.3)**2)return true
    for(const [x,z] of wells)if((a-x)**2+(b-z)**2<(r+wellEdge+.042)**2)return true
    if(b>18.7) {
      const {left,right,start,last}=gardenStair
      if(b>start-.38-r&&b<last+.385+r&&(Math.abs(a-left-.086)<r+.04||Math.abs(a-right+.086)<r+.04))return true
      for(const rail of railRuns)for(let i=1;i<rail.length;i++)if(edge(a,b,rail[i-1],rail[i],r+.039))return true
      if(besideSeat(a,b,r))return true
      if(a>=grating.x-.181-r&&a<=grating.end+r&&b>=grating.z-.186-r&&b<=grating.front+.218+r)return true
    }
    // Keep the landing and the transverse stair clear of the curb.
    const flight=a<westLanding+1.336&&b>=stairLeft&&b<=stairRight
    const passage=a>eastCut[0]-1.137&&b>stairEdge&&b<eastPorch[1]
    if(!flight&&!passage&&fencing(a,b,r+.397,outerLine))return true
    return false
  }
  if(foyer(a,b,r))return false
  return inside(a,b,lowerWalls)||fencing(a,b,r,lowerWalls)
}
