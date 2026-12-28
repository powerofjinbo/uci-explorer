// The upper plaza is also the roof of B.C.'s Cavern. Its western
// approach has three wide flights. Beside the park the two narrower
// flights return in the other direction along Schneiderman's balcony.
import {profile,type CourtGrade} from './highBayGrade'
import {mcgaughGrid,metric,plan,schneidermanGrid,steinhausGrid,type XY} from './surveySites'
import type {XYZ} from './mesh'
import {balcony,grade,slabZ} from './schneidermanPlan'
import {deck,terrace} from './steinhausPlan'
import {short,returnWall} from './steinhausSite'

const toPlaza=(u:number,v:number)=>metric(mcgaughGrid,...plan(steinhausGrid,u,v))
const [w,n]=toPlaza(returnWall.u,terrace.z)
const [e]=toPlaza(short.a,terrace.z)
const [hinge,hz]=toPlaza(short.a,short.south)
const skew=Math.tan(steinhausGrid.angle-mcgaughGrid.angle)
export const hallLine=(u:number)=>n+skew*(u-w)
export const roofLine=(u:number)=>hz+skew*(u-hinge)
export const roofEast=50.291,roofBack=-61.066
const [start,ledge]=metric(mcgaughGrid,...plan(schneidermanGrid,balcony.start,balcony.north))
const [end]=metric(mcgaughGrid,...plan(schneidermanGrid,balcony.east,balcony.north))
const tilt=Math.tan(schneidermanGrid.angle-mcgaughGrid.angle)
export const balconyLine=(u:number)=>ledge+(u-start)*tilt
export const riserNorth=-78.329,riserSouth=-66.438,aisle=8.812
export const broadRails=[-75.423,-69.421],parkRails=[roofBack+.247,ledge-.247]
export type Flight={a:number;b:number;n:number;low:number;high:number}
const wide=(a:number,n:number,low:number,high:number):Flight=>
  ({a,b:a+(n-1)*.4097,n,low,high})
export const broad=[
  wide(-4.821,8,5.722,6.908),
  wide(.661,8,6.967,8.153),
  wide(5.312,9,8.154,9.488),
]
// These 12 + 10 risers share the Steinhaus pattern. Use their own
// measured heights to follow the fall along the park path.
export const park:Flight[]=[
  {a:23.253,b:26.448,n:12,low:9.508,high:7.617},
  {a:27.942,b:30.69,n:10,low:7.617,high:5.896},
]
export const stepX=(f:Flight,i:number)=>f.a+(f.b-f.a)*i/(f.n-1)
export const stepY=(f:Flight,i:number)=>f.low+(f.high-f.low)*(i+1)/f.n
export const treePits:XY[]=[
  [12.09,-59.01],[12.2,-65.53],[18.53,-64.8],[12.48,-79.06],[18.35,-79.43],[12.67,-85.01],
]
export const tables:XY[]=[
  // Fixed round tables on the shaded part of the patio. The paired
  // groups beside the vent moved between the two orthophoto surveys.
  [15.234,-79.719],[15.407,-67.043],[15.778,-69.812],
  [42.726,-81.519],[45.607,-80.221],[46.94,-77.935],[35.196,-74.34],
  [41.476,-70.607],[44.917,-70.518],[47.684,-67.949],[41.944,-67.883],
  [45.947,-66.593],[44.651,-63.071],
]
export const vents:XY[]=[[24.233,-76.393],[24.252,-73.695],[24.248,-70.975]]
export const stands=[-8.816,-6.133]
export const standRows=[-65.444,-64.36,-63.276,-62.192,-61.108,-60.024]
export const treeBed={x:-14.717,u:-8.017,a:-83.922,b:-77.54}
export const ducts={x:36.556,z:-72.241,w:4.404,d:1.627}
const cold=profile([[-87,5.815],[-83.52,5.787],[-78.5,5.731],[-72.53,5.71],
  [-68.62,5.725],[-65.028,5.708],[-62.102,5.688],[-59.48,5.608]])
const lowEdge=profile([[-87,5.796],[-83.52,5.698],[-78.5,5.621],[-72.53,5.44],
  [-68.62,5.523],[-65.028,5.537],[-62.102,5.566],[-59.48,5.605]])
