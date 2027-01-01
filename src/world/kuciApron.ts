import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {kuciGrid,type XY} from './surveySites'
import {annexApron,annexRamp} from './kuciPlan'
import {annexPoint,kuciFall} from './kuciSite'

// The concrete floor of the canopy and the foot of the KUCI stair are
// at two different levels. A diagonally cut curb separates them. The
// stations also preserve the fall of the service lane past the Annex.
export const apron=new CourtGrade()
const f=apron
const station=profile([[2,4.55],[5,4.55],[9.4,4.46],[13.7,4.445],[15.66,4.43],[17.5,4.31]])
const high=(u:number,v:number)=>station(u)+.016*Math.max(0,v-27.5)
const slope=profile([[2,22.3],[9.4,22.3],[17.5,25.05]])
const join=profile([[2,4.32],[3.02,4.27],[8.5,4.04],[11.3,3.99],[14,3.78],[16,3.78],[18,3.79],[21,3.815]])
const low=(u:number,v:number)=>join(u)+Math.max(0,v-20.12)*.068
const road=(v:number)=>v<27?4.13:v<32?4.13-(v-27)*.026:4-.005*(v-32)
const fore=profile([[15.66,27.05],[17.5,25.98],[20,24.57],[23.5,23.75]])
const back=profile([[15.66,30.27],[17.5,29.15],[20,27.77],[23.5,26.9]])
const crossing=(u:number,v:number)=>u<=17.5?high(u,v):4.31+(road(v)-4.31)*(u-17.5)/6

// A through passage between the rear trailer, the masonry building and
// the tilted timber landing. Do not cover the stairs with the upper pad.
f.pad([-2.21,0,2.1,3.02],[18.32,20.12,21.42],(u,v)=>{
  const t=Math.max(0,u)/3.02
  return 4.24+t*(v>20.12?.36:.03)
},'walk')
f.pad([11.3,14,15.24,18.4,21.19],[18.32,20.12],low,'stall')
f.run([9.4,11.3],()=>21.42,slope,low,'stall')
f.run([11.3,14,15.24,17.5],()=>20.12,slope,low,'stall')
const side=[2,3.02,7.5,9.4]
f.run(side,()=>21.42,slope,(u,v)=>v===21.42?u<=3.02?4.24+.36*u/3.02:kuciFall(u):high(u,v),'stone')
const across=[2,4,6.6,9.4,11.3,14,15.66,17.5]
f.run(across,slope,()=>25.45,high,'stone')
f.skirt(across.map(u=>[u,slope(u)]),high,.76)
f.skirt([[17.5,25.05],[17.5,25.45],[17.5,25.98]],high,.47)
f.run([2,4,9.4,13.7,15.66],()=>25.45,()=>30.73,high,'stone')
f.run([15.66,17.5],()=>25.45,fore,high,'stone')
f.run([15.66,17.5,20,23.5],fore,back,crossing,'stone')
f.run([17.5,19,21.19],()=>20.12,fore,(u,v)=>v<20.13?low(u,v):crossing(u,v)-.028,'stall',false,.46)
f.run([21.19,23.5],()=>22.04,fore,()=>4.09,'stall',false,.39)

// The ramp is steel with daylight visible under the rails. Its slab
// follows the surveyed concrete crossfall underneath it, down to the lot.
const lip=profile(annexApron)
const row=annexApron.map(a=>a[0])
const near=(v:number)=>annexPoint(annexRamp.a,v)
const edge=(v:number)=>annexPoint(annexRamp.b+.21,v)
const height=(u:number,v:number)=>lip((v-43.243)*.9903+(u-3.073)*.1388)
for(let i=1;i<row.length;i++){
  const a=row[i-1],b=row[i]
  f.slab([near(a),near(b),edge(b),edge(a)],height,'stone',0)
}
const [start,from]=edge(row[0]),[end,to]=edge(row[row.length-1])
const rim=profile([[from,start],[to,end]])
const left=profile(row.map(v=>[edge(v)[1],lip(v)] as XY))
const drive=profile([[30.27,4.47],[32,4.36],[34,4.245],[39.25,4.36],[42,4.275],[45.5,4.14],[to,4.09]])
const lipLine=profile([[30.27,15.66],[35,16.08],[to,17.22]])
const right=profile([[29.15,24.5],[to,26.51]])
const lane=(u:number,v:number)=>{
  const inner=lipLine(v),outer=right(v)
  if(u<inner)return left(v)+(drive(v)-left(v))*(u-rim(v))/(inner-rim(v))
  return drive(v)+(3.83-drive(v))*(u-inner)/(outer-inner)
}
const sections=[from,...row.slice(1).map(v=>edge(v)[1]),34,39.25,42,45.5,46.7].sort((a,b)=>a-b)
f.run(sections,rim,lipLine,lane,'stone',true,.38)
f.run(sections,lipLine,right,lane,'stall',true,.44)
const rampFoot=annexPoint(annexRamp.a,annexRamp.end)
f.slab([[2,30.73],[15.66,30.73],[lipLine(from),from],[start,from],rampFoot,[6.2,33.34],[2,32.4]],
  (u,v)=>v<31?high(u,v):lane(Math.max(rim(v),u),v),'stone',.47)

// Triangulate the two wedges either side of the concrete approach. The
// striped apron is pulled out to the edge of the parking aisle.
const landing:XY=[18.95,from],tip:XY=[22.38,31.33]
const lower:XY[]=[[15.66,30.27],[17.5,back(17.5)],[18.62,back(18.62)],landing]
const route=(u:number,v:number)=>v<=back(u)+.001?crossing(u,v):lane(u,v)
f.slab([lower[2],[20,back(20)],[22.05,back(22.05)],tip,landing],route,'walk',0)
f.slab([...lower,[lipLine(from),from],[15.66,30.73]],route,'stall',.39)
f.slab([[22.05,back(22.05)],[23.5,back(23.5)],[right(from),27.2],[right(from),from],
  landing,tip],route,'stall',.37)

export const {level:apronLevel,under:underApron}=courtSurface(apron,kuciGrid,51)
