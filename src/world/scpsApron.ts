import {GradeField} from './studentGradeField'
import type {XYZ} from './mesh'
import type {XY} from './surveySites'
import {
  approachY,forecourt,levels,lipBack,lipCount,lipDepth,lipHeight,north,pavingV,south,stepEnds,stepsWest,
} from './scpsPlan'

// The pavement at Pereira flares in opposite directions around the booth.
// These transverse sections end on the original road crown, before the
// stop bar and keep-clear markings in studentStreet. Use the same triangles
// for walking, including the tapered ends of the three curb returns.
export const approach=new GradeField()
const start=(u:number):XYZ=>[u,forecourt(u,pavingV,true),pavingV]
const lines:XYZ[][]=[
  [start(7.21),[7.029,-6.021,39.365],[6.256,-6.164,40.471],[4.648,-6.371,41.278]],
  [start(10.26),[10.031,-5.989,39.696],[9.142,-6.136,41.331],[6.735,-6.429,42.678]],
  [start(13.58),[13.336,-5.913,39.246],[12.876,-5.996,40.461],[12.258,-6.037,41.624]],
  [start(16.28),[16.205,-5.809,39.075],[16.137,-5.849,40.034],[16.071,-5.878,41.114]],
  [start(20.83),[20.88,-5.704,39.135],[21.009,-5.717,40.413],[21.241,-5.683,41.42]],
  [start(24.57),[24.878,-5.606,39.338],[25.287,-5.543,40.695],[25.899,-5.447,41.975]],
]
for(let j=1;j<lines.length;j++){
  const left=lines[j-1],right=lines[j]
  for(let i=1;i<left.length;i++)approach.patch(left[i-1],left[i],right[i],right[i-1],j===1?'walk':'road')
}
function skirt(points:XYZ[]){
  for(let i=1;i<points.length;i++)approach.side(points[i-1],points[i],.353)
}
skirt(lines[0])
skirt(lines.map(row=>row[3]))
skirt(lines.at(-1)!)

const curb:XYZ[]=[[25.899,-5.291,41.975],[28.807,-5.122,42.806],[33.812,-4.859,43.316],[38.995,-4.597,43.856],[44.199,-4.315,44.513]]
function atCurb(x:number):XYZ{
  let i=0
  while(i<curb.length-2&&x>curb[i+1][0])i++
  const [u,h,v]=curb[i],[a,y,b]=curb[i+1],t=(x-u)/(a-u)
  return [x,h+(y-h)*t,v+(b-v)*t]
}
function walkEdge(p:XYZ,d:number):XYZ{
  return [p[0],p[1]+d,p[2]]
}
const kerb=lines[5]
const toes=[start(24.57),walkEdge(kerb[1],.064),walkEdge(kerb[2],.133),curb[0]]
skirt(toes)
const post:XYZ[]=[start(26.286),[26.31,-5.422,39.48],[26.5,-5.402,40.736],atCurb(26.664)]
const jamb:XYZ[]=[start(stepsWest),[28.16,lipHeight(3),38.922],[28.48,-5.216,40.811],curb[1]]
for(let j=1;j<4;j++){
  approach.patch(toes[j-1],toes[j],post[j],post[j-1],'walk')
  approach.patch(post[j-1],post[j],jamb[j],jamb[j-1],'walk')
}
// The end of each extra step dies into the slope. A short return closes
// the riser up to the joint where the two sidewalk planes meet again.
for(let i=1;i<stepEnds.length;i++){
  const u=stepEnds[i-1],x=stepEnds[i],n=lipCount((u+x)/2)
  const end=(a:number):XYZ=>[a,lipHeight(n),lipBack(a)+n*lipDepth]
  const edge=(a:number)=>atCurb(a+.647*(1-Math.min(1,(a-stepsWest)/5.652)))
  const mid=(a:number):XYZ=>{
    const [,y,v]=edge(a)
    const height=a<30.26?lipHeight(3):a<33.53?lipHeight(4):lipHeight(5)
    return [a,(height+y)/2,(lipBack(a)+lipCount(a)*lipDepth+v)/2]
  }
  const l=i===1?jamb[2]:mid(u),r=mid(x)
  approach.patch(end(u),l,r,end(x),'walk')
  approach.patch(l,edge(u),edge(x),r,'walk')
  if(u===30.26||u===33.53)approach.side(end(u),l,.236)
}
// The retaining wall beyond the last tread meets a second sidewalk
// above the theatre passage. Return each paving surface to its own grade.
const walk:XYZ[]=[[36.26,lipHeight(5),40.638],[37.66,-4.816,40.691],[39.12,-4.789,40.691],[41.17,-4.751,40.691]]
for(let i=1;i<walk.length;i++){
  const a=walk[i-1],b=walk[i]
  approach.patch(a,atCurb(a[0]),atCurb(b[0]),b,'walk')
}
approach.patch([37.66,-4.826,39.66],walk[1],walk[3],[41.17,-4.819,39.66],'walk')
const h=levels[1]
approach.patch([37.66,h,38.56],[37.66,-5.454,39.28],[38.32,-5.412,39.28],[38.32,h,38.56],'walk')
approach.patch([38.32,h,36.38],[38.32,h,38.56],[41.17,-5.468,38.56],[41.17,-5.466,36.38],'walk')
approach.patch([38.32,h,38.56],[38.32,-5.412,39.28],[41.17,-5.116,39.28],[41.17,-5.468,38.56],'walk')
skirt([walk[3],atCurb(41.17)])
for(const v of [north,south]){
  const a=approachY(v),d=v+(v<0?-1:1),h=a+(v<0?.034:.115)
  approach.patch([-37.68,a,v],[-37.68,h,d],[-34.77,h,d],[-34.77,a,v],'walk')
  skirt([[-37.68,h,d],[-34.77,h,d]])
}
export function approachLevel(u:number,v:number){
  if(u<0){
    if(u< -37.68||u> -34.77||Math.min(Math.abs(v-south),Math.abs(v-north))>1.001)return
  }else if(u<4.62||u>41.18||v<36.37||v>44.23)return
  return approach.level(u,v)
}

// A low island links the booth to the last pier. Keep the walking route
// across it clear between the two, on the same falling grade as the drive.
export const island=new GradeField()
const points:XY[]=[
  [15.226,28.684],[17.21,28.684],[17.21,31.747],[17.037,35.764],[16.826,36.057],
  [16.54,36.204],[15.99,36.204],[15.697,36.057],[15.482,35.764],[15.226,31.747],
]
const islandY=(u:number,v:number)=>forecourt(u,v,true)+.108
island.polygon(points,islandY,'walk')
island.skirt([...points,points[0]],islandY,.142)
