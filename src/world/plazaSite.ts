import {metric,plazaGrid,socialLectureGrid,type XY} from './surveySites'
import {lectureBase,rect} from './plazaPlan'
import {alcoveBack,doorWall} from './socialLecturePlan'

export const nearPlaza=(x:number,z:number)=>x>240&&x<377&&z> -175&&z< -72
export const plazaWater=468890343
export const underBridge=5.821,step=.1545,lowerLevel=underBridge+4*step,upperLevel=underBridge+12*step
export const pavers=5.348,northFoot=4.9,eastPaving=6.519
export const southTree={x:3.426,z:42.731,w:3.07,d:2.757,soil:7.965}
export const northBed={x:21.474,z:4.279,w:2.354,d:4.703,soil:6.366,top:6.514}
export const bikeLamp:XY=[-.548,40.522]
export const bikeRow={x:-5.276,z:44.914,n:6,spacing:1.143}
export const incline={u:35.991,v:35.342,angle:.269,length:10.306,r:1.297}
export const slopeLevel=(v:number)=>6.494+.05267*v
const cs=Math.cos(incline.angle),sn=Math.sin(incline.angle)
export function rampCoords(u:number,v:number):XY{
  return [cs*(u-incline.u)+sn*(v-incline.v),-sn*(u-incline.u)+cs*(v-incline.v)]
}
export function rampPoint(u:number,v:number):XY{
  return [incline.u+cs*u-sn*v,incline.v+sn*u+cs*v]
}
export const basin:XY[]=[
  [14.525,20.58],[15.241,25.952],[16.726,26.003],[18.671,25.586],
  [19.153,23.443],[18.432,20.987],[17.334,20.577],[15.429,20.483],
]
// The tree by the road is in raised soil. The smaller tree at the
// auditorium end is planted almost flush with the upper landing.
export const lectureBeds:{outer:XY[],soil:number,top:number,pad:number}[]=[
  {outer:[[5.311,12.892],[7.457,10.081],[8.861,9.519],[11.975,10.628],
    [10.878,14.41]],soil:5.784,top:5.947,pad:.283},
  {outer:[[9.911,2.922],[11.611,1.143],[13.263,2.695],[11.584,4.249]],
    soil:5.236,top:5.268,pad:.104},
  {outer:[[-14.066,.04],[-11.38,.05],[-11.795,2.854],[-13.91,2.493]],
    soil:5.453,top:5.717,pad:.285},
]
export const lectureBenches:XY[][]=[
  [[-7.58,7.676],[-7.333,7.191],[-5.592,7.436],[-5.722,8.099]],
  [[-5.722,8.099],[-5.592,7.436],[-2.151,8.792],[-2.421,9.425]],
]
export const lecturePost:XY=[10.116,12.612]
export type GradePatch={path:XY[],top:number,base:number,rim:number,kind:number}

function patch(path:XY[],top:number,base:number,rim=0,kind=0):GradePatch{
  return {path,top,base,rim,kind}
}

// Shared edges of the four stepped approaches. The outlines below are
// also used for point/mesh comparison and ground preparation. The first
// four risers reach the lower plaza. Eight more climb to Plaza A.
export const course:GradePatch[]=[]
// The western stair climbs to the Ring walk, one metre below 1100.
// Returns across its eight treads fit a straight run and a folded end
// against the retaining wall of the lower portal.
export const westStep={left:-17.047,bend:-13.522,right:-9.756,first:12.18,run:.462,
  tail:2.818,top:6.628,landing:18.968}
