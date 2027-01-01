import type {Path,Tree} from './campus'
import type {XYZ} from './mesh'
import {CourtGrade,courtSurface} from './highBayGrade'
import {metric,phoenixGrid,plan,socialGrid,type XY} from './surveySites'
import {shelter,shadeFloor} from './socialSite'
import {corner,curtainBack,floor,lowGlass,west} from './phoenixPlan'

const field=new CourtGrade()
export const phoenixGrade=field
export const local=(x:number,z:number)=>metric(phoenixGrid,x,z)
const point=([u,v]:XY,y:number):XYZ=>[u,y,v]
const world=(x:number,z:number,y:number)=>point(local(x,z),y)
function slab(p:XYZ[],depth:number,finish:'walk'|'stall'='walk'){
  const outline=p.map(([x,,z]):XY=>[x,z])
  const height=(x:number,z:number)=>p.find(a=>a[0]===x&&a[2]===z)![1]
  field.slab(outline,height,finish,depth)
}

// Two flights face different paths. They share a diagonal stringer and
// have six visible treads between the upper landing and the seventh riser.
export const turnX=180.398,turnZ=36.22
export const tread=.318,run=6*tread,rise=.158,foot=3.439,lip=foot+rise*7
export const westRail=173.89,eastRail=42.006,midRail=39.647
export const stairPoint=(d:number,k:number)=>local(turnX-d,turnZ+k)
const step=(d:number,k:number,y=lip)=>point(stairPoint(d,k),y)
export const left=turnX-westRail+.139,right=eastRail+.127-turnZ
for(let i=0;i<6;i++){
  const h=lip-(i+1)*rise,a=tread*i,b=tread*(i+1)
  field.patch(step(left,a,h),step(a,a,h),step(b,b,h),step(left,b,h),'stone')
  field.patch(step(a,right,h),step(a,a,h),step(b,b,h),step(b,right,h),'stone')
}
// The lower path continues beside both retaining walls. Using a
// second breakline at the toe keeps the uphill bank off the landing.
const toe=step(run,right,foot),bend=world(175.14,40.729,3.359)
const joint=world(turnX-run,42.948,3.403)
slab([step(left,0,foot),step(left,run,foot),step(run,run,foot),toe,joint,bend,
  world(173.271,38.337,3.395),world(171.346,37.201,3.318),world(169.232,35.736,3.229),
  world(171.184,33.746,3.352),world(173.508,33.733,3.477),world(173.377,36.22,3.431)],.478)
slab([toe,point([-5.173,15.823],3.437),world(185.384,51.747,3.389),
  world(184.531,53.076,3.297),world(181.193,50.434,3.334),world(178.706,47.136,3.363),
  world(176.514,43.529,3.361),bend,joint],.512,'stall')

// The west approach is flush with the public walk. The sharp return at
// the raised patio separates it from the two lower stair approaches.
const apronA:XYZ=[-23.541,4.496,-9.954],apronB:XYZ=[-19.481,4.588,-9.954]
const returnA:XYZ=[-21.982,4.38,-.394],returnB=world(173.508,33.733,4.46)
const westPad=step(left,0),hinge=step(0,0),eastPad=step(0,right)
const entry:XYZ=[west,floor,corner],cornerPad:XYZ=[lowGlass,floor,3.044]
const firstDoor:XYZ=[west,floor,curtainBack]
const backLeft:XYZ=[-19.473,4.572,curtainBack]
const parkEdge:XYZ=[-29.127,4.231,-.394]
slab([[-48.141,4.281,-9.954],apronA,returnA,parkEdge,
  [-31.261,4.197,.205],[-39.956,4.162,.205],[-42.433,4.232,-3.42]],.779)
slab([apronA,apronB,backLeft,firstDoor,entry,returnA],.613)
slab([returnA,entry,hinge,westPad,world(173.377,36.22,lip),returnB],1.503)
const lowerLeft=step(run,right)
const lowerCorner:XYZ=[-5.173,4.504,15.823]
const lowDoor:XYZ=[lowGlass,floor,6.211]
slab([hinge,entry,[-6.744,floor,corner],cornerPad,lowDoor,
  [lowGlass,4.651,13.939],[-5.068,4.617,14.283],lowerCorner,lowerLeft,eastPad],1.586)

// The curved concrete path meets the actual south lip of the Social
// Sciences shelter. The stations are bare returns along its centreline.
const join=(x:number)=>point(local(...plan(socialGrid,x,shelter[3])),shadeFloor(x))
export const approach:[XYZ,XYZ][]=[[join(-45.741),join(-40.989)]]
for(const [x,z,h,w,yaw] of [
  [190.82,-7.96,6.29,2.317,.023],[190.98,-4.51,6.101,2.266,.032],
  [191.06,-1.297,5.88,2.188,.012],[191.07,1.61,5.68,2.119,-.031],
  [190.82,4.37,5.503,2.087,-.131],[190.28,7.22,5.31,2.062,-.242],
  [189.36,10.29,5.085,2.052,-.308],[188.26,13.34,4.89,2.044,-.38],
  [186.76,16.76,4.731,2.052,-.467],
]){
  const u=w*Math.cos(yaw),v=-w*Math.sin(yaw)
  approach.push([world(x-u,z-v,h-.022),world(x+u,z+v,h+.022)])
}
approach.push([apronA,apronB])
for(let i=1;i<approach.length;i++){
  const [a,b]=approach[i-1],[c,d]=approach[i]
  field.patch(a,b,d,c,'walk')
  field.side(a,c,.475)
  field.side(b,d,.475)
}

