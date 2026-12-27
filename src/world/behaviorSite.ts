import {behaviorGrid,metric,type XY} from './surveySites'
import {includes} from './plazaSite'
import {west,east,se,ne,meet,corner,arcadeFront,arcadeBack,eastReturn} from './behaviorPlan'

export type FieldPoint=[u:number,v:number,y:number]
export type Paving='rose'|'lawn'|'walk'|'soil'
export type Panel={p:FieldPoint[],path:XY[],finish:Paving}
export const courts:Panel[]=[]
// Use the very same triangles for sight lines, paving and the cut in
// the underlying 1 m terrain. Coordinates run east, south, elevation.
const tri=(a:FieldPoint,b:FieldPoint,c:FieldPoint,finish:Paving)=>{
  const p=[a,b,c],path:XY[]=p.map(([u,v])=>[u,v])
  courts.push({p,path,finish})
}
function slab(a:FieldPoint,b:FieldPoint,c:FieldPoint,d:FieldPoint,finish:Paving='rose'){
  tri(a,b,c,finish)
  tri(a,c,d,finish)
}
function deck(a:number,v:number,b:number,d:number,
    formula:(x:number,z:number)=>number,finish:Paving='rose'){
  slab([a,v,formula(a,v)],[b,v,formula(b,v)],[b,d,formula(b,d)],[a,d,formula(a,d)],finish)
}
export const foreland=(x:number,v:number)=>5.9549+.000696*x-.006523*v
const sill=14.154
const van=43.983
export const edgeX=van
export const patio=(x:number,z:number)=>foreland(edgeX,se)-.0107*(x-edgeX)+.00136*(z-se)
const grade=(x:number,v:number)=>5.936+.0274*(x-21.92)+.0328*(v-19.912)
const fg=(x:number,v:number):FieldPoint=>[x,v,foreland(x,v)]
const pg=(x:number,v:number):FieldPoint=>[x,v,patio(x,v)]
const edge=(x:number,v:number):FieldPoint=>[x,v,grade(x,v)]
export const roundCorner=(z:number)=>44.689+.0317*(z-19.258)**2
export const meadowEdge=(x:number)=>17.745+(x-21.741)*.11872
const sideX=44.713
const frontLawn=21.628
const lawnStart:FieldPoint=[19.323,16.294,5.913]
const lawnRise:FieldPoint=[21.92,meadowEdge(21.92),5.956]
const lawnLast:FieldPoint=[sideX,meadowEdge(sideX),6.179]
const lower:FieldPoint=[16.532,21.367,5.964]
const tip:FieldPoint=[11.887,20.953,5.952]
// Main façade. The first panel starts under the splayed glass doors.
// The grass strip tapers to a point, leaving an unbroken curved walk.
deck(corner,4.832,van,sill,foreland)
slab(fg(corner,sill),fg(0,sill),[0,19.994,5.786],[-5.309,22.254,5.671])
slab(fg(0,sill),fg(11.887,sill),tip,[0,21.337,5.788])
tri([0,19.994,5.786],[0,21.337,5.788],[-5.309,22.254,5.671],'rose')
slab(fg(11.887,sill),fg(17.462,sill),lower,tip)
slab(fg(17.462,sill),fg(frontLawn,sill),lawnStart,lower)
slab(lawnStart,lawnRise,edge(21.92,19.912),lower,'walk')
tri(fg(frontLawn,sill),lawnRise,lawnStart,'lawn')
slab(fg(frontLawn,sill),fg(van,sill),lawnLast,lawnRise,'lawn')
const backRise:FieldPoint=[34.382,24.127,6.368]
const laneEnd:FieldPoint=[sideX,26.136,6.281]
slab(lawnRise,lawnLast,laneEnd,backRise)
const pathEnd=edge(21.92,19.912)
tri(lawnRise,backRise,pathEnd,'rose')

// The east dining apron is level at the arcade and falls to a planted
// bank at the outside of the fence. Its north corner is chamfered.
export const fence:XY[]=[[43.814,-5.966],[48.864,-5.966],[50.709,-1.164],
  [51.614,3.921],[51.731,8.721],[49.166,8.721],[43.853,8.721]]
deck(eastReturn,-5.956,van,arcadeFront,patio)
for(let i=1;i<4;i++){
  const [x,v]=fence[i],[a,d]=fence[i+1]
  slab(pg(van,v),pg(x,v),pg(a,d),pg(van,d))
}
const beyond=(x:number,z:number):FieldPoint=>[x,z,5.879+.0197*(z-12)-.0157*(x-49.171)]
slab(pg(van,8.721),pg(51.731,8.721),[52.436,sill,5.906],fg(van,sill))
slab(fg(van,sill),[52.436,sill,5.906],beyond(52.436,20.502),lawnLast)
slab(lawnLast,beyond(52.436,20.502),beyond(52.436,26.136),laneEnd)

