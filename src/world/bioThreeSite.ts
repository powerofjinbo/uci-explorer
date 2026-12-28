import {CourtGrade,courtSurface,profile} from './highBayGrade'
import type {Finish,Ground} from './studentGradeField'
import {bioThreeEastGrid as grid,metric,plan,scienceGrid,type XY} from './surveySites'
import {southLimit,stoa} from './scienceSite'
import {balcony,east,hall,hallFloor,passage,terrace} from './bioThreePlan'

// The portico, side doors, sunken stair and the two long strips of Ring
// Mall are on the east grid of the laboratory, not its sloping west wing.
const f=new CourtGrade()
export const hallField=f
export const lawn:typeof f.faces=[],brick:typeof f.faces=[]
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
const [u0,v0]=metric(scienceGrid,grid.x,grid.z)
const s=Math.sin(grid.angle-scienceGrid.angle),c=Math.cos(grid.angle-scienceGrid.angle)
export const libraryEdge=(x:number)=>(southLimit-v0-s*x)/c
const across=(u:number)=>metric(grid,...plan(scienceGrid,u,southLimit))[0]
const libraryY=(x:number)=>stoa(u0+c*x-s*libraryEdge(x),southLimit)
const north=profile([[10.12,5.024],[14,5.115],[17.55,5.18],[21.35,5.273],[22.65,5.291],
  [29.95,5.304],[34.23,5.302],[40.36,5.326],[43,5.37],[46.35,5.421],
  [48.32,5.426],[49.38,5.772],[51.81,5.738],[54.76,5.659],[61.49,5.632],[71.74,5.702]])
const vestibule=(u:number)=>mix(hallFloor-.009,north(u),
    u<hall.a||u>hall.b?1:Math.abs(u-31.925)>7?.73:0)
const lobbyGrade:Ground=(x,v)=>{
  const front=hall.front,b=libraryEdge(x)
  if(v<=front)return mix(libraryY(x),north(x),(v-b)/(front-b))
  return mix(north(x),vestibule(x),(v-front)/(hall.n-front))
}

// Intersect both grids analytically, retaining each change in crossfall
// of the library walk. The portico projects 3.75 m in front of the wall.
export const portalEdge=[10.12,14,16.72,17.55,21.35,22.65,24.45,26.85,28.75,29.95,31.7,34.23,
  35.1,37,39.52,40.36,41.2,43,46.35,48.32,49.38,51.81,54.76,57.74,61.49,65.43,69.39,69.533,
  ...[50.637,51,66.2,75.44,81.662,83.262,84.857,86.424,88,96.354,99.511].map(across)].sort((a,b)=>a-b)
f.run(portalEdge,libraryEdge,()=>hall.front,lobbyGrade,'walk')
f.pad(portalEdge,[hall.front,-37.3,hall.n],lobbyGrade,'walk',0)
f.pad(portalEdge.filter(x=>x>=hall.a&&x<=hall.b),[hall.n,hall.back+.092],
  u=>vestibule(u),'walk',0)
for(const x of [portalEdge[0],portalEdge.at(-1)!])
  f.skirt([libraryEdge(x),hall.front,-37.3,hall.n].map(z=>[x,z]),lobbyGrade,.674)
f.skirt(portalEdge.filter(x=>x>=hall.w&&x<=hall.a).map(x=>[x,hall.n]),lobbyGrade,.541)
f.skirt(portalEdge.filter(x=>x>=hall.b&&x<=hall.e).map(x=>[x,hall.n]),lobbyGrade,.541)
const alley=profile([[hall.n,0],[-31,.055],[-27,.147],[-25.4,.173]])
f.pad([10.12,14,16.72,hall.w],[hall.n,-31,-27,hall.jogV],(u,v)=>north(u)+alley(v),'walk',.691)

// Ring Mall rises from 5.66 m at the compass to 7.8 m at the next
// crossing. The two brick ribbons are separated by a tapered lawn.
export const verge=51.81,upper=49.38,lower=48.32
export const walkLevel=profile([[hall.n,5.738],[-32.3,5.787],[-30.7,5.815],[-27,5.892],
  [-23.6,5.974],[-21.6,6.041],[-17,6.151],[-11,6.37],[-6.5,6.544],[-2,6.739],
  [1.7,6.926],[4,7.027],[8,7.182],[12,7.354],[15.94,7.487],[18.5,7.588],
  [21.78,7.737],[24.38,7.815],[26.7,7.848]])
