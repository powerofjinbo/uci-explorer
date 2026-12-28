import {bedArc,mallEdge,onMall,onRim,rimArc,terrace,terracePlane,walkGrade} from './croulMall'
import {eastLevel,eastPad,forkLevel,walkFoot} from './croulFork'
import {includes} from './plazaSite'
import {rect} from './plazaPlan'
import {croulGrid,metric} from './surveySites'
import {bend,cellar,croulOutline,diagonal,eastPier,glassEnd,glassV,namePier,onGlass,out,run,slotU,type P} from './croulPlan'

export {eastLevel,eastPad,mallEdge,onRim,terrace,terracePlane}

// Finished ground around Croul Hall. Levels follow bare-earth returns.
// Paving outlines come from the 2026 orthophoto, checked in street photos.
const clamp=(t:number,a=0,b=1)=>Math.max(a,Math.min(b,t))
export type Ground='bed'|'walk'|'terrace'|'yard'|'bank'
export type Slab={path:P[],level:(u:number,v:number)=>number,kind:Ground,skirt:number}

// Mulched beds climb half a metre from the wall to the mall on the south.
export const southLevel=(u:number,v:number)=>
  14.5+clamp((v-20)/(mallEdge-20))*(walkGrade(u,mallEdge)-14.516)
// The approach starts just above the mulch and is flush at the sidewalk.
export const padLevel=(u:number,v:number)=>
  southLevel(u,v)+.016+.009*clamp((mallEdge-v)/(mallEdge-28.6))
export const westLevel=(_u:number,v:number)=>14.36+(v< -10?.029:.0055)*(v+10)
export const hedgeLevel=(u:number,v:number)=>14.47+.0108*u+.04*(v+16)
export const pathLevel=(u:number)=>14.41+.0122*Math.min(u,3)
const serviceLevel=(u:number,v:number)=>14.13+.005*(u+21)+.02*(v+20)

// The round terrace in front of the lobby has a dark perimeter band.
export const terracePath:P[]=[
  ...rimArc,bend,glassEnd,[eastPier.b,eastPier.d],
]
// Within four metres of the entrance doors the paving rises to the sill.
export const apron={d:4,sill:14.61,stops:[1.6,2.9,4.2,6.3,8.4,10.49,11.6,diagonal]}
export function terraceLevel(u:number,v:number){
  const x=u-bend[0],z=v-bend[1],y=terracePlane(v)
  const s=x*run[0]+z*run[1],d=Math.max(0,x*out[0]+z*out[1])
  if(d>apron.d||s<apron.stops[0]||s>diagonal)return y
  const k=clamp((s-1.6)/2.6)*clamp((diagonal-s)/2.2)
  return y+k*(1-d/apron.d)*(apron.sill-terracePlane(onGlass(s)[1]))
}

export const planter={u:30.5,v:8.8,r:2.3,wall:.32,top:14.93,soil:14.82}
// A ribbed seat wall follows the terrace between the south hedges.
export const seatWall={from:134*Math.PI/180,to:158.5*Math.PI/180,near:12.25,far:12.75,top:15.08}
export const tables=[
  {u:21.1,v:24.9,yaw:.41,tint:'#8d6a5c'},{u:23.2,v:19.4,yaw:1.13,tint:'#77736c'},
  {u:15.4,v:21.1,yaw:-.27,tint:'#8d6a5c'},
]

// Four concrete bicycle pads open onto the pedestrian mall. Only the
// first and third show rack shadows in the orthophoto.
export const bikePads=[
  {a:-20.2,b:-17,v:28.6,racks:8},{a:-11.1,b:-8,v:28.9,racks:0},
  {a:-1.7,b:1.4,v:28.6,racks:8},{a:7.5,b:10.6,v:28.9,racks:0},
]
// Red-brown grass shows on both sides of the round planter, as far as
// the east lamp. Its extent was estimated by eye from two photographs.
export const fountain={a:29,b:33.6,v:2.2,d:5.2}
export const onPad=(u:number,v:number,r=0)=>
  bikePads.some(p=>u>p.a-r&&u<p.b+r&&v>p.v-r&&v<mallEdge+r)||
  u>eastPad.a-r&&u<eastPad.b+r&&v>eastPad.v-r&&v<eastPad.d+r

// Two light wells expose the north wall of the lower level. A narrow
// bridge between them reaches the north door.
export const wells=[
  {a:3,b:8.45,v:-19.15,d:-14.66,floor:10.1},
  {a:10.95,b:25.1,v:-19.15,d:-14.66,floor:cellar},
]
export const rim=15.6,wellWall=.3
export const bridge={a:8.75,b:10.65}
export const stair={a:10.95,b:14.05,end:15.15,v:-19.15,mid:-18.05,d:-16.95,top:14.45,n:10,rise:.172}
export const enclosure={a:-21.4,b:-16.6,v:-23.9,d:-19.4,rim:15.7}