const {left,bend,right,first,run,tail,top,landing}=westStep
const start=first+tail-.146
export const railReturn=.309
export const courtRails=[
  [right-.204,start,right-.204,start+7*run,pavers,top],
  [16.187,32.601,18.346,31.047,upperLevel,lowerLevel],
  [18.49,35.897,20.74,34.276,upperLevel,lowerLevel],
  ...[20.941,22.102,23.414].map(u=>[u,18.66,u,17.391,lowerLevel,underBridge]),
]
course.push(patch([
  [-14.16,-7.318],[-6.613,-7.318],[-6.613,-14.817],[7.732,-14.817],[7.732,-7.318],
  [10.294,-7.318],[10.294,-.428],[19.152,-.428],
  [19.152,8.897],[21.81,8.897],[21.81,11.046],
  [11.173,11.046],[10.666,12.77],[-6.591,12.77],[-6.591,17.694],
  [-8.188,17.694],[-8.188,landing],[right,landing],[right,first+tail],
  [bend,first],[left,first],[left,9.887],[-14.16,9.887],
],pavers,3.983))
for(let i=0;i<8;i++){
  const v=first+run*i,y=pavers+(top-pavers)*(i+1)/8
  const path:XY[]=[[left,v],[bend,v],[right,v+tail]]
  if(i<7)path.push([right,v+tail+run],[bend,v+run],[left,v+run])
  else path.push([right,landing],[left,landing])
  course.push(patch(path,y,y-.417,2))
}
export const westRetaining=[
  {outline:rect(right,14.879,right+.21,landing),top:7.012},
  {outline:rect(right+.21,17.601,-6.568,17.813),top:7.045},
  {outline:rect(-13.211,landing,-8.188,landing+.227),top:8.029},
  {outline:rect(-13.211,landing+.227,-12.986,26.51),top:8.029},
]
// The exposed aggregate cheek walls on the west side of B retain the
// floor of the gallery. Narrower returns flank its first three treads.
const poolCheeks=[
  {outline:rect(23.816,8.978,23.985,17.604),top:6.548},
  {outline:rect(23.689,11.632,23.853,12.737),top:7.682},
  {outline:rect(23.703,13.299,23.879,14.053),top:7.735},
  {outline:rect(23.683,16.502,23.863,17.605),top:7.662},
]
export const poolObstacles=[...poolCheeks,{outline:rect(25.447,17.322,28.886,19.064),top:6.581}]
export const poolWalls=[...poolCheeks,
  {outline:rect(25.447,17.322,28.886,17.476),top:6.581},
  {outline:rect(25.447,18.917,28.886,19.064),top:6.581},
  {outline:rect(25.447,17.476,25.598,18.917),top:6.581},
  {outline:rect(28.736,17.476,28.886,18.917),top:6.581},
]
export const poolPots=[
  [23.414,12.902,underBridge],[23.351,15.568,underBridge],
  [28.929,16.624,lowerLevel],[29.18,18.534,lowerLevel],
]
// Three steps hinge around the raised planting. The clear walk below
// the bridge already reaches 5.82 m opposite the last two brick bays.
for(let k=0;k<3;k++){
  const a=9.113+.416*k
  const p:XY[]=[[6.594,a+.107],[14.283,a+.107],[17.581,a-.081],[18.409+.157*k,a-.081],
    [18.721+.504*k,8.978]]
  if(k===2)p.push([23.875,8.978],[23.875,19.55],[6.594,19.55])
  else p.push([20.327,8.978],[20.327,10.776],[6.594,10.776])
  course.push(patch(p,pavers+(k+1)*(underBridge-pavers)/3,
    k===2?4.117:pavers+k*(underBridge-pavers)/3-.029,4))
}

for(let k=0;k<4;k++){
  const d=.423*k
  const p:XY[]=[
    [6.602,12.415+d],[11.948,12.76+d],[15.352,13.922+d],
    [18.443,14.844+d],[20.772,17.391+d],[23.824,17.391+d],
  ]
  // Stay on the low walk all the way to the wall beneath the stair
  // tower. Four treads go south to the pool. The tall pier plinths
  // mark the edge of the adjoining west arcade of Plaza B.
  if(k===3)p.push([23.824,-.682],[29.846,-.682],[29.846,-6.868],[43.316,-6.868],
    [43.316,-.682],[49.466,-.682],[49.466,11.52],[42.59,11.52],
    [42.59,39.056],[35.956,44.37],[21.829,44.37],[9.561,36.65],[6.602,36.65])
  else p.push([23.824,19.332],[6.602,19.332])
  course.push(patch(p,underBridge+step*(k+1),k===3?5.247:underBridge+step*k-.024,5))
}