export const median=profile([[hall.n,54.76],[-27,55.229],[-16.8,56.123],[-6.5,57.358],
  [1.7,58.617],[7.7,59.638],[13.42,60.814],[17.6,61.874],[26.7,64.47]])
const crown=profile([[hall.n,5.663],[-31,5.742],[-24,5.931],[-17,6.077],[-11,6.331],
  [-5,6.589],[1.7,6.838],[7.7,7.129],[13.42,7.4],[17.6,7.594],[26.7,7.925]])
const grass=(v:number)=>mix(.161,.04,Math.max((-27-v)/7.4,(v-12.2)/5.4))
const rows=[hall.n,-34.71,-32.3,-30.7,-27.63,-27,-23.6,-21.6,-19.698,-17,-16.8,-14,-11,
  -9.22,-6.5,-5,-3,-2,1.7,4,6.99,7.7,8,10,12,13.42,15.94,17.6,18.5,19,21.78,24.38,25.02,26.7]
const edge=(v:number)=>Math.max(verge,median(v)-7.52)
const ring:Ground=(u,v)=>{
  const a=median(v),t=(u-a)/6.77
  const y=mix(walkLevel(v),crown(v),(u-verge)/(a-verge))
  const bump=v<=17.6?grass(v)*4*Math.max(0,t*(1-t)):0
  return mix(north(u),y+bump+.029*Math.max(t-1,0), (v-hall.n)/2.85)
}
type Cover=Finish|'grass'|'tile'
function draw(face:Cover,create:(m:Finish)=>void){
  const from=f.faces.length
  const batch=face==='grass'?lawn:face==='tile'?brick:undefined
  create(face==='grass'||face==='tile'?'step':face)
  if(batch)batch.push(...f.faces.slice(from))
}
const offset=(v:number,d:number)=>Math.max(edge(v),median(v)+d)
for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j]
  const crossing=a< -34.71||a===-27.63||a===6.99||a===17.6||a===24.38
  const strips:[number,number,Cover][]=[
    [-7.52,-7.058,'stone'],[-7.058,-4.337,'tile'],[-4.337,-3.76,'stone'],[-3.76,-.505,'tile'],
    [-.505,0,'stone'],[0,1.053,'grass'],[1.053,3.261,'grass'],[3.261,5.724,'grass'],
    [5.724,6.77,'grass'],[6.77,7.288,'stone'],[7.288,10.613,'tile'],
    [10.613,11.164,'stone'],[11.164,14.257,'tile'],[14.257,14.773,'stone'],
  ]
  for(const [lo,hi,k] of strips){
    const mid=k==='grass'
    const mat=mid&&a>=-34.71&&a<17.6?'grass':crossing?'stone':mid?'tile':k
    draw(mat,type=>f.run([a,b],z=>offset(z,lo),z=>offset(z,hi),ring,type,true))
  }
}
{
  const v=rows.at(-1)!
  f.skirt([-7.52,-7.058,-4.337,-3.76,-.505,0,1.053,3.261,5.724,6.77,7.288,10.613,11.164,
    14.257,14.773].map(d=>[offset(v,d),v]),ring,.678)
}
f.skirt(rows.map(z=>[offset(z,14.773),z]),ring,.613)
// The brick walk bends east around the planter at the south corner.
const apron=profile([[1.7,7.408],[4,7.436],[8,7.398],[12,7.415],[15.94,7.483],
  [18.05,7.508],[21.78,7.743],[24.38,7.814],[26.7,7.86]])
const kerb=(v:number)=>mix(ring(verge,v),apron(v),(v-4)/2.99)
const shoulder:Ground=(x,v)=>mix(kerb(v),ring(edge(v),v),(x-verge)/Math.max(.01,edge(v)-verge))
for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j]
  if(edge(b)<=verge)continue
  draw(a<17.6?'grass':'walk',k=>f.run([a,b],()=>verge,edge,shoulder,k,true))
}
f.skirt([[verge,26.7],[edge(26.7),26.7]],shoulder,.607)


// The handrails on the east entrance are independent of the concrete.
// Between them the hall is four risers below the pedestrian mall.
const northStep=-30.7,southStep=-23.6
const lip=5.281,landing=5.842
export const flights={n:northStep,s:southStep,lip,landing,count:4}
const side=profile([[hall.n,north(hall.e)],[-33.6,5.351],[-32.3,5.294],[northStep,lip],
  [southStep,lip],[east.n,5.315]])
