import {humanitiesHallGrid,metric} from './surveySites'
import {paving} from './humanitiesHallGrades'
import {flights,picnic,ramp,seats,square,suspended,turnGrade} from './humanitiesHallLandscape'
import {deck,east,groundRooms,middle,north,rails,roofRooms,south,stairRise,stairs,
  terrace,upperRooms,west,type Area,type Stair} from './humanitiesHallPlan'
import {riser,steps} from './humanitiesHallStairs'
import {tables} from './humanitiesHallFurniture'

export {humanitiesHallBeds,paving} from './humanitiesHallGrades'
export {humanitiesHallWest} from './humanitiesHallLandscape'

const nearby=(x:number,z:number)=>x>=-171&&x<=-73&&z>=-222&&z<=-106
export function humanitiesHallLevel(x:number,z:number){
  if(!nearby(x,z))return
  const [u,v]=metric(humanitiesHallGrid,x,z)
  // The west joint lies exactly on a two-metre bucket boundary.
  // Remove round-off in the world to local transform at that boundary.
  return paving.level(Math.abs(u+50)<1e-8?-50:u,v)
}

// A terrain triangle spans up to sqrt(2) metres. Sample across both
// sides of every tread and retaining edge before cutting the substrate.
export function underHumanitiesHall(x:number,z:number,raw:number){
  if(!nearby(x,z))return raw
  const [u,v]=metric(humanitiesHallGrid,x,z)
  if(u< -51.6||u>46.6||v<27.2||v>85.92)return raw
  const cut=v>76&&v<81 ? .213 : .169
  let y=raw
  for(const dx of [-1.41,0,1.41])for(const dz of [-1.41,0,1.41]){
    const h=paving.level(u+dx,v+dz)
    if(h!==undefined)y=Math.min(y,h-cut)
  }
  return y
}

function tread(s:Stair,u:number,v:number){
  const d=v-s.z
  if(d<0||d>s.run+s.landing||Math.abs(u-s.x)>s.width/2)return
  if(d>=s.run)return s.base+stairRise/2
  const i=Math.floor(steps*d/s.run)
  return s.base+(u<s.x?i+1:steps*2-i)*riser
}
const insideDeck=(u:number,v:number)=>u>=deck.left-1e-6&&u<=deck.right+1e-6&&v>=deck.front-1e-6&&v<=deck.back+1e-6

// Match Krieger Hall at the bridge. With no previous elevation, return
// control to the ground plaza. Foot height selects each upper level
// independently, subject to the same collision ceiling as the bridge.
export function humanitiesHallUpper(x:number,z:number,previous?:number,ceiling?:number){
  if(previous===undefined||!nearby(x,z))return
  const [u,v]=metric(humanitiesHallGrid,x,z)
  const reachable=(h:number)=>(ceiling===undefined||h<=ceiling)&&
    Math.abs(previous-h)<=.548
  if(suspended(u,v,1e-6)&&reachable(turnGrade(v)))return turnGrade(v)
  if(!insideDeck(u,v))return
  let plate=true,roof=u>=west&&u<=east&&v>=north&&v<=south
  for(const s of stairs){
    const h=tread(s,u,v)
    if(h===undefined)continue
    if(s.base===middle)roof=false
    else plate=false
    if(reachable(h))return h
  }
  if(roof&&reachable(terrace))return terrace
  if(plate&&reachable(middle))return middle
}

function distance(x:number,z:number,[a,b,c,d]:Area){
  const dx=c-a,dz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
function intersects(x:number,z:number,r:number,[a,b,c,d]:Area){
  return x>a-r&&x<c+r&&z>b-r&&z<d+r
}
function atStair(s:Stair,x:number,z:number,y:number,r:number){
  if(y<s.base-.2||y>s.base+stairRise+.27)return
  const u=x-s.x,v=z-s.z,w=s.width/2,t=s.run+s.landing
  const pad=r+.052
  if(v< -pad||v>t+pad||Math.abs(u)>w+pad)return
  if(Math.abs(Math.abs(u)-w)<pad||v>t-pad)return true
  if(v<s.run+pad&&Math.abs(u)<r+.112)return true
  if(v<pad&&u<0&&y>s.base+stairRise-.428)return true
  const h=tread(s,x,z)
  if(h!==undefined)return Math.abs(h-y)>.234
}
const offLimits:Area[]=[
  [-23.25,29.6,-23.25,41.37],[-23.25,41.37,-29.2,41.37],
  [-4.88,29.6,-4.88,32.954],[-4.88,32.954,25.55,32.954],
  [28.345,32.954,34.699,32.954],[34.699,32.954,34.699,37.225],
  [34.699,59.802,34.699,south],[deck.left,south,34.699,south],
]
const outdoorRails=flights.flatMap(f=>[-1,1].map(dir=>{
  const c=Math.cos(f.angle),s=Math.sin(f.angle),d=dir*(f.w/2-.109)
  const a=f.x+d*c,b=f.z+d*s
  return [a,b,a-f.length*s,b+f.length*c] as Area
}))
const treeSeats=seats.map(p=>square(p,1.618))
export function humanitiesHallObstacle(x:number,z:number,y:number,r=.24){
  if(!nearby(x,z))return false
  const [u,v]=metric(humanitiesHallGrid,x,z)
  if(u< -44||u>42||v<28.8||v>80)return false
  if(v>=north-1&&v<=south+1&&u>=west-1&&u<=east+1){
    for(const s of stairs){
      const blocked=atStair(s,u,v,y,r)
      if(blocked!==undefined)return blocked
    }
    const rooms=y<middle-.82?groundRooms:y<terrace-.82?upperRooms:roofRooms
    if(rooms.some(a=>intersects(u,v,r,a)))return true
  }
  if(y>terrace-.81){
    if(u<west+r+.24||u>east-r-.24||v<north+r+.24||v>south-r-.24)return true
  }
  for(const [a,b,h] of tables)
    if(Math.abs(y-h)<.48&&Math.hypot(u-a,v-b)<r+.711)return true
  if(Math.abs(y-middle)<.48&&insideDeck(u,v)){
    if(intersects(u,v,r,[-3.698,34.197,-1.941,34.548]))return true
    return rails.some(a=>distance(u,v,a)<r+.318)
  }
  if(y>middle+.64)return false
  if(offLimits.some(a=>distance(u,v,a)<r+.124))return true
  if(suspended(u,v,r+.112)&&y<turnGrade(v)-.38){
    if(turnGrade(v)-y<2.145)return true
  }else if(ramp.some(a=>distance(u,v,a)<r+.112))return true
  if(outdoorRails.some(a=>distance(u,v,a)<r+.057))return true
  if(v>=south&&v<deck.back&&u>=deck.left&&u<=deck.right)return true
  if(treeSeats.some(p=>intersects(u,v,r,p)))return true
  return picnic.some(([a,b])=>Math.hypot(a-u,b-v)<r+.928)
}
