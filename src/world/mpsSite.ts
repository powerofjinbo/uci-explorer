import {officeBarrier,officeLevel,underOffice} from './mpsOfficeWalk'
import {gardenBarrier,gardenLevel,underGarden} from './mpsGardenSite'
import {solarObstacle} from './mpsPvPlan'
import {approach,entryBarrier,underEntry} from './mpsAccessSite'
import {metric,mpsGrid} from './surveySites'
import {crossing,crossingLevel,crossingObstacle} from './mpsBridgeSite'
import {decks} from './mpsDeck'
import {
  aisle,athleticsDoor,bren,brenDoor,clamp,drive,highWalk,landing,levels,lip,lowWalk,
  office,onStair,polar,split,stairs,step,street,throat,track,
} from './mpsPlan'

const near=(x:number,z:number)=>x> -422&&x< -243&&z> -621&&z< -416
export function mpsLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [a,b]=metric(mpsGrid,x,z),[u,v]=polar(a,b)
  const bridge=crossingLevel(a,b,previous,ceiling)
  if(bridge!==undefined)return bridge
  const garden=gardenLevel(x,z)
  if(garden!==undefined&&garden<=ceiling)return garden
  if(a>70&&b<10){
    const walk=officeLevel(x,z)
    if(walk!==undefined&&walk<=ceiling)return walk
  }
  const entry=approach(x,z,previous,ceiling)
  if(entry!==undefined)return entry
  const target=previous??(Number.isFinite(ceiling)?ceiling:u>throat?levels[0]-split:levels[1])
  let y:number|undefined
  const offer=(h:number|undefined)=>{
    if(h!==undefined&&h<=ceiling&&(y===undefined||Math.abs(target-h)<Math.abs(target-y)))y=h
  }
  if(u<bren-.02||u>office+.02||v<track-.07||v>street+.11&&b>37.43)return
  for(const s of stairs){
    const [p,t]=onStair(s,u,v,a,b)
    if(p<0||p>s.width||t<=0||t>s.length)continue
    for(let i=0;i<4;i++)offer(step(s,i,t,p<s.width*.5))
    return y
  }
  for(const deck of decks)offer(deck.level(a,b))
  return y
}

export function mpsObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [a,b]=metric(mpsGrid,x,z),[u,v]=polar(a,b)
  if(gardenBarrier(x,z,y,r)||officeBarrier(a,b,r))return true
  if(entryBarrier(x,z,a,b,y,r))return true
  if(crossingObstacle(a,b,y,r))return true
  if(u<bren-.55-r||u>office+.55+r||v<track-r||b>37.51)return false
  if(Math.abs(v-street)<r+.335&&u>highWalk[0]-r&&u<drive[1]+r){
    if(u<highWalk[1]+r)return y>levels[2]+.38
    if(u>lowWalk[0]-r)return Math.abs(y-levels[1])>.38
  }
  if(Math.abs(u-bren)<.49+r&&v>brenDoor[0]-r&&v<brenDoor[1]+r&&Math.abs(y-levels[1])>.39)return true
  if(Math.abs(u-office)<.47+r&&v>athleticsDoor[0]-r&&v<athleticsDoor[1]+r&&Math.abs(y-levels[0]+split)>.45)return true
  if(solarObstacle(a,b,y,r))return true
  if(v>aisle-r&&v<street+r){
    if(y>6&&Math.abs(u-lip)<.139+r)return true
    if(y< -7.2&&Math.abs(u-throat)<.139+r)return true
  }
  for(const s of stairs){
    const [p,t]=onStair(s,u,v,a,b)
    if(t> -.148-r&&t<s.run+r&&p>=0&&p<=s.width&&
      (p<s.width*.5?y>landing(s,4)-.27:y<landing(s,0)+.234))return true
  }
  return false
}

export function underMps(x:number,z:number,raw:number){
  const [a,b]=metric(mpsGrid,x,z),[u,v]=polar(a,b)
  raw=underGarden(x,z,underEntry(x,z,raw))
  if(a>69&&b<11)raw=underOffice(x,z,raw)
  if(b>98&&b<107.53&&a>5.6&&a<13.71){
    const y=crossing.level(a,b)
    if(y!==undefined)return Math.min(raw,y-.104)
  }
  if(a> -8.83&&a< -.711&&b>29.342&&b<40.7)return Math.min(raw,levels[0]-.158)
  if(a> -4.32&&a<7.24&&b>27.25&&b<38.447)return Math.min(raw,levels[0]-.185)
  if(u<bren-.68||u>office+.68||v<track-.89||v>street+.866)return raw
  return Math.min(raw,levels[0]-.185-split*clamp((u-14.48)/34.06))
}
