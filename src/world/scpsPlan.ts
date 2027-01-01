// Student Center Parking Structure. The long axis runs towards the Barclay.
// The two street entries join the second deck. The paths on the Peltason
// side reach the lower floor, underneath the two setbacks of the west end.
import type { XY } from './surveySites'

export const scpsId=171169300
export const west=-55.39,east=54.73,north=-29.55,south=27.94
export const innerWest=-50.19,innerEast=49.86,back=-24.46,front=22.96
export const upperWest=-39.66,start=-22.56,end=27.46,seam=-10.14
export const levels=[-8.664,-5.628,-2.107,.931,3.924]
export const cornice=(u:number)=>32.436+.2167*u-.00339*u*u
export const flutes=[-11.79,-6.81,-1.88,3.92,10.24,16.26,27.14]
export const kiosk=[15.31,17.15,28.86,31.68]
export const lift=[27.59,30.14,30.88,36.74]
export const landing=33.04,turn=35.78,edge=37.59
export const stairBack=33.99,spine=35.94,stairFront=37.89
export const steps=(i:number)=>i===1?10:9
export function stairY(i:number,u:number,up:boolean){
  const n=steps(i),h=levels[i],rise=(levels[i+1]-h)/(2*n)
  const x=Math.min(1,Math.max(0,(u-landing)/(turn-landing)))*n
  return h+rise*(up?Math.ceil(x):2*n-Math.floor(x))
}

// The scan looks through two narrow skylight slots. At the north slot it
// catches both the sloped lane and the fixed deck beyond its inner rail.
// The south slot is almost level. Both grade breaks carry through the mesh.
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const deckV=[north,back,-12.43,seam,7.16,front,south]
const drainage=[.018,.094,.159,.119,.177,.061,0]
export function flatY(i:number,u:number,v:number){
  if(i===2)return levels[2]-.115*clamp((upperWest-u)/(upperWest-innerWest))
  if(i===3)return levels[3]-.202*clamp((start-u)/(start-upperWest))
  if(i!==4)return levels[i]
  let j=0
  while(j<deckV.length-2&&v>deckV[j+1])j++
  return levels[4]-drainage[j]-(drainage[j+1]-drainage[j])*(v-deckV[j])/(deckV[j+1]-deckV[j])
}
export function slope(i:number,u:number,v:number){
  const a=flatY(i+1,start,v),b=levels[i]
  return a+(b-a)*clamp((u-start)/(end-start))
}
export const onSlope=(u:number,v:number)=>u>start&&u<end&&v<seam
export function westPortal(u:number,v:number){
  return u> -37.68&&u< -34.77&&(v<north+4.2||v>south-4.2)
}
export function approachY(v:number){
  return levels[0]+(v<0?.575:.497)*clamp((Math.max(north-v,v-south)+4.2)/4.2)
}
export const onMain=(u:number,v:number)=>u>=west&&u<=east&&v>=north&&v<=south&&
  ((u>=innerWest&&u<=innerEast)||(v>=back&&v<=front))
export const maxFloor=(u:number,v:number)=>u>=upperWest?4:(u>=innerWest&&v>=back&&v<=front?3:2)
// The forecourt steps wrap the lift jamb. Additional treads start where
// the Pereira sidewalk climbs to the east. The centre drive stays flush.
export const paving=[7.21,10.26,16.28,24.57,27.59,28.16]
export const pavingV=38.04,lipDepth=.294
export const stepsWest=28.16,stepsEast=36.26
export const stepEnds=[28.16,28.44,28.72,29,30.14,30.26,31.59,32.73,33.53,34.58,35.42,36.26]
export const lipHeight=(i:number)=>levels[1]+i*.137
export const lipCount=(u:number)=>u<30.26?3:u<33.53?4:5
export const lipSide=(u:number)=>Math.min(3,Math.max(0,Math.ceil((29-u)/.28)))
const curve=stepEnds.map(x=>38.04+1.128*(1-clamp((35.42-x)/6.42)**2))
export function lipBack(u:number){
  let i=0
  while(i<stepEnds.length-2&&u>stepEnds[i+1])i++
  return curve[i]+(curve[i+1]-curve[i])*(u-stepEnds[i])/(stepEnds[i+1]-stepEnds[i])
}
export const lipEnd=(u:number)=>lipBack(u)+lipCount(u)*lipDepth
export function forecourt(u:number,v:number,apron=false){
  if(!apron&&u>=stepsWest){
    if(u>stepsEast||v<36.74)return levels[1]
    const k=Math.ceil((v-lipBack(u))/lipDepth)
    return lipHeight(Math.max(lipSide(u),Math.min(lipCount(u),k)))
  }
  const t=clamp((v-south)/(36.74-south))
  const d=u<10.26?-.213-.067*(10.26-u)/3.05:u<16.28?-.213+.104*(u-10.26)/6.02:
    u<24.57?-.109+.066*(u-16.28)/8.29:u<27.59?-.043+.3*(u-24.57)/3.02:.257+.154*(u-27.59)/.57
  return levels[1]+d*t
}
export const eastApron=(u:number)=>levels[1]-.043*(u-east)
export const onPlaza=(u:number,v:number)=>u>=paving[0]&&u<=38.32&&v>=south&&
  v<=(u<stepsWest?pavingV:u<=stepsEast?lipEnd(u):38.56)