// The lip steps form a fan around the pool, narrow against the straight
// return and then widen towards the diagonal southern flight.
for(let k=0;k<8;k++){
  const r=k/7
  const rise=lowerLevel+step*(k+1)
  const f=1-r
  const u=14.72+4.22*f
  const path:XY[]=[
    [6.627,14.393+3.301*r],[11.936,14.948+3.41*r],
    [13.764,15.784+2.813*r],[14.316+2.99*f,16.676+2.072*r],
    [u,18.21+1.742*r],[15.05+4.782*f,20.573],
  ]
  if(k<4){
    const q=(3-k)*.407
    path.push([18.946+q,20.855],[19.407+q,23.404],[19.006+q,25.586])
  }else{
    const q=(7-k)*.333
    path.push([14.697+q,20.818],[14.976+q,23.4],[15.421+q,25.576])
  }
  path.push([15.593+4.307*f,26.095],[15.296+2.994*f,28.112],
    [14.892+3.232*f,30.747],[19.842+3.535*f,37.833],
    [22.477+1.039*f,41.063-2.839*f],[26.422+.329*f,40.883-2.921*f],
    [28.352+1.013*f,41.699-3.584*f],rampPoint(-1.392,9.804-5.963*f),
    rampPoint(-1.392,10.134))
  const end=path.length-1
  // Stop at the oblique north edge of the Ecology II apron.
  if(k===7)path.push([14.343,44.392],[12.53,39.13],[7.521,39.13],[7.521,44.58],
    [-5.786,44.578],[-5.786,39.13],[-13.211,39.13],
    [-13.211,18.968],[-8.188,18.968],[-8.188,17.694])
  else path.push([11.419,44.392],[6.627,36.988])
  course.push(patch(path,rise,k===7?5.474:rise-step-.036,end,k>=4?1:0))
}
course.push(patch([[42.59,18.24],[48.108,18.24],[48.108,11.52],[61.658,11.52],
  [61.658,17.642],[67.842,17.642],[67.842,29.11],[68.494,29.11],[68.494,39.054],[42.59,39.054]],
  eastPaving,5.66,0,1))
course.push(patch(rect(11.209,-10.5,13.684,-7.697),northFoot,4.116))

// Broken-line stair below the lecture hall. Its western end has more
// risers as the path falls away towards the centre of campus.
export const lectureGrades:GradePatch[]=[]
for(let i=6;i>=0;i--){
  const x=i*.447
  const h=lectureBase-.155*i
  const r=[14.114,5.621,2.138,-.441,-2.492,-4.966,-7.006][i]
  const run=(u:number)=>2.106+x+.558*(u+10.143)
  const p:XY[]=[[-13.262-i*.072,1.743+x*.752],[-10.775-i*.113,1.743+x*.752]]
  if(r>=-1.983)p.push([-1.983,run(-1.983)])
  if(r>=.332)p.push([.332,7.606+x])
  if(r>=3.881)p.push([3.881,8.973+x])
  if(i===0)p.push([8.715,9.617],[r,9.892])
  if(i===1)p.push([r,9.311+x])
  if(i===2)p.push([r,8.319+x])
  if(i===3)p.push([r,7.351+x])
  if(i>=4)p.push([r,run(r)])
  const rim=p.length-1
  if(i===0)p.push([r,doorWall],[8.885,doorWall],[8.885,alcoveBack],[-8.885,alcoveBack],
    [-8.885,doorWall],[-13.262,doorWall])
  else p.push([r,doorWall],[-13.262-i*.072,doorWall])
  lectureGrades.push(patch(p,h,i===0?3.756:h-.216,rim,2))
}
export function includes(poly:XY[],x:number,z:number){
  let inside=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [px,pz]=poly[i],[qx,qz]=poly[j]
    if((pz>z)!==(qz>z)&&x<(qx-px)*(z-pz)/(qz-pz)+px)inside=!inside
  }
  return inside
}

