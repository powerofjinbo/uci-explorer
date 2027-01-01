import type {Path,Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {bisonGrid,metric,plan,type XY} from './surveySites'
import {court,ends,floor,front,landing,left,rear,right,stairs,tread} from './bisonPlan'
import {courtDrive,frontage,inside,walkHeight} from './bisonDrive'

export const bisonField=new CourtGrade()
const f=bisonField
courtDrive(f)
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
const entranceProfile=profile([[court.n,9.165],[4.6,9.16],[8.91,9.189],[12.53,9.139],[front,9.103]])
const entry=(u:number,v:number)=>entranceProfile(v)+Math.abs(u-.42)*.005
const westRamp=profile([[5.91,floor],[7.573,9.195],[12.62,8.925],[15.823,8.891]])
const eastRamp=profile([[5.902,floor],[8.118,9.189],[11.89,9.277],[15.56,9.484]])
const foot=(j:number)=>landing(j,(stairs[j].count-1)*tread,0)
const rearGround=profile([[-34.88,7.449],[-25.217,7.672],[left,7.812],[foot(0)[0],stairs[0].foot],[-11,7.964],
  [0,8.213],[11,8.511],[foot(1)[0],stairs[1].foot],[right,8.734],[24.02,8.885]])
const westLanding=-23.235,eastLanding=23.892

// The raised platforms are clear on the low side of the sloping car
// park. Returns at the four landing lips share a common floor height.
export const guards:[XY,XY][]=[]
export function treadY(j:number,i:number){
  return mix(floor,stairs[j].foot,i/stairs[j].count)
}
for(const [j,{count,width,depth}] of stairs.entries()){
  const a=width/2
  const h=width/2-.06
  for(let i=0;i<count;i++){
    const x=i?(i-1)*tread:-depth,d=i*tread,y=treadY(j,i)
    const p=(x:number,z:number):[number,number,number]=>{
      const [u,v]=landing(j,x,z)
      return [u,y,v]
    }
    const l=p(x,-a),r=p(x,a),c=p(d,a),b=p(d,-a)
    f.patch(l,r,c,b,'walk')
    f.side(b,c,y-treadY(j,i+1)+.164)
    f.side(l,b,y-stairs[j].foot+.371)
    f.side(c,r,y-stairs[j].foot+.371)
    if(i===0)f.side(r,l,y-stairs[j].foot+.361)
  }
  guards.push([landing(j,-depth,h),landing(j,-depth,-h)])
  for(const s of [-1,1]){
    // The flight has a rail on the building side only below the door.
    const outside=(j===0||j===3?1:-1)===s
    guards.push([landing(j,outside?-depth:0,s*h),landing(j,(count-1)*tread,s*h)])
  }
}
f.pad([court.w,.4,court.e],[court.n,4.6,8.91,12.53,front],entry,'walk',0)
f.pad([westLanding,ends.w],[5.91,7.573,12.62,15.823],(_,v)=>westRamp(v),'walk',1.531)
f.pad([ends.e,eastLanding],[5.902,8.118,11.89,front],(_,v)=>eastRamp(v),'walk',.85)
f.pad([ends.w,left],[ends.s,front],()=>8.89,'earth',0)
f.pad([right,ends.e],[ends.s,front],(_,v)=>9.171+.038*(v-ends.s),'earth',.444)
const turnHeight=profile([[ends.w,8.891],[-18,8.802],[-16.863,8.769],[-14.962,8.764]])
f.pad([ends.w,-18,-16.863,-14.962],[front,15.823],turnHeight,'walk',0)
f.skirt([[westLanding,15.823],[-21.404,15.823],[-18,15.823],[-16.863,15.823]],turnHeight,.706)

for(let i=1;i<frontage.length;i++){
  const l=frontage[i-1],r=frontage[i]
  if(l<westLanding||r>eastLanding)continue
  const open=l>=court.w&&r<=court.e,west=l===-16.863,rightWalk=l>=ends.e
  const start=l< -14.962?15.823:front
  const y=(u:number)=>{
    if(l< -16.863)return walkHeight(u)+.024
    if(west)return turnHeight(u)
    if(open)return entry(u,front)
    if(rightWalk)return eastRamp(front)
    return u<court.w?8.76+(u+14.962)*.0283:9.102+.017*(u-court.e)
  }
  f.patch([l,y(l),start],[r,y(r),start],[r,walkHeight(r),inside(r)],[l,walkHeight(l),inside(l)],
    open||west||rightWalk?'walk':'earth')
  if(l===westLanding||r===eastLanding){
    const x=l===westLanding?l:r
    f.side([x,y(x),start],[x,walkHeight(x),inside(x)],.414)
  }
}

// Painted parking margin and apron at the foot of the stair flights.
// The asphalt is carved around each flight to keep the treads independent.
for(let j=0;j<2;j++){
  const {u,v,width,depth}=stairs[j],edge=u+(j?-depth:depth)
  f.pad([edge,foot(j)[0]].sort((a,b)=>a-b),[-14.02,v-width/2],rearGround,'stall',0)
}
const w=stairs[2].u-stairs[2].width/2,e=stairs[3].u+stairs[3].width/2
const cutouts=[
  [left,foot(0)[0]],
  [stairs[0].u+stairs[0].depth,stairs[1].u-stairs[1].depth],
  [foot(1)[0],right],
]
for(const [a,b] of cutouts)f.pad([a,b],[-14.02,rear],rearGround,'stall',.46)
f.pad([-34.88,-25.217,left,-11,0,11,right,24.02],[-22.852,-17.76,-14.02],
  (x,z)=>rearGround(x)+.0097*(z+14.02),'stall',.41)
f.pad([-34.88,-30.56,-25.217],[-14.02,-7.006,3.021,10.98],
  (u,v)=>rearGround(u)-Math.max(0,1-(u+34.88)/9.663)*.078*(1-Math.abs(v+1.5)/13),'stall',.431)
f.pad([w,westLanding],[5.91,10.98],()=>7.685,'stall',0)
f.pad([-25.217,w],[ends.n,3.021,10.98],()=>7.685,'stall',.445)
f.pad([-25.217,left],[-14.02,ends.n],(_,v)=>7.792-.018*(v+14.02),'stall',.41)
f.pad([w,ends.w],[ends.n,foot(2)[1]],()=>stairs[2].foot,'stall',.438)
f.pad([w,ends.w],[-2.058,5.91],()=>7.704,'stall',.444)
f.pad([right,24.02],[-14.02,ends.n],()=>8.915,'earth',.472)
f.pad([ends.e,e],[ends.n,foot(3)[1]],()=>stairs[3].foot,'walk',.53)
f.pad([ends.e,e],[-2.129,5.902],()=>8.873,'walk',.53)
f.pad([e,26.742,29.29],[ends.n,.909,5.902],u=>8.858-.021*Math.max(0,u-25),'walk',.47)
f.slab([[eastLanding,5.902],[29.29,5.902],[30.118,9.86],[23.893,10.919]],
  (_u,v)=>8.677-.012*(v-8),'walk',.47)

export const enclosure:XY[]=[[ends.e,.921],[26.711,.921],[26.711,5.903],[ends.e,5.903]]
export const bank:XY[]=[[eastLanding,5.903],[eastLanding,10.972],[30.118,9.854],[29.301,3.876]]
const obstacles:[XY,XY][]=[...guards,[[westLanding,5.979],[westLanding,15.823]],
  [[westLanding,15.823],[-16.863,15.823]]]
for(const line of [enclosure,bank]){
  for(let i=1;i<line.length;i++)obstacles.push([line[i-1],line[i]])
}
const surface=courtSurface(f,bisonGrid,111)
export const bisonLevel=surface.level,underBison=surface.under
export const bisonArrival=plan(bisonGrid,.44,16.38)

export function bisonObstacle(x:number,z:number,r:number){
  if(Math.abs(x-bisonGrid.x)>33||Math.abs(z-bisonGrid.z)>34)return false
  const [u,v]=metric(bisonGrid,x,z)
  if(Math.hypot(u+1.384,Math.abs(v-8.939)-.525)<r+.048)return true
  if(Math.abs(u)<7&&Math.abs(v)<11)return false
  return obstacles.some(([[l,a],[d,b]])=>{
    const dx=d-l,dz=b-a
    const t=Math.max(0,Math.min(1,((u-l)*dx+(v-a)*dz)/(dx*dx+dz*dz)))
    return Math.hypot(u-l-t*dx,v-a-t*dz)<r+.061
  })
}

export function bisonAccess(paths:Path[],trees:Tree[]){
  if(!paths.some(p=>p.id===-515)){
    // Keep the original shared vertex on the curbside walk.
    const x=-321.74,z=255.26
    if(paths.some(p=>p.k==='walk'&&p.p.some((u,i)=>!(i%2)&&u===x&&p.p[i+1]===z)))
      paths.push({k:'walk',id:-515,w:2.484,p:[x,z,...bisonArrival,...plan(bisonGrid,.42,2.311)]})
  }
  const pines=[[-313.35,242.85,14.54,17.211],[-318.45,247.78,7.824,17.383],
    [-329.36,257.8,-7.183,17.354],[-332.82,261.64,-11.493,16.937]]
  for(const t of trees){
    // The earlier points were on the projecting eaves, north of the
    // visible crowns. Keep the trunks between the two walks.
    const row=pines.find(([x,z])=>x===t[0]&&z===t[1])
    if(row){
      ;[t[0],t[1]]=plan(bisonGrid,row[2],row[3])
      if(t[9]!==undefined)t[9]=((t[9]&0xffff0000)|0x8080)>>>0
    }
  }
}
