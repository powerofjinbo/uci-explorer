import {edgeGrade} from './trevorCourtLane'
import {profile,type CourtGrade} from './highBayGrade'
import {add,atU,atV,cuts,flat,mix,prop,ribbon,sections,vertex,type Bed} from './trevorCourtPlan'
import {cohenPoint,cohenU,production,annex723 as wing,curbY,forecourt,house723 as hall,landingEdge,mesa,mesaV,planterRing,
  plantingEdge,rearLine,rightEdge,serviceBorder,serviceEast,serviceWest,serviceZ,streetV,wallX} from './trevorCourtStudio'
import type {XY} from './surveySites'

const walk=[-17.72,-16,-15,-14,-12,-9,-6,-3,0,3,6,7.3,8.5,9.33]
const toeY=profile(walk.map((x,i)=>[x,[-411,-394,-384,-375,-369,-372,-374,-383,-391,-402,-410,-406,-410,-411][i]/100]))
const bedEdge:XY[]=[
  [-15.15,10.41],[-14.08,11.71],[-12.87,12.26],[-9,13.02],[-4.8,13.86],[-2.11,14.29],
  [-2.11,13.58],[1.62,13.78],[4.13,13.86],[7.12,13.97],[8.51,13.99],[9.33,13.99],
]
export const ivyBed:Bed={
  name:'Production Studio street border',
  ring:[[bedEdge[0][0],streetV(bedEdge[0][0])],[wing.w,streetV(wing.w)],...bedEdge.slice().reverse()],
}
const wingFace=profile([[wing.w,-4.207],[11,-4.14],[14,-4.02],[17,-3.912],
  [20,-3.76],[wing.e,-3.736],[23,-3.742],[23.755,-3.78]])
const [tip,inset,outer,turn,corner]=planterRing
const go=inset[0]
export const laneLimit=go
export const stairPoints=[2.775,5.175,7.6,10.035,12.54,inset[1]]

// Doors recede by the thickness of the metal guides. Their sills and the
// loading platform are actual faces of 723, not extra layers of concrete.
function jambs(f:CourtGrade){
  add(f,[hall.w,hall.w+.26],[-7.84,-2.25],flat(-3.56),'step')
  add(f,[hall.e-.26,hall.e],[-10.2,-2.45],flat(-3.56),'step')
  add(f,[17.95,21.15],[wing.n,wing.n+.26],flat(-3.56),'step')
  add(f,[wing.e-.3,wing.e],[10.1,11.85],flat(-3.66),'step')
}

const shade=sections([hall.e,18.62,wing.e,go,26,29.31],[-7.75,-5.56,-3.12,hall.s,.55,wing.n],[
  [-357,-357,-359,-361,-362,-364.5],[-358,-361,-365,-366,-361,-358],
  [-357,-361,-363,-365,-360,-352],[-358,-360,-362,-360,-357,-355],
  [-361,-361,-359,-362,-360,-358],[-358,-358,-357,-363,-364,-358],
])

// Join the theatre loading yard on its straight edge. The opposite side
// follows the second theatre's wall, on a third independent grid.
function lane(f:CourtGrade){
  const u=serviceEast[0],v=serviceEast[1]
  const knee=(z:number)=>edgeGrade(production(serviceBorder(z),z)[0])
  ribbon(f,[hall.n,-10.2,v].map(z=>[
    vertex([hall.e,z],z===hall.n?rearLine(hall.e):-3.57),
    vertex([serviceBorder(z),z],knee(z)),
  ]))
  const xs=[hall.e,u,wing.e,go,26,serviceWest[0]],next=-5.56
  const end=(z:number,x:number)=>x===serviceWest[0]?wallX(z):x
  ribbon(f,xs.map(x=>{
    const z=x<u?v:serviceZ(x),w=end(next,x)
    return [vertex([x,z],x<u?-3.57:mix(-3.57,-3.645,prop(x,u,serviceWest[0]))),vertex([w,next],shade(w,next))]
  }))
  for(const [lo,hi] of [[next,-3.12],[-3.12,hall.s],[hall.s,.55],[.55,wing.n]]){
    ribbon(f,xs.map(x=>{
      const a=end(lo,x),b=end(hi,x)
      return [vertex([a,lo],shade(a,lo)),vertex([b,hi],shade(b,hi))]
    }))
  }
  add(f,[wing.w,12.7,15,hall.e],[hall.s,.55,wing.n],
    (x,z)=>x===hall.e?shade(x,z):-3.59+.01*prop(z,hall.s,wing.n))
  const first=landingEdge[0]
  f.polygon([[go,wing.n],[wallX(wing.n),wing.n],forecourt,first,[go,first[1]]],(x,z)=>
    mix(shade(x,wing.n),x===go?-3.62:-3.66,prop(z,wing.n,first[1])),'walk')
  const upper=sections([wing.e,22.54,go],[wing.n,3,5,7,9,10.1,11.85,wing.s],[
    [-357,-361,-363],[-359,-361,-362],[-364,-366,-368],[-368,-370,-371],
    [-367,-372,-374],[-366,-374,-378],[-366,-374,-378],[-373.6,-374,-378],
  ])
  add(f,[wing.e,22.54,go],[wing.n,3,5,7,9,10.1,11.85,wing.s],upper)
}

