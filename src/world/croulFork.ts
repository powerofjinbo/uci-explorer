import {eastPier} from './croulPlan'
import {mall,rimArc,terracePlane,walkGrade} from './croulMall'

// The two oxide-coloured walks beside the east wing are not parallel.
// They fan apart with a low island between them. Each station runs from
// the window beds to the grass verge. Levels are in the Croul Hall grid.
export const eastPad={a:27.9,b:34.8,v:-7.4,d:-4.4}
export const eastLevel=(u:number,v:number)=>
  14.55-.052*(u-26.5)-.07*Math.max(0,-11-v)
const profiles=[
  // v, outer edges of the two walks, their centre levels and island rise
  [-19.5,38.12,42.28,49.11,53.56,12.979,12.905,.007],
  [-15,37.39,41.63,48.56,52.95,13.169,13.105,.129],
  [-11,36.73,41.05,47.95,52.31,13.353,13.287,.173],
  [-6,35.93,40.31,47.1,51.42,13.594,13.484,.146],
  [0,35.08,39.46,46.05,50.327,13.908,13.77,.091],
  [5.5,34.433,38.72,45.096,49.32,14.146,14.023,.104],
  [8.88,33.993,38.258,44.475,48.704,14.248,14.147,.154],
  [10.59,33.968,38.075,44.169,48.392,14.318,14.201,.043],
  [11.47,34.147,38.362,43.994,48.21,14.355,14.229,0],
  [mall.north,34.456,38.64,43.77,mall.back,14.39,14.29,0],
]

type Vertex={u:number,y:number}
type Row={v:number,p:Vertex[]}
export type Skin='cement'|'bed'|'oxide'|'island'
export type CrossSection={a:Row,b:Row,skins:Skin[]}

function interpolate(v:number){
  const j=profiles.findIndex((r,i)=>i>0&&v<=r[0]),a=profiles[j-1],b=profiles[j]
  return a.map((s,i)=>s+(b[i]-s)*(v-a[0])/(b[0]-a[0]))
}
const rim=rimArc.slice(0,rimArc.findIndex(([,v])=>v>=mall.north-1e-6)+1)
export const walkFoot=profiles[0][0],forkLip=11.47
const first=rim[0]
function row(v:number):Row{
  const [,left,b,c,d,y,h,rise]=interpolate(v)
  const a=v>11.46?Math.max(left,first[0]+(v-first[1])*.86):left
  const point=(u:number,height:number)=>({u,y:v===mall.north?walkGrade(u,mall.north):height})
  const rimPoint=rim.find(([,z])=>Math.abs(v-z)<1e-5)
  let u=31.5,l=eastLevel(u,v)
  if(rimPoint){
    u=rimPoint[0];l=terracePlane(v)
  }else if(v>=5.5){
    u=eastPier.b+(first[0]-eastPier.b)*Math.max(0,v-eastPier.d)/(first[1]-eastPier.d)
    l=terracePlane(v)
  }else if(v>=eastPad.v&&v<=eastPad.d){
    u=eastPad.b;l=eastLevel(u,v)+.02
  }
  // Keep the curb flush with the circular band. The lamp stands on a
  // short apron of concrete just outside the last planted bed.
  const u0=Math.min(b-.96,Math.max(a,u+.17))
  const lip=v>=first[1]?Math.max(y+.025,l-.059):y+.025
  const p=[
    point(u,l),point(u0,lip),point(u0+.547,y+.014),point(b-.568,y-.009),point(b,y-.014),
    point((b+c)/2,(y+h)/2+rise),point(c,h+.025),point(c+.556,h+.019),
    point(d-.507,h-.017),point(d,h-.02),
  ]
  return {v,p}
}

const stations=[...profiles.map(p=>p[0]),eastPad.v,eastPad.d,1.2,5.5,eastPier.d,
  ...rim.slice(0,-1).map(p=>p[1])]
const rows=[...new Set(stations)].sort((a,b)=>a-b).map(row)
export const forkStrips:CrossSection[]=rows.slice(1).map((b,j)=>{
  let a=rows[j]
  const z=(a.v+b.v)/2
  // Carry the outer corner of the projecting bicycle pad into both
  // banks. A single four-cornered strip would cut across the pad lip.
  const atPad=a.v===eastPad.d||b.v===eastPad.v
  function bank(r:Row){
    const [l,h]=r.p
    if(Math.abs(l.u-eastPad.b)<.001){
      const u=31.5
      return {...r,p:[{u,y:eastLevel(u,r.v)+.02},...r.p]}
    }
    return {...r,p:[l,{u:(l.u+h.u)/2,y:(l.y+h.y)/2},...r.p.slice(1)]}
  }
  if(atPad){a=bank(a);b=bank(b)}
  if(b.v===5.5)b={...b,p:[{u:31.5,y:eastLevel(31.5,5.5)},...b.p.slice(1)]}
  // At the end of the planting bed two slopes share a single edge.
  // Keep the corner on the next strip as well to avoid a crack at its toe.
  const atBed=a.v===5.5
  if(atBed){
    const u=31.5,[l,h]=b.p
    a={...a,p:[a.p[0],{u,y:eastLevel(u,a.v)},...a.p.slice(1)]}
    b={...b,p:[l,{u,y:l.y+(h.y-l.y)*(u-l.u)/(h.u-l.u)},...b.p.slice(1)]}
  }
  const garden=z<5.5&&!(z>eastPad.v&&z<eastPad.d)
  const brick=z<forkLip?'oxide':'cement',island=z<forkLip?'island':'cement'
  const skins:Skin[]=[garden?'bed':'cement','cement',brick,'cement',island,island,'cement',brick,'cement']
  if(atBed)skins.unshift('cement')
  if(atPad)skins.unshift('bed')
  return {a,b,skins}
})

// Query the same diagonal used by the two visible triangles. Bilinear
// interpolation would float above the curb on the sharper transitions.
export function forkLevel(u:number,v:number){
  if(u<eastPier.b||u>53.57||v<walkFoot||v>mall.north)return
  let lo=0,hi=forkStrips.length-1
  while(lo<hi){
    const j=(lo+hi)>>1
    if(v>forkStrips[j].b.v)lo=j+1
    else hi=j
  }
  const {a,b}=forkStrips[lo],t=(v-a.v)/(b.v-a.v)
  let x=a.p[0].u+t*(b.p[0].u-a.p[0].u)
  if(u<x)return
  for(let i=1;i<a.p.length;i++){
    const p=a.p[i-1],q=a.p[i],r=b.p[i-1],s=b.p[i]
    const edge=q.u+t*(s.u-q.u)
    if(u<=edge){
      const z=q.u+t*(r.u-q.u)
      return u<z?p.y+t*(r.y-p.y)+(u-x)*(q.y-p.y)/(q.u-p.u)
        :q.y+t*(s.y-q.y)-(edge-u)*(s.y-r.y)/(s.u-r.u)
    }
    x=edge
  }
}