const bottom=(u:number,v:number)=>cold(v)+(lowEdge(v)-cold(v))*((-5.198-u)/9.652)
const terraceY=profile([[aisle,9.488],[11.95,9.465],[15.264,9.425],[18.261,9.472],
  [23.398,9.51],[36.4,9.491],[48.945,9.512],[roofEast,9.566]])
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const courtY=(u:number,v:number)=>{
  const y=terraceY(u)
  const target=v<riserNorth?deck:9.508
  const f=Math.max(clamp((riserNorth-v)/(riserNorth-hallLine(u))),clamp((v-roofBack)/3.456))
  return mix(y,target,f)
}
const stoneCuts=[-14.85,treeBed.x,-11.809,-8.763,treeBed.u,-6.988,-5.198]
const tileEdges=[aisle,11.233,13.065,17.637,19.465,20.317,23.398,25.866,
  27.695,32.267,34.096,38.668,40.497,45.069,46.898,48.724,roofEast]
const rows=[-80.019,-78.19,-73.618,-71.789,-66.517,-64.688,roofBack]
const underpassY=profile([[park[1].b,5.896],[35.193,5.863],[42.28,5.85],
  [roofEast,5.839],[54.23,5.767]])
// Free-standing stone piers follow the curve of the Inner Ring. Their
// pitch opens out towards each end of the straight glazed frontage.
export const parkPiers:XY[]=[
  [52.69,-100.924],[52.207,-96.074],[51.484,-91.264],[50.893,-87.058],
  [50.588,-57.32],[51.062,-52.963],[51.51,-48.252],[52.344,-43.209],
]

// The park walk is light concrete in both orthophotos. Its edge bows
// in by almost a metre at the middle of the seven window bays. Preserve
// the two stair landings and the opening onto the narrow garden path.
const parkSections=[
  // v, inner face, road centre, inner height, centre height, outer height
  [-101.71,51.923,55.223,5.349,5.246,5.167],
  [-98.34,51.311,54.73,5.436,5.337,5.253],
  [-94.99,50.867,54.26,5.559,5.454,5.383],
  [-91.344,50.472,53.79,5.678,5.587,5.456],
  [-89.24,50.366,53.52,5.701,5.637,5.531],
  [hallLine(roofEast),roofEast,53.276,5.765,5.679,5.658],
  [-85.4,roofEast,53.11,5.795,5.693,5.674],
  [roofLine(roofEast),roofEast,52.948,5.839,5.742,5.716],
  [-79.17,roofEast,52.68,5.856,5.794,5.773],
  [-75.82,roofEast,52.56,5.861,5.798,5.784],
  [-72.47,roofEast,52.51,5.855,5.784,5.771],
  [-69.61,roofEast,52.52,5.862,5.782,5.772],
  [-66.26,roofEast,52.62,5.854,5.793,5.797],
  [-62.92,roofEast,52.80,5.842,5.796,5.792],
  [roofBack,roofEast,52.94,5.839,5.79,5.768],
  [-59.58,roofEast,53.04,5.812,5.758,5.729],
  [balconyLine(roofEast),roofEast,53.254,5.783,5.746,5.715],
  [-54.77,50.381,53.5,5.804,5.791,5.797],
  [-50.45,50.704,54.03,5.959,5.94,5.991],
  [-45.18,51.506,54.82,6.15,6.167,6.217],
  [-42.413,51.946,55.271,6.251,6.291,6.334],
]
export const parkEdge=profile(parkSections.map(([v,,u]):XY=>[v,u+2.593]))
function parkWalk(f:CourtGrade){
  const row=([v,x,u,y,h,t]:number[])=>{
    const section=v===hallLine(roofEast)?hallLine:v===roofLine(roofEast)?roofLine:
      v===balconyLine(roofEast)?balconyLine:()=>v
    const point=(q:number,p:number):XYZ=>[q,p,section(q)]
    return [point(x,y),point(u,h),point(u+2.431,t+.001),point(u+2.593,t)]
  }
  let last=row(parkSections[0])
  for(let j=1;j<parkSections.length;j++){
    const next=row(parkSections[j])
    for(let k=1;k<next.length;k++)
      f.patch(last[k-1],next[k-1],next[k],last[k],k===3?'curb':'walk')
    last=next
  }
}