const topY=profile([[hall.n,north(upper)],[-32.3,5.789],[northStep,landing],[southStep,landing],
  [east.n,5.821],[-21.6,5.79],[-19.63,5.806],[-16.8,5.891]])
const onRamp:Ground=(u,v)=>mix(mix(north(lower),side(v),(v-hall.n)/1.55),topY(v),(u-lower)/(upper-lower))
const court:Ground=(u,v)=>mix(topY(v),ring(verge,v),(u-upper)/(verge-upper))
const atEnd=rows.filter(v=>v<=southStep)
f.pad([hall.e,47.13,lower],[hall.n,-33.6,-32.3,northStep,southStep,east.n],(u,v)=>
  mix(north(u),side(v),(v-hall.n)/1.55),'walk',0)
f.pad([passage.back-.09,hall.e],[passage.n,passage.s],()=>lip,'walk',0)
f.pad([lower,upper],[hall.n,-33.6,-32.3,northStep],onRamp,'walk',0)
const strip=[upper,50.56,verge]
f.pad(strip,atEnd,court,'walk',0)
export const treadXs=Array.from({length:4},(_,j)=>lower+j*(upper-lower)/3)
for(let j=0;j<3;j++){
  const h=lip+(j+1)*(landing-lip)/4
  f.pad(treadXs.slice(j,j+2),[northStep,southStep],()=>h,'curb',0)
  f.skirt([[treadXs[j],northStep],[treadXs[j],southStep]],()=>h,.168)
}
f.skirt([[upper,northStep],[upper,southStep]],()=>landing,.166)
for(const v of [northStep,southStep])f.skirt(treadXs.map(u=>[u,v]),()=>landing,.677)

// A smaller stair faces the laboratory exit, orthogonal to the flight
// serving the hall. It rises south to meet the door in the stone base.
const returnX=48.549
const service=5.771
f.pad([lower,returnX],[southStep,east.n],(_,v)=>side(v),'walk',0)
f.pad([east.e,lower,returnX],[east.n,-22.647],()=>side(east.n),'walk',0)
for(let j=0;j<2;j++){
  const a=-22.647+.314*j
  const y=side(east.n)+(j+1)*(service-side(east.n))/3
  f.pad([east.e,returnX],[a,a+.314],()=>y,'curb',0)
  f.skirt([[east.e,a],[returnX,a]],()=>y,.172)
}
f.skirt([[east.e,-22.019],[returnX,-22.019]],()=>service,.172)
f.pad([east.e,returnX],[-22.019,-19.45,east.bayN],()=>service,'walk',0)
const gardenN=profile([[returnX,5.78],[upper,5.816],[50.56,5.959],[verge,6.091]])
const berm=profile([[-23.6,5.826],[-21.6,5.778],[-19.698,5.812],[-16.8,5.934],[-14,6.28],[-11,6.538],
  [-9.22,6.857],[-6.5,7.143]])
const inner:Ground=(u,v)=>mix(berm(v),ring(verge,v),(u-50.38)/(verge-50.38))
f.pad([returnX,...strip],[southStep,-21.6,-19.698,east.bayN],(u,v)=>
  mix(gardenN(u),inner(u,v),(v+21.6)/4.8),'earth',0)
const northBedRows=[southStep,-21.6,-19.698,east.bayN,-14,-11,-9.22,terrace.b]
f.pad([east.bay,returnX,...strip],northBedRows.slice(3),inner,'earth',0)
f.skirt([[returnX,southStep],[returnX,-21.6],[returnX,-19.698],[returnX,east.bayN]],(_,v)=>berm(v),.692)
f.skirt([[east.bay,east.bayN],[returnX,east.bayN]],()=>berm(east.bayN),.312)
f.skirt([[returnX,southStep],[upper,southStep],[50.56,southStep],[verge,southStep]],
  u=>Math.max(gardenN(u),court(u,southStep)),.367)
export const bandN:XY[]=[[returnX,southStep],[verge,southStep],[verge,terrace.b],
  [east.bay,terrace.b],[east.bay,east.bayN],[returnX,east.bayN]]

