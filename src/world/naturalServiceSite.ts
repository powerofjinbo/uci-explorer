import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {bisonGrid,metric,naturalGrid,naturalOneGrid,plan,type XY} from './surveySites'
import {serviceEdge} from './bisonDrive'
import {main} from './naturalOnePlan'
import {frontCourt} from './naturalOneSite'
import {west} from './naturalPlan'

// Two short service flights approach Biological Court from opposite
// sides. Coordinates remain in the respective laboratory wing frames.
export const dock=new CourtGrade(),delivery=new CourtGrade()
export const flights=[
  {field:dock,start:-50.612,v:3.977,width:2.113,count:10,pitch:.324,upper:8.432,lower:6.862},
  {field:delivery,start:-13.367,v:-46.892,width:1.741,count:9,pitch:.309,upper:11.678,lower:10.239},
]
export function step(j:number,i:number,z:number):XY{
  const {start,v,pitch}=flights[j]
  return j?[v+z,start-i*pitch]:[start+i*pitch,v+z]
}
export function rise(j:number,i:number){
  const {lower,upper,count}=flights[j]
  return upper+(lower-upper)*i/count
}
for(const [j,{field:f,width,count,lower}] of flights.entries()){
  const point=(i:number,h:number,z:number):[number,number,number]=>{
    const [u,v]=step(j,i,z)
    return [u,h,v]
  }
  for(let i=0;i<count;i++){
    const y=rise(j,i)
    f.side(point(i,y,0),point(i,y,width),y-rise(j,i+1)+.122)
    if(!i)continue
    const a=point(i-1,y,0),b=point(i-1,y,width),c=point(i,y,width),d=point(i,y,0)
    f.patch(a,b,c,d,'walk')
    f.side(a,d,y-lower+.359)
    f.side(c,b,y-lower+.359)
  }
}

const [top,bottom]=[step(0,0,0)[0],step(0,9,0)[0]]
const north=flights[0].v,south=north+flights[0].width
export const walls517={outside:-51.735,inside:-46.756,rear:-12.064,screen:.006,far:16.052}
const {outside,inside,rear,screen,far}=walls517
const curb=profile([[-13.774,-54.135],[-12.47,-56.474],[-10.87,-58.039],[-8.909,-59.434],
  [-3.345,-59.058],[4.586,-58.006],[12.455,-56.398],[19.323,-54.839],[24.216,-53.618],
  [30.101,-52.269]])
const bank=profile([[-13.774,7.021],[-8.909,7.308],[-3.345,7.771],[0,8.043],
  [north,8.396],[south,8.548],[12.455,9.145],[far,9.455],[19.323,9.672],[24.216,9.908],[30.101,9.993]])
const walk=(x:number,v:number)=>bank(v)-.024+.018*(x-curb(v))
const upper=(x:number,v:number)=>{
  const k=Math.max(0,Math.min(1,(x-curb(v)-1.501)/(outside-curb(v)-1.501)))
  return (1-k)*walk(x,v)+k*flights[0].upper
}
const stations=[-13.774,-12.47,-10.87,-8.909,-3.345,0,north,south,12.455,far,19.323,24.216,30.101]
const walkEdge=(v:number)=>Math.min(curb(v)+1.688,outside-.067)
dock.run(stations,curb,walkEdge,walk,'walk',true,.477)
for(const part of [stations.slice(0,7),stations.slice(7,10)]){
  dock.run(part,walkEdge,()=>outside,(x,v)=>walk(x,v)+.112,'earth',true,.646)
}
dock.run(stations.slice(6,8),walkEdge,()=>top,upper,'walk',true,.412)
dock.run(stations.slice(9),walkEdge,()=>-46.268,(u,v)=>bank(v)+.18+.074*(u-walkEdge(v)),
  'earth',true,.771)

// Grade of the recessed west doorway in naturalOneSite. The loading
// apron stops precisely at the two existing paving rectangles.
const bay=(u:number,v:number)=>{
  if(u===-45.62&&v>=2.849&&v<=7.418)return frontCourt.level(u,v)!
  if(u===bottom&&v>=north&&v<=south)return flights[0].lower
  const drain=.0156*Math.abs(u+44.096)
  return 6.612+drain+.0056*(v+10)+.105*Math.min(1,Math.max(0,(v+2)/3))
}
dock.pad([outside,-48.54,-44.12,main.w],[-13.774,rear,-8.205,-3.87,-1.442],bay,'walk',.411)
dock.pad([outside,-48.54,inside],[-1.442,screen],bay,'walk',.513)
dock.pad([inside,-45.62,-44.12,main.w],[-1.442,0,2.849],bay,'walk',.353)
dock.pad([inside,-45.62],[2.849,north],bay,'walk',.436)
dock.pad([bottom,inside,-45.62],[north,south],bay,'walk',.349)
dock.pad([inside,-45.62],[south,7.418],bay,'walk',.381)
dock.pad([inside,-45.62,-44.12,main.w],[7.418,11.769,14.486,far],bay,'walk',.37)
dock.pad([outside,inside],[screen,north],()=>6.867,'walk',.321)
dock.pad([outside,inside],[south,far],()=>6.922,'walk',.321)

