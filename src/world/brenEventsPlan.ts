import type {XY} from './surveySites'

// Bren Events Center (901). Planes are modes of the individual laser
// returns in a grid fitted to the four longest walls. +u points towards the
// court (bearing 31 degrees), +v towards the ticket office (121 degrees).
// Heights use the terrain datum, 24 m above NAVD88.
//
// Parts are named as on a drawing with +u to the right and +v down: north is
// -v, east is +u, south is +v, west is -u. The three entrances keep their
// signed or true directions instead: the East Entrance faces +v, the
// Northeast Entrance and the unsigned north-west recess face +u.
export const brenEventsOrigin:XY=[-396.76,-386.37]
export const brenEventsAngle=-1.02786

export const brenEventsLevels={
  door:-2.06,court:-2.05,yard:-9.02,undercroft:-3.9,
  soffit:1.69,porch:1.65,band:.46,upperBand:4.13,
  low:4.14,wing:7.16,ledge:7,tower:12.82,towerRoof:12.36,dock:.32,strip:3.745,wingRoof:6.86,
}
const radius=3.05
// Points on a quarter circle. Angles count quarter turns from +u to +v.
function bend(u:number,v:number,from:number,to:number,r=radius,n=10):XY[]{
  return Array.from({length:n+1},(_,i)=>{
    const a=(from+(to-from)*i/n)*Math.PI/2
    return [u+r*Math.cos(a),v+r*Math.sin(a)]
  })
}

// Every elevation is walked with the outside on its positive side:
// +u along the front, then -v, -u and +v round the building. The wings end
// where they touch the rounded edges of the two towers.
export const brenEventsWing:XY[]=[[1.91,32.49],...bend(4.96,46.5,2,1),...bend(15.19,46.5,1,0),[18.24,33],[21.95,28.42]]
export const brenEventsSouthLobe:XY[]=[[28.45,44.07],...bend(31.5,46.48,2,1),...bend(39.88,46.48,1,0),
  ...bend(39.88,31.47,0,-1),[37.54,28.42]]
export const brenEventsMiddleLobe:XY[]=[[37.54,20.6],...bend(39.88,17.55,1,0),[42.93,10.57],[25.87,10.57]]
export const brenEventsNorthLobe:XY[]=[[25.87,-13.6],[42.92,-13.6],...bend(39.87,-20.42,0,-1),[34.82,-23.47]]
export const brenEventsNorthWing:XY[]=[[22.13,-32.86],[22.13,-34.97],...bend(36.86,-38.02,1,0),...bend(36.86,-42.43,0,-1),
  ...bend(15.56,-42.43,-1,-2),[12.51,-33.66]]
export const brenEventsStrip:XY[]=[[12.51,-37.42],[-39.72,-37.42],[-39.72,32.49],[1.91,32.49]]
export const brenEventsDock:XY[]=[[-39.72,-16.91],[-58.5,-16.91],[-58.5,4.87],[-48.35,4.87],[-48.35,13.6],[-39.72,13.6]]

// Recessed entrances. The two on the plaza side are photographed. The third
// has the same head and floor in the laser returns but no photograph.
export const brenEventsEast={front:46.53,glass:44.12,a:18.24,b:28.45}
export const brenEventsNortheast={front:39.59,glass:37.54,a:28.42,b:20.6}
export const brenEventsNorthwest={front:36.87,glass:34.82,a:-23.47,b:-34.97}

// Covered side of the court. Four wells pierce its roof.
export const brenEventsPorch={back:25.87,front:30.77,a:10.57,b:-13.6,inner:29.95,
  wells:[[-9.18,-5.95],[-5.15,-1.85],[-1.12,2.12],[2.95,6.2]] as [number,number][]}
export const brenEventsColumns:XY[]=[-11.4,-5.55,-1.48,2.53,8.4].map(v=>[30.36,v])
export const brenEventsFence={u:42.6,top:.36}

// Open level below the south strip and the ticket wing.
export const brenEventsUndercroft={back:26.7,wing:4.6}
export const brenEventsPiers:[u:number,v:number,w:number,d:number][]=[
  [-39.45,31.65,.6,1.5],[-30.6,32.09,.95,.72],[-22,32.09,.95,.72],[-13.3,32.09,1.1,.72],[-4.8,32.09,.8,.72],
  [2.27,33.2,.72,1.42],[2.27,38.85,.72,1.05],[2.27,45.8,.72,.95],
]

// Arena. The three vaults are single quarter-like arcs that meet the red
// deck at a tangent. The deck itself falls to six low points.
export const brenEventsArena={west:-40.17,east:22.13,north:-33.66,south:28.69,slot:[4.14,6.3] as [number,number]}
export type BrenEventsArc={centre:number,y:number,r:number}
export const brenEventsVaults={
  north:{centre:-24.158,y:2.177,r:10.102},south:{centre:19.141,y:2.069,r:10.201},east:{centre:12.547,y:2.055,r:10.217},
}
export const vaultFoot=({y,r}:BrenEventsArc,at=brenEventsLevels.ledge)=>Math.sqrt(r*r-(at-y)**2)
export const brenEventsTowers={west:11.95,east:22.13,r:.76,
  north:[-33.62,-23.45] as [number,number],south:[18.5,28.69] as [number,number]}