// Two sloping runs with a short level landing at the middle tree.
// The lower side path continues below the grade of the entrance.
export const rampSection=[
  [22.884,5.884],[26.378,5.849],[34.141,5.266],[36.011,5.236],
  [44.516,4.629],[48.272,4.575],
] as const
export const rampBack=-14.647
export const rampInside=-12.733
export function rampY(x:number){
  for(let i=1;i<rampSection.length;i++){
    const [u,a]=rampSection[i-1],[v,b]=rampSection[i]
    if(x<=v)return a+(b-a)*Math.max(0,(x-u)/(v-u))
  }
  return 4.575
}
for(let i=1;i<rampSection.length;i++){
  const [a]=rampSection[i-1],[b]=rampSection[i]
  deck(a,rampBack,b,rampInside,rampY,'walk')
}
const entryN=(x:number,z:number)=>5.922+.00131*(z-ne)-.00037*x
deck(meet,rampInside,east,arcadeBack,entryN,'walk')
slab([-14.783,-8.145,5.884],[meet,-12.175,5.926],[meet,-5.701,5.934],[-14.783,-5.701,5.861],'walk')
deck(-44.764,-11.374,-36.571,-8.232,(u,v)=>2.057+.002*(u+v),'walk')
slab([-50.497,-9.907,2.031],[west,-9.871,2.055],[west,10.134,2.061],[-50.194,10.134,2.012],'walk')
deck(west,-9.87,-44.764,-8.189,()=>2.038,'walk')

// North and west service patios are below the main entrance slab.
export const mallGrade=(u:number)=>3.3567+.02481*u
export const treeGrade=(u:number)=>4.541+.0213*u
export const hedgeGrade=(u:number)=>3.429+.02478*u
export const streetTurn=44.516
export const walkEnd=51.868
export const treeEdge=-16.762
const sidewalkEnd=(x:number)=>mallGrade(streetTurn)+.0147*(x-streetTurn)
for(const [a,b,h] of [[-22.672,streetTurn,mallGrade],[streetTurn,walkEnd,sidewalkEnd]] as const){
  deck(a,-19.408,b,treeEdge,h,'walk')
  deck(a,-20.553,b,-19.408,x=>h(x)+.075,'soil')
}
// Beneath the crowns the low returns describe an inclined bank. The
// 5.2 m band on the east end is clipped foliage above the running grade.
export const streetBed=[-6.049,3.47,13.175,22.884,26.378,34.141,36.011,streetTurn] as const
export function bedLevel(x:number,z:number){
  const front=mallGrade(x)+.127
  const back=Math.min(treeGrade(x),rampY(x)-.129)
  return front+(back-front)*((z-treeEdge)/(rampBack-treeEdge))
}
for(let i=1;i<streetBed.length;i++){
  const u=streetBed[i-1],d=streetBed[i]
  deck(u,treeEdge,d,rampBack,bedLevel,'soil')
  if(d<=22.884)slab([u,rampBack,treeGrade(u)],[d,rampBack,treeGrade(d)],
    [d,rampInside,5.721],[u,rampInside,5.721],'soil')
}
for(const [u,d] of [[streetTurn,48.272],[48.272,walkEnd]]){
  slab([u,treeEdge,sidewalkEnd(u)],[d,treeEdge,sidewalkEnd(d)],
    [d,rampBack,rampY(d)],[u,rampBack,rampY(u)],'walk')
}
deck(48.272,rampBack,walkEnd,rampInside,rampY,'walk')
// The crossfall reverses along the mall at the entrance to Merage.
// Heights at x=56 and slopes are from the pavement returns, excluding
// planted areas, trunks and the steeper bank against the dining fence.
export const mallRows=[
  [-20.553,4.611,.026],[-19.408,4.644,.026],[treeEdge,4.722,.025],
  [rampBack,4.759,.025],[rampInside,4.798,.024],[-10.272,4.849,.021],
  [-8.383,4.915,.013],[-5.966,5.044,.002],[-1.164,5.232,.001],
  [3.921,5.51,-.014],[6.664,5.62,-.019],[8.721,5.697,-.017],
  [14.154,5.824,-.012],[20.502,5.965,-.012],
] as const
export const promenadeEast=63.954
export const curbX=(v:number)=>v<=rampInside?54.348:
  v< -10.272?54.348+1.598*(v-rampInside)/(-10.272-rampInside):
  v<6.664?55.946:55.946-.224*(v-6.664)
