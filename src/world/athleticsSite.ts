import {ShapeUtils,Vector2} from 'three'
import {includes} from './plazaSite'
import {athleticsGrid,metric,rect,type XY} from './surveySites'
import {
  athleticsOutline,atBridge,block,cellar,court,courtLevel,entryPoint,flightLevel,half,hillStair,lodge,lower,northDeck,
  northDeckY,northLanding,northLower,northUpper,runOf,span,toEntry,turnAt,undercroft,upper,walk,westDeck,westLanding,
  westStair,westSteps,wing,type Flight,
} from './athleticsPlan'

// Finished ground around the athletics offices, in building metres. Heights
// are medians of 3DEP returns, usually within three centimetres of a plane.
export type Finish='walk'|'bed'
export type Slab={name:string,kind:Finish,path:XY[],h:number[],skirt:number,faces:number[][],points:XY[]}
type Height=(u:number,v:number)=>number

function slab(name:string,kind:Finish,path:XY[],height:Height|number[],skirt=.45,hub?:[number,number,number]):Slab{
  const h=typeof height==='function'?path.map(p=>height(...p)):height.slice()
  const n=path.length
  if(!hub)return {name,kind,path,h,skirt,points:path,faces:ShapeUtils.triangulateShape(path.map(p=>new Vector2(...p)),[])}
  return {name,kind,path,h:[...h,hub[2]],skirt,points:[...path,[hub[0],hub[1]]],faces:path.map((_p,i)=>[n,i,(i+1)%n])}
}
// Rectangles in the skewed entrance grid. Heights vary along the approach.
const strip=(name:string,kind:Finish,a:number,b:number,z:number,end:number,from:number,to=from,skirt=.45)=>
  slab(name,kind,[entryPoint(a,z),entryPoint(b,z),entryPoint(b,end),entryPoint(a,end)],[from,from,to,to],skirt)

const left=-7.8,ramp=-1.9
export const steps={a:-5.5,b:ramp,from:2.17,n:5,rise:.152,tread:.665,y:-3.47}
export const stepsTop=steps.from+(steps.n-1)*steps.tread
export const plazaLevel:Height=(u,v)=>-2.69+.012*(u-31)+.012*(v-12.5)
const foot=4.2,plaza:XY[]=[
  [steps.a,stepsTop],[-.1,stepsTop],[-.1,6.41],[.1,6.41],[.1,foot],[1.95,foot],
].map(([x,z])=>entryPoint(x,z)).concat([[36.9,9.6],[37.3,17],[31.1,17]] as XY[])

// Planted strip between the lamp, the steps and the south bank.
const verge:[number,number,number,number][]=[
  // Distance down the entry axis, both sides, height.
  [2.17,-7.24,steps.a,-3.47],[3.1,-7.25,steps.a,-3.36],[stepsTop,-7.3,steps.a,-2.96],
  [6.9,-7.8,-5.28,-2.5],[8.85,-8.3,-5.07,-2.38],
]
// The ivy bank rises behind a low retaining wall along the ramp.
const bank:[number,number,number,number][]=[
  [-16.8,-3.7,-2.3,-1.6],[-14,-3.12,-1.72,-1.42],[-11.5,-2.95,-1.6,-1.25],[-9,-2.76,-1.55,-1.05],
  [-6.5,-2.58,-1.42,-.87],[-4,-2.49,-1.66,-.72],[-1.5,-2.52,-2.2,-1.25],[-.2,-2.56,-2.35,-1.85],
]
const bankX=[.24,1.4,2.6]
export const retaining:[number,number][]=[[-16.2,-3.4],[-14,-3.07],[-5.25,-2.44],[-.23,-2.5]]