export const brenEventsDeck={
  u:[-40.17,-30.5,-22.4,-14,-5,4,12.547],v:[-24.158,-16,-2.5,11,19.141],
  y:[[12.32,12.31,12.31,12.28,12.29,12.285,12.279],[12.345,12.026,12.286,11.993,12.252,11.98,12.24],
    [12.345,12.44,12.4,12.41,12.375,12.37,12.29],[12.34,12.024,12.3,11.995,12.274,12.01,12.28],
    [12.32,12.273,12.29,12.271,12.275,12.28,12.271]],
}

// Folds of the low roof, measured in bands along v.
const folds:XY[]=[[-34.97,3.53],[-24,3.755],[-13.6,3.58],[-2,3.67],[10.57,3.585],[20,3.775],[28.5,3.545],[38,3.74],[49.53,3.565]]
export const brenEventsFolds=folds.map(([v])=>v)
export function brenEventsLowRoof(v:number){
  let i=1
  while(i<folds.length-1&&v>folds[i][0])i++
  const [a,b]=[folds[i-1],folds[i]],t=Math.max(0,Math.min(1,(v-a[0])/(b[0]-a[0])))
  return a[1]+(b[1]-a[1])*t
}
export const brenEventsNorthRoof=(v:number)=>7.666+.0192*v
export const brenEventsDockRoof=(u:number)=>.644+.0193*u

// Six solar columns in each group. Runs are given as counted modules from
// either edge of the service aisle at v=-2.5. The sheets rise towards +u.
export const brenEventsSolar={pitch:2.396,first:[-36.6,-20,-3.43],module:.835,slope:1.58,tilt:18*Math.PI/180,y:12.95,
  north:-3.2,south:-1.72,length:21}
export type BrenEventsRun=[column:number,half:-1|1,from:number,count:number]
export function brenEventsRuns(group:number):BrenEventsRun[]{
  const n:BrenEventsRun[]=group===0
    ?[[0,-1,0,14],[1,-1,0,14],[2,-1,0,14],[3,-1,2,12],[4,-1,0,21],[5,-1,0,21]]
    :[[0,-1,0,21],[1,-1,0,21],[2,-1,3,18],[3,-1,0,14],[3,-1,18,3],[4,-1,0,21],[5,-1,0,21]]
  for(let i=0;i<6;i++){
    if(i===2||i===3)n.push([i,1,0,14],[i,1,17,4])
    else n.push([i,1,0,21])
  }
  return n
}

// Outside stairs: two flights off the south strip, and one down to the
// lower floor beside the north wing.
export const brenEventsStair={west:-39.75,east:-32.2,inner:-35.85,wall:32.49,top:-2.08,landing:-5.58,foot:-9.03,
  start:35.95,turn:42.15,end:45.9,r:2.1,risers:21}
export const brenEventsSunken={a:3.42,b:9.2,wall:-37.42,foot:-39.6,head:-46.3,top:-2.5,floor:-5.66,risers:21}
export const brenEventsStairOutline:XY[]=[[-39.75,32.49],...bend(-37.65,43.8,2,1,2.1,6),...bend(-34.3,43.8,1,0,2.1,6),[-32.2,32.49]]

const east=brenEventsEast,northeast=brenEventsNortheast,northwest=brenEventsNorthwest,porch=brenEventsPorch
const tail=(p:XY[],a:number,b?:number)=>p.slice(a,b)
export const brenEventsLowRoofOutline:XY[]=[
  [18.24,33],[18.24,east.front],[east.b,east.front],...tail(brenEventsSouthLobe,2,-1),[northeast.front,northeast.a],
  [northeast.front,northeast.b],...tail(brenEventsMiddleLobe,1,-1),[porch.front,porch.a],[porch.front,porch.b],
  ...tail(brenEventsNorthLobe,1,-1),[northwest.front,northwest.a],[northwest.front,northwest.b],[22.13,-34.97],[22.13,27.93],[21.95,28.42],
]
export const brenEventsOutline:XY[]=[
  [-39.72,32.49],...tail(brenEventsWing,0,-2),...tail(brenEventsLowRoofOutline,1,-3),
  ...tail(brenEventsNorthWing,2,-1),[12.51,-37.42],[-39.72,-37.42],...brenEventsDock,
]
const box=(u:number,v:number,w:number,d:number):XY[]=>[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]]
export const brenEventsGroundWalls:XY[][]=[
  [[-39.72,brenEventsUndercroft.back],[brenEventsUndercroft.wing,brenEventsUndercroft.back],[brenEventsUndercroft.wing,49.53],
    ...tail(brenEventsWing,11,-2),[18.24,east.glass],...brenEventsSouthLobe,...brenEventsMiddleLobe,...brenEventsNorthLobe,
    [northwest.glass,northwest.b],...tail(brenEventsNorthWing,2,-1),[12.51,-37.42],[-39.72,-37.42],...brenEventsDock],
  ...brenEventsPiers.map(([u,v,w,d])=>box(u,v,w,d)),
  ...brenEventsColumns.map(([u,v])=>box(u,v,.42,.42)),
  box(brenEventsFence.u,(porch.a+porch.b)/2,.12,porch.a-porch.b),
  // Only the spine is solid through both storeys. The piers beneath
  // the return landing are tested at the height of the lawn.
  box(brenEventsStair.inner,(brenEventsStair.start+brenEventsStair.turn)/2,.2,
    brenEventsStair.turn-brenEventsStair.start),
]
