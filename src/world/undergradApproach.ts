import {CourtGrade,courtSurface} from './highBayGrade'
import {ce4Grid,metric,smallEducationGrid,type XY} from './surveySites'
import {ce3Angle,ce3To4,ce4Angle,ce4Body,ceFloor} from './undergradPlan'

type Rail=[XY,XY,number,number]
type Flight={
  start:number,end:number,lo:number,hi:number,back:number,front:number,count:number,
  swap?:boolean,
}
export const cePaving=new CourtGrade(),pereiraPaving=new CourtGrade()
export const ceRails:Rail[]=[],pereiraRails:Rail[]=[]

// The station of a flight increases uphill. Retain the upper nosing and
// the return riser in the same grade mesh as each of the landings.
function flight(field:CourtGrade,rails:Rail[],f:Flight){
  const {start,end,lo,hi,back,front,count,swap}=f
  const map=(x:number,z:number):XY=>swap?[z,x]:[x,z]
  const step=(end-start)/count,rise=(hi-lo)/count
  for(let i=0;i<count;i++){
    const a=start+i*step,b=a+step,h=()=>lo+rise*(i+1)
    field.run([back,front],()=>a,()=>b,h,'stone',!swap)
    field.skirt([map(a,back),map(a,front)],h,rise+.012,'stone')
    for(const v of [back,front])field.skirt([map(a,v),map(b,v)],h,.651)
  }
  for(const v of [back+.083,front-.083])rails.push([map(start,v),map(end,v),lo,hi])
}

// The campus directions distinguish the three-step entry between CE 3
// and CE 4 from the ramp and five-step entry on the Ring Road side.
export const fiveSteps:Flight={start:-12.481,end:-10.882,lo:12.863,hi:13.636,
  back:-8.308,front:-6.197,count:5,swap:true}
export const threeSteps:Flight={start:13.984,end:12.948,lo:13.143,hi:13.614,
  back:-12.782,front:-10.624,count:3}
flight(cePaving,ceRails,fiveSteps)
flight(cePaving,ceRails,threeSteps)
const rampTop=13.636,rampTurn=13.337,rampBase=12.863
const mid=-17.545,tip=-11.204
const rise=(u:number)=>rampBase+(rampTurn-rampBase)*(tip-u)/(tip-mid)
const run=(u:number)=>rampTop-(rampTop-rampTurn)*(tip-u)/(tip-mid)
cePaving.pad([mid,tip],[-13.398,-11.636],rise,'walk',.663)
cePaving.pad([mid,tip],[-11.206,-9.444],run,'walk',.741)
cePaving.pad([-19.541,mid],[-13.398,-9.444],()=>rampTurn,'walk')
for(const v of [-13.324,-11.713])ceRails.push([[tip,v],[mid,v],rampBase,rampTurn])
for(const v of [-11.129,-9.518])ceRails.push([[tip,v],[mid,v],rampTop,rampTurn])
ceRails.push([[mid,-13.324],[-19.457,-13.324],rampTurn,rampTurn],
  [[-19.457,-13.324],[-19.457,-9.518],rampTurn,rampTurn],
  [[-19.457,-9.518],[mid,-9.518],rampTurn,rampTurn])
cePaving.slab([[tip,-13.398],[-9.344,-15.676],[-6.197,-13.841],[-6.197,-12.481],
  [-8.308,-12.481],[-8.308,-11.636],[tip,-11.636]],()=>rampBase,'walk')
cePaving.slab([[tip,-11.206],[-8.308,-11.206],[-8.308,-10.882],[-6.197,-10.882],
  [-6.197,-8.57],[tip,-8.57]],()=>rampTop,'walk')
cePaving.pad([tip,-8.76],[-8.57,-.257],(_x,v)=>rampTop+(ceFloor-rampTop)*(v+8.57)/8.313,'walk')
cePaving.pad([-6.197,9.401],[-10.624,-8.57],(x)=>rampTop-(x+6.197)*.00141,'walk')
cePaving.slab([[7.411,-12.782],[12.948,-12.782],[12.948,-10.624],[7.411,-10.624]],
  ()=>threeSteps.hi,'walk')
cePaving.pad([9.401,12.948],[-10.624,-.627],(_x,v)=>threeSteps.hi+
  (ceFloor-threeSteps.hi)*(v+10.619)/9.997,'walk')
