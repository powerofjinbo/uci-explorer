import type {Bridge,Path,Tree} from './campus'
import {registerTrees} from './registeredTrees'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {axis,metric,outlineAt,type XY} from './surveySites'
import {flight,nearFlightRail,type Flight} from './studentHealthSite'

// The bridge centre line is about a metre south of the map trace at
// the CE6 end. Use the old west endpoint as a stable survey origin.
export const dceBridgeID=1196280279
export const dceGrid=axis(670.58,93.79,0)
export const dceRadius=1.748,westLip=2.046,eastLip=43.852
export const dceCenter=(x:number)=>1.108-.01553*x
export const dceSoffit=.298
// The top chord bows more sharply than the walking surface. Use the
// measured end falls rather than extending either central parabola.
const chord=(x:number)=>15.16359+.157266*x-.00340852*x*x
export const dceProfile=profile([
  [westLip,14.479],[4,14.609],[6,14.742],[10,14.975],[14,15.158],
  [18,15.287],[22,15.34],[24,15.339],[28,15.268],[32,15.138],
  [36,14.986],[40,14.808],[eastLip,14.628],
])
export const dceStations=Array.from({length:17},(_,i)=>{
  const x=westLip+i*(eastLip-westLip)/16,h=dceProfile(x)
  return {x,h,center:dceCenter(x),top:Math.max(chord(x),h+1.114)}
})
const lengthScale=Math.hypot(1,.01553)
export function surveyedDCE(path:Path):Bridge{
  const first=dceStations[0],last=dceStations[dceStations.length-1]
  path.p=outlineAt(dceGrid,[[last.x,last.center],[first.x,first.center]])
  path.w=dceRadius*2
  const ys=profile(dceStations.map(s=>[s.x,s.h]))
  return {...path,len:(eastLip-westLip)*lengthScale,height:at=>ys(eastLip-at/lengthScale)}
}

export const span=new CourtGrade(),approach=new CourtGrade()
// West landing, steps and two ramps with a sloping turn at the north.
// No terrain cut or broad collision block below the elevated portions.
const landingLow=12.168,landingHigh=14.46,topV=2.822
export const westStair:Flight={
  x:.388,z:7.132,angle:-Math.PI/2,steps:16,run:7.132-topV,half:1.523,low:landingLow,high:landingHigh,
}
const turn=-8.004,returnV=10.918
const highRun=profile([[turn,13.933],[-.898,landingHigh]])
const lowRun=profile([[turn,13.668],[.239,12.976],[1.768,12.901],[returnV,12.168]])
const crossRun=profile([[-2.367,13.668],[.075,13.933]])
const westDeck=profile([[.075,landingHigh],[westLip,14.479]])
span.pad([-1.479,.075,westLip],[-.898,topV],westDeck,'walk',.205)
span.pad([.075,westLip],[turn,-.898],(_,z)=>highRun(z),'walk',.203)
span.pad([-4.275,-2.367,.075,westLip],[-9.978,turn],crossRun,'walk',.202)
span.pad([-4.275,-2.367],[turn,.239,1.768,returnV],(_,z)=>lowRun(z),'walk',.205)
flight(span,westStair)
approach.pad([-1.135,1.911],[7.132,returnV],()=>landingLow,'walk',.409)
// The inner edge butts against the rotated classroom apron.
approach.slab([[-4.331,returnV],[1.911,returnV],[1.911,12.37],[-4.285,12.273]],()=>landingLow,'walk',.357)

// The original path descends beside the west facade of CE1. Keep its
// steps outside that building's existing collision envelope. The treads
// are interpolated between three shelves of returns at this end.
const eastDeck=profile([[eastLip,14.628],[45.933,14.546]])
span.pad([eastLip,45.933,46.603],[-1.002,2.178],eastDeck,'walk',2.269)
export const eastStairs:Flight[]=[
  {x:44.93,z:-3.343,angle:Math.PI/2,steps:8,run:2.341,half:1.003,low:13.303,high:14.568},
  {x:44.93,z:-7.516,angle:Math.PI/2,steps:7,run:1.994,half:1.003,low:12.245,high:13.303},
  {x:44.93,z:-10.13,angle:Math.PI/2,steps:6,run:1.773,half:1.003,low:11.199,high:12.245},
]
for(const f of eastStairs)flight(approach,f)
approach.pad([43.927,45.933],[-5.522,-3.343],()=>13.303,'walk',2.189)
approach.pad([43.927,45.933],[-8.357,-7.516],()=>12.245,'walk',1.765)
approach.pad([43.927,45.933],[-11.875,-10.13],(x,z)=>11.199+Math.min(0,(z+10.13)*.168)+.079*(x-44.93),'walk',.76)
// A crossfall at the southeast lip blends into the existing sloping
// campus path. Keep the level area beside the building all the way
// through the doorway and take up the change in the last two panels.
const courtFall=profile([[2.178,14.597],[4.685,14.565],[7.341,14.338],[9.293,14.133]])
const foot=profile([[eastLip,13.652],[44.93,14.109],[45.71,14.414],[46.637,14.698]])
const eastCourt=(x:number,z:number)=>courtFall(z)
    +Math.max(0,1-(z-2.178)/2.507)*(eastDeck(x)-14.597)
    +Math.max(0,(z-4.685)/4.608)*(foot(x)-14.133)
