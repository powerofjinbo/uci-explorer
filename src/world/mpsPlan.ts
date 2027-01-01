import type {XY} from './surveySites'

// Mesa Parking Structure. The two long walls and the lines of columns
// describe a shallow fan. Stations run from the Bren court to Athletics
// Road and offsets run from the ballpark to Mesa Road. The lift and the
// two attached offices have their own straight walls.
export const mpsId=171169301,mpsAngle=-1.222
export const bren=-66.08,office=64.21,track=-28.57,street=28.61
export const radius=316.747,center:XY=[2.55,-314]
export const aisle=-9.48,front=9.535
export const curb=14.57,lip=20.98,throat=50.01
export const levels=[-6.934,-3.479,-.032,3.397,6.814]
export const split=1.622
export const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const sn=(u:number)=>Math.sin(u/radius),cs=(u:number)=>Math.cos(u/radius)
export const arc=(u:number,v:number):XY=>[center[0]+(radius+v)*sn(u),center[1]+(radius+v)*cs(u)]
export const polar=(x:number,z:number):XY=>[Math.atan2(x-center[0],z-center[1])*radius,Math.hypot(x-center[0],z-center[1])-radius]
export const lift=[-3.165,6.095,28.115,37.326]
export const highWalk=[-9.42,-5.27],lowWalk=[3.32,7.38],drive=[7.38,15.18]
export const brenDoor=[17.565,22.264],athleticsDoor=[-26.72,-15.608]
export const halfTurn=10

// At either end a return flight occupies a narrow cut in the parking
// slab. At the lift the return faces Mesa Road, at right angles to both.
export const stairs=[
  {u:-60.635,v:23.47,turn:-1,width:4.37,run:3.36,length:-60.635-bren,drop:0},
  {u:58.74,v:-11.01,turn:1,width:4.41,run:3.35,length:office-58.74,drop:split},
  {u:-2.976,v:31.341,turn:0,width:4.264,run:3.472,length:5.812,drop:0},
]
export type Stair=typeof stairs[number]
export function atStair(s:Stair,p:number,t:number):XY{
  return s.turn?arc(s.u+s.turn*t,s.v-s.turn*p):[s.u+p,s.v+t]
}
export function onStair(s:Stair,u:number,v:number,x:number,z:number):XY{
  return s.turn?[(s.v-v)*s.turn,(u-s.u)*s.turn]:[x-s.u,z-s.v]
}
export function landing(s:Stair,i:number){
  const top=s.turn>0?.269:s.turn<0?.068:.035
  return levels[i]-s.drop-(i===4?top:0)
}
export function step(s:Stair,i:number,t:number,out:boolean){
  const k=clamp(t/s.run)*halfTurn
  return landing(s,i)+(landing(s,i+1)-landing(s,i))*(out?Math.ceil(k):2*halfTurn-Math.floor(k))/(2*halfTurn)
}
export const posts=[-63.72,-55.42,-47.12,-38.83,-30.54,-22.24,-13.94,-5.65,2.65,10.95,19.24,27.54,35.84,44.13,52.42,60.72]
export const rows=[bren,stairs[0].u,...posts,curb,lip,throat,stairs[1].u,office,
  ...highWalk,...lowWalk,...drive].sort((a,b)=>a-b).filter((v,i,p)=>!i||p[i-1]!==v)
export const columns:XY[]=posts.flatMap(u=>[[u,aisle],[u,front]] as XY[])

// At the low end a parked-on ramp reaches a half level. Traffic then
// changes aisles to climb the other half. The seven gaps in the solar
// array reveal the crossfall and the open return on the top storey.
export function slab(i:number,u:number,v:number,rear:boolean,mid:number){
  const up=!rear&&mid>=lip&&mid<=throat
  const t=clamp((u-curb)/(48.7-curb))
  const a=up?clamp((u-lip)/(throat-lip)):0
  const fall=up?levels[i]+(levels[i+1]-levels[i]-split)*a:
    levels[i]-(rear?split*t:mid>throat?split:0)
  if(up)return i<3?fall:fall+(.0083*(v-street)-.024)*a
  if(i<4)return fall
  const notch=.153*Math.abs(Math.cos((u+46.55)*Math.PI/33.15))
  const drain=.298+notch*(1-t)
  const crown=v<aisle?(v-track)/(aisle-track):(street-v)/(street-aisle)
  return fall-drain*crown-.024
}
export const mpsOutline:XY[]=[
  ...rows.map(u=>arc(u,track)),
  ...rows.filter(u=>u>lowWalk[0]).reverse().map(u=>arc(u,street)),
  [lift[1],lift[3]],[lift[0],lift[3]],
  ...rows.filter(u=>u<=highWalk[1]).reverse().map(u=>arc(u,street)),
]

export const mpsWalls:XY[][]=[]
export const outlineBox=(a:number,b:number,c:number,d:number):XY[]=>[[a,c],[b,c],[b,d],[a,d]]
const side=(a:number,b:number,c:number,d:number)=>{
  mpsWalls.push([arc(a,c),arc(b,c),arc(b,d),arc(a,d)])
}
for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  side(a,b,track,track+.311)
  if(b<=highWalk[0]||a>=drive[1])side(a,b,street-.34,street)
  if(a>=curb&&b<=throat)side(a,b,aisle-.158,aisle+.158)
}
for(const [u,v] of columns)side(u-.318,u+.318,v-.321,v+.321)
side(bren,bren+.33,track,brenDoor[0])
side(bren,bren+.33,brenDoor[1],street)
side(office-.33,office,track,athleticsDoor[0])
side(office-.33,office,athleticsDoor[1],street)
mpsWalls.push(outlineBox(1.306,lift[1],lift[2],lift[3]),outlineBox(lift[0],lift[0]+.286,lift[2],lift[3]))
for(const s of stairs){
  const box=(l:number,r:number,c:number,d:number)=>mpsWalls.push(
    [atStair(s,l,c),atStair(s,r,c),atStair(s,r,d),atStair(s,l,d)])
  box(s.width/2-.076,s.width/2+.076,0,s.run)
  box(0,.132,0,s.length)
  box(s.width-.132,s.width,0,s.length)
  box(0,s.width,s.length-.165,s.length)
}
