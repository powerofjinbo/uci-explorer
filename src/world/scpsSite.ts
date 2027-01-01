import {approachLevel,island} from './scpsApron'
import {metric,scpsGrid} from './surveySites'
import {
  approachY,east,eastApron,edge,edgeDistance,end,entrances,flatY,forecourt,front,back,innerWest,
  landing,levels,lift,lipBack,maxFloor,north,onMain,onPlaza,onSlope,pavingV,seam,slope,south,spine,stairBack,
  stairFront,stairY,start,turn,upperWest,westPortal,
} from './scpsPlan'

const near=(x:number,z:number)=>x>11&&x<144&&z> -528&&z< -390

export function scpsLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [u,v]=metric(scpsGrid,x,z)
  const target=previous??(Number.isFinite(ceiling)?ceiling:u< -17?levels[0]:levels[1])
  let y:number|undefined
  const offer=(h:number)=>{
    if(h<=ceiling&&(y===undefined||Math.abs(h-target)<Math.abs(y-target)))y=h
  }
  if(v>south){
    if(v<=stairFront&&u>=lift[1]&&u<=landing){
      for(let i=1;i<=4;i++)offer(levels[i])
    }else if(v>=stairBack&&v<=stairFront&&u>landing&&u<=edge){
      for(let i=1;i<4;i++)offer(stairY(i,u,v<spine))
    }else if(onPlaza(u,v))offer(island.level(u,v)??forecourt(u,v))
    else{
      const apron=approachLevel(u,v)
      if(apron!==undefined)offer(apron)
    }
    return y
  }
  if(u>east&&u<=57.13&&v>=-24.32&&v<=-12.55){
    offer(eastApron(u))
    return y
  }
  if(!onMain(u,v))return approachLevel(u,v)
  if(onSlope(u,v)){
    for(let i=0;i<4;i++)offer(slope(i,u,v))
  }else{
    const n=maxFloor(u,v)
    offer(westPortal(u,v)?approachY(v):levels[0])
    for(let i=1;i<=n;i++)offer(flatY(i,u,v))
  }
  return y
}

// The high fill along Pereira and the theatre lot stops at the inside of
// the retaining wall. Keep the last terrain triangles inside its thickness.
export function underScps(x:number,z:number,raw:number){
  if(!near(x,z))return raw
  const [u,v]=metric(scpsGrid,x,z)
  const d=edgeDistance(u,v)
  if(d>0){
    if(westPortal(u,v))return Math.min(raw,d<.807?approachY(v)-.139:levels[0]-.196)
    // Keep the final metre of terrain against the outer face. The next
    // vertices drop through the solid retaining wall, not the sidewalk.
    if(d<.969)return Math.min(raw,levels[1]-.112)
    return Math.min(raw,levels[0]-.205)
  }
  const apron=approachLevel(u,v)
  if(apron!==undefined){
    const cut=u<0?.057:u>38.92&&v>37.55&&v<39.28?.196:.103
    return Math.min(raw,apron-cut)
  }
  if(u>28.54&&u<36.48&&v>36.29&&v<40.89){
    const distance=v-lipBack(Math.max(29,Math.min(u,35.42)))
    return Math.min(raw,levels[1]-.116+.451*Math.max(-.54,distance))
  }
  if(u>36.46&&u<38.46&&v>36.38&&v<39.31)return Math.min(raw,levels[1]-.158)
  if(u>24.9&&u<27.98&&v>37.05&&v<38.46)return Math.min(raw,forecourt(u,v)-.143)
  if(onPlaza(u,v))return Math.min(raw,forecourt(u,v)-(u<9.16?.069:.136))
  if(u>east-.05&&u<57.14&&v> -24.32&&v< -12.55)return Math.min(raw,eastApron(u)-.087)
  return raw
}

export function scpsObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [u,v]=metric(scpsGrid,x,z)
  if(y< -6.55){
    const d=edgeDistance(u,v)
    if(d>=0&&d<1.93+r&&(!westPortal(u,v)||u< -37.68+r||u> -34.77-r))return true
  }
  for(const {side,a,b,i} of entrances){
    const open=i<0?y>levels[1]-.39:Math.abs(y-levels[i])<(i===0?.76:.45)
    if(open)continue
    const t=side==='east'?v:u,d=side==='east'?east-u:side==='south'?south-v:v-north
    if(t>a-r&&t<b+r&&d> -r&&d<r+.28)return true
  }
  if(v<seam+r&&v>north-r){
    if(Math.abs(u-start)<r+.15&&y< -7)return true
    if(Math.abs(u-end)<r+.15&&y>2.65)return true
  }
  if(y>2.8&&Math.abs(u-upperWest)<.245+r&&v>=north-r&&v<=south+r)return true
  if(y>-.055&&y<2.75&&v>back-r&&v<front+r&&u>=innerWest-r&&(
    Math.abs(u-innerWest)<r+.245||
    u<upperWest+r&&(Math.abs(v-back)<r+.245||Math.abs(v-front)<r+.245)
  ))return true
  if(v>=south-r&&v<=stairFront+r){
    if(y>levels[1]+.47){
      if(u>lift[1]-.12-r&&u<lift[1]+.12+r)return true
      if(y>3.14&&u>lift[1]-r&&u<lift[1]+.343+r&&Math.abs(v-spine)<.264+r)return true
      if(Math.abs(v-stairFront)<r+.11&&u>lift[1]-r&&u<landing+r)return true
      if(v<stairBack+r&&Math.abs(u-landing)<r+.11)return true
    }
    if(v>stairBack-r&&Math.abs(u-landing)<r+.11&&
      (v>spine?y<levels[1]+.48:y>levels[4]-.48))return true
    if(u>turn-r&&u<edge+r&&v>stairBack-r&&v<=stairFront+r&&y<levels[1]+.4)return true
    if(u>landing-r&&u<edge+r&&v>stairFront&&v<pavingV&&y> -4.7)return true
  }
  return false
}
