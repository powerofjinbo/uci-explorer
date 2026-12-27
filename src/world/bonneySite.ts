import {stations,triangulate} from './bonneyGrade'
import {GradeField} from './studentGradeField'
import {bonneyGrid,metric,plan,quresheyGrid,type XY} from './surveySites'
import {east as labEast,lobby,west as labWest} from './bonneyPlan'
import {east,rear,south,stair,tower,west} from './quresheyPlan'
import {yard,underYard,banks} from './quresheyYard'

export const qrl=(x:number,z:number):XY=>metric(bonneyGrid,...plan(quresheyGrid,x,z))
export const courtAxis=(x:number,z:number):XY=>metric(quresheyGrid,...plan(bonneyGrid,x,z))
const qPath=(points:XY[])=>points.map(([x,z])=>qrl(x,z))
const qStation=(x:number,z:number,h:number)=>[...qrl(x,z),h]

// Exposed ground returns beside the three canopy routes, in the same
// vertical datum as the building thresholds. Do the interpolation only
// while constructing the triangulation. Runtime queries use its faces.
const grades=[
  [-5.282,-35.04,4.007],[-5.28,-40.64,3.981],[1.21,-40.64,3.89],[7.3,-40.64,3.841],
  [15.55,-40.64,3.817],[17.83,-35.14,3.897],[9.62,-30.49,3.678],
  [14,-26.7,3.89],[14.76,-19.7,3.924],[9.7,-17.06,3.983],[17.38,-12.42,3.891],
  [8.8,-5.27,3.881],[19.67,-2.21,3.885],[17.4,3.21,3.875],[5.36,-31.141,3.786],
  [18.47,7.354,3.95],
  [7.98,7.4,3.999],[13.35,6.28,4.012],[29.1,13.39,3.986],[21.51,13.44,4.006],
  [25.63,4,3.947],[35.015,7.37,3.998],[34.88,1.41,3.936],[39.65,7.37,3.812],
  qStation(rear.edge,rear.door,4.018),qStation(west,6.34,3.986),
  qStation(-7.85,9.9,3.944),qStation(-1.89,10.28,4.011),qStation(stair.door,stair.face,4.028),
  qStation(8.72,12.25,4),qStation(14.69,10.69,3.973),qStation(3.51,16.47,3.987),
  qStation(.39,21.97,3.931),qStation(10.47,22.31,3.914),qStation(14.3,18.8,3.925),
]
export function courtGrade(x:number,z:number):number{
  if(x>35.015&&z> -2.8){
    const f=(x-35.015)/4.635
    return (1-f)*courtGrade(35.015,z)+f*(3.825+.009*(7.37-z))
  }
  let sum=.0001*3.935,weight=.0001
  for(const [u,v,h] of grades){
    const k=1/(.132+(u-x)**2+(v-z)**2)**2
    sum+=k*h
    weight+=k
  }
  return sum/weight
}

// The retaining wall is parallel to the rear canopy and folds at 45°.
// End its long run at the wing wall rather than continuing to the drive.
const turn=qrl(rear.edge,-2.495)
export const retaining:XY[]=[
  [labWest,-42.146],[-1.62,-42.146],[4.9,-42.146],[11.52,-42.146],
  [turn[0]-turn[1]-42.146,-42.146],turn,
]
export const courtOutline:XY[]=stations([
  [labWest,-35.04],[labWest,-39.768],...retaining,
  ...qPath([[rear.edge,rear.door],[rear.edge,rear.end],[west,rear.end],[west,south],
    [-5.38,south],[stair.a,south],[stair.a,stair.face],[stair.door,stair.face],
    [tower.b,tower.front],[tower.b,south],[east,south],[17.26,south]]),
  [39.65,.03],[39.65,4.813],[39.65,7.37],[35.015,7.37],[30.06,7.37],
  [30.06,14.83],[20.2,14.83],[20.2,lobby.back],[lobby.northDoor,lobby.back],
  [labEast,lobby.back],[labEast,-2.22],[labEast,-15.49],[labEast,-24.75],[labEast,-35.04],
  [3.33,-35.04],[3.33,-36.7],[-4.14,-36.7],[-4.14,-35.04],[-5.282,-35.04],
])

