// Engineering Lecture Hall in the shared engineering grid: +u runs along
// Ring Mall, +v towards it. Heights use the terrain datum (NAVD88 - 24 m).
//
// Roofs, copings, paving and the rear recess come from individual 3DEP
// returns. Facade joints, openings, piers and lettering come from a joint
// resection of four street photographs (0.4 px median) tied to those roofs.
export type Pair=[a:number,b:number]
export type Point=[u:number,v:number]

export const west=5.162,east=29.25,front=56.66,rear=32.5
// The rear corner and its flanks stand two feet proud of the main walls.
export const jog={u:18.76,east:29.86,rear:31.94,v:42.66}
export const cope=17.42,capTop=cope+.03
export const soffit=16.17,rearSoffit=12.8

// Seven bays on each facade. A pair of joints, each marked by four white
// tiles, separates two bays. The outer joints line up with the corner pier.
export const edge=.64,module=3.347,pair=.62,span=front-rear
export const offsets=[edge,...[1,2,3,4,5,6].flatMap(k=>[edge+k*module-pair,edge+k*module]),edge+7*module-pair]
export const centres=[0,1,2,3,4,5,6].map(k=>edge+(k+.5)*module-pair/2)
export const pairCentre=(k:number)=>edge+k*module-pair/2
export const belt=16.8,upperJoint=15.42,lowerJoint=12.05

// Both recesses are cut to the second pair of joints and splayed over one bay.
export const opening=edge+2*module-pair
export const recess={u:west+opening,v:front-opening,a:west+module,b:front-module}
export const back={u:jog.east-opening,v:jog.rear+opening,a:jog.east-module,b:jog.rear+module}
export const splay=Math.hypot(recess.u-recess.a,recess.b-recess.v)

// Lower roof over the smaller room, its open walk and the L-shaped canopy.
export const low={west:-11.45,rear:38.93,front:52.82}
export const canopy={west:1.98,east:12.62,front:59.7,innerU:5.9,innerV:56}
export const lowDeck=13.86,lowCope=14.12,lowSoffit=13.45,beam=13.25

export const plinth=10.72
export const pierWidth=.4,plinthWidth=.53
export const piers:Point[]=[
  ...[0,1,2,3].map((i):Point=>[2.18+3.39*i,59.48]),[2.18,56.5],[2.18,52.6],
]
// Short, deep piers carry the canopy halfway across each tall opening.
export const innerPiers:[number,number,number,number][]=[
  [west,west+.49,52.65,53.26],[8.57,9.18,front-.49,front],
]
export const ledge={top:10.71,depth:.4,outerU:30.4,innerU:29.3,outerV:31.3,innerV:32.6,west:22.3,south:38.9}

// The tiled wall. The shared walk is .1 m above the surveyed paving in the
// recess, so the lower courses move with it and doors keep their height.
export const lift=.1
export const dado={base:10.69+lift,low:11.33+lift,sill:11.55+lift,head:12.79+lift,course:13.28,courseTop:13.43}
export const upper={foot:14.95,sill:15.24,head:16.02}
export const doorHead=12.55+lift
export type Field={x:Pair,door?:Pair,pair?:boolean}
// Distances along +u for the long wall below the eave, v = recess.v.
export const longWall:Field[]=[
  {x:[-10,-8.6],door:[-9.77,-8.86]},{x:[-4.2,-2.81],door:[-3.96,-3.05]},
  {x:[-1.05,.34],door:[-.81,.1]},{x:[1.9,3.28],door:[2.14,3.08]},{x:[3.9,5.26],door:[4.05,4.98]},
  {x:[5.96,8.16],door:[6.16,7.96],pair:true},
]
export const stripes=[-7.86,-4.94]
export const boards:Pair[]=[[1.31,1.88],[1.88,2.88],[2.88,3.45]]
export const board={y:11.3+lift,top:12.55+lift}
export const exitDoor:Pair=[1,2.8]

// Fall of the main membrane towards a trough along the +u parapet.
export function roofHeight(u:number,v:number){
  return 16.729+.0183*(29.3-u)+Math.max(0,39.5-v,v-49)*Math.max(0,.0025*u-.0095)
}
export const folds=[39.5,49]
// Dark cap sheets: centres from lidar intensity, widths from two aerials.
export const strips={u:[11.75,21.7],v:[40,49.9],half:.42,border:1.35}
export const lowStrips=[-4.18,3.12],lowBorder=1.2
// Both aerials show the drains and the small cap. The three high pipes are
// visible in 2026 only; that corner was in shadow in 2024. White flashing
// around the lower drain is flat in the survey, at its lowest point.
export const drains:Point[]=[[28.47,49.9],[29.05,39.86]]
export const pipes:Point[]=[[9.01,33.9],[13.27,36.1],[13.75,36.1]]
export const lowDrain={u:-.8,v:39.85,w:1.25,d:1.2,pad:[-.5,40.75] as Point}
export const lowCap:Point=[2.05,46.3],lowPipe:Point=[2.39,44.97]
// Medians of the lower membrane. It drains to the middle of its rear edge
// and to a shallow valley above the walk; nothing rises from the low point.
export const lowFall={u:[-11.45,-6,-1.5,5.162],v:[38.93,48,51.3,52.82],
  y:[[13.9,13.82,13.725,13.87],[14,13.945,13.92,13.94],[13.91,13.86,13.85,13.88],[13.9,13.87,13.86,13.86]]}
