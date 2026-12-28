import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {includes} from './plazaSite'
import {metric,naturalGrid,type XY} from './surveySites'
import {annexEdge,annexStairPlan,annexV,arcEnd,arcStart,bearing,blade,court,curtainAngles,
  doorAngle,drum,entryStation,ground,halfRise,headerPosts,hub,jambPier,landingAngle,landingR,landingTable,
  levels,lobbyColumns,lobbyFloors,northEast,polar,riser,runs,serviceBay,serviceDepth,stair,stairLane,
  stepBackAngle,storefront,storey,terrace,west} from './naturalPlan'

export const naturalPads=new CourtGrade()
const area=naturalPads
const deg=180/Math.PI
const len=(u:number,v:number)=>Math.hypot(u-hub[0],v-hub[1])
const flat=()=>ground

// Grade only the covered thresholds and the stair bases. The radial
// breaks end at the glass awning. The free-standing plaza stays outside.
export const entranceRadii=[drum,9.928,10.023,11.491,12.925,13.065]
export function thresholdPoint(r:number,t:number):XY {
  const [u,v]=polar(r,t)
  // The face of the office wing is slightly oblique to the end mullion.
  return t===arcStart?[u,northEast(u)]:[u,v]
}
const apronY=profile([[drum,ground],[10.023,ground],[11.491,11.697],[12.925,11.678],[13.065,11.676]])
function landingY(x:number,z:number){
  const t=bearing(x,z)
  return ground+(apronY(len(x,z))-ground)*Math.max(0,Math.min(1,(t-curtainAngles[9])/10.53))
}
area.polygon(lobbyFloors[0],flat,'step')
function rings(ts:number[],rs:number[]){
  for(let k=1;k<rs.length;k++)for(let i=1;i<ts.length;i++){
    const a=rs[k-1],b=rs[k],l=ts[i-1],r=ts[i]
    const pts=[thresholdPoint(a,l),thresholdPoint(b,l),thresholdPoint(b,r),thresholdPoint(a,r)]
    area.polygon(pts,landingY,b-a<.19?'road':'stone')
    if(i===1)area.skirt(pts.slice(0,2),landingY,.317)
    if(i===ts.length-1)area.skirt(pts.slice(2),landingY,.317)
    if(k===rs.length-1&&(rs.at(-1)!>14||i<=9))area.skirt(pts.slice(1,3),landingY,.317)
  }
}
rings(curtainAngles,entranceRadii)
rings(curtainAngles.slice(9),[13.065,14.894,16.085])

// The service entrance under the folded glass is 4 cm higher at the
// glazing, tapering to the surveyed paving at the edge of the canopy.
export const courtUs=Array.from({length:11},(_,k)=>5.31+1.3*k)
area.pad(courtUs,[court-.62,court,7.22,8.56],(_,z)=>11.752-.0109*(z-5.40),'walk',.342)
area.pad([west,west+serviceDepth],[serviceBay[0],-9.93,-7.4,-4.06,serviceBay[1]],
  (_,v)=>11.714+.0058*(v+5.51),'walk',.41)
const {l,r,mid,near,far}=annexStairPlan
const side=[18.82,l,mid,r]
area.run(side,()=>annexV,annexEdge,flat,'walk',false,.31)
for(const x of [side[0],side[3]])area.skirt([[x,annexV],[x,annexEdge(x)]],flat,.31)
const padSurface=courtSurface(area,naturalGrid,56)
export const underNaturalTwo=padSurface.under
const within=(x:number,z:number)=>Math.abs(x-naturalGrid.x)<56&&Math.abs(z-naturalGrid.z)<56

function tread(start:number,end:number,t:number){
  return riser*(1+Math.min(runs-1,Math.max(0,Math.floor(runs*(t-start)/(end-start)))))
}
const {start,step,edge,spring,far:turn,end,split,outer,inner}=stair
// Return each repeating profile as an offset above the start of a
// flight. Select the highest legal repetition below the walker ceiling.
function annexOffset(u:number,v:number){
  if(u<l||u>r||v<annexV||v>annexEdge(u))return
  if(v<=near)return 0
  if(v>=far)return halfRise
  if(u<=mid-.1)return tread(near,far,v)
  if(u>=mid+.1&&u<=r-.02)return halfRise+tread(far,near,v)
}
function towerOffset(q:number,t:number){
  if(t<end||t>start||q<drum-.042||q>outer)return
  if(t<=turn)return q>=inner?halfRise:undefined
  if(t>=spring){
    if(q<=split||t<=step&&t>=edge||t<edge&&q<=stairLane)return 0
    return
  }
  if(q>=inner&&q<=split-.07)return tread(spring,turn,t)
  if(q>=split+.07&&q<=stairLane)return halfRise+tread(turn,spring,t)
}
export function naturalTwoLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!within(x,z))return
  const [u,v]=metric(naturalGrid,x,z)
  const limit=Math.min(ceiling,(previous??ground)+.233)
  let level=area.level(u,v)
  if(level!==undefined&&level>limit+1e-5)level=undefined
  const pick=(y:number)=>{
    if(y<=limit+1e-5&&(level===undefined||y>level))level=y
  }
  let offset:number|undefined
  if(v>=annexV)offset=annexOffset(u,v)
  if(u>10&&v<2){
    const q=len(u,v),t=bearing(u,v)
    if(q<18.1){
      offset=towerOffset(q,t)
      if(limit>levels[1]-.01&&q<=drum+.05){
        for(let i=1;i<4;i++)if(includes(lobbyFloors[i],u,v))pick(levels[i])
        if(q>=storefront&&t<=arcStart&&t>=arcEnd)pick(terrace)
      }
    }
  }
  if(offset!==undefined)for(let i=0;i<(offset===0?5:4);i++)pick(levels[i]+offset)
  return level
}