type Bed={name:string,path:XY[],top:number}
const bed=(name:string,path:XY[]):Bed=>{
  const n=path.length
  return {name,path:stations(path),top:courtGrade(path.reduce((s,p)=>s+p[0]/n,0),path.reduce((s,p)=>s+p[1]/n,0))-.035}
}
export const gardens=[
  bed('north grove',[[-3.86,-39.345],[14.404,-39.345],[17.55,-36.151],[14.078,-33.43],
    [13.49,-31.067],[12.66,-27.35],[11.64,-25.848],[8.021,-25.401],[5.49,-26.364],
    [5.49,-35.408],[3.891,-35.408],[3.891,-36.976],[-3.86,-36.976]]),
  bed('west windows',[[5.38,-24.08],[9.58,-23.99],[11.21,-22.724],[11.48,-18.52],
    [10.214,-17.28],[9.548,-15.11],[10.63,-12.661],[9.801,-8.234],[8.978,-5.579],[5.38,-5.12]]),
  bed('reading room west',[[5.37,-3.9],[8.16,-4.129],[10.034,-2.636],[10.68,.544],
    [6.792,4.439],[5.37,4.439]]),
  bed('reading room east',[[12.687,4.7],[16.86,.53],[18.83,.989],[20.74,2.006],
    [21.05,4.615],[19.451,7.136],[11.715,7.136]]),
  bed('inner garden',[[21.652,6.179],[22.393,2.419],[25.676,1.152],[27.132,.004],
    [29.392,2.198],[30.422,5.676],[29.808,6.936],[29.808,14.524],
    [20.478,14.524],[20.478,8.213]]),
  bed('garden return',[[31.696,1.579],[33.57,3.454],[33.57,7.063],[31.677,7.063]]),
  bed('east approach',[[36.716,-2.946],[38.634,-1.024],[39.352,1.553],[39.352,4.663],
    [36.312,1.611],[34.655,-.079]]),
  bed('north lobby hedge',qPath([[-2.16,9.896],[1.028,9.896],[1.028,11.045],[-2.16,11.045]])),
  bed('south lobby hedge',qPath([[9.77,9.901],[14.442,9.901],[14.442,11.057],[9.77,11.057]])),
  bed('memorial tree',[[15.437,-15.188],[17.385,-16.687],[19.473,-15.168],[19.66,-13.463],
    [18.654,-12.035],[16.53,-12.457],[15.101,-13.574]]),
  bed('bench grove',[[12.009,-22.498],[14.901,-23.552],[16.876,-22.265],[18.995,-19.835],
    [17.287,-18.017],[15.13,-16.807],[12.354,-18.532]]),
  bed('memory lane south',[[11.786,-9.987],[13.01,-9.483],[15.341,-7.368],[16.629,-5.663],
    [15.944,-4.479],[14.01,-2.554],[10.869,-5.94]]),
]
export const bonneyBeds:Bed[]=[...gardens,...banks.map(b=>({...b,path:qPath(b.path)}))]
export const paving=new GradeField()
// The straight memorial path is eight stretchers wide between narrow
// pink borders. Its centreline follows the first opening in the canopy.
export const memoryLane={a:-7.566,b:-.454,v:13.19,half:.97}
const {a,b,v,half}=memoryLane
const bricks=stations(qPath([[a,v-half],[b,v-half],[b,v+half],[a,v+half]]))
const holes=gardens.map(b=>b.path)
triangulate(paving,courtOutline,[...holes,bricks],courtGrade,'walk')
triangulate(paving,bricks,[],courtGrade,'red')
for(const shape of holes)triangulate(paving,shape,[],(x,z)=>courtGrade(x,z)-.035,'earth')
paving.skirt([...courtOutline,courtOutline[0]],courtGrade,.91)

export function bonneyLevel(x:number,z:number){
  if(x< -321||x> -256||z< -95||z> -34)return
  return paving.level(...metric(bonneyGrid,x,z))??yard.level(...metric(quresheyGrid,x,z))
}

export function underBonney(x:number,z:number,raw:number){
  if(x< -321||x> -256||z< -95||z> -34)return raw
  const [u,v]=metric(bonneyGrid,x,z),y=paving.level(u,v)
  if(y!==undefined)return Math.min(y-.24,raw)
  // Some one-metre relief triangles cross the building line at a
  // shallow angle. Carry the cut under that wall, ending at the open
  // path to the Science Library so the adjacent terrain stays intact.
  let h=underYard(...metric(quresheyGrid,x,z),raw)
  for(const {a,b} of paving.edges){
    if(u<Math.min(a[0],b[0])-.94||u>Math.max(a[0],b[0])+.94||
       v<Math.min(a[2],b[2])-.94||v>Math.max(a[2],b[2])+.94)continue
    if(a[0]===39.65&&b[0]===39.65)continue
    const r=b[0]-a[0],s=b[2]-a[2]
    const t=Math.max(0,Math.min(1,((u-a[0])*r+(v-a[2])*s)/(r*r+s*s)))
    if((u-a[0]-t*r)**2+(v-a[2]-t*s)**2<.94**2)
      h=Math.min(h,a[1]+t*(b[1]-a[1])-.095)
  }
  return h
}