approach.pad([eastLip,44.93,45.71,45.933,46.637],[2.178,4.685,7.341,9.293],eastCourt,'walk',2.31)

for(let j=1;j<dceStations.length;j++){
  const a=dceStations[j-1],b=dceStations[j]
  span.patch([a.x,a.h,a.center-dceRadius],[a.x,a.h,a.center+dceRadius],
    [b.x,b.h,b.center+dceRadius],[b.x,b.h,b.center-dceRadius],'walk')
}
const apron=courtSurface(approach,dceGrid,54)
export function underDCE(x:number,z:number,raw:number){
  if(z<80||z>109||x<664||x>720||x>675&&x<712)return raw
  return apron.under(x,z,raw)
}

type Guard={a:XY;b:XY;low:number;high:number}
export const dceGuards:Guard[]=[]
function guard(a:XY,b:XY,low:number,high=low){dceGuards.push({a,b,low,high})}
for(const x of [.147,1.966])guard([x,turn],[x,-.898],highRun(turn),landingHigh)
for(const x of [-4.196,-2.448]){
  const stations=[turn,.239,1.768,returnV]
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    guard([x,a],[x,b],lowRun(a),lowRun(b))
  }
}
for(const [x,b] of [[-4.196,-2.367],[-2.367,.075],[.075,1.966]]){
  guard([x,-9.898],[b,-9.898],crossRun(x),crossRun(b))
}
guard([-2.448,turn],[.147,turn],13.668,13.933)
guard([-4.196,-9.898],[-4.196,turn],13.668)
guard([1.966,-9.898],[1.966,turn],13.933)
guard([-1.385,-.821],[.147,-.821],landingHigh)
guard([-1.385,-.821],[-1.385,topV],landingHigh)
guard([1.966,-.898],[1.966,-.639],landingHigh)
for(const [a,b] of [[2.178,4.685],[4.685,7.341]])
  guard([eastLip+.082,a],[eastLip+.082,b],eastCourt(eastLip+.082,a),eastCourt(eastLip+.082,b))
for(const z of [-3.343,-7.516]){
  const y=z< -5?12.245:13.303
  for(const x of [44.026,45.834])guard([x,z],[x,z< -5?-8.357:-5.522],y)
}

