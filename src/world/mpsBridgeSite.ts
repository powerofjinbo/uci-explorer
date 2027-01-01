import type {Bridge,Path} from './campus'
import type {XYZ} from './mesh'
import {levels} from './mpsPlan'
import {GradeField} from './studentGradeField'
import {metric,mpsGrid,plan,studioFourGrid} from './surveySites'
import {ramp,rampY,stair} from './studioFourPlan'

export const mpsBridgeId=155705065

// Level 3 runs over two lower landings and then rises again on the metal
// span over Mesa Road. At the arts end the S-shaped ramp is still several
// metres above the garden after the straight portion has ended.
export const archStart=57.02,archEnd=77.39
export const archHeight=(v:number)=>4.7531+.03406*(v-67)-.033871*(v-67)**2
const axis=(z:number)=>-5.961-.00905*(z-66)
const straight=[
  [34.84,-.068],[37.46,.16],[40.91,.439],[44.73,.735],[46.36,.777],[49.88,1.024],
  [53.18,1.281],[55.87,1.514],[archStart,1.565],[59.2,1.715],[62,1.861],[64.59,1.967],
  [67.373,1.994],[70.311,1.959],[73.51,1.854],[76.05,1.719],[archEnd,1.652],
]
export function straightY(v:number){
  for(let i=1;i<straight.length;i++){
    const [d,h]=straight[i]
    if(v>d)continue
    const [a,y]=straight[i-1]
    return y+(h-y)*(v-a)/(d-a)
  }
  return straight.at(-1)![1]
}
type Station={x:number,z:number,y:number,width:number,along:number,at:(u:number,h?:number)=>XYZ}
const centers:XYZ[]=[
  ...straight.map(([z,y]):XYZ=>[axis(z),y,z]),
  [-6.066,1.58,79.532],[-5.819,1.437,81.722],[-5.17,1.268,83.813],[-4.176,1.125,85.62],
  [-2.909,1.012,87.231],[-1.493,.883,88.706],[.202,.735,89.963],[1.946,.548,91.121],
  [3.596,.371,92.319],[5.078,.239,93.653],[6.353,.142,95.257],[7.326,.007,97.036],
  [7.955,-.129,98.886],[8.275,-.275,100.694],[8.37,-.362,102.511],
]
// Anchor the route to the edge of the actual upper landing. The
// parking aisle immediately behind it defaults to the middle floor.
const entrance:XYZ=[-5.47,levels[2],31.14]
const dist=(p:XYZ,q:XYZ)=>Math.hypot(p[0]-q[0],p[2]-q[2])
let length=dist(entrance,centers[0])
export const stations:Station[]=centers.map(([x,y,z],i)=>{
  const a=centers[Math.max(0,i-1)],b=centers[Math.min(centers.length-1,i+1)]
  const dx=(b[0]-a[0])/dist(a,b),dz=(b[2]-a[2])/dist(a,b)
  if(i)length+=dist(centers[i-1],centers[i])
  const width=z>77.4?1.864:1.914
  return {x,z,y,width,along:length,at:(u,h=0)=>[x+dz*u,y+h,z-dx*u]}
})
// Under the entry the two office landings must clear the full width.
export const piers:XYZ[]=[4,18,21,25,29].map(i=>stations[i].at(0,-.295))
export const abutments:XYZ[]=[56.217,77.023].flatMap(z=>[-1,1].map((k):XYZ=>
  [axis(z)+k*2.064,straightY(z),z]))
const top=stations[0],bottom=stations.at(-1)!
export const crossing=new GradeField(),gallery=new GradeField(),court=new GradeField()
type Edge={a:XYZ,b:XYZ}
export const rails:Edge[]=[],galleryRails:Edge[]=[]
for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i]
  // The straight panels are planar. Only the turns need a centre seam,
  // starting where the tangent at the end of the arch begins to rotate.
  // A single diagonal there would cut up to 14 mm off the centreline.
  if(b.z<archEnd)crossing.patch(a.at(-a.width),b.at(-b.width),b.at(b.width),a.at(a.width),'walk')
  else{
    crossing.patch(a.at(-a.width),b.at(-b.width),b.at(0),a.at(0),'walk')
    crossing.patch(a.at(0),b.at(0),b.at(b.width),a.at(a.width),'walk')
  }
  if(b!==bottom)for(const k of [-1,1])rails.push({a:a.at(k*(a.width-.076)),b:b.at(k*(b.width-.076))})
}
const ledge=(x:number,z=entrance[2]):XYZ=>[x,entrance[1],z]
crossing.patch(ledge(-7.713),top.at(-top.width),top.at(0),entrance,'walk')
crossing.patch(entrance,top.at(0),top.at(top.width),ledge(-3.176),'walk')
// The short west wall is the level 3 MAB entrance. Start its guard at the corner.
rails.push({a:[-7.536,-.062,33.948],b:top.at(-top.width+.076)})
rails.push({a:ledge(-3.246,31.212),b:top.at(top.width-.076)})
// The gallery edges face the garden below. Its end at the triangular
// corner meets the Mesa Road sidewalk, keeping both approaches open.
export const galleryLine:[number,number][]=[
  [-7.71,31.146],[-3.17,31.146],[-3.17,37.394],[-7.373,39.058],[-27.292,58.02],
  [-29.52,55.459],[-7.71,33.677],
]
gallery.polygon(galleryLine,()=>levels[1],'walk')
for(const k of [1,2,3]){
  const [x,z]=galleryLine[k],[u,v]=galleryLine[k+1]
  galleryRails.push({a:[x,levels[1],z],b:[u,levels[1],v]})
}
court.polygon([[-7.71,31.146],[-3.17,31.146],[-3.17,37.38],[-1.668,39.89],[-9.75,39.89],
  [-10.986,37.475],[-7.71,33.677]],(_,z)=>levels[0]-.008*(z-31.1),'walk')
