import { CourtGrade, courtSurface, profile } from './highBayGrade'
import { divisions, type Finish, type Ground } from './studentGradeField'
import { engineeringLabGrid, metric, type XY } from './surveySites'
import { depth, entry, half, sill } from './engineeringLabPlan'

// Door, bridge and parking levels all use the 323 grid. The west edge
// and the short drop behind the service court tie into Engineering Gateway.
export const field=new CourtGrade()
export const westEdge=-35.4
export const jointV=42.16
export const endV=42.27
export const wallEnd=-17.3
const joint:XY[]=[
  [-34,12.15],[-30.75,12.04],[-27.5,11.96],[-24.25,11.92],[-21,11.88],[-17.75,11.93],
  [-14.5,11.98],[-11.25,12.2],[-8,12.43],[-4.75,12.5],[0,12.48],[8.25,12.46],
  [14.75,12.5],[24.5,12.49],[31,12.5],[jointV,12.5],
]
const west=profile(joint)
export const lower=profile([[westEdge,11.35],[-33,11.48],[-30,11.65],[-27,11.9],
  [-24,12.1],[-22,12.19],[wallEnd,12.2]])
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.min(1,Math.max(0,t))

function surveyed(rows:number[],stations:number[][]):Ground{
  const cross=stations.map(([,...values])=>profile(rows.map((v,i)=>[v,values[i]])))
  return (u,v)=>{
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1][0],b=stations[i][0]
      if(u<=b)return mix(cross[i-1](v),cross[i](v),(u-a)/(b-a))
    }
    return cross[cross.length-1](v)
  }
}

const frontGrade=surveyed([-34,-30.5,-27.595,-24.49,-21.535,-depth],[
  [westEdge,12.15,12.034,11.962,11.923,11.887,11.921],
  [-30.71,12.06,12.005,11.956,11.932,11.901,11.881],
  [-23.61,12.05,11.972,11.925,11.904,11.893,11.916],
  [-18.556,11.976,11.948,11.87,11.861,11.879,11.914],
  [-14.55,11.575,11.75,11.808,11.837,11.825,11.902],
  [-9.95,11.472,11.6,11.693,11.785,11.843,11.898],
  [-5.66,11.388,11.516,11.605,11.662,11.811,11.913],
  [3.41,11.181,11.301,11.375,11.51,11.739,11.893],
  [7.13,11.212,11.349,11.425,11.563,11.768,11.884],
  [11.36,11.152,11.388,11.614,11.715,11.879,11.897],
  [16.061,10.939,11.348,11.698,11.782,11.884,11.912],
  [20.46,10.812,11.268,11.727,11.824,11.874,11.93],
  [24.11,10.77,11.222,11.751,11.848,11.881,11.879],
  [28.47,10.615,11.018,11.673,11.823,11.889,11.802],
  [32.518,10.431,11.029,11.791,11.904,11.844,11.787],
  [35.52,10.39,11.179,11.854,11.921,11.835,11.791],
])
const gateY=(x:number)=>x<=-33.558?west(-depth):mix(west(-depth),11.882,(x+33.558)/2.918)
const easternY=(x:number)=>mix(11.786,11.791,(x-half)/(35.52-half))
const north:Ground=(u,v)=>{
  if(Math.abs(v+depth)<.0001&&u<=-half)return gateY(u)
  if(Math.abs(v+depth)<.0001&&u>=half)return easternY(u)
  if(Math.abs(u+4.86)<.0001&&v>=-24.49)
    return mix(frontGrade(u,-24.49),frontGrade(u,-depth),(v+24.49)/(24.49-depth))
  if(Math.abs(u-22.354)<.0001&&v>=-24.49)
    return mix(frontGrade(u,-24.49),sill,(v+24.49)/(24.49-depth))
  if((Math.abs(u-18.106)<.0001||Math.abs(u+18.556)<.0001)&&v>=-24.49)
    return mix(frontGrade(u,-24.49),sill,(v+24.49)/(24.49-depth))
  const h=frontGrade(u,v)
  if(u< -34)return mix(west(v),h,(u-westEdge)/1.4)
  if(u>33&&v>=-21.535)return mix(h,11.791,(u-33)/1.885)
  if(Math.abs(u)>=entry.inner-.314&&Math.abs(u)<=entry.outer+.139)
    return mix(h,sill,(v+21.535)/(21.535-depth))
  return h
}

