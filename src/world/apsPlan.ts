// Anteater Parking Structure. Coordinates are shared with the AIRB court.
// The south approach is on level 2, the entry bridge on level 3. The last
// three storeys are shorter, as seen in the stack of surveyed guard caps.
import type { XY } from './surveySites'

export const apsId=171169299
export const west=-50,east=84.82,north=-65.65,south=-8.40
export const levels=[13.94,17.36,20.78,24.206,27.263,30.323,33.39]
export const start=-26.5,end=37.8,seam=-27.46,returnLine=-46.2
export const bridgeEnd=95.4,bridgeEdge=-48.55
export const courtExit=[72.75,76.36,-6.45]
export const courtExitY=(v:number)=>levels[1]+(v-south)*.079
export const bridgeY=(u:number)=>levels[2]-(u-east)*.022
export const kiosk=[86.92,89.12,-60.18,-58.83]
export const shortStair=[35.35,37.46,-32.09,-27.16]
export const shortCount=17
export const solar=[-14.7,38.1,-66.46,-61.27]
export const solarY=(v:number)=>26.59-.16898*v
export const lamps=[-32.6,-14.86,2.81,26.37,49.49,67.33]

// On each steel stair the two flights share the outer half landing. Run t
// increases from the garage to the landing, even on the west stair.
export const stairs=[
  {dir:-1,x:-46.64,turn:-49.47,edge:-51.8,back:-13.36,front:-9.1,entry:-44.36},
  {dir:1,x:58.45,turn:61.24,edge:63.16,back:-69.54,front:north,entry:55.58},
]
export type Stair=(typeof stairs)[number]
export const steps=(i:number)=>i<3?10:9
export const floorY=(i:number,s:Stair)=>i===6?(s.dir<0?33.42:33.41):levels[i]
export function stairY(s:Stair,i:number,t:number,out:boolean) {
  const n=steps(i),h=floorY(i,s),rise=(floorY(i+1,s)-h)/(2*n)
  const pos=Math.min(1,Math.max(0,t/Math.abs(s.turn-s.x)))*n
  return h+rise*(out?Math.ceil(pos):2*n-Math.floor(pos))
}

// The two low points in the top deck are almost 0.65 m below the crown.
// Interpolate between surveyed drainage breaks with the same diagonal as
// the mesh, including at the foot of the stepped approach to the high bay.
export const roofU=[west,-46.64,-36,start,-15.3,4,20.5,end,55.6,75,east]
export const roofV=[north,-61,returnLine,-37,seam,-13.36,-9.1,south]
const roof=[
  [33.41,33.41,33.41,33.41,33.40,33.40,33.40,33.40,33.41,33.41,33.41],
  [33.40,33.37,33.31,33.28,33.23,33.30,33.35,33.30,33.23,33.32,33.40],
  [33.38,33.32,33.15,32.96,32.77,33.03,33.25,33.01,32.77,33.18,33.39],
  [33.39,33.33,33.18,33.04,32.97,33.17,33.35,33.14,32.93,33.23,33.39],
  [33.40,33.34,33.23,33.15,33.21,33.35,33.41,33.26,33.10,33.29,33.40],
  [33.42,33.42,33.34,33.33,33.34,33.37,33.40,33.36,33.30,33.37,33.40],
  [33.43,33.42,33.39,33.41,33.40,33.40,33.41,33.41,33.39,33.40,33.41],
  [33.43,33.42,33.40,33.42,33.40,33.41,33.41,33.41,33.40,33.40,33.41],
]
// The seventh south ramp continues above the rest of the roof. Its long
// 4.9% plane eases at the high end where the vehicle barrier returns.
export const rampU=[start,-22,-7,15,30,34,end]
export const rampV=[seam,-17.4,south]
const crown=[
  [33.15,33.34,34.10,35.19,35.93,36.14,36.16],
  [33.27,33.46,34.20,35.28,36.04,36.14,36.21],
  [33.42,33.62,34.33,35.41,36.12,36.24,36.30],
]
function span(a:number[],x:number){
  let i=0
  while(i<a.length-2&&x>a[i+1])i++
  return i
}
function patch(xs:number[],zs:number[],data:number[][],u:number,v:number) {
  const i=span(xs,u),j=span(zs,v)
  const a=(u-xs[i])/(xs[i+1]-xs[i]),b=(v-zs[j])/(zs[j+1]-zs[j])
  const h=data[j][i],t=data[j+1][i+1]
  return a>b ? h*(1-a)+data[j][i+1]*(a-b)+t*b : h*(1-b)+data[j+1][i]*(b-a)+t*a
}
export const roofY=(u:number,v:number)=>patch(roofU,roofV,roof,u,v)
export const rampY=(u:number,v:number)=>patch(rampU,rampV,crown,u,v)
export const onRamp=(u:number,v:number)=>v>seam&&u>=start&&u<end
export const topY=(u:number,v:number)=>onRamp(u,v)?rampY(u,v):roofY(u,v)
export function shortY(v:number){
  const [a,b,c,d]=shortStair,x=(a+b)/2
  const k=Math.ceil(Math.max(0,Math.min(1,(v-c)/(d-c)))*shortCount)
  const h=roofY(x,c)
  return h+(rampY(x,d)-h)*k/shortCount
}
export function slope(i:number,u:number,reverse=false) {
  const t=(u-start)/(end-start)
  return levels[i]+(levels[i+1]-levels[i])*(reverse?1-t:t)
}

