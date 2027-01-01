import type {Path} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {lawGrid,metric,plan,type XY} from './surveySites'
import {arcZ,breaks,doorDepth,floor,inner,lobbyE,lobbyW,north,radial,school} from './lawPlan'
import {stairLevel,towerBlocked} from './lawTowerPlan'

// 3DEP observes the landings more reliably than the individual risers.
// Divide each measured drop evenly. Station values rise towards the road.
export type Flight=[left:number,right:number,top:number,bottom:number,n:number]
export const westStairs:Flight[]=[
  [-30.396,-29.365,5.474,4.949,3],[-25.685,-24.64,4.949,4.461,3],
  [-21.186,-20.145,4.461,3.965,3],[-16.508,-15.461,3.965,floor,3],
]
export const eastStairs:Flight[]=[
  [39.025,40.519,3.436,2.768,4],[42.067,43.897,2.768,1.962,5],
  [45.665,47.494,1.962,1.151,5],
]
export const westSide=profile([[-34.54,-15.74],[-30.396,-19.386],[-25.685,-23.68],
  [-21.186,-27.809],[-16.508,-31.997],[-15.461,-32.362]])
export const rim=profile([[-34.54,-11.436],[-31.1,-12.28],[-27.55,-14.16],[-23.65,-15.082],
  [-18.83,-15.03],[-15.461,-14.834]])
export const field=new CourtGrade()
export const roadN=-18.646,roadS=-15.093
export const mainLo=-15.461,mainHi=39.025
export const plateau=(x:number)=>floor-.069*Math.max(0,Math.min(1,(x-27.14)/(mainHi-27.14)))
const turn=-32.362
const flat=(x:number)=>()=>x
const landing=(x:number,u:number,y:number,l:(t:number)=>number,r:(t:number)=>number)=>{
  if(x<u)field.run([x,u],l,r,flat(y),'walk')
}

function flightRun(flights:Flight[],x:number,end:number,west:boolean){
  const left=west?westSide:flat(roadN),right=west?rim:flat(roadS)
  for(const [a,b,h,y,n] of flights){
    landing(x,a,h,left,right)
    const w=(b-a)/n,rise=(h-y)/n
    for(let i=0;i<n;i++){
      const u=a+w*i,v=u+w,top=h-(i+1)*rise
      field.run([u,v],left,right,flat(top),'stone')
      field.side([u,top+rise,left(u)],[u,top+rise,right(u)],rise+.054)
    }
    x=b
  }
  landing(x,end,flights.at(-1)![3],left,right)
}

flightRun(westStairs,-34.54,mainLo,true)
flightRun(eastStairs,mainHi,48.472,false)

const stairsAt=(flights:Flight[],x:number)=>{
  for(const [a,b,h,y,n] of flights){
    if(x<a)return h
    if(x<b)return h-(h-y)*(1+Math.floor(n*(x-a)/(b-a)))/n
  }
  return flights.at(-1)![3]
}
export const stairY=(x:number)=>x<mainLo?stairsAt(westStairs,x):x<mainHi?plateau(x):stairsAt(eastStairs,x)

// The west edge is a diagonal, backed by the parking approach. Fit a
// two-metre strip past the last terrain posts on each side of the steps.
const westSections=[-34.54,-31.1,-27.55,-23.65,-18.83,mainLo,...westStairs.flatMap(f=>f.slice(0,2))].sort((a,b)=>a-b)
const northSlope=profile([[-34.54,5.445],[-30.4,5.164],[-25.685,4.903],[-21.186,4.618],[-16.508,4.336],[mainLo,3.816]])
for(let i=1;i<westSections.length;i++){
  const a=westSections[i-1],b=westSections[i]
  if(b-a<.0001)continue
  const low=stairY((a+b)/2)
  const line=(x:number)=>stairY(x+(x===a?.0001:-.0001))
  const far=(x:number)=>westSide(x)-2.2
  field.run([a,b],far,westSide,(x,z)=>z<westSide(x)-.5?northSlope(x):line(x),'earth')
  field.run([a,b],rim,flat(north+.14),(x,z)=>{
    const top=Math.max(low,Math.min(6.509,3.49+.205*(-16.553-x)))
    return z>rim(x)+.5?top:line(x)
  },'earth')
  field.side([a,northSlope(a),far(a)],[b,northSlope(b),far(b)],.72)
  field.side([a,line(a),rim(a)],[a,line(a),north+.14],.549)
  field.side([a,line(a),far(a)],[a,line(a),westSide(a)],.549)
}
field.skirt([[-34.54,westSide(-34.54)],[-34.54,rim(-34.54)]],flat(5.474),.528)