// Natural Sciences II. The strip behind the hedge stands 1.44 m
// above the bottom landing. Nine risers are visible in the 2025 ortho.
const t=flights[1],low=step(1,t.count-1,0)[1],e=t.v+t.width
const flat=(u:number,v:number)=>11.69+.006*(Math.min(v,-1)+6)-.003*(u+45)
const service=(u:number,v:number)=>v<=-11.4?t.upper:flat(u,v)
const opening=-7.615,returnAt=-5.696
export const hedgeA:XY[]=[[-46.996,-3.221],[-46.563,10.51]],hedgeB:XY[]=[[-44.563,-14.822],[-44.563,opening]]
const stations402=serviceEdge.map(([u,v,y])=>[...metric(naturalGrid,...plan(bisonGrid,u,v)),y])
const boundary=profile(stations402.map(([u,v])=>[v,u]))
const roadY=profile(stations402.map(([,v,y])=>[v,y]))
const left=(v:number)=>Math.max(boundary(v)+.417,-49.31-.011*v)
const sideRise=profile([[-21.851,10.052],[low,10.373],[t.start,10.552],[-8.9,10.876],
  [-2,11.017],[7,11.345],[10.613,11.508]])
const landing=(u:number,v:number)=>t.lower+.009*(v-low)-.008*(u-t.v)
delivery.pad([t.v,e],[-22.157,-18.713,low],landing,'walk',.422)
delivery.pad([t.v,e],[t.start,-10.938,opening],service,'walk',.623)
delivery.pad([t.v,e,west],[opening,returnAt],service,'walk',.559)
delivery.pad([e,west],[returnAt,-2,3.773,7.306,10.595],service,'walk',.422)
const topPath=(u:number,v:number)=>11.678+.01*(v-11.42)+.075*Math.min(0,u+47.154)
delivery.pad([-50.51,-47.643,e,west],[10.595,12.704],topPath,'walk',.721)
delivery.run([10.595,12.704],boundary,()=>-50.51,topPath,'walk',true,.436)
// The asphalt widens beyond the service junction and continues to a
// narrow pale curb below the four crowns on the planted bank.
const rows=[-21.851,-20.386,-18.713,low,t.start,-8.9,opening,returnAt,-2,2,7,10.595,
  ...stations402.slice(1,-1).map(p=>p[1])].sort((a,b)=>a-b)
const blend=(y:number,top:number,v:number)=>y+(top-y)*Math.max(0,(v-8.436)/(10.595-8.436))
const shoulder=(u:number,v:number)=>roadY(v)-.0032*(u-boundary(v))
const bankY=(u:number,v:number)=>blend(sideRise(v)+.54*Math.min(1,(u-left(v))/2.31),topPath(u,v)+.099,v)
const gutter=(v:number)=>left(v)-.271
delivery.run(rows,boundary,gutter,shoulder,'stall',true,0)
delivery.run(rows,gutter,left,(u,v)=>shoulder(u,v)+.011,'gutter',true,.292)
delivery.run(rows,left,()=>t.v,bankY,'earth',true,.65)
delivery.pad([e,west],[-21.851,low,t.start,opening],(u,v)=>
  v<t.start?landing(u,v)+.459:11.76,'earth',.857)
delivery.pad([t.v,e],[returnAt,-2,7,10.595],(u,v)=>flat(u,v)+.082,'earth',.611)
const first=courtSurface(dock,naturalOneGrid,66),second=courtSurface(delivery,naturalGrid,65)
export const serviceLevel=(x:number,z:number)=>first.level(x,z)??second.level(x,z)
export const underService=(x:number,z:number,y:number)=>first.under(x,z,second.under(x,z,y))

export function serviceObstacle(x:number,z:number,r:number){
  if(Math.abs(x+302)>42||Math.abs(z-221)>51)return false
  const [u,v]=metric(naturalOneGrid,x,z)
  const inBox=(a:number,b:number,c:number,d:number)=>u>a-r&&u<b+r&&v>c-r&&v<d+r
  if(inBox(outside-.126,outside+.12,rear,north)||
    inBox(outside,inside,screen-.107,north)||inBox(outside,inside,south,far)||
    inBox(-46.168,-42.925,14.537,far))return true
  if(u>top-r-.35&&u<bottom+r+.326&&Math.min(Math.abs(v-north),Math.abs(v-south))<r+.088)return true
  const [a,b]=metric(naturalGrid,x,z)
  if(b>low-r-.287&&b<t.start+r+.295&&Math.min(Math.abs(a-t.v),Math.abs(a-e))<r+.094)return true
  return b> -3.3-r&&b<10.484+r&&Math.abs(a+46.871-.022*b)<.457+r||
    b> -14.846-r&&b<opening+r&&Math.abs(a+44.563)<.442+r
}