export const dceBents:XY[]=[
  [-3.393,-8.941],[1.032,-8.941],[1.04,-4.869],[-3.337,-4.416],
  [-3.337,.475],[-3.337,5.21],[-3.337,9.824],[-.994,1.124],[1.654,1.049],
]
export const dcePostX=[-1.312,1.798]
export const dcePostZ=[-.792,2.749]
export function dceLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(x<665||x>719||z<81||z>108)return
  const [u,v]=metric(dceGrid,x,z)
  const y=span.level(u,v)??approach.level(u,v)
  if(y!==undefined&&y<=ceiling&&(previous===undefined||Math.abs(previous-y)<.551))return y
}
export function dceObstacle(x:number,z:number,y:number,r:number){
  if(x<664||x>719||z<80||z>108)return false
  const [u,v]=metric(dceGrid,x,z)
  if(u>westLip-r&&u<eastLip+r){
    const h=dceProfile(u),d=Math.abs(v-dceCenter(u))
    if(y>=h-.492&&y<h+1.68&&Math.abs(d-dceRadius+.041)<r+.116)return true
    if(u>westLip+.327&&u<eastLip-.364)return false
  }
  // Preserve the passage beneath the high turn of the switchback.
  // Its lower leg and the solid eastern abutment have no headroom.
  const floor=span.level(u,v)??approach.level(u,v)
  if(floor!==undefined&&y<floor-.51&&(u>=eastLip||y+2.142>floor))return true
  if(u<2.53&&y<14.32){
    for(const [a,b] of dceBents)if(Math.hypot(a-u,b-v)<r+.217&&(span.level(a,b)??0)>y+.441)return true
    if(u>1.773-r&&u<2.31+r&&Math.abs(v-1.074)<1.753+r&&y<14.134)return true
  }
  if(u>eastLip-r&&u<46.647+r&&v> -1.014-r&&v<7.33+r&&y<13.866)return true
  if(y>14&&y<18.18){
    for(const a of dcePostX)for(const b of dcePostZ)
      if(Math.abs(u-a)<r+.062&&Math.abs(v-b)<r+.062)return true
  }
  for(const f of [westStair,...eastStairs]){
    const h=f.low+(f.high-f.low)*((u-f.x)*Math.cos(f.angle)+(v-f.z)*Math.sin(f.angle))/f.run
    if(y>=h-.51&&y<h+1.14&&nearFlightRail(f,u,v,r))return true
  }
  for(const {a,b,low,high} of dceGuards){
    const dx=b[0]-a[0],dz=b[1]-a[1]
    const k=Math.max(0,Math.min(1,((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz)))
    const h=low+(high-low)*k
    if(y>=h-.478&&y<h+1.091&&Math.hypot(u-a[0]-dx*k,v-a[1]-dz*k)<r+.061)return true
  }
  return false
}

export function dceCameraHit(x:number,z:number,y:number){
  if(x<664||x>719||z<80||z>108)return false
  const [u,v]=metric(dceGrid,x,z)
  // An orbiting camera on the lower sidewalk can reach back through
  // the solid abutment, even when its height clears the road surface.
  if((u<2.62||u>43.36)&&dceObstacle(x,z,y,.216))return true
  if(u>westLip&&u<eastLip&&Math.abs(Math.abs(v-dceCenter(u))-dceRadius)<.19&&
     y>dceProfile(u)-.421&&y<Math.max(chord(u),dceProfile(u)+1.114)+.153)return true
  const floor=span.level(u,v)??approach.level(u,v)
  if(floor!==undefined&&y<floor+.138&&(u>=eastLip||y>floor-.565))return true
  if(u> -1.789&&u<2.048&&v> -1.074&&v<3.219&&y>17.59&&y<18.211)return true
  return false
}

export function dcePaths(paths:Path[]){
  const local=(...a:XY[])=>outlineAt(dceGrid,a)
  for(const p of paths){
    const [x,z]=p.p
    if(x===670.58&&z===93.79){
      if(p.k==='stairs'){
        p.p=local([.388,topV],[.388,7.132])
        p.w=3.046
      }else{
        p.p=local([.388,1.134],[1.081,-.051],[1.081,-8.947],[-3.341,-8.947],[-3.341,11.69])
        p.w=1.794
      }
    }
    if(x===670.21&&z===100.42){
      p.p=[...local([.388,7.132],[.388,11.694],[-3.341,11.69]),...p.p.slice(4)]
      p.w=1.966
    }
    if(x===714.8&&z===93.72&&!p.bridge){
      p.p=[...local([44.93,.448],[44.93,-10.13],[44.93,-11.671]),...p.p.slice(4)]
      p.w=1.887
    }
  }
  if(!paths.some(p=>p.id===-23608))
    paths.push({id:-23608,k:'walk',w:1.982,p:local([44.93,.438],[44.93,7.761],[45.824,9.438])})
}

// The earlier crown fit included the two top chords. Mask their
// returns, allow the high branches above the west end (clear to 18.51 m)
// and trim the eastern pine to the north rail. The apparent stem on
// the east court is a continuous flat CE1 roof at 31.03 m.
export function dceTrees(trees:Tree[]){
  registerTrees(trees,dceGrid,[
    [[689,97],[17.453,9.388,7.407,'oak',8.836,8.29,1.547,0,38,2826834285,2592255633,2692450926]],
    [[673,100.61],[4.329,7.558,15.107,'pine',6.097,5.855,-3.0372,16,27,2521144416,2458287442,1332784801]],
    [[673.26,90.99],[4.516,-2.641,20.476,'pine',7.868,6.815,2.329,16,40,2540446618,2541112711,2309144957]],
    [[709.24,99.51],[40.503,5.539,7.437,'oak',5.987,4.981,1.5377,0,26,2205183153,1669229434,2105637002]],
    [[702.72,100.48],[33.251,7.114,16.105,'pine',7.082,6.318,-2.8237,9,40,3092359763,2424082778,1787322007]],
    [[705.47,89],[35.821,-3.27,15.125,'pine',6.409,3.814,3.118,9,40,3075449723,2680009578,2370464140]],
  ],[[717,103]])
}