export const edgeDistance=(u:number,v:number)=>Math.min(u-west,east-u,v-north,south-v,
  Math.max(Math.min(u-innerWest,innerEast-u),Math.min(v-back,front-v)))

// Each plane is fitted independently to the 3DEP panel returns. Ranks
// start at the rear edge. Insets are counted in complete module columns.
export const arrayWest=-51.792,modulePitch=1.0145
export const arrays=[
  {v:-31.669,pitch:1.708,y:7.20767,rake:.08474,groups:[[1,5,5],[1,5,3],[1,4,3],[8,0,0]]},
  {v:-10.904,pitch:1.708,y:8.81104,rake:.084783,groups:[[10,0,0]]},
  {v:8.177,pitch:1.708,y:10.4452,rake:.087576,groups:[[10,0,0],[2,4,3],[1,6,5]]},
]
export const arrayY=(i:number,v:number)=>arrays[i].y-arrays[i].rake*v
export const bays=[-49.83,-44.51,-39.34,-33.87,-28.42,-22.97,-17.52,-12.07,-6.62,-1.17,4.32,
  9.93,15.54,21.15,26.76,33.43,38.74,44.1,49.49]
export const solarLines=bays.filter((_,i)=>i%2===0)
export const posts:XY[]=[]
for(const u of bays){
  posts.push([u,north+.36])
  if(u!==15.54&&u!==21.15)posts.push([u,south-.36])
  if(u!==-49.83&&u!==49.49)posts.push([u,seam],[u,8.67])
}
for(const v of [back+.36,-18.22,seam,-3.8,2.52,8.67,15.64,front-.36]){
  posts.push([west+.36,v],[innerWest+.36,v])
  if(v<front-.36&&v>back+.36&&v> -12.92)posts.push([innerEast-.36,v])
}
for(const v of [back+.36,front-.36])posts.push([innerEast-.36,v])
export const entrances=[
  {side:'north',a:-37.68,b:-34.77,i:0},
  {side:'south',a:-37.68,b:-34.77,i:0},
  {side:'south',a:7.65,b:9.59,i:1},
  {side:'south',a:10.27,b:26.42,i:1},
  {side:'south',a:27.1,b:30.14,i:1},
  {side:'south',a:30.14,b:33.09,i:-1},
  {side:'east',a:-23.91,b:-12.92,i:1},
]
export const scpsOutline:XY[]=[
  [west,back],[innerWest,back],[innerWest,north],[innerEast,north],[innerEast,back],
  [east,back],[east,front],[innerEast,front],[innerEast,south],
  [landing,south],[landing,stairBack],[edge,stairBack],[edge,stairFront],[lift[1],stairFront],
  [lift[1],lift[3]],[lift[0],lift[3]],[lift[0],south],[innerWest,south],[innerWest,front],[west,front],
]

// Only full-height obstructions go into the two-dimensional campus grid.
// The open bays have different guards on each storey, checked in scpsSite.
export const scpsWalls:XY[][]=[]
function wall(a:number,b:number,c:number,d:number){
  if(a<b&&c<d)scpsWalls.push([[a,c],[a,d],[b,d],[b,c]])
}
for(const [u,v] of posts)wall(u-.335,u+.335,v-.335,v+.335)
for(const [a,b,c,d] of [lift,kiosk])wall(a,b,c,d)
for(const [u,v] of [[14.736,29.244],[24.142,29.244],[15.534,31.977],[16.917,31.977]])
  wall(u-.083,u+.083,v-.085,v+.085)
for(const u of flutes)wall(u-.361,u+.361,cornice(u)-.35,cornice(u)+.35)
for(const name of ['north','south','east']){
  let x=name==='east'?back:innerWest
  const last=name==='east'?front:innerEast
  for(const {side,a,b} of [...entrances,{side:name,a:last,b:last}])if(name===side){
    if(name==='north')wall(x,a,north,north+.264)
    if(name==='south')wall(x,a,south-.264,south)
    if(name==='east')wall(east-.264,east,x,a)
    x=b
  }
}
wall(west,west+.264,back,front)
for(const [a,b] of [[west,innerWest],[innerEast,east]]){
  wall(a,b,back,back+.264)
  wall(a,b,front-.264,front)
}
for(const x of [innerWest,innerEast-.264]){
  wall(x,x+.264,north,back)
  wall(x,x+.264,front,south)
}
wall(start,end,seam-.139,seam+.139)
wall(landing,turn,spine-.264,spine+.264)
wall(36.26,37.66,38.73,40.69)
wall(37.66,41.17,39.28,39.66)
wall(25.148,25.232,37.478,37.562)
for(const u of [31.63,35.39])wall(u-.042,u+.042,lipBack(u)-.15,lipEnd(u)+.12)
wall(landing,edge,stairBack,stairBack+.098)
wall(landing,edge,stairFront-.098,stairFront)
wall(edge-.098,edge,stairBack,stairFront)