export const treeWell={u:-25.978,v:-26.448,r:3.428,inner:3.238,top:12.473,soil:12.394}
export const hedge={x:-4.86,u:18.106,z:-19.837,v:-depth}
export const wedge={x:-18.189,u:hedge.x,z:-25.463,v:-20.026}
export const wallLine=(u:number)=>mix(wedge.z,wedge.v,(u-wedge.x)/(wedge.u-wedge.x))
export const slopingHedge:XY[]=[[-15.64,-24.49],[-12.982,-24.49],[-4.86,-21.239],
  [-2.384,-19.837],[-4.86,-19.837],[-4.86,-20.026]]
export const timber=[
  {first:35.52,run:.377,count:10,top:11.791,low:10.337},
  {first:40.08,run:.396,count:12,top:10.337,low:8.595},
  {first:45.86,run:.351,count:11,top:8.595,low:7.012},
]
export const steps={z:-21.39,v:-19.09,end:52.68}
export const nosing=(j:number,i:number)=>timber[j].first+timber[j].run*i
export const tread=(j:number,i:number)=>mix(timber[j].top,timber[j].low,(i+1)/timber[j].count)
export const landing=(j:number)=>j<timber.length-1?timber[j+1].first:50.217
const edgeOfWalk=timber[0].first

// Grass and timber receive custom finishes. 'step' keeps those triangles
// in the query mesh while reserving their rendering for the court.
export const lawns:typeof field.faces=[]
function grass(draw:()=>void){
  const from=field.faces.length
  draw()
  lawns.push(...field.faces.slice(from))
}
function strip(us:number[],a:(x:number)=>number,b:(x:number)=>number,f:Finish|'grass'){
  if(f==='grass')grass(()=>field.run(us,a,b,north,'step'))
  else field.run(us,a,b,north,f)
}

function circle(){
  const {u,v,r,inner,top,soil}=treeWell
  const size=3.79
  const edge:XY[]=[],ring:XY[]=[],bed:XY[]=[]
  for(let j=0;j<64;j++){
    const t=j*Math.PI/32,x=Math.cos(t),z=Math.sin(t),l=size/Math.max(Math.abs(x),Math.abs(z))
    edge.push([u+l*x,v+l*z])
    ring.push([u+r*x,v+r*z])
    bed.push([u+inner*x,v+inner*z])
  }
  const sheet=(outside:XY[],inside:XY[],level:Ground,f:Finish)=>{
    for(let i=0;i<64;i++){
      const j=(i+1)%64,[x,z]=outside[i],[a,b]=outside[j],[c,d]=inside[j],[l,k]=inside[i]
      field.patch([x,level(x,z),z],[a,level(a,b),b],[c,level(c,d),d],[l,level(l,k),k],f)
    }
  }
  sheet(edge,ring,north,'walk')
  sheet(ring,bed,()=>top,'curb')
  field.skirt([...ring,ring[0]],()=>top,.686)
  field.skirt([...bed,bed[0]],()=>top,.12)
  field.polygon(bed,()=>soil,'earth')
  // Match all square-to-circle stations in the surrounding pavement.
  const us=edge.slice(40,57).map(([x])=>x)
  const vs=[-34,-30.75,-30.5,...[...edge.slice(56),...edge.slice(0,9)].map(([,z])=>z),-21,-depth]
  const x0=u-size,x1=u+size
  const cuts=divisions(westEdge,x0,1.9,[-33.558,-half])
  const side=[...vs,-27.5,-24.25].sort((a,b)=>a-b)
  field.pad(cuts,side,north,'walk',0)
  field.pad(us,[-34,-30.75,v-size],north,'walk',0)
  field.pad(us,[v+size,-21,-depth],north,'walk',0)
  field.pad(divisions(x1,-18.556,1.82,[-entry.inner,-entry.outer]),vs,north,'walk',0)
  field.skirt(side.map(z=>[westEdge,z]),north,.447)
  field.skirt([...cuts,...us.slice(1),-18.556].map(x=>[x,-34]),north,.557)
}