export function lowWalk(x:number,v:number){
  for(let i=1;i<mallRows.length;i++){
    const [a,y,k]=mallRows[i-1],[b,h,l]=mallRows[i]
    if(v<=b){
      const f=Math.max(0,(v-a)/(b-a))
      return y+(h-y)*f+(k+(l-k)*f)*(x-56)
    }
  }
  return 5.965-.012*(x-56)
}
const pathPt=(x:number,z:number):FieldPoint=>[x,z,lowWalk(x,z)]
export const plantedEdge=(v:number):FieldPoint=>pathPt(curbX(v),v)
const spur=(z:number):FieldPoint=>[walkEnd,z,z<=-19.408?sidewalkEnd(walkEnd)+(z< -19.408?.075:0)
  :z<rampBack?sidewalkEnd(walkEnd):rampY(walkEnd)]
for(let i=1;i<mallRows.length;i++){
  const a=mallRows[i-1][0],b=mallRows[i][0]
  const shore=plantedEdge(a),next=plantedEdge(b)
  slab(shore,pathPt(promenadeEast,a),pathPt(promenadeEast,b),next,'rose')
  if(b<=rampInside)slab(spur(a),shore,next,spur(b),'walk')
}
// Inclined beds wrap the stair footing and the dining terrace. The
// inner edge uses the very same posts as the railing above.
const gravel:FieldPoint[]=[
  [48.408,rampInside,4.575],[48.408,-10.272,5.372],
  [48.408,-8.383,5.792],pg(...fence[1]),pg(...fence[2]),pg(...fence[3]),
  pg(...fence[4]),[52.436,sill,5.906],
]
const outerPavement:FieldPoint[]=[
  spur(rampInside),[51.944,-10.272,5.217],[52.162,-8.383,5.474],
  [52.984,-5.966,5.473],[53.631,-1.164,5.779],[53.933,3.921,5.797],
]
for(let i=1;i<gravel.length;i++){
  const a=gravel[i-1],b=gravel[i],p=plantedEdge(a[1]),q=plantedEdge(b[1])
  if(i<outerPavement.length){
    const e=outerPavement[i-1],f=outerPavement[i]
    slab(a,e,f,b,'soil')
    slab(e,p,q,f,'soil')
  }else if(i===outerPavement.length){
    const m=plantedEdge(6.664),o=outerPavement[i-1]
    tri(a,o,b,'soil')
    slab(o,p,m,b,'soil')
    tri(b,m,q,'soil')
  }else slab(a,p,q,b,'soil')
}
const southeast=beyond(52.436,20.502)
slab(gravel[gravel.length-1],plantedEdge(sill),plantedEdge(20.502),southeast)
slab([43.873,rampInside,4.575],[48.408,rampInside,4.575],
  gravel[1],[43.873,-10.272,5.372],'soil')
slab([43.873,-10.272,5.372],gravel[1],gravel[3],pg(43.873,-5.966),'soil')
export const streetGrates:XY[]=[[45.636,-16.19],[49.84,-16.27]]
export const mast:XY=[44.108,13.427]
export const eastDining=[
  [46.425,2.124,1.073,.413],[46.403,6.107,1.144,-.31],
  [49.116,3.429,1.185,.217],[48.854,-.342,1.208,-.512],
]
export const fieldLights:XY[]=[[7.592,15.364],mast,[14.834,19.591]]
const bound=({path,p,finish}:Panel)=>{
  const u=p.map(x=>x[0]),v=p.map(x=>x[1])
  const [a,b,c]=p
  const d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const dx=((b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]))/d
  const dz=((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/d
  return {path,finish,minX:Math.min(...u),maxX:Math.max(...u),minZ:Math.min(...v),maxZ:Math.max(...v),
    dx,dz,y:a[2]-a[0]*dx-a[1]*dz}
}
const patches=courts.map(bound)
export function behaviorLevel(u:number,v:number){
  for(const p of patches){
    if(u<p.minX||u>p.maxX||v<p.minZ||v>p.maxZ)continue
    if(includes(p.path,u,v))return p.y+p.dx*u+p.dz*v
  }
}
// The terrain is a rotated 1 m grid here. Vertices just outside the
// long kerb also support triangles inside the sidewalk. Cut their
// high corners off below the bed, leaving the wall continuous.
export function belowStreet(x:number,z:number,raw:number){
  if(x<320||x>412||z< -193||z> -108)return raw
  const [u,v]=metric(behaviorGrid,x,z)
  if(u>=53.18&&u<65.199&&v> -21.51&&v< -9.422)
    return Math.min(raw,lowWalk(u,v)-.093)
  if(u>=-23.7&&u<53.197&&v>=-20.96&&v<=-15.393)
    return Math.min(raw,mallGrade(u)-.102)
  if(u>22.865&&u<53.197&&v> -15.398&&v< -11.523)
    return Math.min(raw,rampY(u)-.132)
  return raw
}
export function behaviorGround(x:number,z:number){
  if(x<288||x>412||z< -205||z> -104)return
  return behaviorLevel(...metric(behaviorGrid,x,z))
}
