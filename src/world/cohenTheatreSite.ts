import {includes} from './plazaSite'
import {cohenTheatreGrid,metric} from './surveySites'
import {box,cabinet,deck,floor,gallery,inner,lane,lower,north,porch,south,stairBox,west,type P} from './cohenTheatrePlan'

// Forecourt of the Robert Cohen Theatre. Outlines come from two aerials,
// shifted 45 cm to the laser ground, and each level is the strongest
// mode of the returns that fall inside that outline.
const clamp=(t:number,a=0,b=1)=>Math.max(a,Math.min(b,t))
export type Kind='walk'|'bed'|'court'
export type Slab={id:string,kind:Kind,path:P[],level:(u:number,v:number)=>number,skirt:number}

// Raised terrace and door landing, falling 8 cm towards the west.
export const landingLevel=(u:number)=>-3.66+.08*clamp((u+21)/10)
export const landingEdge=8.65
// Staggered treads, each slab about 1.2 m deep. y is the finished level.
export const treads=[
  {id:'tread 1',path:box(-15.35,landingEdge,porch.u,10.08),y:-3.73},
  {id:'tread 2',path:[[-13.4,10.08],[porch.u,10.08],[porch.u,10.13],[-8.35,10.13],[-8.35,12.05],
    [-10.9,12.05],[-10.9,11.28],[-13.4,11.28]] as P[],y:-3.86},
  {id:'tread 3',path:box(-15.05,11.28,-10.9,12.45),y:-4},
  {id:'tread 4',path:[[-13.7,12.45],[-10.9,12.45],[-10.9,12.55],[-9.1,12.55],[-9.1,13.65],[-13.7,13.65]] as P[],y:-4.15},
  {id:'tread 5',path:box(-14.85,13.65,-10.7,14.87),y:-4.26},
  {id:'tread 6',path:box(-16.85,14.87,-12.7,16.07),y:-4.36},
  {id:'tread 7',path:box(-15.6,16.07,-8.5,17.27),y:-4.48},
]
export const sidewalk=-4.6

const upperSoil=(u:number)=>-4.2+.05*clamp(u+21,0,7)
const lowerSoil=(u:number,v:number)=>-4.31-.048*(v-12.2)+.1*clamp(u+16,0,2)
const flat=(y:number)=>()=>y
export const slabs:Slab[]=[
  {id:'hedge bed',kind:'bed',path:box(-20.55,south,-11.5,6.75),level:u=>landingLevel(u)+.03,skirt:.2},
  {id:'landing',kind:'walk',path:[[-22.6,.2],[west,.2],[west,south],[-20.55,south],[-20.55,6.75],[-11.5,6.75],
    [-11.5,south],[porch.u,south],[porch.u,landingEdge],[-13.5,landingEdge],[-13.5,8.2],[-21.76,8.2]],
    level:landingLevel,skirt:.9},
  ...treads.map(({id,path,y}):Slab=>({id,kind:'walk',path,level:flat(y),skirt:.42})),
  {id:'upper bed',kind:'bed',path:[[-21.76,8.2],[-13.5,8.2],[-13.5,landingEdge],[-15.35,landingEdge],[-15.35,10.08],
    [-13.4,10.08],[-13.4,11.28],[-19.7,11.28],[-19.7,10.1],[-21.6,10.1]],level:upperSoil,skirt:.2},
  {id:'west notch',kind:'walk',path:[[-21.6,10.1],[-19.7,10.1],[-19.7,11.28],[-21.45,11.28]],level:flat(-4.26),skirt:.3},
  {id:'lower bed',kind:'bed',path:[[-21.45,11.28],[-15.05,11.28],[-15.05,12.45],[-13.7,12.45],[-13.7,13.65],
    [-14.85,13.65],[-14.85,14.87],[-16.85,14.87],[-16.85,16.07],[-15.6,16.07],[-15.6,17.27],
    [-18.3,17.27],[-18.3,17.38],[-20.87,17.38],[-21.02,14.87],[-18.7,14.87],[-18.7,13.7],[-21.22,13.7]],
    level:lowerSoil,skirt:.2},
  {id:'south notch',kind:'walk',path:[[-21.22,13.7],[-18.7,13.7],[-18.7,14.87],[-21.02,14.87]],level:flat(-4.45),skirt:.3},
  {id:'street bed',kind:'bed',path:box(-11.6,17.27,-8,18.05),level:flat(-4.53),skirt:.2},
  // Red-toned paving between the theatre and the flytower, at floor level.
  {id:'red court',kind:'court',path:box(west,deck.n,inner.deckW,north),level:flat(-3.645),skirt:.4},
]