function mainWalk(){
  circle()
  const l=-18.556,r=edgeOfWalk
  const us=divisions(l,r,1.804,[-entry.inner,-15.64,-12.982,-4.86,2.576,4.186,16.286,18.106,
    entry.inner,22.354,entry.outer,24.173,30.64,33.67])
  const range=(a:number,b:number)=>us.filter(u=>u>=a&&u<=b)
  const westArc=(x:number)=>x<.976?-27.595:-29.195+Math.sqrt(Math.max(0,2.56-(x-.976)**2))
  const eastArc=(x:number)=>x>5.786?-27.595:-29.195+Math.sqrt(Math.max(0,2.56-(x-5.786)**2))
  const arc=(x:number)=>x<2.576?westArc(x):x<4.186?-29.195:eastArc(x)
  const stations=[...us,.976,1.384,1.819,2.15,2.441,2.527,4.229,4.32,4.61,4.947,5.383,5.786].sort((a,b)=>a-b)
  for(let j=1;j<stations.length;j++){
    const x=stations[j-1],u=stations[j],mid=(x+u)/2
    const path=mid>2.576&&mid<4.186
    const f=path?'walk':'grass'
    strip([x,u],()=>-34,()=>-30.5,f)
    strip([x,u],()=>-30.5,arc,f)
    strip([x,u],arc,()=>-24.49,mid<22.354?'walk':'grass')
  }
  const a=-15.64,b=-12.982,c=hedge.x,d=hedge.u
  const low=(u:number)=>Math.max(-24.49,wallLine(u)-1.213)
  strip(range(l,a),()=>-24.49,()=>-depth,'walk')
  strip(range(a,b),()=>-24.49,wallLine,'earth')
  strip(range(b,c),()=>-24.49,low,'grass')
  strip(range(b,c),low,wallLine,'earth')
  strip(range(a,c),wallLine,()=>-depth,'walk')
  // Rounded corners at the two returns to the east entry.
  const turn=(u:number)=>u<16.286?-24.49:-22.67-Math.sqrt(Math.max(0,1.82**2-(u-16.286)**2))
  const small=[...range(c,d),16.793,17.225,17.584,17.868,18.034].sort((a,b)=>a-b)
  strip(small,()=>-24.49,turn,'walk')
  strip(small,turn,()=>hedge.z,'grass')
  strip(small,()=>hedge.z,()=>-depth,'earth')
  strip(range(d,22.354),()=>-24.49,()=>-depth,'walk')
  const bend=(u:number)=>u>24.173?-21.535:-23.354+Math.sqrt(Math.max(0,1.819**2-(u-24.173)**2))
  const outer=[...range(22.354,r),22.41,22.62,22.919,23.275,23.711].sort((a,b)=>a-b)
  strip(outer,()=>-24.49,bend,'grass')
  strip(outer,bend,()=>-depth,'walk')
  field.skirt(stations.map(x=>[x,-34]),north,.721)
  field.skirt([-34,-30.5,-27.595,-24.49,-21.535,steps.z,steps.v,-depth].map(v=>[r,v]),north,.764)
  for(const sign of [-1,1]){
    const ends=[sign*entry.inner,sign*entry.outer].sort((a,b)=>a-b)
    field.pad(ends,[-depth,-entry.back],()=>sill,'step',0)
  }
}

function flights(){
  for(let j=0;j<timber.length;j++){
    const {count}=timber[j]
    for(let i=0;i<count;i++){
      const x=nosing(j,i),u=i===count-1?landing(j):nosing(j,i+1)
      field.pad([x,u],[steps.z,steps.v],()=>tread(j,i),'step',0)
    }
  }
  const foot=profile([[landing(2),7.012],[51.442,6.946],[steps.end,6.782]])
  field.pad([landing(2),51.442,steps.end],[steps.z,steps.v],u=>foot(u),'walk',.577)
}