export function levelAt(patches:GradePatch[],u:number,v:number){
  for(let i=patches.length-1;i>=0;i--){
    const p=patches[i]
    if(includes(p.path,u,v))return p.top
  }
}
export function plazaGrade(u:number,v:number){
  if(u<left||u>68.5||v< -14.82||v>45.5)return
  if(Math.abs(u-northBed.x)<northBed.w-.191&&Math.abs(v-northBed.z)<northBed.d-.191)return northBed.soil
  if(Math.abs(u-southTree.x)<southTree.w-.191&&Math.abs(v-southTree.z)<southTree.d-.191)return southTree.soil
  if(u>29&&u<39&&v>34.83){
    const [a,b]=rampCoords(u,v)
    if(b>=0&&b<=incline.length&&Math.abs(a)<incline.r)return slopeLevel(b)
  }
  return levelAt(course,u,v)
}
export const sidewalk=[-15.627,8.948,-.692,12.394] as const
export function slopeOfHall(u:number){
  return Math.min(5.195,4.886+.0615*u)
}
export function atSidewalk(u:number,v:number){
  return u>=sidewalk[0]&&u<=sidewalk[1]&&v>=sidewalk[2]&&v<=sidewalk[3]
}
function lectureGrade(u:number,v:number){
  if(u>=-14.1&&u<13.3&&v>0&&v<=14.42){
    for(const p of lectureBeds)if(includes(p.outer,u,v))return p.soil
  }
  if(atSidewalk(u,v))return Math.max(slopeOfHall(u),levelAt(lectureGrades,u,v)??0)
  if(u< -14.27||u>14.12||v<alcoveBack||v>12.56)return
  return levelAt(lectureGrades,u,v)
}
export function plazaSurface(x:number,z:number){
  const y=plazaGrade(...metric(plazaGrid,x,z))
  return y??lectureGrade(...metric(socialLectureGrid,x,z))
}
export function plazaGround(x:number,z:number,raw:number){
  // Separate the underlying terrain from all exposed nosings. At the
  // outer edges keep the original terrain running into the stair ends.
  const [u,v]=metric(plazaGrid,x,z)
  // The terrain vertices are one metre apart. Continue a low floor
  // under the first high tread or wall so its diagonal cannot cross
  // the threshold of the service door, the passage or the alcoves.
  if(u>10.97&&u<13.997&&v> -11.384&&v< -7.649)return Math.min(raw,northFoot-.217)
  if(u>17.994&&u<20.573&&v> -1.014&&v<10.142)return Math.min(raw,pavers-.193)
  if(u>20.572&&u<24.932&&v>7.886&&v<18.392)return Math.min(raw,underBridge-.221)
  if(u> -10.017&&u< -5.52&&v>11.81&&v<18.73||
     u>5.44&&u<7.73&&v>7.92&&v<13.514||
     u> -7.731&&u< -6.545&&v> -14.6&&v< -7.3)return Math.min(raw,pavers-.245)
  if(u> -6.774&&u< -5.137&&v>39.13&&v<44.57)return Math.min(raw,upperLevel-.239)
  const h=plazaGrade(u,v)
  if(h!==undefined){
    if(u>13.5&&u<21.6&&v>19.294&&v<27.484)return Math.min(raw,lowerLevel-.136)
    return Math.min(raw,h-.242)
  }
  const [l,k]=metric(socialLectureGrid,x,z)
  if(Math.abs(l)<11.995&&k>alcoveBack-1.061&&k<doorWall+.094)
    return Math.min(raw,lectureBase-.182)
  if(atSidewalk(l,k))return Math.min(raw,slopeOfHall(l)-.185)
  const y=lectureGrade(l,k)
  if(y===undefined)return raw
  return Math.min(raw,y-.158)
}
