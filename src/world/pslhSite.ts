import {setTrunk} from './trunkSurvey'
import {bikeCourt,crossCuts,walkGrade} from './croulMall'
import {cz,cx,grade} from './pslhPlan'
import {metric,plan,pslhGrid,rect} from './surveySites'
import type {Tree} from './campus'

// The x/z origin is translated 2.1 m and 73.1 m from the centre of
// Croul Hall. Reuse the last row of that bicycle pad at the shared edge.
export const northEdge=bikeCourt.far-73.1,arcStop=-14.06
const west=-16.147
export const gardenWall=23.84,outerWalk=24.91,treeEnd=31.345
export const lowStep=14.407,lowStop=16.273,sideStep=25.022,sideStop=26.297
export const courtWidth=31.924
const clamp=(a:number)=>Math.max(0,Math.min(1,a))
const mix=(a:number,b:number,u:number)=>a+(b-a)*clamp(u)
export const sideWalk=[1.337,6.199]
export const beds=[
  {a:gardenWall,b:treeEnd,v:-16.19,d:-10.36,rim:14.742,soil:14.659},
  {a:gardenWall,b:treeEnd,v:-3.17,d:sideWalk[0],rim:14.754,soil:14.665},
  {a:outerWalk,b:treeEnd,v:sideWalk[1],d:lowStep,rim:14.963,soil:14.864},
]
export const labCourtBeds=beds.map(({a,b,v,d,rim})=>({path:rect(a,v,b,d),top:rim}))
const padStart=bikeCourt.start-2.1,padEnd=bikeCourt.return-2.1
function atPad(u:number){
  const t=walkGrade(Math.max(padStart,Math.min(padEnd,u))+2.1,bikeCourt.far)
  if(u<padStart)return mix(14.834,t,(u-1.3)/(padStart-1.3))
  if(u>padEnd)return mix(t,14.492,(u-padEnd)/3.1)
  return t
}
function atFront(u:number,v:number){
  // The plaza drains around the outside of the fan. On the straight
  // tangent the door sills are level, even where the step risers differ.
  const r=Math.hypot(Math.max(0,u-cx),Math.min(0,v-cz))
  const outside=clamp((r-12.615)/7.27)
  const toTree=clamp((u-12.664)/10.35)
  const street=mix(14.833,14.577,toTree)
  let h=mix(grade,street,outside)
  if(u<3.4&&v>northEdge)h-=.047*clamp((3.4-u)/5)*clamp((u+10)/5)*clamp((arcStop-v)/2.13)
  h=mix(atPad(u),h,(v-northEdge)/4.51)
  const broad=mix(grade,14.672,(u-16.31)/8.69)-.182*clamp((v-7.65)/9.11)*clamp((u-13.6)/3)
  h=mix(h,broad,(v+5.3)/5.5)
  return mix(h,14.587,(v-11.19)/3.217)
}
function backCourt(u:number,v:number){
  const z=mix(13.949,14.137,(v-16.918)/7.19)
  return z+.028*clamp((10-u)/4.4)-.089*clamp((u-23.9)/7.2)
}
const lane=(_u:number,v:number)=>mix(14.539,14.197,(v+17.1)/22.53)-.189*clamp((v-6.71)/7.6)
export const lowSteps={n:4,height:14.587,end:13.949,edge:lowStep,last:lowStop}
export const eastSteps={n:3,height:14.672,end:14.192,edge:sideStep,last:sideStop}
type Flight=typeof lowSteps
export function stairLevel(f:Flight,t:number){
  const a=(t-f.edge)/(f.last-f.edge)
  return mix(f.height,f.end,(1+Math.floor(a*f.n))/f.n)
}
export const landings=15.215
// Only the slim end platforms are raised. The two entrances under the
// gallery and the lift in between stay flush with the main apron.
function stage(u:number,v:number){
  for(const [d,r] of [[cx-u,cz-v],[v-cz,u-cx]]){
    if(d<7.602||d>14.52||r<9.951||r>12.572)continue
    if(d>=11.095)return landings
    return mix(grade,landings,(3-Math.max(0,Math.floor((r-11.59)/.326)))/3)
  }
}
export function patched(u:number,v:number){
  if(v<northEdge||v>23.953||u<west||u>courtWidth)return
  if(v>=lowStop)return u>2.64?backCourt(u,v):undefined
  if(v>=lowStep){
    if(u>=14.718&&u<=outerWalk)return stairLevel(lowSteps,v)
    return u>=outerWalk?mix(lane(u,lowStep),backCourt(u,lowStop),(v-lowStep)/(lowStop-lowStep)):
      u>2.64?backCourt(u,v):undefined
  }
  if(v>12.086&&u<14.718)return u>2.64?backCourt(u,v):undefined
  if(v>arcStop&&u< -10.621)return
  if(v> -9&&u<2.64)return
  for(const b of beds){
    if(u>=b.a&&u<=b.b&&v>=b.v&&v<=b.d)return b.soil
  }
  if(u>=treeEnd)return lane(u,v)
  if(u>=gardenWall&&v<=sideWalk[0]){
    const underCanopy=mix(atFront(gardenWall,v),lane(treeEnd,v),(u-gardenWall)/(treeEnd-gardenWall))
    return mix(atPad(u),underCanopy,(v-northEdge)/(beds[0].v-northEdge))
  }
  if(u>=sideStep&&v<=sideWalk[1])return stairLevel(eastSteps,u)
  return atFront(u,v)
}
export const lectureNear=(x:number,z:number)=>Math.abs(x-pslhGrid.x)<41&&Math.abs(z-pslhGrid.z)<44
export function lectureLevel(x:number,z:number){
  if(!lectureNear(x,z))return
  const [u,v]=metric(pslhGrid,x,z)
  return stage(u,v)??gradeAt(u,v)
}