// The architectural batch already contains the continuous raised slab
// under the paired posts. Reserve it for grade queries without painting
// a second surface at the same height.
f.pad([east.bay,terrace.u],[terrace.b,balcony.b,balcony.a,terrace.a],()=>terrace.top,'step',0)
f.pad([balcony.back,east.bay],[balcony.b,balcony.a],()=>terrace.top,'step',0)
const mid=(balcony.a+balcony.b)/2
f.pad([balcony.back-.305,balcony.back],[mid-1,mid+1],
  u=>mix(7.615,terrace.top,(u-balcony.back+.3)/.3),'curb',0)
const underWall:Ground=(u,v)=>mix(walkLevel(v)+.033,ring(verge,v),(u-terrace.u)/(verge-terrace.u))
f.pad([terrace.u,51.04,verge],[terrace.b,-5,-2,1.7],underWall,'earth',0)
f.skirt([[terrace.u,terrace.b],[50.56,terrace.b],[verge,terrace.b]],inner,.78)

// Narrow run beside the number sign and the long clipped hedge. The
// walk finishes below the concrete sill and descends to the corner.
const hedgeStart=47.93,hedgeEnd=51.59
const along=profile([[1.7,7.514],[4,7.552],[8,7.557],[12,7.539],[15.94,7.484],[18.05,7.454]])
export const bandS:XY[]=[[east.bay,1.7],[hedgeEnd,1.7],[hedgeEnd,18.05],[hedgeStart,18.05],
  [hedgeStart,east.bayS],[east.bay,east.bayS]]
const foot=profile([[12,7.612],[15.13,7.594],[16.35,7.594],[18.05,7.612],[19,7.584],[21.78,7.63],[26.7,7.747]])
const southBed:Ground=(u,v)=>mix(along(v),apron(v),(u-hedgeStart)/(verge-hedgeStart))
const soilRows=[1.7,4,6.99,7.7,8,10,12,13.42,15.94,17.6,18.05]
f.pad([east.bay,49.35,50.54,hedgeEnd],soilRows.slice(0,7),southBed,'earth',0)
f.pad([hedgeStart,49.35,50.54,hedgeEnd],soilRows.slice(6),southBed,'earth',0)
f.pad([hedgeEnd,verge],soilRows,(u,v)=>mix(southBed(hedgeEnd,v),
  kerb(v),(u-hedgeEnd)/(verge-hedgeEnd)),'curb',0)
f.skirt(soilRows.map(v=>[hedgeEnd,v]),southBed,.761)
f.skirt([[east.bay,1.7],[terrace.u,1.7],[hedgeEnd,1.7],[verge,1.7]],southBed,.823)
f.pad([east.e,hedgeStart],[12,15.13,16.35,18.05],(_,v)=>foot(v),'walk',0)
f.pad([45.297,east.e],[15.13,16.35],(_,v)=>foot(v),'walk',0)
f.skirt([[hedgeStart,12],[hedgeStart,15.13],[hedgeStart,16.35],[hedgeStart,18.05]],(_,v)=>foot(v),.262)

// South entrance and its pair of linear beds frame the paved forecourt.
const southGrade:Ground=(u,v)=>mix(foot(v),apron(v),(u-east.e)/(verge-east.e))
const west=28.65
f.pad([west,29.55,30.6,33.45,36.33,east.porch],[east.back-.461,16.27,18.05],()=>7.612,'walk',0)
const tailX=[west,29.55,30.6,33.45,36.33,east.porch,41.642,43.103,east.e,hedgeStart,50.54,hedgeEnd,verge]
const tailZ=[18.05,19,19.481,20.285,21.78,22.345,23.844,25.02,26.7]
export const southBeds:XY[][]=[[[41.642,19.481],[verge,19.481],[verge,23.844],[41.642,23.844]]]
for(let i=1;i<tailX.length;i++)for(let j=1;j<tailZ.length;j++){
  const x=tailX[i-1],v=tailZ[j-1]
  const earth=x>=41.642&&v>=19.481&&v<23.844
  f.pad([x,tailX[i]],[v,tailZ[j]],southGrade,earth?'earth':'walk',0)
}
f.skirt(tailX.map(x=>[x,26.7]),southGrade,.711)
f.skirt(tailZ.map(z=>[west,z]),southGrade,.574)
f.skirt([[hedgeStart,18.05],[49.35,18.05],[hedgeEnd,18.05]],southGrade,.386)
export const {level:bioThreeLevel,under:underBioThree}=courtSurface(f,grid,87)
