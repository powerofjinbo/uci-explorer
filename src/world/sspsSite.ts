import {metric,plan,sspsGrid} from './surveySites'
import {centre,lightWell} from './sspsJoint'
import {
  apron,bearings,eastEnd,eastLip,eastWalk,lower,spanEdge,spanHalf,spanTail,supports,underEast,underPereira,underStanford,
  upper,westWalk,
} from './sspsCourt'
import {
  back,e,east,firstStep,flightX,floorY,footY,footZ,front,gateLeft,gateRight,gateZ,joint,left,level,mix,mouth,
  north,onSlope,rampEnd,rampStart,right,slope,spanX,stairCoords,tread,turns,w,west,type Wing,
} from './sspsPlan'

// Arrivals on foot face the lift bridge from the Pereira sidewalk.
export const sspsArrival=plan(sspsGrid,spanX(spanTail),44.49)
const near=(x:number,z:number)=>x>405&&x<578&&z> -231&&z< -118
function within(q:Wing,u:number,v:number,pad=0){
  if(u<west||u>east||v>q.south+pad||v<north-pad)return false
  if(v< -20.69-pad&&(u< -64.15-pad||u>66.72+pad))return false
  return u>=-68.27||v<=24.82+pad
}

export function sspsLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [a,b]=metric(sspsGrid,x,z),q=joint(a,b)
  const target=previous??(Number.isFinite(ceiling)?ceiling:b>18&&Math.abs(a)<27?level[2]:a>30?level[1]:level[0])
  let y:number|undefined
  const offer=(h:number|undefined)=>{
    if(h!==undefined&&h<=ceiling&&(y===undefined||Math.abs(h-target)<Math.abs(y-target)))y=h
  }
  if(b>27&&b<47&&a> -26&&a<12){
    const path=lower.level(a,b)
    // A walker can step onto the grassy shoulders in the underpass.
    // Use the cut terrain there instead of snapping up to the road.
    if(path===undefined&&target<5.96&&b>supports[0][0]&&b<supports[1][1]&&
      (a>left-1.11&&a<right+1.11||Math.abs(a-spanX(b))<spanHalf+.91))return null
    offer(upper.level(a,b))
    offer(path)
    if(y!==undefined)return y
  }
  if(!q){
    if(b>=-21&&b<=mouth)for(const field of centre)offer(field.level(a,b))
    return y
  }
  const [u,v]=q.local(a,b)
  if(!within(q,u,v)){
    if(u<west)offer(apron.level(u,v))
    if(u< -68.26)offer(westWalk.level(u,v))
    if(u>east)offer(eastWalk.level(u,v))
    return y
  }
  const s=turns[q===w?0:1]
  const [p,t]=stairCoords(s,u,v)
  if(t>0&&p>=0&&p<=s.width){
    const out=p<s.width/2
    for(let i=0;i<6;i++)offer(tread(s,i,t,out))
    return y
  }
  if(onSlope(u,v))for(let i=0;i<6;i++)offer(slope(q,i,u))
  else for(let i=0;i<7;i++)offer(floorY(q,i,u,v))
  return y
}

