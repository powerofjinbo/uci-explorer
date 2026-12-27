// Control sections on the 600 grid. Both the contact surface and the
// visible paving use the same diagonal in each surveyed quadrilateral.
import { bridge, landing, lower, parkSteps, upper } from './kriegerPlan'
import type { XY } from './surveySites'

export type HeightPoint=[u:number,v:number,y:number]
export type Finish='mall'|'path'|'clay'|'soil'|'stair'|'apron'
export type Triangle={a:HeightPoint,b:HeightPoint,c:HeightPoint,finish:Finish}
export const grades:Triangle[]=[]
function tri(a:HeightPoint,b:HeightPoint,c:HeightPoint,finish:Finish){
  grades.push({a,b,c,finish})
}
function slab(a:HeightPoint,b:HeightPoint,c:HeightPoint,d:HeightPoint,f:Finish){
  tri(a,b,c,f)
  tri(a,c,d,f)
}
function block(x:number,u:number,z:number,v:number,y:number,f:Finish){
  slab([x,z,y],[u,z,y],[u,v,y],[x,v,y],f)
}

type Row=[v:number,...heights:number[]]
type Paint=Finish|((u:number,v:number)=>Finish)
function strip(xs:number[],rows:Row[],f:Paint){
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j]
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1],u=xs[i]
      const finish=typeof f==='string'?f:f((x+u)/2,(a[0]+b[0])/2)
      slab([x,a[0],a[i]],[u,a[0],a[i+1]],[u,b[0],b[i+1]],[x,b[0],b[i]],finish)
    }
  }
}
export const kriegerTreeWell={u:-44.767,v:3.563,r:3.745,inside:3.091,soil:1.04,top:1.083}
export type Flight={axis:'u'|'-u'|'v',a:number,b:number,lo:number,hi:number,
  start:number,end:number,count:number}
export const entryFlight:Flight={axis:'-u',a:landing.entryTop,b:38.026,lo:-landing.entry,
  hi:landing.entry,start:upper,end:.655,count:11}
export const parkFlight:Flight={axis:'v',a:10.736,b:14.24,lo:parkSteps.left,hi:parkSteps.right,
  start:lower,end:-3.18,count:12}
export const westFlight:Flight={axis:'u',a:-33.667,b:-30.428,lo:14.24,hi:29.33,
  start:.716,end:-.555,count:10}
export const middleFlight:Flight={...westFlight,a:-26.891,b:-23.58,start:-.564,end:-1.883}
export const eastFlight:Flight={axis:'u',a:-2.299,b:1.084,lo:16.568,hi:27.91,
  start:-1.99,end:-3.297,count:10}
export const flights=[entryFlight,parkFlight,westFlight,middleFlight,eastFlight]
export const station=(f:Flight,i:number)=>f.a+(f.b-f.a)*i/(f.count-1)
export const stepY=(f:Flight,i:number)=>f.start+(f.end-f.start)*i/f.count

// The top landing belongs to the gallery. There is one fewer exposed
// tread than risers, the last riser terminates on the plaza itself.
for(const f of flights){
  const {lo,hi}=f
  for(let i=1;i<f.count;i++){
    const a=station(f,i-1),b=station(f,i),h=stepY(f,i)
    if(f.axis==='v')block(lo,hi,a,b,h,'clay')
    else if(f.axis==='-u')block(-b,-a,lo,hi,h,'clay')
    else block(a,b,lo,hi,h,'stair')
  }
}

const foot=-entryFlight.b
const {entry,cut,z:edge}=landing
const {lo,hi}=westFlight
const west=-23.25,east=-4.88
export const kriegerBeds:{name:string,path:XY[]}[]=[
  {name:'entryNorth',path:[[-46.45,-10.62],[foot,-7.434],[foot,-entry],[-32.72,-entry],
    [-32.72,-12.65],[-46.45,-12.65]]},
  {name:'entrySouth',path:[[foot,entry],[-32.72,entry],[-32.72,7.21],[west,7.21],
    [west,lo],[foot,lo]]},
  {name:'northBank',path:[[cut,-13],[36.92,-13],[36.92,-7.21],[cut,-7.21]]},
  {name:'parkEnd',path:[[32.72,-7.21],[36.92,-7.21],[36.92,edge],[32.72,edge]]},
  {name:'plazaBank',path:[[east,edge],[parkFlight.lo,edge],[parkFlight.lo,13.36],
    [22.93,13.36],[22.93,eastFlight.lo],[east,eastFlight.lo]]},
  {name:'parkBank',path:[[parkFlight.hi,edge],[36.92,edge],[36.92,13.36],[parkFlight.hi,13.36]]},
]