const rear=surveyed([depth,20.82,23.21,27.14,31.46,34.92,38.93,jointV,endV],[
  [westEdge,12.47,12.49,12.49,12.49,12.5,12.5,12.5,12.5,12.5],
  [-33.558,12.46,12.47,12.48,12.48,12.48,12.47,12.47,12.48,12.48],
  [-30.64,11.971,11.963,11.937,11.964,12.187,12.271,12.353,12.434,12.436],
  [-27.58,11.964,11.952,11.942,11.929,11.941,12.051,12.174,12.294,12.298],
  [-23.42,11.93,11.922,11.901,11.88,11.877,11.962,12.081,12.205,12.206],
  [-18.146,11.93,11.897,11.888,11.896,11.882,11.934,11.998,12.206,12.203],
  [-14.851,11.93,11.897,11.865,11.876,11.87,11.924,12.013,12.204,12.204],
  [-9.417,11.93,11.828,11.791,11.942,11.893,11.896,11.944,11.944,11.943],
  [-5.61,11.93,11.786,11.753,11.933,11.831,11.855,11.816,11.807,11.809],
  [.212,11.913,11.79,11.761,11.852,11.825,11.787,11.758,11.737,11.74],
  [4.32,11.914,11.813,11.812,11.87,11.89,11.833,11.751,11.704,11.705],
  [10.09,11.915,11.804,11.832,11.864,11.895,11.827,11.769,11.725,11.726],
  [15.335,11.91,11.803,11.8,11.846,11.955,11.853,11.803,11.768,11.767],
  [19.2,11.913,11.81,11.773,11.915,11.953,11.845,11.788,11.732,11.732],
  [24.092,11.897,11.74,11.717,11.841,11.83,11.784,11.712,11.64,11.639],
  [28.44,11.877,11.761,11.736,11.91,11.805,11.714,11.709,11.584,11.579],
  [33.27,11.811,11.79,11.831,11.778,11.731,11.707,11.71,11.683,11.679],
])
const court:Ground=(x,v)=>{
  if(x<=-33.558)return west(v)
  if(Math.abs(x-wallEnd)<.001&&v>=jointV)return lower(x)
  if(x< -30.64&&v<31.456){
    const inside=rear(-30.64,v)
    return mix(inside,rear(x,v),(v-25.9)/5.556)
  }
  if(Math.abs(v-24.58)<.0001&&x>=roadLimit){
    const u=mix(roadLimit,backEdge(v),2/3)
    if(x>=u)return mix(rear(u,v),rear(backEdge(v),v),(x-u)/(backEdge(v)-u))
  }
  return rear(x,v)
}
const service=profile([[-depth,11.882],[-14.55,11.955],[-8.343,11.921],[6.157,11.926],[depth,11.971]])
function passage(){
  const stations=divisions(-depth,depth,2.221,[...joint.map(p=>p[0]),6.143,12.097])
  field.pad([westEdge,-33.558],stations,(_,v)=>west(v),'road',0)
  field.pad([-33.558,-half],stations,(x,v)=>v===-depth?gateY(x):service(v),'walk',0)
  field.pad([-half,-28.273],[6.143,12.097],(_,v)=>service(v),'walk',0)
  field.skirt(stations.map(v=>[-33.558,v]),(_,v)=>west(v),.769)
  field.skirt(stations.map(v=>[westEdge,v]),(_,v)=>west(v),.524)
}

// The retaining wall follows the curved road below the test floor.
export const padBoundary:XY[]=[
  [-depth,35.52],[-17.143,36.244],[-17.023,44.938],[-15.907,45.229],
  [-12.461,44.721],[-8.36,43.696],[-3.344,42.429],[1.368,41.498],
  [5.707,40.633],[10.524,39.59],[14.826,38.648],[17.516,38.027],
  [depth,37.747],[20.84,36.941],[23.102,35.025],[24.58,34.281],
]
export const padEdge=profile(padBoundary)
const eastGrade=surveyed([-depth,-12.682,-7.044,-1.052,2.624,7.512,12.434,depth,23.104,24.58],[
  [half,11.786,11.871,11.851,11.92,11.921,11.902,11.909,11.851,11.777,11.813],
  [33.311,11.791,11.762,11.81,11.769,11.707,11.835,11.817,11.764,11.847,11.837],
  [36.13,11.812,11.769,11.835,11.757,11.741,11.854,11.856,11.752,11.833,11.807],
  [39.161,11.812,11.842,11.867,11.853,11.827,11.898,11.864,11.823,11.823,11.821],
  [43.711,11.88,11.832,11.911,11.921,11.921,11.951,11.905,11.821,11.813,11.802],
])
export const outside=divisions(-depth,24.58,1.884,padBoundary.map(p=>p[0]))
const east:Ground=(u,v)=>{
  if(Math.abs(v+depth)<.0001)return easternY(u)
  if(Math.abs(v-24.58)<.0001)return court(u,v)
  if(Math.abs(u-half)<.0001&&v>=depth)
    return profile([depth,20.82,22.866,24.58].map(z=>[z,court(half,z)]))(v)
  return v>=depth&&u<32.14?mix(court(u,v),eastGrade(u,v),(u-half)/1.5):eastGrade(u,v)
}
function testing(){
  const byWidth=(t:number)=>(v:number)=>mix(half,padEdge(v),t)
  for(let k=1;k<=6;k++){
    const f=k===6?'curb':'road'
    field.run(outside,byWidth((k-1)/6),byWidth(k/6),east,f,true)
  }
  field.skirt(outside.map(v=>[padEdge(v),v]),east,5.46,'curb')
}