// The west kiosk belongs to L1. The road and walkway in the south wall
// open only on L3. Do not block the path through their abutments below.
export function sspsObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [a,b]=metric(sspsGrid,x,z)
  if(a> -26&&a<13&&b>27){
    if(a>gateLeft-r&&a<gateRight+r&&Math.abs(b-gateZ(a))<.31+r&&Math.abs(y-level[1])>.38)return true
    if(y<5.96&&b>supports[0][0]-r&&b<supports[1][1]+r){
      for(const {a:u,b:v,north:x} of bearings){
        if(a>u-r&&a<v+r&&b>supports[1][0]-r)return true
        if(a>x-r&&a<x+v-u+r&&b<supports[0][1]+r)return true
      }
    }
    if(y>5.96){
      if(b>31.96-r&&b<37.65+r&&Math.abs(a-(1.54+.081*(b-32)))<.379+r)return true
      if(b<mouth+.4&&b>mouth-.5&&a>left-r&&a<right+r&&Math.abs(y-7.36)>.64)return true
      if(b>mouth-.44&&b<39.95&&(Math.abs(a-left)<.195+r||Math.abs(a-right)<.195+r))return true
      if(b<spanTail&&b>28.82&&Math.abs(Math.abs(a-spanX(Math.max(b,mouth)))-spanHalf)<.113+r)return true
      if(b>=spanTail-r&&b<=45.52&&Math.abs(a-spanEdge)<.139+r)return true
      if(b>spanTail-.165-r&&b<spanTail+.16+r&&a>flightX+1.06-r&&a<spanX(spanTail)-spanHalf+r)return true
    }
    if(b>firstStep-.38-r&&b<spanTail&&Math.abs(Math.abs(a-flightX)-1.06)<.102+r)return true
  }
  const q=joint(a,b)
  if(!q){
    if(Math.abs(b-mouth)<r+.3&&a>left-r&&a<right+r&&y<6.88)return true
    if(y>10&&b>24.96-r&&b<mouth+r&&a>left-r&&a<right+r)return true
    if(y>20&&Math.abs(Math.abs(a-1.285)-4.795)<.224+r&&
      [-19.83,back,front,23.75].some(v=>Math.abs(v-b)<.224+r))return true
    if(y>20&&b>back-r&&b<lightWell+r&&a>left-r&&a<right+r)return true
    return false
  }
  const [u,v]=q.local(a,b)
  if(u>rampStart-.3-r&&u<rampEnd+.3+r&&v>back-r&&v<front+r){
    if(Math.abs(u-rampStart)<.158+r&&y>20)return true
    if(Math.abs(u-rampEnd)<.158+r&&y<3)return true
    if(q===w&&Math.abs(u-q.seam)<.15+r&&y<3)return true
    if(q===e&&Math.abs(u-q.seam)<.15+r&&y>20)return true
  }
  if(q===w){
    if(v> -6.69-r&&v<16.18+r&&Math.abs(u-west)<.34+r&&y>2.04)return true
    if(v>w.south-.45-r&&v<w.south+.32+r&&u> -11.76-r&&u< -8.93+r&&Math.abs(y-7.54)>.6)return true
    if(v>24.79&&v<29.94&&u> -70.55&&u< -68.26){
      if(v>26.49&&u< -70.42+r||v>29.81-r)return true
    }
  }else{
    if(v>23.07-r&&v<27.55+r&&Math.abs(u-east)<.25+r&&Math.abs(y-6.2)>.33)return true
    if(u>east-.24&&u<eastEnd+.12&&v>23&&v<27.55&&(v<eastLip[0]+r||v>eastLip[1]-r))return true
  }
  if(y<3.1&&u>east-1.41-r&&v> -20.69&&v<23.07)return true
  const s=turns[q===w?0:1],[p,t]=stairCoords(s,u,v)
  if(t> -r&&t<s.run+r&&p>=0&&p<=s.width&&(p<s.width/2?y>20.86:y<1.44))return true
  if(q===w&&t>s.run-r&&t<s.depth&&Math.abs(p)<.14+r&&Math.abs(y-2.846)>.41)return true
  return false
}

export function underSsps(x:number,z:number,raw:number){
  if(!near(x,z))return raw
  const [a,b]=metric(sspsGrid,x,z),q=joint(a,b)
  if(a< -63)raw=underStanford(x,z,raw)
  else if(a>63)raw=underEast(x,z,raw)
  else if(b>27&&b<48&&a> -28&&a<14){
    raw=underPereira(x,z,raw)
    // The grade model blends the curb into the bank. The entire space
    // between the vehicle abutments is below that bank, including the
    // two shoulders either side of the narrower paved path.
    if(a>left-1.11&&a<right+1.11&&b>33.13&&b<40.61){
      const edge=Math.max(0,Math.abs(b-footZ(a))-1.41)
      raw=Math.min(raw,footY(a)-.143+.084*edge)
    }
    if(a>gateLeft-.94&&a<gateRight+.94&&b>28.85&&b<36.79){
      const t=mix(b,gateZ(a),footZ(a)-1.06)
      raw=Math.min(raw,level[1]+(footY(a)-level[1])*t-.158)
    }
  }
  // Include the outer support posts of the terrain triangles meeting
  // the inside face of the first-floor guard, especially along MPAA.
  if(!q)return b>=-21.84&&b<mouth+.88?Math.min(raw,1.032):raw
  const [u,v]=q.local(a,b)
  if(!within(q,u,v,.94))return raw
  // Retain the street soil on the outside of the east foundation. The
  // ground floor is one storey below the east sidewalk and MPAA.
  if(u>east-.078)return Math.min(raw,4.417)
  return Math.min(raw,1.032)
}