// Ring Mall falls both north and west. Its northern joint kinks where
// a narrow triangular extension of the hedge meets the asphalt walk.
const row:HeightPoint[]=[[-50,-11.35,.15],[-46.45,-10.62,.314],
  [-42,-8.937,.472],[foot,-7.434,.615]]
const mallX=row.map(p=>p[0])
for(let j=1;j<row.length;j++){
  const a=row[j-1],b=row[j]
  const y=[.25,.363,.51,.62]
  slab(a,b,[b[0],-7,y[j]],[a[0],-7,y[j-1]],'mall')
}
strip(mallX,[
  [-7,.25,.363,.51,.62],[-entry,.332,.451,.574,.655],[0,.38,.459,.581,.655],
  [entry,.419,.476,.595,.655],[5,.44,.499,.608,.648],[11,.45,.523,.6,.675],
  [lo,.459,.526,.61,.673],[22,.47,.53,.61,.681],[29.6,.45,.5165625,.6,.66805475],
],'mall')
slab([-46.45,-12.65,.25],[-42,-12.65,.36],row[2],row[1],'soil')
slab([-42,-12.65,.36],[foot,-12.65,.76],row[3],row[2],'soil')
block(foot,-landing.entryTop,-12.65,-7.434,.737,'soil')
block(foot,-landing.entryTop,-7.434,-entry,.663,'soil')
block(foot,-landing.entryTop,entry,lo,.683,'soil')
block(-landing.entryTop,-32.72,-12.65,lo,.709,'soil')
block(-32.72,west,7.21,lo,.745,'soil')
block(-32.72,west,-12.65,-7.21,.727,'soil')

// A separate lower service yard is reached from behind the building.
// The high bed returns above this yard at the west corner.
strip([-30.25,-26,west],[[-17.5,-1.553,-1.65,-1.67],[-12.65,-1.636,-1.662,-1.654]],'apron')
strip([west,-18,-14,cut],[
  [-17.5,-1.67,-1.693,-1.613,-1.662],[-12.65,-1.654,-1.68,-1.716,-1.835],
  [-edge,-1.658,-1.661,-1.658,-1.706],[-7.21,lower,lower,lower,lower],
],'apron')
strip([cut,-4.89,1,10,19,27,32.72,36.92],[
  [-13,-2.41,-2.71,-2.91,-2.84,-2.82,-2.76,-2.82,-3.04],
  [-edge,-2.56,-2.7,-2.95,-2.83,-2.91,-2.85,-2.96,-3.085],
  [-7.21,-2.57,-2.724,-2.91,-2.872,-2.91,-2.928,-3.01,-3.09],
],'soil')
strip([32.72,36.92],[[-7.21,-3.01,-3.09],[1,-3.064,-3.13],[edge,-3.041,-3.131]],'soil')

// Two broad flights link Ring Mall to the foot of the bridge.
strip([foot,-34,westFlight.a],[
  [lo,.673,.723,.716],[22,.681,.731,.716],[hi,.67,.736,.716],
  [29.6,.66805475,.737,.737],
],'mall')
strip([westFlight.b,middleFlight.a],[[lo,-.555,-.564],[hi,-.555,-.564]],'path')
block(middleFlight.b,west,lo,hi,-1.883,'path')
block(westFlight.a,west,hi,29.6,.737,'soil')

