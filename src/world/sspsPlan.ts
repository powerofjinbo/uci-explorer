// Social Science Parking Structure. The end walls diverge by 9.82 degrees.
// All local frames share the survey origin. Only the east wing lines up with
// MPAA. At the joint the exposed edge of each floor follows a third grid.
import type {XY} from './surveySites'

export const sspsId=171194279,angle=.28374
export const level=[1.17,4.523,7.876,11.229,14.582,17.935,21.288]
export const north=-26.07,back=-7.36,front=11.24
export const west=-69.31,east=71.82
export const left=-2.83,right=5.49,mouth=30.04,recess=-20.96
export const lift=[-19.72,-12.39,29.93,32.85]
export const kiosk=[-70.61,-68.72,10.42,11.88]

function wing(turn:number,end:number,seam:number,south:number,breaks:number[],tops:number[]){
  const c=Math.cos(turn),s=Math.sin(turn)
  const point=(u:number,v:number):XY=>[c*u-s*v,s*u+c*v]
  const local=(x:number,z:number):XY=>[c*x+s*z,c*z-s*x]
  const side=(z:number)=>(seam-s*z)/c
  return {turn,end,seam,south,breaks,tops,point,local,side}
}
export const w=wing(.36345-angle,west,-7.26,29.93,
  [west,-64.15,-53,-47.18,-38.24,-19.72,-12.39,-7.26],[21.31,21.36,21.57,21.62,20.98,20.91,20.84,20.78])
export const e=wing(.19214-angle,east,9.92,30.19,
  [9.92,57.6,66.72,east],[21.04,20.56,21.07,21.33])
export type Wing=typeof w
export const wings=[w,e]
export const rampStart=-47.18,rampEnd=57.6
export const joint=(x:number,z:number)=>x<w.side(z)?w:x>e.side(z)?e:undefined

// The high ends of the six ramps meet a cross aisle. At the open top the
// two slots in the solar arrays expose its drainage breaks. Heights at
// those breaks are measured separately from the nearly level guard caps.
export const onSlope=(u:number,v:number)=>v>back&&v<front&&u>rampStart&&u<rampEnd
export function strip(q:Wing,i:number,u:number){
  if(i===5&&q===w)return level[i]+.675*Math.min(mix(u,-53,rampStart),mix(u,-38.24,rampStart))
  if(i<6)return level[i]
  const {breaks,tops}=q
  let j=1
  while(j<breaks.length-1&&u>breaks[j])j++
  const t=(u-breaks[j-1])/(breaks[j]-breaks[j-1])
  return tops[j-1]+t*(tops[j]-tops[j-1])
}
export function slope(q:Wing,i:number,u:number){
  const a=q===w?rampStart:q.seam,b=q===w?q.seam:rampEnd
  const y=strip(q,i,a)
  return y+(strip(q,i+1,b)-y)*(u-a)/(b-a)
}
export const mix=(x:number,a:number,b:number)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
export function floorY(q:Wing,i:number,u:number,v:number){
  if(i===2&&q===w&&v>front){
    const t=mix(u,-19.72,-12.39),s=mix(v,front,q.south)
    return level[2]-.336*Math.min(t,s)
  }
  if(i<5)return level[i]
  if(v>=back&&v<=front)return strip(q,i,u)
  const {breaks}=q
  let j=1
  while(j<breaks.length-1&&u>breaks[j])j++
  const a=breaks[j-1],b=breaks[j],x=mix(u,a,b),y=level[i]
  const l=strip(q,i,a)-y,r=strip(q,i,b)-y
  if(v<back){
    const z=mix(v,q===w&&b<=-64.15||q===e&&a>=66.72?-20.69:north,back)
    return y+Math.min(x,z)*r+Math.max(0,z-x)*l
  }
  const z=mix(v,front,q===w&&b<=-64.15?24.82:q===e&&a>=66.72?23.07:q.south)
  return y+Math.min(1-x,1-z)*l+Math.max(0,x-z)*r
}

// The splayed bay is divided along the same diagonal in plan and mesh.
// v varies at the two ends, so the north and south edges of each row are
// stored as coordinates rather than extended into the flanking wings.
export const jointRows=[recess,back,front,24.96,w.south]
export function jointEnds(v:number):[XY,XY]{
  return [w.point(w.seam,v),e.point(e.seam,v===w.south?e.south:v)]
}
export const garageEntry=7.363
export const bridgeEntry=7.54

// The tower at the west end runs north to south. The other turns ninety
// degrees against MPAA. Local t increases from a floor to its half landing.
export const turns=[
  {q:w,at:-68.27,z:24.82,angle:0,width:4.12,run:3.18,depth:5.11},
  {q:e,at:66.72,z:27.55,angle:-Math.PI/2,width:4.48,run:3.17,depth:5.10},
]
export type Turn=(typeof turns)[number]
export function stairCoords(s:Turn,u:number,v:number):XY{
  return s.q===w?[u-s.at,v-s.z]:[s.z-v,u-s.at]
}
export function stairPoint(s:Turn,p:number,t:number):XY{
  return s.q===w?s.q.point(s.at+p,s.z+t):s.q.point(s.at+t,s.z-p)
}
export const treadCount=10
export function tread(s:Turn,i:number,t:number,out:boolean){
  const j=mix(t,0,s.run)*treadCount
  return level[i]+(level[i+1]-level[i])*(out?Math.ceil(j):2*treadCount-Math.floor(j))/(2*treadCount)
}