const slab=(kind:Ground,path:P[],level:Slab['level'],skirt=.6):Slab=>({kind,path,level,skirt})
const box=(kind:Ground,a:number,v:number,b:number,d:number,level:Slab['level'],skirt=.6)=>
  slab(kind,rect(a,v,b,d) as P[],level,skirt)
// Planted slope from the north walk down to the lane, by corner heights.
function bank(a:number,b:number,v:number,d:number,[l,r]:[number,number],[p,q]:[number,number]){
  return box('bank',a,d,b,v,(u,z)=>{
    const f=clamp((u-a)/(b-a)),t=clamp((v-z)/(v-d))
    return (l+(r-l)*f)*(1-t)+(p+(q-p)*f)*t
  },.2)
}

const columns=bikePads.flatMap(p=>[p.a,p.b])
export const slabs:Slab[]=[
  slab('terrace',terracePath,terraceLevel,.35),
  ...bikePads.map(p=>box('walk',p.a,p.v,p.b,mallEdge,padLevel)),
  ...bikePads.map(p=>box('bed',p.a,20,p.b,p.v,southLevel)),
  // Same skew as the west ISEB walk where it crosses the mall.
  slab('bed',[[-25.677,20],[columns[0],20],[columns[0],mallEdge],[-25.207,mallEdge]],southLevel),
  ...[1,3,5].map(i=>box('bed',columns[i],20,columns[i+1],mallEdge,southLevel)),
  slab('bed',[[namePier.b,glassV],...bedArc.slice().reverse(),
    [16.8,mallEdge],[10.6,mallEdge],[10.6,21.55],[namePier.b,21.55]],southLevel),
  // West doors: a short sloped slab joins each threshold to the footpath.
  box('walk',-26,11.2,-23,13.9,u=>14.45+.05*clamp(u+26,0,3)),
  box('walk',-26,-2.7,-24.5,-.1,u=>14.4+.11*clamp(u+26,0,1.5)),
  box('walk',-26,-.1,-23,1.6,u=>14.41+.064*clamp(u+26,0,3)),
  box('bed',-25.75,-17.45,-23,-6.05,westLevel),
  box('bed',-25.75,1.6,-23,11.2,westLevel),
  box('bed',-25.75,13.9,-23,20,westLevel),
  // North of the wall: clipped hedge, footpath, bridge and service pad.
  box('bed',-23,-17.45,2.7,-14.6,hedgeLevel),
  box('walk',-25.75,-19.45,2.7,-17.45,pathLevel),
  box('walk',1.8,-21.8,bridge.b+.3,-19.45,pathLevel),
  box('walk',bridge.a,-19.45,bridge.b,-14.6,(_u,v)=>14.447+.0325*(v+19.45),.35),
  box('walk',-25.75,-23,-15.8,-19.45,serviceLevel),
  box('bed',bridge.b+.3,-20.4,25.4,-19.45,()=>14.3),
  bank(1.8,bridge.b+.3,-21.8,-23,[14.4,14.4],[12.95,11.75]),
  bank(bridge.b+.3,25.4,-20.4,-23,[14.3,14.3],[11.75,12.1]),
  bank(25.4,31.5,-19.5,-23,[13.88,13.68],[12.1,12.65]),
  // East planting wraps the grey pier and the recessed window bays.
  box('bed',25.4,-19.5,31.5,-11,eastLevel),
  box('bed',26.4,-11,31.5,eastPad.v,eastLevel),
  box('bed',26.4,eastPad.v,eastPad.a,eastPad.d,eastLevel),
  box('walk',eastPad.a,eastPad.v,eastPad.b,eastPad.d,(u,v)=>eastLevel(u,v)+.02),
  box('bed',slotU,eastPad.d,31.5,5.5,eastLevel),
]
const limits=slabs.map(({path})=>({
  a:Math.min(...path.map(p=>p[0])),b:Math.max(...path.map(p=>p[0])),
  v:Math.min(...path.map(p=>p[1])),d:Math.max(...path.map(p=>p[1])),
}))