// Subdivide the central survey sections at the quarry tile inlays.
// Interpolating before splitting preserves the shared 601 boundary.
function interp(xs:number[],ys:number[],u:number){
  let i=1
  while(i+1<xs.length&&xs[i]<u)i++
  return ys[i-1]+(ys[i]-ys[i-1])*(u-xs[i-1])/(xs[i]-xs[i-1])
}
function bands(xs:number[],rows:Row[],inU:number[],inV:number[],paint:Paint){
  const stops=(a:number[],b:number[])=>[...new Set([...a,...b])].sort((p,q)=>p-q)
  const zs=rows.map(r=>r[0])
  const us=stops(xs,inU),vs=stops(zs,inV),fields=rows.map(r=>r.slice(1))
  strip(us,vs.map((v):Row=>[v,...us.map(u=>interp(zs,fields.map(r=>interp(xs,r,u)),v))]),paint)
}
const arris=.381
const pairs=(a:number[])=>a.flatMap(u=>[u-arris,u+arris])
const rails=[-17.526,-13.716,-9.906]
const piers=bridge.piers
bands([west,-18,-14,-10,east],[
  [7.21,lower,lower,lower,lower,lower],
  [edge,-1.67,-1.658,-1.655,-1.679,-1.741],
  [13.53,-1.883,-1.884,-1.918,-1.984,-2.015],
  [lo,-1.883,-1.906,-1.951,-2.01,-2.039],
  [21.33,-1.883,-1.891,-1.927,-1.965,-1.99],
  [27.91,-1.883,-1.916,-1.922,-2,-2.039],
  [hi,-1.883,-1.902,-1.903,-1.986,-2.023],
  [29.6,-1.878,-1.9,-1.89,-1.98,-2.015],
],[-19.05,...pairs(rails),-8.382],pairs(piers),(x,v)=>
  rails.some(a=>Math.abs(a-x)<arris)||
  x>-19.05&&x< -8.382&&piers.some(z=>Math.abs(v-z)<arris)?'clay':'path')

// The lower stair has planted shoulders. Beyond the park-side stair
// two concrete spurs carry the bicycle racks alongside the garden.
const a=eastFlight.lo,b=eastFlight.hi,tip=eastFlight.b
const l=parkFlight.lo,r=parkFlight.hi
strip([east,eastFlight.a],[[a,-2.025,-1.99],[21.33,-1.99,-1.99],[b,-2.039,-1.99]],'path')
strip([east,tip,5,10,15,19,22.93,l],[
  [7.21,-2.934,-2.73,-2.87,-2.689,-2.61,-2.713,-2.9,-3.045],
  [edge,-3,-2.672,-2.953,-2.696,-2.563,-2.917,-2.995,-3.049],
  [13.36,-2.957,-2.98,-3.13,-2.86,-2.75,-2.917,-3.071,-3.095],
  [a,-3.179,-3.297,-3.358,-3.394,-3.326,-3.261,-3.228,-3.184],
],(x,v)=>x>22.93&&v>13.36?'path':'soil')
block(l,r,7.21,edge,-3.071,'soil')
block(l,r,edge,parkFlight.a,lower,'clay')
strip([l,r],[[parkFlight.b,-3.18,-3.18],[a,-3.184,-3.173]],'path')
strip([r,32.72],[[7.21,-3.066,-3.024],[edge,-3.026,-3.041]],'soil')
strip([r,32.72,36.92],[[edge,-3.026,-3.041,-3.131],
  [13.36,-3.088,-3.126,-3.212]],'soil')
strip([r,32.72,36.92,41,45],[
  [13.36,-3.088,-3.126,-3.212,-3.314,-3.425],
  [parkFlight.b,-3.18,-3.201,-3.229,-3.304,-3.405],[a,-3.173,-3.202,-3.235,-3.319,-3.387],
],'path')
const endRow=[-3.19,-3.27,-3.34,-3.24,-3.174,-3.174,-3.227,-3.32]
const endXs=[east,2,10,18,25,29,36,45]
const xs=[tip,2,5,10,15,18,19,22.93,25,l,29,r,32.72,36,36.92,41,45]
bands(xs,[
  [a,-3.297,-3.311,-3.358,-3.394,-3.326,-3.277,-3.261,-3.228,
    -3.198,-3.184,-3.173,-3.173,-3.202,-3.229,-3.235,-3.319,-3.387],
  [22.5,-3.297,-3.295,-3.32,-3.36,-3.328,-3.27,-3.254,-3.203,
    -3.19,-3.196,-3.215,-3.215,-3.246,-3.274,-3.28,-3.356,-3.38],
  [b,-3.297,-3.291,-3.319,-3.35,-3.296,-3.25,-3.236,-3.202,
    -3.175,-3.179,-3.189,-3.189,-3.211,-3.235,-3.244,-3.298,-3.339],
  [28.8,...xs.map(x=>interp(endXs,endRow,x))],
],pairs([4.572,27.432,38.862]),pairs([18.288,25.908]),(x,v)=>
  Math.abs(x-4.572)<arris||Math.abs(x-27.432)<arris||Math.abs(x-38.862)<arris||
  Math.abs(v-18.288)<arris||Math.abs(v-25.908)<arris?'clay':'path')
strip([east,tip],[[b,-3.211,-3.297],[28.8,-3.19,interp(endXs,endRow,tip)]],'soil')