const corner=toEntry(block.b,block.d),wall=toEntry(block.b,-3.62)
export const slabs:Slab[]=[
  // Level apron below the east canopy, two shallow steps, then the forecourt.
  slab('apron','walk',[[block.b,-15.2],[26.4,-15.2],entryPoint(-.1,-16.8),entryPoint(ramp,-16.8),
    entryPoint(ramp,-13),[block.b,-3.62]],()=>-4.18,.3),
  slab('lower','walk',[entryPoint(...wall),entryPoint(ramp,-13),entryPoint(ramp,-11.8),entryPoint(...corner)],
    [-4.18,-4.18,-4.1,-4.1]),
  strip('middle','walk',left,ramp,-11.8,-8.55,-3.98,-3.72),
  strip('passage','walk',left,ramp,-8.55,-2.5,-3.615,-3.6),
  strip('forecourt','walk',left,ramp,-2.5,steps.from,-3.6,steps.y),
  ...[1,2,3,4].map(i=>{
    const z=steps.from+(i-1)*steps.tread,y=steps.y+i*steps.rise
    return strip('step '+i,'walk',steps.a,steps.b,z,z+steps.tread,y,y,.3)
  }),
  // The ramp follows the hillside for its whole length.
  strip('north ramp','walk',ramp,0,-16.8,-7.7,-4.15,-3.58),
  strip('landing','walk',ramp,0,-7.7,-4.6,-3.58,-3.56),
  strip('front ramp','walk',ramp,0,-4.6,stepsTop,-3.56,-2.69),
  slab('plaza','walk',plaza,plazaLevel,.4),
  ...verge.slice(1).map(([z,a,b,y],i)=>{
    const [q,c,d,h]=verge[i]
    return slab('verge '+i,'bed',[entryPoint(c,q),entryPoint(d,q),entryPoint(b,z),entryPoint(a,z)],[h,h,y,y],.3)
  }),
  // The covered passage leads west to the sheltered lower door.
  // It is level as far as the tower and then falls to the forecourt.
  slab('undercroft','walk',[[undercroft,3],[22,3],[22,walk.d],[undercroft,walk.d]],()=>-3.45),
  slab('undercroft east','walk',[[22,3],entryPoint(left,-5.644),entryPoint(left,-4.945),[cellar.a,walk.d],[22,walk.d]],
    [-3.45,-3.607,-3.605,-3.605,-3.45]),
  slab('tree court','bed',[[undercroft,block.d],[block.b,block.d],entryPoint(left,-11.8),entryPoint(left,-8.55),
    entryPoint(left,-5.644),[22,3],[undercroft,3]],[-3.52,-3.6,-3.95,-3.7,-3.63,-3.47,-3.47],.45,[19.4,.7,-3.24]),
  ...bank.slice(1).flatMap(([z,...h],i)=>{
    const [q,...k]=bank[i]
    return [0,1].map(j=>slab('bank '+i+j,'bed',[entryPoint(bankX[j],q),entryPoint(bankX[j+1],q),
      entryPoint(bankX[j+1],z),entryPoint(bankX[j],z)],[k[j],k[j+1],h[j+1],h[j]],.2))
  }),
  // Pads at the feet of the garden stair and the steps to the west walk.
  slab('garden pad','walk',([[-1.25,4.9],[1.25,4.9],[1.25,6.9],[-1.25,6.9]] as XY[]).map(p=>garden(...p)),()=>-4.156,.25),
  slab('west path','walk',[[-30.6,6.05],[westLanding.a-.84,6.05],[westLanding.a-.84,8.1],[-30.6,8.1]],[-2.46,-2.26,-2.26,-2.34],.3),
]
// The lower garden flight points away from the wing at forty-five degrees.
function garden(x:number,z:number):XY{
  const k=Math.SQRT1_2
  return [turnAt[0]-(x+z)*k,turnAt[1]+(x-z)*k]
}
const toGarden=(u:number,v:number):XY=>{
  const k=Math.SQRT1_2,a=u-turnAt[0],b=v-turnAt[1]
  return [(b-a)*k,-(a+b)*k]
}
const bounds=slabs.map(({path})=>({
  a:Math.min(...path.map(p=>p[0])),b:Math.max(...path.map(p=>p[0])),
  v:Math.min(...path.map(p=>p[1])),d:Math.max(...path.map(p=>p[1])),
}))
// Heights use the drawn triangles, so shoes and paving always agree.
export function slabLevel({points,h,faces}:Slab,u:number,v:number){
  for(const [i,j,k] of faces){
    const [a,b]=points[i],[c,d]=points[j],[e,f]=points[k]
    const area=(c-a)*(f-b)-(e-a)*(d-b),p=((u-a)*(f-b)-(e-a)*(v-b))/area,q=((c-a)*(v-b)-(u-a)*(d-b))/area
    if(p>=-1e-7&&q>=-1e-7&&p+q<=1+1e-7)return h[i]+p*(h[j]-h[i])+q*(h[k]-h[i])
  }
}
export function lowerLevel(u:number,v:number){
  for(let i=0;i<slabs.length;i++){
    const q=bounds[i]
    if(u<q.a||u>q.b||v<q.v||v>q.d)continue
    const y=slabLevel(slabs[i],u,v)
    if(y!==undefined)return y
  }
}