// Six broad steps on the common approach. The middle of each tread falls
// slightly outward. The service strip at the left stays at door height.
function staircase(f:CourtGrade){
  const zs=[landingEdge[0][1],...stairPoints,landingEdge[6][1]]
  const levels=[[-3.65,-3.655],[-3.752,-3.785],[-3.88,-3.919],[-4.012,-4.048],[-4.147,-4.18],
    [-4.275,-4.318],[-4.428,-4.478]]
  const left=(z:number)=>z<inset[1]?go:z<outer[1]?atV(inset,outer,z):outer[0]
  const turns=[...landingEdge.map(q=>q[1]),outer[1]]
  for(let i=0;i<levels.length;i++){
    const a=zs[i],b=zs[i+1]
    const cutsZ=cuts(a,b,...turns.filter(v=>v>a&&v<b))
    const [lo,hi]=levels[i]
    f.run(cutsZ,left,rightEdge,(_x,z)=>mix(lo,hi,prop(z,a,b)),'walk',true)
  }
  const [x,z]=landingEdge[6]
  f.run([outer[0],24,27,x],()=>z,mesaV,(_u,v)=>mix(-4.478,curbY(_u),prop(v,z,mesaV(_u))),'curb')
}

function border(f:CourtGrade){
  const tags=mesa.map(([u])=>u)
  const y=(x:number,z:number)=>{
    const h=toeY(x),l=streetV(x)
    return mix(h,curbY(x),prop(z,l,mesaV(x)))
  }
  f.run([hall.w,-16,bedEdge[0][0]],streetV,mesaV,y,'walk')
  for(let i=1;i<bedEdge.length;i++){
    const p=bedEdge[i-1],q=bedEdge[i]
    if(p[0]===q[0])continue
    const xs=cuts(p[0],q[0],...[...walk,...tags].filter(x=>x>p[0]&&x<q[0]))
    const line=(x:number)=>atU(p,q,x)
    f.run(xs,streetV,line,(x,z)=>y(x,z)-.024,'earth')
    f.run(xs,line,mesaV,(x,z)=>mix(y(x,line(x))-.04,curbY(x),prop(z,line(x),mesaV(x))),'walk')
  }
  // Accessible return in front of the red wing. The free edge of the
  // adjacent triangular planter belongs to 713 and is left clear.
  const xs=[wing.w,tip[0],11,14,17,20,wing.e,23,go]
  const along=(x:number)=>x<tip[0]?tip[1]:plantingEdge(x)
  const top=(x:number,z:number)=>wingFace(x)-.013*prop(z,wing.s,along(x))
  f.run(xs,()=>wing.s,along,top,'walk')
  const skirt=(x:number,z:number)=>mix(-4.227,curbY(x),prop(z,tip[1],mesaV(x)))
  f.polygon([[wing.w,tip[1]],tip,corner,[corner[0],mesaV(corner[0])],[wing.w,mesaV(wing.w)]],skirt,'walk')
  for(const [a,b] of [[corner,turn],[turn,outer]]){
    const us=cuts(a[0],b[0],...tags.filter(u=>u>a[0]&&u<b[0]))
    const from=(u:number)=>atU(a,b,u)
    f.run(us,from,mesaV,(u,v)=>mix(mix(-4.235,-4.474,prop(u,corner[0],outer[0])),
      curbY(u),prop(v,from(u),mesaV(u))),'walk')
  }
}

// A continuous sidewalk passes the three last planted pockets of 713.
// Follow their local grid, even where it differs by less than a millimetre
// from a line parallel to 723. The existing red bench owns its footprint.
const termini=[-20.87,-18.30,-11.60,-9.95,-7.98]
const streetU=(u:number)=>{
  if(u===termini[0])return landingEdge[6][0]
  const a=cohenPoint(u,17.27),b=cohenPoint(u,20)
  let x=a[0]
  for(let i=0;i<4;i++)x=atV(a,b,mesaV(x))
  return x
}
export const curbEnd=streetU(termini[4])
function sidewalk(f:CourtGrade){
  const y=profile([[-20.87,-4.478],[-18.30,-4.533],[-16.9,-4.583],[-13.6,-4.591],
    [-11.6,-4.608],[-9.95,-4.625],[-7.98,-4.648]])
  const joints=mesa.map(([x,z])=>cohenU(x,z))
  for(const [i,v] of [17.38,17.27,18.05,18.55].entries()){
    const a=termini[i],b=termini[i+1]
    const count=Math.ceil((b-a)/2.33)
    const xs=cuts(...Array.from({length:count+1},(_,j)=>j===count?b:mix(a,b,j/count)),
      ...joints.filter(x=>x>a&&x<b))
    ribbon(f,xs.map(u=>{
      const x=streetU(u)
      return [vertex(cohenPoint(u,v),y(u)),vertex([x,mesaV(x)],curbY(x))]
    }))
  }
}

const gutter=(x:number)=>-.078*Math.min(1,Math.max(0,(-27.29-x)/1.02,(x-hall.w)/1.27))
export const roadY=(x:number)=>curbY(x)+gutter(x)-.009
export const roadV=(x:number)=>mesaV(x)+.433
export const roadU=cuts(...mesa.map(([x])=>x).filter(x=>x<curbEnd),-28.31,-27.29,-16.45,curbEnd)
function roadEdge(f:CourtGrade){
  f.run(roadU,mesaV,x=>mesaV(x)+.164,curbY,'curb')
  f.run(roadU,x=>mesaV(x)+.164,roadV,
    (x,z)=>curbY(x)+gutter(x)-.009*prop(z,mesaV(x)+.164,roadV(x)),'gutter')
}

export function productionLane(f:CourtGrade){
  jambs(f)
  lane(f)
  staircase(f)
  border(f)
  sidewalk(f)
  roadEdge(f)
}