export const nearCroul=(x:number,z:number)=>Math.abs(x+167)<60&&Math.abs(z-258)<78
export function hallLevel(u:number,v:number){
  if(onMall(u,v))return walkGrade(u,v)
  // The inverse world transform at the end joint may put a query
  // a few ulps beyond the last triangle.
  if(v>=walkFoot-1e-7&&v<=12.51&&u>=eastPier.b){
    const path=forkLevel(u,Math.max(walkFoot,v))
    if(path!==undefined)return path
  }
  if(u< -26.1||u>36.3||v< -23.1||v>mallEdge)return
  if(Math.hypot(u-planter.u,v-planter.v)<planter.r)return planter.soil
  for(const p of wells)if(u>p.a&&u<p.b&&v>p.v&&v<p.d)return p.floor
  for(let i=0;i<slabs.length;i++){
    const q=limits[i]
    if(u<q.a||u>q.b||v<q.v||v>q.d)continue
    if(includes(slabs[i].path,u,v))return slabs[i].level(u,v)
  }
}
export function croulLevel(x:number,z:number){
  if(nearCroul(x,z))return hallLevel(...metric(croulGrid,x,z))
}
// Grid vertices up to one cell outside a slab also stay below its edge.
const margin=1.46
export function croulGround(x:number,z:number,raw:number){
  if(!nearCroul(x,z))return raw
  const [u,v]=metric(croulGrid,x,z)
  for(const p of wells){
    if(u>p.a-margin&&u<p.b+margin&&v>p.v-margin&&v<p.d+margin)return Math.min(raw,p.floor-.35)
  }
  // Keep soil under the lobby floor so none shows at the foot of the glass.
  if(u>namePier.a&&v>-2&&includes(croulOutline,u,v))return Math.min(raw,14.3)
  // The bare-earth grid includes the raised planter as a small mound.
  if(Math.hypot(u-planter.u,v-planter.v)<planter.r+margin)raw=Math.min(raw,terracePlane(v)-.17)
  // The bicycle stand is on a short retaining bank. Pull the grid
  // below the lower toe on the ramp side, including the last cell
  // whose centre is still under the higher concrete.
  if(u>33.4&&u<37.5&&v>eastPad.v-1.65&&v<eastPad.d+2)
    raw=Math.min(raw,13.857+.047*v)
  // Beyond the last station the bare earth rises to the service
  // approach. Cut the three vertices supporting the end of each walk.
  if(v<walkFoot&&v>walkFoot-margin&&u>30&&u<55){
    const end=forkLevel(clamp(u,31.5,53.56),walkFoot)
    if(end!==undefined)raw=Math.min(raw,end-.097)
  }
  // The inside bend starts climbing before it reaches the bike racks.
  if(u>34.8&&u<37.2&&v> -11.83&&v<eastPad.v){
    const edge=forkLevel(37.437,v)
    if(edge!==undefined)raw=Math.min(raw,edge-.082)
  }
  if(onMall(u,v,margin))raw=Math.min(raw,walkGrade(u,v)-.033)
  if(onMall(u,v))return raw
  const h=hallLevel(u,v)
  if(h!==undefined){
    // A shallow setback under the long ramps avoids a trench along
    // their east verge. The drop behind the racks is steeper.
    if(v>=walkFoot&&v<=12.51&&u>34.97)return Math.min(raw,h-.063)
    return Math.min(raw,h-.17)
  }
  if(u>29&&u<55&&v>walkFoot-margin&&v<13){
    // The outside grass follows the descending east ribbon. The last
    // bare-earth vertex is one terrain cell beyond the visible paving.
    const z=clamp(v,walkFoot,12.51)
    const near=forkLevel(u-margin,z)??forkLevel(u+margin,z)
    if(near!==undefined)raw=Math.min(raw,near-.067)
  }
  const d=Math.hypot(u-terrace.u,v-terrace.v)
  if(d<terrace.r+margin&&v>5)raw=Math.min(raw,terracePlane(v)-.03)
  for(let i=0;i<slabs.length;i++){
    const q=limits[i]
    if(slabs[i].path.length!==4||u<q.a-margin||u>q.b+margin||v<q.v-margin||v>q.d+margin)continue
    raw=Math.min(raw,slabs[i].level(clamp(u,q.a,q.b),clamp(v,q.v,q.d))-.02)
  }
  return raw
}

const ring=(u:number,v:number,r:number,n=28):P[]=>Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n
  return [u+r*Math.cos(a),v+r*Math.sin(a)]
})
const {from,to,near,far}=seatWall
export const seatPath:P[]=[0,1,2,3,4,5,6].map(i=>onRim(from+(to-from)*i/6,near))
  .concat([6,5,4,3,2,1,0].map(i=>onRim(from+(to-from)*i/6,far)))
// Solid obstacles around the hall. The stair to the wells stays closed.
export const croulBlocks:{path:P[],top:number}[]=[
  {path:ring(planter.u,planter.v,planter.r),top:planter.top},
  {path:seatPath,top:seatWall.top},
  ...wells.map(p=>({path:rect(p.a-wellWall,p.v-wellWall,p.b+wellWall,p.d) as P[],top:rim})),
  {path:rect(enclosure.a,enclosure.v,enclosure.b,enclosure.d) as P[],top:enclosure.rim},
]