// Blend the measured bottom of the ramp into the Studio Four forecourt.
const [a,,v]=bottom.at(-bottom.width),[b,,t]=bottom.at(bottom.width)
// The ramp is skewed to the bridge. Weld both ends of its sill to the
// landing so there is only one walking surface on each side of the joint.
const sill=(u:number)=>metric(mpsGrid,...plan(studioFourGrid,u,ramp.end))
crossing.polygon([[a,v],[b,t],[10.24,100.679],[13.347,100.764],[13.076,104.78],[11.04,106.458],
  sill(stair.edge),sill(ramp.inner),[6.137,104.698]],(x,z)=>{
  const [,along]=metric(studioFourGrid,...plan(mpsGrid,x,z))
  if(along>=ramp.end-1e-6)return rampY(ramp.end)
  return bottom.y-.018*Math.max(0,x-10.2)-.019*Math.max(0,z-104.38)
},'walk')

export function surveyedMps(path:Path,paths:Path[]):Bridge{
  // Retain the junction with the existing path across the Arts Plaza.
  // The old map used the elevated bend as a separate ground-level walk.
  const [x,z]=path.p.slice(-2)
  const link=paths.find(q=>q.k==='walk'&&q!==path&&q.p[0]===x&&q.p[1]===z)
  if(link)link.p=[...plan(mpsGrid,bottom.x,bottom.z),...link.p.slice(-2)]
  path.p=[...plan(mpsGrid,entrance[0],entrance[2]),...stations.flatMap(p=>plan(mpsGrid,p.x,p.z))]
  path.w=3.728
  return {...path,len:length,height:at=>{
    let s=0,h=entrance[1]
    for(const p of stations){
      if(at<=p.along)return h+(p.y-h)*(at-s)/(p.along-s)
      s=p.along
      h=p.y
    }
    return h
  }}
}
function fence(edges:Edge[],x:number,z:number,y:number,r:number){
  const radius=r+.093
  for(const {a,b} of edges){
    if(Math.abs(a[1]-y)>1.397||x<Math.min(a[0],b[0])-radius||x>Math.max(a[0],b[0])+radius||
      z<Math.min(a[2],b[2])-radius||z>Math.max(a[2],b[2])+radius)continue
    const dx=b[0]-a[0],dz=b[2]-a[2]
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)))
    if((x-a[0]-t*dx)**2+(z-a[2]-t*dz)**2<radius*radius)return true
  }
  return false
}
export function crossingObstacle(x:number,z:number,y:number,r:number){
  if(z>41.37&&z<100.52&&x> -9.43&&x<9.115){
    for(const [u,h,v] of piers)if(y<h&&Math.hypot(x-u,z-v)<.357+r)return true
    for(const [u,h,v] of abutments)if(y<h+1.16&&Math.abs(v-z)<.373+r&&Math.abs(x-u)<.358+r)return true
  }
  return z>30.45&&z<103.16&&(
    (x> -9&&x<11.58&&y> -1.573&&fence(rails,x,z,y,r))||
    (z<59&&x> -28&&x< -2.27&&y< -1.72&&fence(galleryRails,x,z,y,r)))
}
export function crossingLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(z<31.12||z>106.49||x< -29.541||x>13.379)return
  const upper=crossing.level(x,z)
  if(upper!==undefined&&upper<=ceiling&&(previous===undefined||Math.abs(upper-previous)<.507))return upper
  const middle=gallery.level(x,z)
  if(middle!==undefined&&middle<=ceiling&&(previous===undefined||Math.abs(middle-previous)<.504))return middle
  const lower=court.level(x,z)
  if(lower!==undefined&&lower<=ceiling&&(previous===undefined||Math.abs(lower-previous)<.53))return lower
}