const surface=courtSurface(field,phoenixGrid,57)
export const phoenixLevel=surface.level,underPhoenix=surface.under
const xy=([x,,z]:XYZ):XY=>[x,z]
export const guards:XY[][]=[
  [xy(returnA),xy(returnB),local(173.377,36.22),stairPoint(left,0)],
  [stairPoint(0,right),xy(lowerLeft),xy(lowerCorner)],
]
export const guardLevels=[[returnA[1],returnB[1],lip,lip],[lip,lip,lowerCorner[1]]]
export const hedge:[XY,XY]=[[-24.127,5.853],[-22.718,.448]]
export const walls:[XY,XY][]=[
  [[-48.134,-9.947],[-23.563,-9.947]],[[-42.414,-3.411],[-39.941,.202]],
  [[-39.941,.202],[-31.269,.202]],[[-31.269,.202],[-29.146,-.391]],
  [[-29.146,-.391],xy(returnA)],[xy(returnA),xy(returnB)],
]
export const shadeCorners:XY[]=[[-39.112,-8.584],[-29.578,-8.794],[-30.474,-.586],[-39.814,-.403]]
export const tables:[number,number,number,boolean][]=[
  [-12.828,9.927,.452,false],[-10.911,9.091,-.308,true],[-10.23,7.093,.172,true],
  [-7.64,7.368,.294,true],[-11.379,11.825,-.249,false],[-8.91,10.149,.255,false],
  [-6.548,10.383,.224,true],[-8.638,12.956,.911,true],[-6.502,12.961,.273,true],
  [-8.643,2.957,.121,true],[-19.739,5.051,-.158,true],
  [-41.328,-6.937,.483,false],[-38.47,-6.51,.259,false],[-35.682,-7.697,.489,false],
  [-32.846,-7.183,.168,false],[-37.07,-4.401,.368,false],[-34.211,-4.68,.58,false],
  [-31.255,-4.149,.758,false],[-38.316,-1.637,.726,false],[-35.712,-1.987,.384,false],
  [-32.992,-1.738,.177,false],[-27.743,-8.266,.876,false],[-25.272,-8.421,.538,false],
]
export const bins:XY[]=[[-15.91,-.847],[-15.91,-.239],[-15.91,.371],[-15.91,.981],
  [-5.733,6.601],[-28.274,-2.802]]
const segment=(a:XY,b:XY,w:number)=>{
  const [x,z]=a,du=b[0]-x,dv=b[1]-z,len=du*du+dv*dv
  return (u:number,v:number,r:number)=>{
    const k=Math.max(0,Math.min(1,((u-x)*du+(v-z)*dv)/len))
    return (u-x-k*du)**2+(v-z-k*dv)**2<(w+r)**2
  }
}
const stops=[
  ...walls.map(([a,b])=>segment(a,b,.118)),segment(...hedge,.466),
  ...guards.flatMap(path=>path.slice(1).map((b,i)=>segment(path[i],b,.054))),
  segment(stairPoint(left-.139,-.254),stairPoint(left-.139,run+.309),.043),
  segment(stairPoint(-.287,right-.127),stairPoint(run+.309,right-.127),.043),
  segment(stairPoint(-.287,midRail-turnZ),stairPoint(run+.309,midRail-turnZ),.039),
]
const obstacles=[...shadeCorners.map(([x,z])=>[x,z,.114]),...tables.map(([x,z])=>[x,z,.925]),
  ...bins.map(([x,z])=>[x,z,.341])]
export function phoenixObstacle(x:number,z:number,r=.24){
  if(x<157||x>199||z<3||z>55)return false
  const [u,v]=local(x,z)
  for(const hit of stops)if(hit(u,v,r))return true
  for(const [a,b,d] of obstacles)if((a-u)**2+(b-v)**2<(d+r)**2)return true
  return false
}

// The map line stops on the lawn, short of the cycleway. Follow the
// low-intensity asphalt returns through the bend to the existing junction.
export function phoenixPaths(paths:Path[]){
  const bike=paths.find(a=>a.k==='bike'&&a.p[0]===165.45&&a.p[1]===37.96)
  if(!bike)return
  const stations=[141.293,36.932,146.83,37.085,151.53,37.708,158.33,38.01,
    163.56,38.12,166.46,38.408,169.374,39.327,172.141,40.955,174.741,43.505,
    177.46,47.532,180.91,51.827,184.72,55.375,188.918,58.353,198.272,63.69]
  bike.p.splice(0,8,...stations)
  bike.widths=Array.from({length:bike.p.length/2},(_,i)=>i<13?5.338:i===13?4.41:bike.w)
  const landing=paths.find(a=>a.k==='walk'&&a.p[0]===176.62&&a.p[1]===39.02)
  if(landing)landing.p=[176.62,39.02,175.14,40.729]
}

export function phoenixTrees(trees:Tree[]){
  // An isolated return above the stairs belongs to the projecting
  // crossbeam. Both ortho surveys show a clear pavement at its foot.
  const index=trees.findIndex(t=>t[0]===175&&t[1]===36)
  if(index!==-1)trees.splice(index,1)
  // Keep the flowering crown over the south hem, but put its stem
  // on the planted side of the retaining wall.
  const stem=trees.find(t=>t[0]===172.77&&t[1]===22.72)
  if(stem)[stem[0],stem[1]]=plan(phoenixGrid,-29.746,.504)
}
