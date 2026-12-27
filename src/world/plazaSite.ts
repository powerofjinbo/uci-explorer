import {metric,plazaGrid,socialLectureGrid,type XY} from './surveySites'
import {lectureBase} from './plazaPlan'

export const nearPlaza=(x:number,z:number)=>x>240&&x<377&&z> -175&&z< -72
export const plazaWater=468890343
export const underBridge=5.821,step=.1545,lowerLevel=underBridge+4*step,upperLevel=underBridge+12*step
export const pavers=5.348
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
course.push(patch([
  [-14.16,-7.318],[10.294,-7.318],[10.294,-.428],[17.911,-.428],
  [17.911,8.703],[21.81,8.703],[21.81,11.046],
  [11.173,11.046],[10.666,12.77],[-14.16,12.77],
],pavers,3.983))
for(let k=0;k<3;k++){
  const a=9.113+.416*k
  const p:XY[]=[[8.335,a+.107],[14.283,a+.107],[18.126,a-.081],[21.81,a-.081],
    [21.81,10.776],[8.335,10.776]]
  if(k===2)p.splice(4,2,[23.887,a-.081],[23.887,19.55],[8.332,19.55])
  course.push(patch(p,pavers+(k+1)*(underBridge-pavers)/3,
    k===2?4.117:pavers+k*(underBridge-pavers)/3-.029,3))
}

for(let k=0;k<4;k++){
  const d=.423*k
  const p:XY[]=[
    [8.402,12.415+d],[11.948,12.76+d],[15.352,13.922+d],
    [18.443,14.844+d],[20.772,17.391+d],[22.275+.38*k,17.391+d],
    [22.275+.38*k,10.88],[24.484,10.88],
  ]
  if(k===3)p.push([24.484,16.936],[42.59,16.936],[42.59,39.056],[35.956,44.37],
    [21.829,44.37],[9.561,36.65],[8.402,36.65])
  else p.push([24.484,19.332],[8.402,19.332])
  course.push(patch(p,underBridge+step*(k+1),k===3?5.247:underBridge+step*k-.024,7))
}

// The lip steps form a fan around the pool, narrow against the straight
// return and then widen towards the diagonal southern flight.
for(let k=0;k<8;k++){
  const r=k/7
  const rise=lowerLevel+step*(k+1)
  const f=1-r
  const u=14.72+4.22*f
  const path:XY[]=[
    [8.476,14.393+3.301*r],[11.936,14.948+3.41*r],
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
  if(k===7)path.push([14.343,44.392],[12.53,39.13],[-13.211,39.13],
    [-13.211,18.968],[-8.188,18.968],[-8.188,17.694])
  else path.push([11.419,44.392],[8.476,36.988])
  course.push(patch(path,rise,k===7?5.474:rise-step-.036,end,k>=4?1:0))
}
course.push(patch([[42.59,29.11],[68.494,29.11],[68.494,39.054],[42.59,39.054]],6.519,5.66,0,1))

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
  p.push([r,-3.588],[-13.262-i*.072,-3.588])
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
  if(u< -14.17||u>68.5||v< -7.33||v>46)return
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
  if(u< -14.27||u>14.12||v< -5.1||v>12.56)return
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
  const h=plazaGrade(u,v)
  if(h!==undefined){
    if(u>13.5&&u<21.6&&v>19.294&&v<27.484)return Math.min(raw,lowerLevel-.136)
    return Math.min(raw,h-.242)
  }
  const [l,k]=metric(socialLectureGrid,x,z)
  if(atSidewalk(l,k))return Math.min(raw,slopeOfHall(l)-.185)
  const y=lectureGrade(l,k)
  if(y===undefined)return raw
  return Math.min(raw,y-.158)
}