// A high walled garden fills the notch below the east end of the
// Schneiderman cantilever. The y=8.3 band in the scan is the hedge,
// while the actual soil behind the wall is around y=7.4.
const freeEdge=(v:number)=>end-(v-balconyLine(end))*tilt
export const parkBank:XY[]=[
  [36.622,balconyLine(36.622)],[37.143,-55.63],[37.793,-53.982],
  [38.568,-52.218],[39.497,-50.497],[40.552,-48.659],[41.641,-47.04],[42.37,-46.018],
]
export const bankLimit=profile(parkBank.map(([x,v]):XY=>[v,x]))
export const parkBankY=(u:number,v:number)=>{
  const t=clamp((v+56.61)/5.783)
  const r=clamp((bankLimit(v)-u)/5.507)
  return 7.361+.084*r+r*t*.612+(.091-.108*t)*clamp((31.438-u)/2.672)
}
function parkGarden(f:CourtGrade){
  const row=([u,v]:XY)=>{
    const left=v===parkBank[0][1]?end:freeEdge(v)
    return [0,.237,.501,.827,1].map((p):XYZ=>{
      const x=mix(left,u,p),z=v===parkBank[0][1]?balconyLine(x):v
      return [x,parkBankY(x,z),z]
    })
  }
  let last=row(parkBank[0])
  for(let i=1;i<parkBank.length;i++){
    const next=row(parkBank[i])
    for(let k=1;k<next.length;k++)f.patch(last[k-1],next[k-1],next[k],last[k],'earth')
    last=next
  }
}
export const lowerBedEdge=(v:number,edge=-5.198)=>mix(w,edge,clamp((v-n)/(riserNorth-n)))
type Surface={a:XYZ;b:XYZ;c:XYZ}
export const tileFaces:Surface[]=[],windowApron:Surface[]=[]
export function northCourt(f:CourtGrade,edge:number,crest:number,patio:number,
    bank:(u:number,v:number)=>number){
  const floor=(x:number,v:number)=>[x,courtY(x,v),v] as XYZ
  const across=(us:number[],a:(u:number)=>number,b:(u:number)=>number,
      level:(u:number,v:number)=>number=courtY)=>f.run(us,a,b,level,'step')
  // Split the cold side of the lower apron at the square tree court,
  // at the semicircular inlay and at the bicycle rack.
  const xEdge=(v:number)=>lowerBedEdge(v,edge)
  const curb=[n,treeBed.a,-80.157,riserNorth,treeBed.b,-75.375,-72.53,-69.381,riserSouth,
    -65.028,-62.102,-61.84,-59.48]
  for(let j=1;j<curb.length;j++){
    const a=curb[j-1],b=curb[j]
    const p=(x:number,v:number):XYZ=>{
      if(x===edge)x=xEdge(v)
      const z=v===n?hallLine(x):v
      return [x,v===n?5.82:bottom(x,v),z]
    }
    for(let i=1;i<stoneCuts.length;i++){
      const u=stoneCuts[i-1],v=stoneCuts[i]
      const tree=u>=treeBed.x&&v<=treeBed.u&&a>=treeBed.a&&b<=treeBed.b
      f.patch(p(u,a),p(u,b),p(v,b),p(v,a),tree?'earth':'walk')
    }
  }
  const flat=(a:number,b:number,h:number,y:number)=>f.pad([a,b],[riserNorth,riserSouth],
    u=>u===a?h:y,'stone',0)
  flat(edge,broad[0].a,5.719,broad[0].low)
  for(let j=0;j<broad.length;j++){
    const k=broad[j],next=broad[j+1]
    for(let i=0;i<k.n-1;i++){
      const h=stepY(k,i)
      flat(stepX(k,i),stepX(k,i+1),h,h)
    }
    flat(k.b,next?.a??aisle,k.high,next?.low??k.high)
  }
  // Deep planting pockets abut the flights. They have different toe
  // heights at the north and south retaining walls.
  const garden=profile([[edge,8.143],[-2.87,8.072],[1.013,8.073],[3.454,8.248],
    [5.181,8.523],[7.24,9.088],[aisle,9.442]])
  const bedXs=[edge,-4.34,-2.87,-1.03,1.013,3.454,5.181,7.24,aisle]
  const bed=(u:number,v:number)=>garden(u)+.124*clamp((v+86.52)/6.97)
  for(let i=1;i<bedXs.length;i++){
    const left=bedXs[i-1],right=bedXs[i]
    const p=(u:number,v:number):XYZ=>{
      const x=u===edge?xEdge(v):u
      const z=v===n?hallLine(x):v
      return [x,bed(x,z),z]
    }
    for(let j=0;j<3;j++){
      const [a,b]=curb.slice(j,j+2)
      f.patch(p(left,a),p(left,b),p(right,b),p(right,a),'earth')
    }
  }
  const inner=profile([[edge,7.267],[-3.463,7.532],[-1.03,7.75],
    [3.463,7.946],[6.2,8.073],[aisle,8.933]])
  const corner=profile([[crest,bank(crest,-61.84)],[2,8.61],[4.8,8.779],[6.8,8.03],[8.22,8.172]])
  const southBed=(u:number,v:number)=>{
    if(v<-61.84){
      const dst=u<crest?bank(u,-61.84):corner(u)
      return mix(inner(u),dst,(v-riserSouth)/(-61.84-riserSouth))
    }
    if(u<=crest)return bank(u,v)
    return mix(corner(u),9.433,(v+61.84)/(patio+61.84))
  }
  const berm=(x:number,v:number):XYZ=>[x,southBed(x,v),v]
  const southRows=[riserSouth,-65.48,-63.35,-61.84,-60.55,-59.48,-58.71,patio]
  const southBorder=(v:number)=>mix(aisle,8.22,clamp((v-riserSouth)/1.22))
  for(let i=1;i<southRows.length;i++){
    const a=southRows[i-1],b=southRows[i]
    const us=[...(a< -61.84?[edge,edge+.182,-4.573,-3.944,-3.451,-2.81,-2.05,-1.454]:[]),
      crest,2.065748,3.93,5.35,6.8]
    f.pad(us,[a,b],southBed,'earth',0)
    f.patch(berm(6.8,a),berm(6.8,b),berm(southBorder(b),b),berm(southBorder(a),a),'earth')
  }
  // Record only these 'step' surfaces as square-tiled paving. The
  // adjoining reserved 'step' faces are already drawn by building 501.
  const tileFirst=f.faces.length
  const join=[aisle,11.233,13.065,17.637,19.465,20.317,e]
  for(let i=1;i<join.length;i++){
    const x=join[i-1],y=join[i]
    f.patch([x,deck,hallLine(x)],floor(x,roofLine(x)),
      floor(i===join.length-1?hinge:y,roofLine(i===join.length-1?hinge:y)),[y,deck,hallLine(y)],'step')
  }
  const cuts=tileEdges.map(x=>x===23.398?hinge:x)
  for(let i=1;i<cuts.length;i++){
    const x=cuts[i-1],y=cuts[i]
    const z0=roofLine(x),z1=roofLine(y)
    f.patch(floor(x,z0),floor(x,rows[0]),floor(y,rows[0]),floor(y,z1),'step')
  }
  f.pad(cuts,rows,courtY,'step',0)
  const tail=[...cuts.filter(x=>x<hinge),park[0].a]
  f.pad(tail,[roofBack,-59.48,patio],courtY,'step',0)
  for(let i=1;i<southRows.length;i++){
    const a=southRows[i-1],b=southRows[i]
    f.patch(floor(southBorder(a),a),floor(southBorder(b),b),floor(aisle,b),floor(aisle,a),'step')
  }
  across([20.317,park[0].a],()=>patio,balconyLine,(_,v)=>v===patio?9.508:9.509)
  tileFaces.push(...f.faces.slice(tileFirst))
  // The cantilevered north return at 501 remains walkable to the inside
  // face of its own cast railing.
  const corner501=metric(mcgaughGrid,...plan(schneidermanGrid,balcony.start,-slabZ))
  const rear=-36.71
  const doorX=20.317
  const point=(u:number,v:number):XYZ=>[u,grade,v]
  f.patch(point(doorX,balconyLine(doorX)),point(doorX,corner501[1]),point(freeEdge(corner501[1]),corner501[1]),
    point(end,balconyLine(end)),'step')
  f.patch(point(doorX,corner501[1]),point(doorX,rear),point(freeEdge(rear),rear),point(freeEdge(corner501[1]),corner501[1]),'step')
  const close=(a:number,b:number,h:number)=>f.run([a,b],()=>roofBack,balconyLine,()=>h,'stone')
  for(let j=0;j<park.length;j++){
    const k=park[j]
    for(let i=0;i<k.n-1;i++)close(stepX(k,i),stepX(k,i+1),stepY(k,i))
    if(j===0)close(k.b,park[1].a,k.high)
  }
  // Park walk outside B.C.'s. 502 already owns the narrow northern
  // stair. Align this slab with its bottom landing and brass railing.
  const lowerStart=f.faces.length
  const eastFoot=[34.777915,38.6,44.6,47.9,roofEast]
  f.run(eastFoot,hallLine,roofLine,(u,v)=>u===eastFoot[0]?5.84:
    underpassY(u)-.074*clamp((roofLine(u)-v)/3.63)*clamp((u-43)/7.291),'walk')
  f.run([park[1].b,...eastFoot],()=>roofBack,balconyLine,
    (u,v)=>underpassY(u)-.056*clamp((v-roofBack)/3.735)*clamp((u-43)/7.291),'walk')
  parkWalk(f)
  // With two finished grades abutting, the generic stair renderer
  // closes the entire height difference. At the glazed bays the room
  // returns and the windows themselves provide that face. Reserve just
  // the adjoining foot triangles, retaining their original ground.
  const against=([u,,v]:XYZ)=>{
    if(u<park[1].b-.001||u>roofEast+.001)return false
    return Math.abs(v-roofBack)<1e-5||Math.abs(v-roofLine(u))<1e-5||
      (u===roofEast&&v>roofLine(u)&&v<roofBack)
  }
  for(const face of f.faces.slice(lowerStart)){
    if(face.finish!=='walk'||[face.a,face.b,face.c].filter(against).length<2)continue
    face.finish='step'
    windowApron.push(face)
  }
  parkGarden(f)
}

