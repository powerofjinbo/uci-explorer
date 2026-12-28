import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {gatewayGrid,lowDeck} from './gatewayRampPlan'
import {metric} from './surveySites'
import {langsonEntries} from './libraryPlan'

// UCI's lower plaza plan labels this the Library Cart Path. It passes
// below the two entrance stairs, rises through a narrow cut and turns
// back to the upper plaza. The open slot is visible in the 2026 ortho.
export const lane={begin:175.8,near:16.158,far:17.826,start:206.93,high:232.61,end:234.46}
const {begin,near,far,start,high,end}=lane
export const outer=14.793
const plaza=227.5,margin=8.009
export const carts=new CourtGrade()
// A distinct plane fitted to the open part of the ramp. The precise
// level hidden under each flight is interpolated from the two ends.
const road=profile([[begin,1.76],[180.32,1.811],[185.7,1.822],[190,1.847],[197,1.891],
 [203,1.948],[start,1.979],[high,4.061],[end,4.127]])
export function laneY(u:number){return road(u)}
const stations=[begin,180.32,185.7,190,197,203,start,209.12,211.5,215.8,219,223.2,plaza,230.14,high,end]
carts.pad(stations,[near,far],laneY,'walk',0)
carts.pad(stations.filter(x=>x<=start||x===209.12),[far,19.143,20.754],
  (u,v)=>laneY(u)+.017*(v-far),'walk',0)
const flat=[plaza,229.45,231.85,high,end]
const crown=profile([[plaza,4.3],[229.45,4.284],[231.85,4.207],[high,4.161],[end,4.189]])
const inside=profile([[plaza,4.3],[229.45,4.252],[231.85,4.119],[high,laneY(high)],[end,laneY(end)]])
carts.pad(flat,[outer,near],(u,v)=>v===outer?crown(u):inside(u),'stone',0)
const bed=profile([[plaza,4.418],[229.45,4.449],[231.85,4.519],[high,4.505],[end,4.495]])
carts.pad(flat,[margin,10.33,12.49,outer],(u,v)=>bed(u)-.062*Math.max(0,10.36-v),'earth',0)
const row=[margin,10,12.9,outer,near,far,19.64,22.34,24.5]
const bedEnd=profile([[margin,4.21],[10,4.336],[12.9,4.467],[outer,4.467],[near,4.5],[far,4.36],[19.64,4.233],[22.34,4.163],[24.5,4.123]])
const ridge=profile([[margin,2.912],[10,3.55],[12.9,4.067],[outer,4.4],[near,4.401],[far,4.35],[19.64,4.326],[22.34,4.33],[24.5,4.347]])
const edge=profile([[margin,2.887],[10,3.119],[12.9,3.513],[outer,3.71],[near,3.73],[far,3.715],[19.64,3.789],[22.34,3.66],[24.5,3.62]])
const apron=profile([[margin,2.847],[10,2.71],[12.9,2.666],[outer,2.627],[near,2.61],[far,2.597],[19.64,2.565],[22.34,2.597],[24.5,2.566]])
export const kerb=241.87
// The bank to the east separates the upper path from the flagstone
// approach. The transverse height changes by 1.8 m in under eight metres.
carts.pad([end,236.72,239.1,kerb],row,(u,v)=>u===end?bedEnd(v):u===236.72?ridge(v):
  u===239.1?edge(v):apron(v)+.076,'earth',0)
carts.pad([kerb,244.52,248.43,253.4],row,(u,v)=>{
  if(v===margin)return lowDeck(u)
  if(u===253.4)return lowDeck(u)
  return u===248.43?.62*apron(v)+.38*lowDeck(u):apron(v)
},'road',0)

const ground=courtSurface(carts,gatewayGrid,263)
const nearLane=(x:number,z:number)=>x>113&&x<176&&z> -200&&z< -121
export const cartUnder=(x:number,z:number,raw:number)=>nearLane(x,z)?ground.under(x,z,raw):raw
export function cartLevel(x:number,z:number,previous?:number){
  if(!nearLane(x,z))return
  const [u,v]=metric(gatewayGrid,x,z)
  if(u<begin||u>253.401||v<margin-.001||v>24.501)return
  if(previous===undefined||previous>3.41){
    if(v>=near&&langsonEntries.some(e=>Math.abs(u-e.u)<=e.width*.5+.218&&v<e.landing))return
  }
  return carts.level(u,v)
}
export function cartObstacle(x:number,z:number,y:number,r:number){
  if(!nearLane(x,z)||y>=5.654)return false
  const [u,v]=metric(gatewayGrid,x,z)
  if(u>180.32-r&&u<high+r&&Math.abs(v-near)<r+.067){
    if(y>3.37&&langsonEntries.some(e=>Math.abs(u-e.u)<e.width*.5+.2))return false
    return true
  }
  if(u>=209.12-r&&u<end+r&&Math.abs(v-far)<r+.072)return true
  if(v>margin-r&&v<outer+r&&u>=plaza-r&&u<=end)return true
  return v>=margin-r&&v<24.5&&u>end-r-.069&&u<kerb+r
}
