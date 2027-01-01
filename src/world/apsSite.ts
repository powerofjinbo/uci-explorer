import {apsGrid,metric} from './surveySites'
import {
  bridgeEdge,bridgeEnd,bridgeY,courtExit,courtExitY,east,end,floorY,lamps,levels,north,openings,rampY,
  returnLine,roofY,seam,shortStair,shortY,slope,south,stairY,stairs,start,west,
} from './apsPlan'

const near=(x:number,z:number)=>x>386&&x<551&&z>252&&z<361
const [shortWest,shortEast,low,high]=shortStair

// A visit without a previous floor starts on the nearest street approach.
// Once walking, keep the closest tread or deck below the camera ceiling.
export function apsLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [u,v]=metric(apsGrid,x,z)
  const target=previous??(Number.isFinite(ceiling)?ceiling:v< -47&&u>59?levels[2]:v< -34?levels[0]:levels[1])
  let y:number|undefined
  const offer=(h:number)=>{
    if(h<=ceiling&&(y===undefined||Math.abs(h-target)<Math.abs(y-target)))y=h
  }
  if(u>east&&u<=bridgeEnd&&v>=north&&v<=bridgeEdge){
    offer(bridgeY(u))
    return y
  }
  for(const s of stairs)if(v>=s.back&&v<=s.front&&(u-s.edge)*s.dir<=0&&(u-s.entry)*s.dir>=0){
    const t=(u-s.x)*s.dir
    if(t<=0){
      for(let i=0;i<levels.length;i++)offer(floorY(i,s))
    }else{
      const out=(v-(s.back+s.front)/2)*s.dir>0
      for(let i=0;i<levels.length-1;i++)offer(stairY(s,i,t,out))
    }
    return y
  }
  if(u<west||u>east||v<north||v>south){
    if(v>south&&v<=courtExit[2]&&u>=courtExit[0]&&u<=courtExit[1])offer(courtExitY(v))
    if(v>=north-1.7&&v<north&&((u>11.6&&u<26.2)||(u>west&&u< -46.5)))
      offer(levels[0]+(v-north)*.048)
    return y
  }
  const onShort=u>=shortWest&&u<=shortEast&&v>=low&&v<=high
  if(u>start&&u<end&&v>returnLine){
    if(v>seam){
      for(let i=0;i<6;i++)offer(slope(i,u))
      offer(onShort?shortY(v):rampY(u,v))
    }else{
      for(let i=0;i<5;i++)offer(slope(i,u,true))
      offer(onShort?shortY(v):roofY(u,v))
    }
  }else{
    for(let i=0;i<6;i++)offer(levels[i])
    offer(roofY(u,v))
  }
  return y
}

export function underAps(x:number,z:number,raw:number) {
  if(!near(x,z))return raw
  const [u,v]=metric(apsGrid,x,z)
  // Keep soil up against the outside of the retaining walls. Dropping
  // vertices at the facade would leave a trench outside the upper streets.
  if(u>west&&u<east&&v>north&&v<south){
    if(u>east-.94&&v<bridgeEdge)return Math.min(raw,20.59)
    if(v>south-.94||u>east-.94)return Math.min(raw,17.261)
    if(u<west+.81&&v> -25)return Math.min(raw,15.18)
    return Math.min(raw,13.763)
  }
  if(v>=south&&v<courtExit[2]+.52&&u>courtExit[0]-.52&&u<courtExit[1]+.52)
    return Math.min(raw,courtExitY(v)-.071)
  if(u>=east&&u<bridgeEnd&&v>north&&v<bridgeEdge)return Math.min(raw,bridgeY(u)-.093)
  if(v>=north-2.45&&v<=north&&((u>10.86&&u<26.96)||(u>west-.68&&u< -45.76)))
    return Math.min(raw,13.811)
  return raw
}

export function apsObstacle(x:number,z:number,y:number,r=.24) {
  if(!near(x,z))return false
  const [u,v]=metric(apsGrid,x,z)
  for(const {side,a,b,i} of openings){
    if(i<0||Math.abs(y-levels[i])<.5)continue
    const t=side==='east'?v:u,d=side==='east'?east-u:side==='south'?south-v:v-north
    if(t>a-r&&t<b+r&&d> -r&&d<r+.31)return true
  }
  for(const s of stairs){
    const t=(u-s.x)*s.dir
    if(t<=-r||t>Math.abs(s.turn-s.x)+r||v<s.back-r||v>s.front+r)continue
    const out=(v-(s.back+s.front)/2)*s.dir>0
    if(out?y>32.96:y<14.4)return true
  }
  if(y<17.31){
    if(u>west&&u<east&&v<south&&v>(u< -46.64?-9.1:south-1.981)-r)return true
    if(v>north&&v<south&&u<east&&u>east-1.981-r)return true
    if(v> -25&&v< -13.36+r&&u>west&&u<west+1.824+r)return true
  }
  if(y<20.3&&u<east&&u>east-1.981-r&&v>=north&&v<bridgeEdge+r)return true
  if(u>start-.15-r&&u<end+.15+r){
    const roof=y>31.65
    if(Math.abs(v-returnLine)<.15+r&&!roof)return true
    if(Math.abs(v-seam)<.15+r&&!(roof&&u>shortWest+r&&u<shortEast-r))return true
    if(roof&&v>low-r&&v<high+r&&(Math.abs(u-shortWest)<.064+r||Math.abs(u-shortEast)<.064+r))return true
    if(v>returnLine-r&&v<seam+r){
      if(Math.abs(u-start)<.15+r&&y<15.4)return true
      if(Math.abs(u-end)<.15+r&&y>29&&y<31.65)return true
    }
    if(v>seam-r&&v<south+r&&Math.abs(u-end)<.15+r&&(y<15.4||y>34.5))return true
  }
  if(y>31.65){
    for(const a of lamps)for(const b of [returnLine,seam])
      if((u-a)**2+(v-b)**2<(r+.32)**2)return true
  }
  return false
}