cePaving.slab([[13.984,-12.782],[17.465,-15.207],[18.596,-13.28],[15.694,-10.624],
  [13.984,-10.624]],(u,v)=>threeSteps.lo-.01*(u-13.984)+.009*Math.min(0,v+12.782),'walk')

// The other end of the west wing meets the higher bank beside its door.
const [westX,westZ]=ce3To4(-19.099,-15.802)
const delta=ce3Angle-ce4Angle
cePaving.slab([ce3To4(-21.364,-19.449),ce3To4(-16.845,-19.449),
  ce3To4(-16.845,-15.802),ce3To4(-21.364,-15.802)],
  (u,v)=>ceFloor+.0658*(Math.cos(delta)*(v-westZ)-Math.sin(delta)*(u-westX)),'walk')

// The courtyard is bounded by three different wall bearings. Use the
// wall coordinates directly to keep the long covered strip connected.
const west=ce3To4(-12.778,-15.856),corner=ce3To4(-12.778,-1.492)
const opposite=ce3To4(14.78,-1.492),recess=ce3To4(14.78,-13.646)
const east=ce3To4(22.436,-13.646)
const bridge:XY[]=[[14.541,3.286],[18.767,4.061],[21.837,4.624],[22.607,4.765]]
cePaving.slab([[tip,-.257],[-8.76,-.257],ce4Body[7],ce4Body[6],ce4Body[5],ce4Body[4],
  ce4Body[3],ce4Body[2],[12.948,-.627],...bridge,east,recess,opposite,corner,west],
  ()=>ceFloor,'walk')
cePaving.slab([[17.026,-3.624],[19.764,-3.264],bridge[2],bridge[1]],
  (_u,v)=>v<0?13.151:ceFloor,'walk',.714)

// The stair up from Pereira is broken by three landings. Their small
// cross-campus falls are distinct from the four steep runs of nosings.
export const pereiraFlights:Flight[]=[
  {start:7.436,end:6.2168,lo:12.358,hi:13.073,count:4,back:5.067,front:7.561},
  {start:9.992,end:9.0776,lo:11.77,hi:12.285,count:3,back:5.067,front:7.561},
  {start:13.358,end:11.5292,lo:10.691,hi:11.721,count:6,back:5.067,front:7.561},
  {start:19.167,end:14.595,lo:7.985,hi:10.625,count:15,back:5.067,front:7.561},
]
for(const f of pereiraFlights)flight(pereiraPaving,pereiraRails,f)
for(let i=1;i<pereiraFlights.length;i++){
  const a=pereiraFlights[i-1],b=pereiraFlights[i]
  pereiraPaving.pad([a.start,b.end],[a.back,a.front],
    u=>a.lo+(b.hi-a.lo)*(u-a.start)/(b.end-a.start),'walk',.558)
  for(const v of [a.back+.083,a.front-.083])pereiraRails.push([[a.start,v],[b.end,v],a.lo,b.hi])
}
pereiraPaving.slab([[-1.421,2.202],[3.227,2.202],[3.227,4.644],[6.2168,4.644],
  [6.2168,7.857],[3.219,7.857],[1.864,8.936],[-2.19,8.199],[-2.337,5.727]],
  u=>13.073+(6.2168-u)*.011,'walk',.655)
pereiraPaving.pad([19.167,20.942],[5.067,7.561],u=>7.985-(u-19.167)*.032,'walk')

export const ceSurface=courtSurface(cePaving,ce4Grid,29)
export const pereiraSurface=courtSurface(pereiraPaving,smallEducationGrid,23)
export function railCollision(rails:Rail[],u:number,v:number,y:number,r:number){
  for(const [[a,b],[c,d],lo,hi] of rails){
    const dx=c-a,dz=d-b
    const t=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
    const h=lo+t*(hi-lo)
    if(y<h-1.873||y>h+1.08)continue
    if((u-a-t*dx)**2+(v-b-t*dz)**2<(r+.036)**2)return true
  }
  return false
}
export function approachObstacle(x:number,z:number,y:number,r:number){
  if(Math.abs(x-ce4Grid.x)<29&&Math.abs(z-ce4Grid.z)<29&&
    railCollision(ceRails,...metric(ce4Grid,x,z),y,r))return true
  return Math.abs(x-smallEducationGrid.x)<23&&Math.abs(z-smallEducationGrid.z)<23&&
    railCollision(pereiraRails,...metric(smallEducationGrid,x,z),y,r)
}