// Shared paving between the buildings, including the threshold under
// each gallery. Slopes beyond the street facade fall towards the steps.
const atX=[mainLo,-10,-1.49,0,lobbyW,lobbyE,27.14,31.287,34.438,mainHi]
for(let i=1;i<atX.length;i++){
  const a=atX[i-1],b=atX[i]
  const z=a< -1.49?turn:a>=31.287?-26.847:school-.09
  const back=a===lobbyW?school-doorDepth-.031:z
  const front=a===lobbyW?north+doorDepth+.031:north+.086
  field.run([a,b],flat(back),flat(front),plateau,'walk')
  if(a>=31.287)field.side([a,plateau(a),back],[b,plateau(b),back],.624)
}
field.side([mainHi,plateau(mainHi),-26.847],[mainHi,plateau(mainHi),roadN],.743)
field.side([mainHi,plateau(mainHi),roadS],[mainHi,plateau(mainHi),north+.086],.743)
field.side([mainLo,floor,turn],[mainLo,floor,westSide(mainLo)-2.21],.72)

// The curved walk gradually climbs above the inner garden. Its outer
// half drops back to floor level before reaching the Education windows.
export const arcGrade=profile([[.177,floor],[.339,3.551],[.504,3.774],[.779,4.115],[1.01,4.475]])
const rings=[38.821,40.225,42.664,44.576,inner+.118]
const polar=(r:number,t:number)=>{
  const start=Math.asin((arcZ-turn)/r)
  return start+(breaks[3]-start)*t
}
const arcPoint=(r:number,t:number)=>{
  const a=polar(r,t),[x,z]=radial(r,a),h=arcGrade(a)
  const y=t===0?floor:r>45?3.547:r<40?h+.146:h
  return [x,y,z] as [number,number,number]
}
for(let i=1;i<rings.length;i++){
  const l=rings[i-1],r=rings[i]
  for(let j=0;j<20;j++){
    const a=j/20,b=(j+1)/20
    const p=arcPoint(l,a),q=arcPoint(l,b),end=arcPoint(r,b)
    field.patch(p,q,end,arcPoint(r,a),i===2?'walk':'earth')
    if(i===1)field.side(p,q,.654)
    if(j===19)field.side(q,end,.878)
  }
}
field.side([mainLo,floor,turn],arcPoint(rings[0],0),.732)

// Side gardens return to the street bank outside the stair retaining
// walls. Top and bottom levels are independent of the step at each x.
export const verge=profile([[mainHi,3.436],[40.519,3.076],[42.067,2.821],
  [43.897,2.257],[45.665,1.861],[47.494,1.352],[48.472,1.176]])
const cuts=[mainHi,...eastStairs.flatMap(f=>f.slice(0,2)),48.472].filter((x,i,all)=>!i||x!==all[i-1])
for(const [z,j] of [[roadN,-1],[roadS,1]]){
  const outer=z+3.679*j
  field.run(cuts,flat(z),flat(outer),(x,v)=>verge(x)+Math.abs(v-z)*.03,'earth')
  field.skirt(cuts.map(x=>[x,outer]),x=>verge(x)+.111,.772)
  field.skirt(cuts.map(x=>[x,z]),verge,.706)
}
field.side([48.472,1.151,roadN-.073],[48.472,1.151,roadS+.073],.65)

const surface=courtSurface(field,lawGrid,72)
export const lawLevel=surface.level,underLaw=surface.under
export function towerLevel(x:number,z:number,previous?:number,ceiling?:number){
  if(Math.abs(x-lawGrid.x-15)>8||Math.abs(z-lawGrid.z+17)>10.1)return
  return stairLevel(...metric(lawGrid,x,z),previous,ceiling)
}