const within=(q:{a:number,b:number,v:number,d:number},u:number,v:number)=>u>=q.a&&u<=q.b&&v>=q.v&&v<=q.d
const onFlight=(f:Flight,x:number,z:number)=>x>=f.a&&x<=f.b?flightLevel(f,z):undefined
// Raised court, bridge, decks and flights, all of them open underneath.
export function raisedLevel(u:number,v:number):number|undefined{
  if(within(walk,u,v)||within(span,u,v))return upper
  if(within(court,u,v))return courtLevel(u,v)
  if(u>30){
    const [x,z]=toEntry(u,v)
    if(x>=hillStair.a-.15&&x<=hillStair.b+.15&&z>=atBridge(x)&&z<hillStair.from)return upper
    return onFlight(hillStair,x,z)
  }
  if(u<wing.a+1){
    if(within(westDeck,u,v)&&v<westStair.from)return upper
    if(within(westLanding,u,v))return westLanding.y
    return onFlight(westStair,u,v)??onFlight(westSteps,v,westLanding.a-u)
  }
  if(v> -4||u>block.a)return
  if(includes(northDeck,u,v))return northDeckY
  const [x,z]=toGarden(u,v)
  // The upper flight is a quarter turn from the lower one.
  const h=onFlight(northLower,x,z)??onFlight(northUpper,z,-x)
  if(h!==undefined)return h
  if(Math.abs(x)<=half&&Math.abs(z)<=half)return northLanding
}

export const nearAthletics=(x:number,z:number)=>Math.abs(x+256)<46&&Math.abs(z+252)<46
// With a previous height or a ceiling, the walker can stay below the bridge.
export function athleticsLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearAthletics(x,z))return
  const [u,v]=metric(athleticsGrid,x,z),high=raisedLevel(u,v)
  if(high!==undefined&&high<=ceiling&&(previous===undefined||previous>high-.84))return high
  return lowerLevel(u,v)
}