function stairIndex(y:number){return Math.max(0,Math.min(4,Math.round((y-ground)/storey)))}
const nearSegment=(u:number,v:number,a:XY,b:XY,d:number)=>{
  const x=b[0]-a[0],z=b[1]-a[1],f=Math.min(1,Math.max(0,((u-a[0])*x+(v-a[1])*z)/(x*x+z*z)))
  return Math.hypot(u-a[0]-f*x,v-a[1]-f*z)<d
}

export function naturalTwoObstacle(x:number,z:number,y:number,radius=.24){
  if(!within(x,z)||y<ground-1.25||y>terrace+1.28)return false
  const [u,v]=metric(naturalGrid,x,z)
  const close=(a:number,b:number,d:number)=>Math.hypot(u-a,v-b)<radius+d
  const rail=(dist:number)=>Math.abs(dist)<radius+.036
  if(u>l-1&&u<r+1&&v>annexV-.69&&v<35.9){
    if(close(l+.24,annexEdge(l)-.3,.276)||close(r-.26,annexEdge(r)-.3,.276)||
       close(l+.24,annexV+2.02,.271))return true
    if(v>near-radius&&v<far+radius&&rail(u-mid))return true
    if(v>near+.26&&v<far&&(rail(u-l-.05)||rail(u-r+.08)))return true
    if(y>ground+.36){
      if(rail(u-l-.05)&&v<annexEdge(l)+radius)return true
      if(rail(v-annexEdge(u)+.06))return true
      if(y>terrace-.5&&rail(v-near)&&u<mid+radius)return true
    }
    return false
  }
  if(u<10||v>2.5)return false
  const q=len(u,v)
  if(q>17.89)return false
  const t=bearing(u,v),arcDist=(a:number)=>Math.abs(t-a)*q/deg
  if(lobbyColumns.some(([a,b])=>close(a,b,.256)))return true
  if(y<ground+1.9&&nearSegment(u,v,...lobbyColumns,.096+radius))return true
  if(y<levels[2]&&close(...jambPier,.25)||headerPosts.some(([a,b])=>close(a,b,.323)))return true
  if(y<ground+1&&close(...entryStation,.128))return true
  // Operable doors occupy two lights. The handles and jambs reduce
  // the swept clear width of the open pair to about 1.3 m.
  const floor=stairIndex(y)
  if(floor===3&&close(...landingTable,.562))return true
  if(t<arcStart+2&&t>arcEnd-2){
    if(floor===4&&Math.abs(q-storefront)<radius+.09)return true
    if(Math.abs(q-drum)<radius+.921){
      const key=arcDist(floor===0?doorAngle:landingAngle)
      if(key<1.162&&floor<4&&q>drum-.174&&q<drum+.836&&key>.659-radius)return true
      if(rail(q-drum)&&key>.754-radius)return true
    }
    if(floor===1&&t>=stepBackAngle&&rail(q-landingR))return true
    if(floor===1&&q>=landingR-radius&&q<=drum+radius&&rail(arcDist(stepBackAngle)))return true
  }
  if(t<edge+.7&&t> -77&&q>blade[0]-radius&&q<blade[1]+radius)return true
  if(t<start+3&&t>end-3&&q<outer+radius+.3){
    if(t<=spring+.22&&t>turn-.22&&rail(q-split))return true
    if(t<=spring&&t>=end&&rail(q-inner-.06))return true
    if(q>=inner-radius&&t<=turn&&(rail(q-outer+.07)||rail(arcDist(end))))return true
    if(y>ground+.65){
      if(t>step&&t<=start+.5&&rail(q-split+.07))return true
      if(q>drum&&q<split&&rail(arcDist(start)))return true
      if(t>edge&&t<step&&rail(q-outer+.07))return true
      if(q>=split&&q<outer&&rail(arcDist(step)))return true
    }
  }
  return false
}
