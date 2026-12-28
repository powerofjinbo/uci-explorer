import type {XYZ} from './mesh'
import type {XY} from './surveySites'
import type {Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {arch,courtY,terraceY,left,right} from './engineeringGatewayPlan'

// Grading and rendered stair geometry share exactly the same nosing stations.
export type Flight={
  n:number,length:number,half:number,widths:number[]
  xy:(d:number,w:number)=>XY
  level:(i:number,w:number)=>number
}
function flight(x:number,z:number,angle:number,width:number,length:number,n:number,
                low:Ground,high:Ground,breaks:number[]=[]):Flight{
  const c=Math.cos(angle),s=Math.sin(angle)
  const xy=(d:number,w:number):XY=>[x+c*d+s*w,z+s*d-c*w]
  return {n,length,half:width/2,widths:[-width/2,...breaks,width/2],xy,level:(i,w)=>{
    const a=low(...xy(0,w)),b=high(...xy(length,w))
    return a+(b-a)*i/n
  }}
}
export function stairPoint(f:Flight,i:number,w:number,level=i):XYZ{
  const [u,v]=f.xy(f.length*i/f.n,w)
  return [u,f.level(level,w),v]
}
export function treadSurface(field:CourtGrade,flights:Flight[]){
  for(const f of flights)for(let i=1;i<=f.n;i++){
    for(let j=1;j<f.widths.length;j++){
      const a=f.widths[j-1],b=f.widths[j]
      field.patch(stairPoint(f,i-1,a,i),stairPoint(f,i-1,b,i),
        stairPoint(f,i,b),stairPoint(f,i,a),'step')
    }
  }
}

const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.min(1,Math.max(0,t))
export const walkLeft=-90.661,walkRight=-75.502,lip=-21.327,landing=-20.012,mainToe=24.128,mainLip=32.062
export const northY=profile([[-129.35,13.691],[-121.11,13.581],[-111.42,13.351],
  [-102.14,13.146],[-93.18,12.967],[-84.276,12.781],[-80.815,12.728],[-75.502,12.695],
  [-71.02,12.628],[-64.283,12.49],[-54.557,12.343],[-44.33,12.14],[-35.4,11.935]])
const northCrossfall=profile([[-129.35,13.689],[-121.11,13.544],[-111.42,13.307],[-102.14,13.119],
  [-93.18,12.954],[-84.276,12.769],[-80.815,12.746],[-75.502,12.691],
  [-71.02,12.576],[-64.283,12.465],[-54.557,12.313],[-44.33,12.157],[-35.4,11.935]])
export const broadWalk:Ground=(u,v)=>mix(northY(u),northCrossfall(u),(-v-27.38)/6.476)
  -Math.min(.042,Math.max(0,-v-34)*.007)*Math.max(0,1-Math.abs(u+69)/11)
  +Math.max(0,-v-37.9)*.005*Math.min(1,Math.max(0,(-u-80)/20))
export const lowForecourt:Ground=(u,v)=>mix(broadWalk(u,-26.207),
  mix(13.014,12.776,(u-walkLeft)/(walkRight-walkLeft)),(v+26.207)/(lip+26.207))
export const court:Ground=(u,v)=>{
  // Shallow valley in the centre of the palm court. At the entrance the
  // ridge moves east as the paving meets the lab's ground-floor lobby.
  const valley=13.169+Math.min(0,v+10)*-.0027
  const x=u-arch
  const h=valley+(x<0?-.0102:.0193)*x
  const entry=13.171+Math.abs(u+71.859)*.0173
  const a=u<walkRight?h:mix(13.274,entry,(v-9.728)/4.72)
  return mix(a,courtY,(v-18.09)/(mainToe-18.09))
}
export const approach=flight((walkLeft+walkRight)/2,lip,Math.PI/2,walkRight-walkLeft,
  landing-lip,3,lowForecourt,court,[arch-(walkLeft+walkRight)/2])
export const mainStair=flight(arch,mainToe,Math.PI/2,right-left,
  mainLip-mainToe,17,()=>courtY,()=>terraceY)

export const roadEdge=profile([[-129.35,42.49],[-121.4,46.201],[-111.3,51.22],[-101.75,56.192],
  [-95.27,59.621],[-88.422,63.63],[-80.5,68.625],[-75.4,71.843],[-64,79.682]])
const plazaProfile=profile([[37.91,terraceY],[43.73,15.827],[53.47,15.628],[60.22,15.463],[63.31,15.385],
  [69.1,15.165],[71.842,15.02]])
export const south:Ground=(u,v)=>{
  const fall=mix(.001,.0066,(v-39.671)/6)
  return plazaProfile(v)+(u-arch)*mix(fall,.001,(v-55.5)/9)
}
export const upperWalk:Ground=(u,v)=>16.507+.0141*(u+71.412)-.0108*(v-40.715)
export const vestibuleStart=-75.53,vestibuleEnd=-74.196,vestibuleBack=43.651
export const vestibule=flight(vestibuleStart,(37.91+vestibuleBack)/2,0,vestibuleBack-37.91,
  vestibuleEnd-vestibuleStart,4,south,upperWalk)

// The HIMaC² terrace rotates away from the laboratory grid. In these
// coordinates r follows the sidewalk and w points out towards the road.
export const porchAngle=.5924
const a=Math.cos(porchAngle),b=Math.sin(porchAngle)
export const porch=(r:number,w:number):XY=>[-75.4+r*a-w*b,62.84+r*b+w*a]
export const porchAt=(u:number,v:number):XY=>[(u+75.4)*a+(v-62.84)*b,(v-62.84)*a-(u+75.4)*b]
export const stairOne=[2.132,4.217] as const,stairTwo=[10.566,11.641] as const
export const rampStart=7.652,rampEnd=13.741,rampEdge=.932,rampOuter=2.893
export const porchLow:Ground=(u,v)=>16.561+.0099*(u+68)+.0071*(v-66)
export const porchHigh:Ground=(u,v)=>17.102+.0096*(u+61.62)+.0038*(v-72.36)
export const porchRamp:Ground=(u,v)=>{
  const [r,w]=porchAt(u,v)
  return mix(porchLow(...porch(rampStart,w)),porchHigh(...porch(rampEnd,w)),(r-rampStart)/(rampEnd-rampStart))
}
export const himacLower=flight(...porch(stairOne[0],0),porchAngle,2.714,stairOne[1]-stairOne[0],
  7,south,porchLow)
export const himacUpper=flight(...porch(stairTwo[0],-.567),porchAngle,2.998,stairTwo[1]-stairTwo[0],
  3,porchLow,porchHigh)
export const flights=[approach,mainStair,vestibule,himacLower,himacUpper]

export const sharedX=-35.4,seamEnd=42.27,dockSide=-37.47,dockEdge=55.428
export const seamLine:XY[]=[[-34,12.15],[-30.75,12.04],[-27.5,11.96],[-24.25,11.92],[-21,11.88],
  [-17.75,11.93],[-14.5,11.98],[-11.25,12.2],[-8,12.43],[-4.75,12.5],[0,12.48],[8.25,12.46],
  [14.75,12.5],[24.5,12.49],[31,12.5],[42.16,12.5]]
export const dockSeam:XY[]=[[-35.4,11.35],[-33,11.48],[-30,11.65],[-27,11.9],[-24,12.1],
  [-22,12.19],[-17.3,12.2]]
const eastY=profile(seamLine),rampY=profile(dockSeam)
export const serviceApproach:Ground=(u,v)=>mix(broadWalk(u,v),eastY(v),(u+44.52)/(sharedX+44.52))
export const serviceY:Ground=(u,v)=>{
  if(v< -18.45){
    const entry=11.899-.014*(u+38.35)
    return mix(serviceApproach(u,v),mix(entry,eastY(v),(u+37.56)/2.16),(v+25.71)/7.26)
  }
  const hi=mix(12.626,12.027,(-v-9.912)/6.71)
  return mix(hi,eastY(v),(u+43.351)/(sharedX+43.351))
}
export const dockY:Ground=(u,v)=>mix(rampY(u),11.801+.0629*(u+28.19)+.0006*(v-48.66),
  (v-seamEnd)/1.84)
export const dockLand:Ground=(u,v)=>12.583+.013*(v-57.214)-.0008*(u+30.37)