// Share every vertex between the visual deck and its height queries.
// The lecture hall sits across a 90 cm break in the natural slope.
const ordered=(values:number[])=>[...new Set(values.map(k=>Math.round(k*1e5)/1e5))].sort((x,y)=>x-y)
export const rows=ordered([northEdge,-20,-18,-16.19,arcStop,-11.7,beds[0].d,-9,-6.65,-5,-3.17,
  -1.75,.17,...sideWalk,9.21,12.086,13.8,lowStep,lowStop,17.11,20.8,23.953,
  ...Array.from({length:3},(_,i)=>lowStep+(i+1)*(lowStop-lowStep)/4)])
export const columns=ordered([west,-13,-10.621,-7.21,-4,-1.2,2.64,4.021,padStart,
  ...crossCuts.filter(u=>u>bikeCourt.start&&u<bikeCourt.return).map(u=>u-2.1),padEnd,
  7.2,10.8,13.72,14.718,16.217,18.66,21.994,gardenWall,outerWalk,
  sideStep,sideStep+.425,sideStep+.85,sideStop,29.,treeEnd,courtWidth])
const findCell=(set:number[],x:number)=>{
  let a=0,b=set.length-1
  while(a+1<b){
    const i=(a+b)>>1
    if(x<set[i])b=i
    else a=i
  }
  return a
}
type Tile={a:number,b:number,c:number,d:number,north:number,east:number,south:number,west:number,
  ground:'slab'|'step'|'planting'|'court'}
export const plates:(Tile|undefined)[][]=[]
for(let j=0;j<rows.length-1;j++){
  const row:(Tile|undefined)[]=[]
  for(let i=0;i<columns.length-1;i++){
    const a=columns[i],b=columns[i+1],c=rows[j],d=rows[j+1],x=(a+b)*.5,z=(c+d)*.5
    if(patched(x,z)===undefined){row.push(undefined);continue}
    const level=(u:number,v:number)=>patched(u+(x-u)*.000001,v+(z-v)*.000001)!
    const step=x>sideStep&&x<sideStop&&z>sideWalk[0]&&z<sideWalk[1]||
      z>lowStep&&z<lowStop&&x>14.718&&x<outerWalk
    const soil=beds.some(l=>x>=l.a&&x<=l.b&&z>=l.v&&z<=l.d)
    const plain=x>treeEnd||z>=lowStop||z>12.086&&x<14.718
    row.push({a,b,c,d,north:level(a,c),east:level(b,c),south:level(b,d),west:level(a,d),
      ground:step?'step':soil?'planting':plain?'court':'slab'})
  }
  plates.push(row)
}
export function gradeAt(u:number,v:number){
  if(u<west||u>courtWidth||v<northEdge||v>23.953)return
  const q=plates[findCell(rows,v)][findCell(columns,u)]
  if(!q)return
  const i=(u-q.a)/(q.b-q.a),j=(v-q.c)/(q.d-q.c)
  if(i+j<=1)return q.north+i*(q.east-q.north)+j*(q.west-q.north)
  return q.south+(1-i)*(q.west-q.south)+(1-j)*(q.east-q.south)
}
export function underLecture(x:number,z:number,raw:number){
  if(!lectureNear(x,z))return raw
  const [u,v]=metric(pslhGrid,x,z)
  for(const du of [-.51,0,.51])for(const dv of [-.51,0,.51]){
    const h=gradeAt(u+du,v+dv)
    if(h!==undefined)raw=Math.min(raw,h-.061)
  }
  return raw
}

// The scan follows the parapet at 22.22 m. Both orthophotos show
// daylight through the arches and no canopy centred on the concrete.
export function lectureTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(!lectureNear(x,z))continue
    const [u,v]=metric(pslhGrid,x,z)
    if(Math.hypot(u-8.02,v-25.03)<.12)trees.splice(i,1)
    // Camera matches of the two southerly ficus put the trunk flares
    // inside the raised beds. The overhead returns favour the walk.
    else if(x===-92.33&&z===259.31)setTrunk(trees[i],...plan(pslhGrid,28.92,10.93))
    else if(x===-103.78&&z===254.08)setTrunk(trees[i],...plan(pslhGrid,28.5,-1.37))
  }
}