export function lowHeight(u:number,v:number){
  const cell=(a:number[],x:number)=>{
    let i=0
    while(i<a.length-2&&x>a[i+1])i++
    return [i,Math.min(1,Math.max(0,(x-a[i])/(a[i+1]-a[i])))]
  }
  const {u:a,v:b,y}=lowFall,[i,p]=cell(a,u),[j,q]=cell(b,v)
  return (y[j][i]*(1-p)+y[j][i+1]*p)*(1-q)+(y[j+1][i]*(1-p)+y[j+1][i+1]*p)*q
}

export const signs={
  mall:{u:27.24,rows:[{title:'ENGINEERING',width:1.53,y:15.48},{title:'LECTURE HALL',width:1.65,y:15.21}]},
  corner:{v:54.64,rows:[{title:'ENGINEERING',width:1.53,y:16.85},{title:'LECTURE HALL',width:1.65,y:16.57}]},
  number:{v:56.375,width:.41,y:17.1},height:.158,
}
export const lamps:Point[]=[[7.2,51.2],[10.5,54.68],[7.22,54.71],[8.95,52.3]]

// Welded mesh for the climbers. Every panel faces away from the building.
export type Panel={u:number,v:number,side:'mall'|'west',top:number}
export const panelWidth=.93
export const wallPanels=[...[3,4,5,6].map(k=>west+pairCentre(k)),28.72]
export const panels:Panel[]=[
  ...wallPanels.map((u):Panel=>({u,v:57.15,side:'mall',top:13.72})),
  ...[0,1,2,3].map((i):Panel=>({u:2.18+3.39*i,v:59.95,side:'mall',top:13.72})),
  ...[52.9,56.5].map((v):Panel=>({u:1.6,v,side:'west',top:13.72})),
  ...[-4.5,-1.15].map((u):Panel=>({u,v:53.55,side:'mall',top:13.72})),
  ...[-15,-11.8].map((u):Panel=>({u,v:60.25,side:'mall',top:13.72})),
]
export const planter={u:[-7.85,-.85] as Pair,v:[55.69,59.63] as Pair,rim:10.87,soil:11}
export const mallBed={soil:10.885,curb:10.93,line:[[16.4,59.85],[29.3,58]] as [Point,Point]}

const rect=(a:number,b:number,c:number,d:number):Point[]=>[[a,b],[c,b],[c,d],[a,d]]
const square=([u,v]:Point,w:number)=>rect(u-w/2,v-w/2,u+w/2,v+w/2)
// Suggested registration: the footprint in plan and everything that meets
// the ground. The open recesses, the canopy and the eave stay walkable.
export const lectureHallOutline:Point[]=[
  [low.west,low.rear],[west,low.rear],[west,rear],[jog.u,rear],[jog.u,jog.rear],[jog.east,jog.rear],
  [jog.east,jog.v],[east,jog.v],[east,front],[canopy.east,front],[canopy.east,canopy.front],
  [canopy.west,canopy.front],[canopy.west,low.front],[low.west,low.front]]
export const lectureHallWalls:Point[][]=[
  rect(low.west,low.rear,west,recess.v),
  [[west,rear],[jog.u,rear],[jog.u,jog.rear],[back.u,jog.rear],[back.u,back.b],[back.a,back.v],
    [jog.east,back.v],[jog.east,jog.v],[east,jog.v],[east,front],[recess.u,front],[recess.u,recess.b],
    [recess.a,recess.v],[west,recess.v]],
  rect(west,front-edge,west+edge,front),rect(jog.east-edge,jog.rear,jog.east,jog.rear+edge),
  ...innerPiers.map(([a,b,c,d])=>rect(a,c,b,d)),...piers.map(p=>square(p,plinthWidth)),
]

// Benchmarks of the walk under the two rear exit doors.
export const court:[Point,number][]=[[[jog.east,jog.rear],7.26],[[jog.east,back.v],7.37],[[back.a,back.v],7.81],
  [[back.u,back.b],7.84],[[back.u,jog.rear],7.51]]
