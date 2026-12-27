import type {P} from './croulPlan'

// Stationing of the two walks in the Croul Hall frame. The Ring Road
// squares and the paired insets across the south walk survive in both
// city orthophotos. Bare-earth elevations fall into a shallow saddle.
export const mallEdge=35.92
export const mall={west:-71.13,wall:16.8,arm:29.816,east:51.823,back:47.942,north:12.51,
  centre:38.878,south:41.968,end:47.86}
// Across the mall the concrete continues between two bands of shrubs
// up to the first brick course of the Physical Sciences Lecture Hall.
export const bikeCourt={start:7.286,bay:16.457,far:50.49,soil:22.975,return:26.746,cut:45.512,
  racks:[{u:11.16,v:43.264,n:9},{u:11.624,v:48.092,n:10}],pitch:.9144}
export const plazaTree={u:45.063,v:26.629,w:1.964}
export const terrace={u:24,v:19,r:12.2,from:-55*Math.PI/180,to:195*Math.PI/180,band:.46}
export const onRim=(a:number,r=terrace.r):P=>[terrace.u+r*Math.cos(a),terrace.v+r*Math.sin(a)]
export const terracePlane=(v:number)=>14.5+.0115*(v-terrace.v)
const start=Math.asin((mall.north-terrace.v)/terrace.r)
const end=Math.acos((mall.wall-terrace.u)/terrace.r)
function arc(a:number,b:number,n:number):P[]{
  return Array.from({length:n+1},(_,i)=>onRim(a+(b-a)*i/n))
}

// Share the rim vertices. Even the transition to the planting bed on
// the west must follow the facets of the cast perimeter exactly.
export const eastArc=arc(start,0,14)
export const walkArc=arc(0,end,48)
export const bedArc=arc(end,terrace.to,27)
export const rimArc=[
  ...arc(terrace.from,start,10).slice(0,-1),...eastArc.slice(0,-1),
  ...walkArc.slice(0,-1),...bedArc,
]

const {wall,west,east,north,back,centre,south,arm}=mall
const corner=terrace.u+terrace.r
const bound=(x:number)=>Math.max(0,Math.min(1,x))
const blend=(a:number,b:number,k:number)=>a+(b-a)*bound(k)
type Heights=[u:number,edge:number,centre:number,south:number,far:number]
const stations:Heights[]=[
  [west,15.35,15.36,15.35,15.35],[-55,15.257,15.25,15.264,15.26],
  [-42,15.153,15.16,15.157,15.16],[-35,15.11,15.105,15.107,15.11],
  [-29.88,15.05,15.045,15.059,15.05],[-25.29,15.034,15.045,15.045,15.041],
  [-20,14.99,15.007,15.024,15.01],
  [0,14.858,14.861,14.881,14.88],[bikeCourt.start,14.81,14.807,14.833,14.836],
  [wall,14.747,14.739,14.736,14.712],
  [24,14.658,14.681,14.679,14.62],[bikeCourt.return,14.647,14.665,14.658,14.564],
  [arm,14.636,14.651,14.635,14.548],
  [corner,14.619,14.628,14.616,14.536],[42.074,14.596,14.623,14.611,14.544],
  [47.942,14.612,14.639,14.604,14.537],[east,14.619,14.64,14.62,14.52],
]
export const crossCuts=stations.map(s=>s[0]).concat(bikeCourt.soil,bikeCourt.bay).sort((a,b)=>a-b)
function row(u:number,j:1|2|3|4){
  for(let i=1;i<stations.length;i++){
    const p=stations[i-1],q=stations[i]
    if(u<=q[0])return blend(p[j],q[j],(u-p[0])/(q[0]-p[0]))
  }
  return stations[stations.length-1][j]
}

function fromCircle(u:number,v:number){
  if(v<terrace.v){
    const r=terrace.u+Math.sqrt(Math.max(0,terrace.r**2-(v-terrace.v)**2))
    const y=blend(14.305,14.448,(v-north)/(terrace.v-north))
    return blend(terracePlane(v),y,(u-r)/(back-r))
  }
  // The two slopes drain away from the doors. Do not extend the steeper
  // grade from the bike pads through the concrete at the main entrance.
  const z=terrace.v+Math.sqrt(Math.max(0,terrace.r**2-(u-terrace.u)**2))
  const y=terracePlane(z)-.052*bound((u-corner)/(back-corner))
  return blend(y,row(u,1),(v-z)/(mallEdge-z))
}
export function walkGrade(u:number,v:number){
  if(v<mallEdge)return fromCircle(u,v)
  if(v<centre)return blend(row(u,1),row(u,2),(v-mallEdge)/(centre-mallEdge))
  if(v<south)return blend(row(u,2),row(u,3),(v-centre)/(south-centre))
  const f=(Math.min(v,bikeCourt.far)-south)/(mall.end-south)
  const edge=row(u,3)
  return edge+(row(u,4)-edge)*f
}

export const onMall=(u:number,v:number,pad=0)=>{
  if(u<west-pad||u>east+pad||v<north-pad||v>bikeCourt.far+pad)return false
  if(v>mall.end+pad)return u>=bikeCourt.start-pad&&u<=bikeCourt.return+pad
  if(v>=mallEdge-pad&&v<=south+pad||v>=south&&u>=bikeCourt.start-pad)return true
  if(v>mallEdge||u<wall-pad)return false
  if(v<terrace.v-pad&&(u>back+pad||u<terrace.u))return false
  return Math.hypot(u-terrace.u,v-terrace.v)>terrace.r-.013-pad
}