const margin=1.46
function nearest(p:XY[],u:number,v:number):[number,number,number]{
  let best:[number,number,number]=[Infinity,u,v]
  for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[c,d]=p[(i+1)%p.length],l=(c-a)**2+(d-b)**2
    const t=Math.max(0,Math.min(1,((u-a)*(c-a)+(v-b)*(d-b))/l)),x=a+t*(c-a),z=b+t*(d-b),r=Math.hypot(u-x,v-z)
    if(r<best[0])best=[r,x,z]
  }
  return best
}
// Keep the soil grid beneath slabs, treads and the lower floor. Vertices up
// to one cell away are limited too, since each triangle spans a full metre.
export function underAthletics(x:number,z:number,raw:number){
  if(!nearAthletics(x,z))return raw
  const [u,v]=metric(athleticsGrid,x,z)
  for(let i=0;i<slabs.length;i++){
    const q=bounds[i],s=slabs[i]
    if(u<q.a-margin||u>q.b+margin||v<q.v-margin||v>q.d+margin)continue
    const h=slabLevel(s,u,v)
    if(h!==undefined){raw=Math.min(raw,h-.17);continue}
    const [r,a,b]=nearest(s.path,u,v)
    if(r<margin)raw=Math.min(raw,(slabLevel(s,a,b)??Math.min(...s.h))-.05)
  }
  const h=raisedLevel(u,v)
  if(h!==undefined)raw=Math.min(raw,h-.62)
  // Rooms behind the east doors stay clear. Elsewhere the cut keeps a cell
  // away from the walls, so that no trench opens along the foundation.
  if(u>block.b-5.6&&u<block.b+.01&&v> -15&&v< -4.4)return Math.min(raw,lower-.3)
  if(includes(athleticsOutline,u,v)&&nearest(athleticsOutline,u,v)[0]>margin)return Math.min(raw,lower-.3)
  return raw
}

const band=(a:number,b:number,z:number,end:number):XY[]=>[entryPoint(a,z),entryPoint(b,z),entryPoint(b,end),entryPoint(a,end)]
// Solid parts outside the main outline. Tops stay below the upper deck, so
// people on the court and the bridge pass over them.
export const athleticsBlocks:{path:XY[],top:number}[]=[
  {path:rect(wing.b,block.d,undercroft,walk.d),top:-.15},
  {path:rect(cellar.a,cellar.v,cellar.b,lodge.v),top:-.15},
  {path:band(-.1,.1,atBridge(0),6.41),top:-.12},
  {path:band(0,.25,retaining[0][0],atBridge(0)),top:-2.44},
]
// Guards of the raised level. Each blocks only walkers near its own height.
type Edge=[number,number,number,number,number]
const edge=(a:XY,b:XY,y:number):Edge=>[...a,...b,y]
const east=entryPoint(-.1,atBridge(-.1)),west=entryPoint(1.8,atBridge(1.8)),run=hillStair.from+runOf(hillStair)
export const guards:Edge[]=[
  edge([span.a,span.d],east,upper),edge(west,[span.b,span.d],upper),edge([span.b,span.v],[span.b,span.d],upper),
  edge([court.b,span.v],[span.b,span.v],upper),edge([court.b,court.v],[court.b,court.d],.07),
  edge([westDeck.a,westDeck.v],[wing.a,westDeck.v],upper),edge([westDeck.a,westDeck.v],[westDeck.a,westDeck.d],upper),
  edge([westLanding.a,westLanding.d],[westLanding.b,westLanding.d],westLanding.y),
  edge([westLanding.b,westLanding.v],[westLanding.b,westLanding.d],westLanding.y),
  edge(northDeck[0],northDeck[1],northDeckY),edge(northDeck[0],[1.87,-9],northDeckY),
  edge(northDeck[2],northDeck[3],northDeckY),
  edge(garden(-half,-half),garden(half,-half),northLanding),edge(garden(half,-half),garden(half,half),northLanding),
]
export function athleticsObstacle(x:number,z:number,y:number,r=.24){
  if(!nearAthletics(x,z))return false
  const [u,v]=metric(athleticsGrid,x,z)
  if(guards.some(([a,b,c,d,h])=>y>h-.5&&y<h+.9&&nearest([[a,b],[c,d]],u,v)[0]<r))return true
  // Both sides of the hill flight, beside its handrails.
  const [p,q]=toEntry(u,v)
  if(q<hillStair.from||q>run)return false
  const h=flightLevel(hillStair,q)!
  return Math.abs(y-h)<.5&&Math.min(Math.abs(p-hillStair.a+.07),Math.abs(p-hillStair.b-.07))<r*.6
}