export const wallX=-19.787,wallZ=4.993,wallRadius=19.175
// The white western wall turns along a stepped planting bed. From east
// to west the first two captured ledges are at about 4.56 and 5.57 m.
export const planter=[
  [-27.229,-12.681,7.337],[-26.674,-13.047,7.126],[-25.616,-13.692,5.776],
  [-24.375,-14.184,5.582],[-22.072,-14.309,5.582],[-21.28,-14.376,4.684],
  [-17.386,-14.514,4.592],[-16.351,-14.133,4.139],[-15.787,-12.603,3.851],
  [-15.787,-10.809,3.851],
]
export const eastTables:XY[]=[[24.386,-18.946],[26.896,-19.115],[24.38,-14.823],[27.732,-14.932]]
export const streetShades:XY[]=[[31.071,-18.655],[31.191,-14.342]]
export const pots:XY[]=[[25.24,-12.829],[26.868,-20.926]]
export const picnic:XY[]=[[-6.426,-20.719],[.215,-21.045],[-5.325,-12.617]]
export const patio:XY[]=[[-14.196,-30.426],[-14.196,-27.631],[-14.196,-24.817]]
export const lights:XY[]=[[6.593,-13.857],[8.232,-13.857],[6.593,-19.893],[8.232,-19.893]]
const furniture=[...eastTables,...streetShades,...picnic,...patio,...pots].map(([u,v])=>[u,v,.898])
for(const [u,v] of lights)furniture.push([u,v,.11])
export function lawObstacle(x:number,z:number,y:number,r:number){
  if(Math.abs(x-lawGrid.x)>51||Math.abs(z-lawGrid.z+11)>24)return false
  const [u,v]=metric(lawGrid,x,z)
  if(towerBlocked(u,v,y,r))return true
  if(v> -12.594&&v<12.215&&u< -27.74&&
    Math.abs((v>=wallZ?wallX-u:Math.hypot(u-wallX,v-wallZ))-wallRadius)<r+.121)return true
  if(u> -28.514&&u< -14.68&&v> -16){
    for(let i=1;i<planter.length;i++){
      const [a,b]=planter[i-1],[c,d]=planter[i],dx=c-a,dz=d-b
      const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
      if((u-a-t*dx)**2+(v-b-t*dz)**2<(r+.105)**2)return true
    }
  }
  for(const [a,b,radius] of furniture)if((u-a)**2+(v-b)**2<(r+radius)**2)return true
  if(u>=mainHi-r&&u<=47.694+r&&Math.min(Math.abs(v-roadN),Math.abs(v-roadS))<r+.145)return true
  return false
}

// Route the two flat map lines through the gaps below the bridges. The
// original lines crossed the diagonal piers and the northeast corner.
export function lawPaths(paths:Path[]){
  const route=(points:XY[])=>points.flatMap(x=>plan(lawGrid,...x))
  for(const path of paths){
    const [x,z]=path.p
    if(path.k==='walk'&&x===620.78&&z===-124.27&&path.p[2]===621.04)
      path.p=route([[-10.7,-30.23],[-9.137,-26.65],[-10.55,-21.2],[-9.33,-14.73],
        [-9.33,-13.29],[-5.33,-14.371],[0,-13.29],[8,-13.29],[12.84,-10.907],
        [15.42,-10.524],[18.171,-10.937],[20.114,-11.613],[22.7,-11.598],[26.431,-11.567],
        [29.772,-12.67],[32.77,-12.67],[35.663,-13.35]])
    else if(path.k==='walk'&&x===621.04&&z===-117.24)
      path.p=route([[-10.55,-21.2],[-8.613,-19.117],[-5.3,-18.947],[.61,-19.13],
        [4.06,-20.83],[8,-21.2],[12.84,-22.836],[15.42,-23.268],[18.171,-22.853],[20.114,-22.165],
        [22.71,-22.176],[28.14,-22.176],[31.812,-20.426],[35.663,-20.426],[35.663,-13.35]])
    else if(path.k==='walk'&&x===665.94&&z===-108.09)
      path.p.splice(0,2,...route([[35.663,-13.35],[35.664,2.58]]))
    else if(path.k==='stairs'&&x===679.82&&z===-112.41)
      path.p=[x,z,...route([[47.47,-16.88],[39.025,-16.88],[35.663,-16.88]])]
  }
}