// Seven red bars, 46 cm high. The west ends of C, D and F are seen in
// the photograph, each with one round lamp set into the end face.
export type Bar={id:string,a:number,b:number,v:number,d:number,foot:number,lamp:boolean}
const bar=(id:string,a:number,b:number,v:number,foot:number,lamp=false):Bar=>({id,a,b,v,d:v+.5,foot,lamp})
export const barHeight=.46
export const bars:Bar[]=[
  bar('A',-17.25,-13.5,8.22,-3.75),bar('B',-21.55,-19.1,9.58,-4.25),bar('C',-10.9,-8.38,12.05,-4.14,true),
  bar('D',-21.2,-16.28,13.21,-4.41,true),bar('E',-12.72,-6.9,15.68,-4.46),bar('F',-20.87,-18.2,16.89,-4.46,true),
  bar('G',-9.95,-7.98,18.05,-4.62),
]
// Low concrete curb along the terrace, and the guard fixed to its west leg.
export const curb={top:-3.5,w:.2,path:[[-22.62,.2],[-21.76,8.2],[-17.25,8.2]] as P[]}
export const railing={from:[-22.6,.45] as P,to:[-21.93,6.46] as P,top:-2.63,pitch:1.95}
// Long concrete planter in front of the annex, the one in the foreground
// of the entrance photograph. It is separate, so it can be left out.
export const planter={path:[[-40.3,13],[-26.2,12.85],[-26.2,16.15],[-31,15.2],[-40.3,13.35]] as P[],
  top:-3.45,soil:-3.56,foot:-4.65,w:.2}
// Beds and floodable corners for planting, in grid coordinates.
export const plantingBeds=slabs.filter(p=>p.kind==='bed')
  .concat([{id:'annex planter',kind:'bed',path:planter.path,level:flat(planter.soil),skirt:.2}])

const limits=slabs.map(({path})=>({
  a:Math.min(...path.map(p=>p[0])),b:Math.max(...path.map(p=>p[0])),
  v:Math.min(...path.map(p=>p[1])),d:Math.max(...path.map(p=>p[1])),
}))
export const nearCohenTheatre=(x:number,z:number)=>Math.abs(x+260)<54&&Math.abs(z+374)<54
export function cohenLevel(u:number,v:number){
  for(let i=0;i<slabs.length;i++){
    const q=limits[i]
    if(u<q.a||u>q.b||v<q.v||v>q.d||!includes(slabs[i].path,u,v))continue
    return slabs[i].level(u,v)
  }
  if(includes(planter.path,u,v))return planter.soil
}
export function cohenTheatreLevel(x:number,z:number){
  if(nearCohenTheatre(x,z))return cohenLevel(...metric(cohenTheatreGrid,x,z))
}

const margin=1.46
function reach(path:P[],u:number,v:number){
  let best=Infinity
  for(let i=0;i<path.length;i++){
    const [a,b]=path[i],[c,d]=path[(i+1)%path.length]
    const t=clamp(((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2))
    best=Math.min(best,Math.hypot(u-a-(c-a)*t,v-b-(d-b)*t))
  }
  return best
}
// Terrain stays below the finished floors. One grid cell outside a slab
// is lowered as well, because its triangles reach across the edge.
export function underCohenTheatre(x:number,z:number,raw:number){
  if(!nearCohenTheatre(x,z))return raw
  const [u,v]=metric(cohenTheatreGrid,x,z)
  for(let i=0;i<slabs.length;i++){
    const q=limits[i],{path,level}=slabs[i]
    if(u<q.a-margin||u>q.b+margin||v<q.v-margin||v>q.d+margin)continue
    if(includes(path,u,v))raw=Math.min(raw,level(u,v)-.17)
    else if(reach(path,u,v)<margin)raw=Math.min(raw,level(clamp(u,q.a,q.b),clamp(v,q.v,q.d))-.05)
  }
  if(includes(planter.path,u,v))raw=Math.min(raw,planter.soil-.17)
  // The gallery overhangs the lane, a full storey below its slab.
  const edge=v<gallery.n?lower.deck:lower.wing
  if(u>edge-margin&&u<gallery.e+margin&&v>deck.n&&v<gallery.s-.3)raw=Math.min(raw,lane+.02)
  // Under the roofs the bare-earth grid interpolates between two storeys.
  if(u>west&&u<edge&&v>deck.n&&v<inner.s&&(u>inner.deckW||v>north&&v<south))raw=Math.min(raw,floor-.2)
  return raw
}

export const cohenTheatreBlocks:{path:P[],top:number}[]=[
  ...bars.map(p=>({path:box(p.a,p.v,p.b,p.d),top:p.foot+barHeight})),
  {path:planter.path,top:planter.top},
  {path:[[-22.72,.2],[-22.52,.2],[-21.83,6.5],[-22.03,6.5]],top:railing.top},
  {path:box(cabinet.a,cabinet.v,cabinet.b,cabinet.d),top:cabinet.top},
  {path:box(stairBox.a,stairBox.v,stairBox.b,stairBox.d),top:stairBox.rim},
]