// Post lines terminate at the true openings, including both entrances
// below the AIRB court and in the third-floor vehicle bridge.
export const gridU=[-49.64,-44.04,-38.16,-32.37,-26.5,-20.6,-14.7,-8.8,-2.9,3,
  8.9,14.8,20.7,26.6,32.5,38.4,44.3,49.97,55.72,61.46,67.21,72.96,78.71,84.46]
export const gridV=[-65.29,-59.64,-53.99,-48.33,-42.68,-37.03,-31.37,-25.72,-20.06,-14.41,-8.76]
export const columns:XY[]=[]
for(const u of gridU){
  columns.push([u,north+.36])
  if(u< -36.5||u>44.18)columns.push([u,south-.36])
}
for(const v of gridV.slice(1,-1))columns.push([west+.36,v],[east-.36,v])
for(const v of [seam,returnLine])for(const u of gridU.slice(1,-1))columns.push([u,v])

export const apsOutline:XY[]=[
  [west,north],[55.58,north],[55.58,-69.54],[63.16,-69.54],[63.16,north],
  [east,north],[east,south],[44.18,south],[44.18,-7.99],[-36.5,-7.99],[-36.5,south],
  [west,south],[west,-9.1],[-51.8,-9.1],[-51.8,-13.36],[west,-13.36],
]
export const lifts=[[-43.72,-40.30,-11.86,-8.66],[51.93,55.32,-65.42,-62.12]]
export const openings=[
  {side:'north',a:-49.31,b:-46.91,i:0},
  {side:'north',a:12.1,b:25.75,i:0},
  {side:'north',a:55.94,b:58.45,i:-1},
  {side:'east',a:-63.66,b:-49.67,i:2},
  {side:'south',a:-46.62,b:-44.36,i:1},
  {side:'south',a:73.32,b:75.77,i:1},
]

// Only obstacles common to all levels go in the campus plan. Guard rails
// across the same bays on other floors use the height of the visitor.
export const apsWalls:XY[][]=[]
function wall(a:number,b:number,c:number,d:number) {
  apsWalls.push([[a,c],[a,d],[b,d],[b,c]])
}
for(const [u,v] of columns)wall(u-.324,u+.324,v-.324,v+.324)
for(const [a,b,c,d] of [...lifts,kiosk])wall(a,b,c,d)
for(const [name,l,r] of [['north',west,east],['south',west,east],['east',north,south]] as const){
  let x:number=l
  for(const {side,a,b} of [...openings,{side:name,a:r,b:r}])if(name===side){
    if(name==='north')wall(x,a,north,north+.295)
    if(name==='south')wall(x,a,south-.295,south)
    if(name==='east')wall(east-.295,east,x,a)
    x=b
  }
}
wall(-36.5,44.18,south,-7.99)
wall(west,west+.295,north,-13.36)
wall(west,west+.295,-9.1,south)
for(const s of stairs){
  const a=Math.min(s.edge,s.x),b=Math.max(s.edge,s.x),v=(s.back+s.front)/2
  wall(a,b,s.front-.104,s.front)
  wall(s.dir<0?a:s.entry,b,s.back,s.back+.104)
  wall(Math.min(s.turn,s.x),Math.max(s.turn,s.x),v-.055,v+.055)
  wall(s.dir<0?a:b-.11,s.dir<0?a+.11:b,s.back,s.front)
}
wall(55.58,55.69,-69.54,north)
wall(east,bridgeEnd,north,north+.2)
wall(east,bridgeEnd,bridgeEdge-.2,bridgeEdge)