const parkingRows=[24.58,28.271,32.742,33.56,34.837,36.101,38.948,39.876,41.152,jointV,endV]
export const backEdge=profile([[24.58,padEdge(24.58)],[27.63,32.224],[31.842,30.058],
  [34.684,29.54],[38.346,28.419],[endV,25.996]])
const roadLimit=24.632
function serviceLot(){
  const xs=divisions(westEdge,roadLimit,2.173,[-33.558,-33,-30.64,-30,-27.58,-27,-24,-23.42,-22,-20.132,-18.146,wallEnd,
    -10.624,-8.312,-6.583,-2.17,-.467,.212,2.994,4.32,10.09,15.335,16.768,19.2])
  const rows=[depth,20.82,22.866,...parkingRows]
  for(let j=1;j<rows.length;j++){
    const z=rows[j-1],v=rows[j],t=(z+v)/2
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1],u=xs[i],a=(x+u)/2
      const paved=(t>=32.742&&a>-.467)||(t>=24.58&&a>15.335)||(t>=38.948&&a> -10.624)
      const below=z>=jointV&&a<wallEnd
      const f=paved?'stall':a< -18.146&&t>34.837?'walk':'road'
      field.run([x,u],()=>z,()=>v,below?lower:court,f)
    }
    if(t<24.58)field.run([roadLimit,27.833,half],()=>z,()=>v,court,'road')
    else{
      const edge=(k:number)=>(v:number)=>mix(roadLimit,backEdge(v),k)
      for(let k=1;k<=3;k++)field.run([z,v],edge((k-1)/3),edge(k/3),court,k===3?'gutter':'stall',true)
    }
  }
  field.skirt(xs.filter(x=>x<=wallEnd).map(x=>[x,jointV]),court,1.663)
  field.skirt(xs.filter(x=>x<=wallEnd).map(x=>[x,endV]),lower,.531)
  field.skirt([...xs.filter(x=>x>=wallEnd),backEdge(endV)].map(x=>[x,endV]),court,.638)
  field.skirt(parkingRows.map(v=>[backEdge(v),v]),court,1.42)
  field.skirt(rows.filter(v=>v<=jointV).map(v=>[westEdge,v]),court,.429)
  field.skirt([[westEdge,endV],[westEdge,jointV]],lower,.438)
  // The upper yard ramps down on the inside of this boundary wall.
  field.skirt([depth,20.82,22.866,24.58,28.271,31.456].map(v=>[-33.558,v]),(_,v)=>west(v),.819)
}

mainWalk()
flights()
passage()
testing()
serviceLot()
const surface=courtSurface(field,engineeringLabGrid,62)
// Snap the inverse rotation at exact metre seams. A few ulps below
// v=-34 would otherwise send the lookup to the adjacent terrain bucket.
export function engineeringLabLevel(x:number,z:number){
  if(Math.abs(x-engineeringLabGrid.x)>=62||Math.abs(z-engineeringLabGrid.z)>=62)return
  const [u,v]=metric(engineeringLabGrid,x,z)
  return field.level(Math.round(u*1e9)*1e-9,Math.round(v*1e9)*1e-9)
}
export const underEngineeringLab=surface.under