export function northObstacle(u:number,v:number,r:number){
  if(u>49&&parkPiers.some(([x,z])=>Math.abs(u-x)<r+.31&&Math.abs(v-z)<r+.308))return true
  if(u>28&&v> -57.7&&v<parkBank[parkBank.length-1][1]+r&&
      u>freeEdge(v)-r&&u<bankLimit(v)+r&&v>=balconyLine(u)-r)return true
  if(u< -15-r||u>57+r||v< -87.41-r)return false
  if(u>=treeBed.x-r&&u<=treeBed.u+r&&v>=treeBed.a-r&&v<=treeBed.b+r)return true
  if(u< -5.4&&v< -59.3&&v> -66.21&&stands.some(x=>Math.abs(u-x)<r+.382)&&
      standRows.some(z=>Math.abs(v-z)<r+.039))return true
  if(Math.abs(u-roofEast-.13)<r+.416&&v>roofLine(u)-.348-r&&v<roofBack+.348+r){
    const k=(roofBack-v)/((roofBack-roofLine(roofEast))/7)
    if(Math.abs(k-Math.round(k))*3.2<r+.296)return true
  }
  if(u>=23&&u<26&&vents.some(([x,z])=>(u-x)**2+(v-z)**2<(r+.565)**2))return true
  if(v>=n-r&&v<riserNorth+r&&u>w-r&&u<aisle+r)return true
  if(v>=riserSouth-r&&v< -61.84&&u> -5.198-r&&u<Math.max(8.22,aisle-.485*(v-riserSouth))+r)return true
  if(v>riserNorth&&v<riserSouth&&broadRails.some(k=>Math.abs(v-k)<r+.035)){
    if(broad.some(k=>u>k.a-.756-r&&u<k.b+.347+r))return true
  }
  if(u>=park[0].a-.41-r&&u<=park[1].b+.683+r&&parkRails.some(k=>Math.abs(v-k)<r+.035))return true
  if(u>=park[0].a-r&&u<roofEast+r&&Math.abs(v-roofBack)<r+.142)return true
  if(u>34.84-r&&u<roofEast+r&&Math.abs(v-roofLine(u))<r+.151)return true
  if(v>=roofLine(u)-r&&v<=roofBack+r&&Math.abs(u-roofEast)<r+.166)return true
  if(Math.abs(u-ducts.x)<ducts.w*.5+r&&Math.abs(v-ducts.z)<ducts.d*.5+r)return true
  if(u>9&&u<50){
    if(tables.some(([x,z])=>(u-x)**2+(v-z)**2<(r+.945)**2))return true
    if(treePits.some(([x,z])=>(u-x)**2+(v-z)**2<(r+.347)**2))return true
  }
  return false
}