// The lower path crosses the two independent approaches to Pereira Drive.
// The taller road and narrow walkway both meet level 3.
export const spanX=(v:number)=>-12.82-.081*(v-mouth)
export const spanY=(v:number)=>bridgeEntry+(6.422-bridgeEntry)*mix(v,mouth,43.88)
export const roadY=(v:number)=>garageEntry+(7.066-garageEntry)*mix(v,mouth,35.5)
  +(6.62-7.066)*mix(v,35.5,45.25)
export const footZ=(u:number)=>37.013-.026*u
export const footY=(u:number)=>u< -18?3.824+.386*mix(u,-18,-25.5):3.824+.02*(u+18)
export const flightX=-20.66,firstStep=38.43,lastStep=42.94,steps=14
export const stairBase=footY(flightX),street=6.145
export const streetStep=(v:number)=>stairBase+(street-stairBase)*Math.ceil(mix(v,firstStep,lastStep)*steps)/steps

export const sspsOutline:XY[]=[
  w.point(west,-20.69),w.point(-64.15,-20.69),w.point(-64.15,north),
  w.point(w.seam,north),[w.side(recess),recess],[e.side(recess),recess],e.point(e.seam,north),
  e.point(66.72,north),e.point(66.72,-20.69),e.point(east,-20.69),e.point(east,e.south),
  e.point(e.seam,e.south),[right,mouth],[left,mouth],
  w.point(w.seam,w.south),w.point(lift[1],w.south),w.point(lift[1],lift[3]),
  w.point(lift[0],lift[3]),w.point(lift[0],w.south),w.point(-68.27,w.south),
  w.point(-68.27,24.82),w.point(west,24.82),
]

export const sspsWalls:XY[][]=[]
const box=(p:(a:number,b:number)=>XY,a:number,b:number,c:number,d:number)=>{
  sspsWalls.push([p(a,c),p(b,c),p(b,d),p(a,d)])
}
function line(a:XY,b:XY,t=.148){
  const [dx,dz]=[b[0]-a[0],b[1]-a[1]],k=t/Math.hypot(dx,dz)
  box((u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx],0,1,-k,k)
}
export const posts=[[-63.16,-53.1,-43.04,-32.98,-22.92,-12.86,-7.76],
  [10.38,15.33,25.39,35.45,45.51,55.57,65.63]]
export const piers=[[[-64.15,-61.96],[-58.56,-47.71],[-44.02,-42.06],[-33.96,-32],
  [-23.9,-21.94],[-13.84,-11.88],[-8.92,w.seam]],
  [[e.seam,11.16],[14.35,16.31],[24.41,26.37],[34.47,36.43],[44.53,46.49],
    [50.29,61.06],[64.65,66.72]]]
export const endPiers=[[-20.69,-6.61],[-2.87,-1.26],[5.55,6.31],[10.35,11.94],[16.18,16.68],[22.01,23.07]]
export const columns:Array<[Wing,number,number]>=[]
for(const [j,q] of wings.entries()){
  const [a,b]=j?[q.seam,66.72]:[-64.15,q.seam],p=q.point
  box(p,a,b,north,north+.316)
  if(j===0)box(p,-64.15,-11.76,q.south-.316,q.south)
  else box(p,q.seam,east,q.south-.316,q.south)
  const l=j?66.72:west,r=j?east:-64.15
  box(p,j?l:r-.31,j?l+.31:r,north,-20.69)
  box(p,l,r,-20.69,-20.38)
  if(j===0){
    box(p,west,west+.35,-20.69,-6.61)
    box(p,west,west+.35,16.18,24.82)
    for(const [v,d] of endPiers.slice(1,4))box(p,west,west+.51,v,d)
  }else box(p,east-.35,east,-20.69,23.07)
  // The columns behind the parked cars frame the two open aisles.
  for(const u of posts[j])for(const v of [back,front]){
    columns.push([q,u,v])
    box(p,u-.31,u+.31,v-.31,v+.31)
  }
  for(const z of [back,front])box(p,j?q.seam:rampStart,j?rampEnd:q.seam,z-.13,z+.13)
}
box(e.point,66.72,east,27.55,e.south)
box(w.point,-8.93,w.seam,w.south-.316,w.south)
box(w.point,lift[0],lift[1],lift[2]-.22,lift[3])
box(w.point,kiosk[0],kiosk[1],kiosk[2],kiosk[3])
line(w.point(w.seam,north),[w.side(recess),recess])
line([w.side(recess),recess],[e.side(recess),recess])
line([e.side(recess),recess],e.point(e.seam,north))
// The level-two exit to MPAA is the narrow opening beside the vehicle
// bridge. The lower walk turns east where the two surveyed pavements meet.
const [mpaaU,mpaaV]=e.point(e.seam,e.south)
export const gateLeft=6.198,gateRight=8.148
export const gateZ=(x:number)=>mouth+(mpaaV-mouth)*(x-right)/(mpaaU-right)
line([right,mouth],[gateLeft,gateZ(gateLeft)])
line([gateRight,gateZ(gateRight)],[mpaaU,mpaaV])
line(w.point(w.seam,w.south),[left,mouth])
for(const s of turns){
  const p=(u:number,v:number)=>stairPoint(s,u,v)
  const m=s.width/2
  box(p,m-.067,m+.067,0,s.run)
  if(s.q===w)box(p,0,s.width,s.depth-.128,s.depth)
  box(p,0,.125,0,s.q===w?s.run:s.depth)
  box(p,s.width-.125,s.width,0,s.depth)
}
