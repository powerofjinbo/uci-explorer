import {Section} from './construction'
import {ALUMINUM,SANDED,type Batch,type XYZ} from './mesh'
import {courtPaving} from './highBayPaving'
import {engineeringGatewayGrid,type XY} from './surveySites'
import {gatewayGrades} from './engineeringGatewaySite'
import {arch,courtEast,courtWest,east,front,left,right,rear,towers,utility} from './engineeringGatewayPlan'
import {bank,bankX,bankHeight,entryEnd,westLimit} from './engineeringGatewayForecourt'
import {landing,lip,walkLeft,walkRight,mainToe,mainLip,vestibuleBack,vestibuleStart,
  porch,rampEnd,rampStart,rampEdge,rampOuter,roadEdge,sharedX,dockEdge,dockSide} from './engineeringGatewayLevels'
import {patioLeft,patioRight} from './engineeringGatewayApron'
import {gatewayRails} from './engineeringGatewayRails'
import type {Luminaire} from './siteField'
import {plan} from './surveySites'
import {gatewayLanterns,gatewayFurnishings} from './engineeringGatewayFurnishings'

type Mark=ReturnType<typeof courtPaving>
function grade(x:number,z:number){
  const h=gatewayGrades.level(x,z)
  if(h===undefined)throw RangeError('Gateway detail outside the graded apron')
  return h
}
const pitch=1.6764

// The small square pavers in the photos sit at the actual joints, including
// the rows on the crossfall either side of the valley down the centre.
function inlay(s:Section,x:number,z:number,drain=false){
  const r=drain?.226:.143
  const corner=(i:number,j:number,raise=.009):XYZ=>{
    const u=x+r*i,v=z+r*j
    return s.at(u,grade(u,v)+raise,v)
  }
  s.g.quad(corner(-1,-1),corner(-1,1),corner(1,1),corner(1,-1),
    drain?'#665e53':'#a07460',drain?ALUMINUM:SANDED,2,2)
  if(drain){
    for(let i=-4;i<=4;i++){
      const d=i*.19
      s.g.quad(corner(d-.037,-.84,.014),corner(d-.037,.84,.014),
        corner(d+.037,.84,.014),corner(d+.037,-.84,.014),'#383937')
    }
  }else for(const [l,a] of [[0,1],[1,0]]){
    const c=(b:number,h:number)=>corner(b*l+h*a,h*l-b*a,.012)
    s.g.quad(c(-1,-.039),c(-1,.039),c(1,.039),c(1,-.039),'#b7a08c')
  }
}

function forecourt(s:Section,mark:Mark){
  const joint=(a:XY,b:XY)=>mark(a,b,.012,'#93887b')
  const toWest=(x:number)=>bank.find(([,u])=>u>x-.133)?.[0]??front
  for(let j=-11;j<=14;j++){
    const v=j*pitch
    const l=v<front?bankX(v)+.08:left+.04,r=v>=front?right-.04:v<entryEnd?walkRight-.039:courtEast-.06
    joint([l,v],[r,v])
    for(let i=-5;i<=8;i++){
      const u=arch+i*pitch
      if(u>l+.192&&u<r-.192)inlay(s,u,v,i===0&&j%8===0)
    }
  }
  for(let i=-5;i<=8;i++){
    const x=arch+i*pitch
    const z0=x>walkRight?entryEnd+.029:landing+.03
    const z1=x>left&&x<right?mainToe-.011:toWest(x)-.083
    joint([x,z0],[x,z1])
  }
  // Larger slabs on the crossing to Engineering Hall and Rockwell.
  for(let i=-14;i<=13;i++){
    const x=arch+i*2*pitch
    const z0=x< -65.165?-42.303:-33.825
    const z1=x<walkLeft?-33.919:x<walkRight?lip-.04:x<east?-25.902:utility.north-.092
    joint([x,z0],[x,z1])
  }
  for(const z of [-40.087,-36.735,-33.421,-30.069,-26.716,-23.363]){
    if(z< -33.856)joint([westLimit+.05,z],[-65.212,z])
    else if(z< -25.883)joint([walkLeft+.07,z],[sharedX-.071,z])
    else{
      joint([walkLeft+.07,z],[walkRight-.053,z])
      joint([east+.076,z],[sharedX-.071,z])
    }
  }
  const [x,z]=[-80.789,-25.29]
  s.box(x,grade(x,z)+.006,z,.721,.023,.677,'#645b50',ALUMINUM)
  for(let i=-6;i<=6;i++)s.box(x+.047*i,grade(x,z)+.019,z,.024,.01,.591,'#393b39')
  for(const v of [landing+.126,front-.268])mark([bankX(v)+.098,v],[walkRight-.05,v],.028,'#796a5c')
  for(const side of [-1,1])for(const d of [0,.132]){
    const x=arch+side*(4.42+d)
    joint([x,front+.073],[x,mainToe-.02])
    joint([x,mainLip+.024],[x,rear-.05])
  }
}

function apron(s:Section,mark:Mark){
  const joint=(a:XY,b:XY)=>mark(a,b,.013,'#988a7b')
  for(let i=-3;i<=3;i++){
    const x=arch+i*pitch
    joint([x,mainLip+.047],[x,roadEdge(x)-.095])
  }
  for(let i=0;i<23;i++){
    const v=33.703+i*pitch
    let l=v<rear?left+.022:v<vestibuleBack?courtWest+.039:patioLeft+.03
    const r=v<rear?right-.022:vestibuleStart-.023
    while(v>=roadEdge(l)-.042&&l<r)l+=.075
    if(l>=r)continue
    joint([l,v],[r,v])
    for(let j=-3;j<=3;j++){
      const x=arch+j*pitch
      if(x>l+.166&&x<r-.166&&v<roadEdge(x-.15)-.165)inlay(s,x,v)
    }
  }
  for(let i=0;i<=4;i++){
    const u=rampStart+(rampEnd-rampStart)*i/4
    joint(porch(u,rampEdge+.088),porch(u,rampOuter-.081))
  }
  for(const v of [71.19,73.143,75.096,77.049]){
    const x=-58.245-1.478*(77.877-v)
    joint([Math.max(x+.264,-62.37),v],[-56.72,v])
  }
  for(const x of [-61.252,-59.336,-57.42])joint([x,70.462],[x,x< -58.245?77.62+(x+58.245)*.666:77.78])
  for(let x=westLimit+1.44;x<patioLeft;x+=2.661)joint([x,roadEdge(x)-2.35],[x,roadEdge(x)-.046])
}

function service(mark:Mark){
  for(let v=-9.773;v<42;v+=3.81)mark([east+.047,v],[sharedX-.016,v])
  for(const x of [-40.825,-37.536])mark([x,-10.561],[x,42.081])
  for(let i=0;i<4;i++){
    const v=43.339+i*3.612
    mark([dockSide+.047,v],[-17.416,v])
    mark([east+.047,v],[dockSide-.047,v])
  }
  for(const u of [-35.4,-30,-24,-18])mark([u,42.298],[u,dockEdge-.08])
}

function copings(s:Section){
  const cap='#d1c4b0'
  for(let j=1;j<bank.length;j++){
    const [a,x]=bank[j-1],[b,u]=bank[j],n=Math.ceil(Math.hypot(x-u,a-b)/.782)
    for(let i=0;i<n;i++){
      const point=(t:number,h:number):XYZ=>{
        const p=x+(u-x)*t,q=a+(b-a)*t
        return [p,bankHeight(j-j%2,p,q)+h,q]
      }
      const [p,,q]=point(i/n,0),[r,,z]=point((i+1)/n,0)
      const edge=s.turn(p,q,Math.atan2(z-q,r-p))
      const d=Math.hypot(r-p,z-q)
      const y0=point(i/n,.103)[1],y1=point((i+1)/n,.103)[1]
      const a0=edge.at(0,y0,-.081),b0=edge.at(0,y0,.136),c0=edge.at(d,y1,.136),d0=edge.at(d,y1,-.081)
      s.g.quad(a0,b0,c0,d0,cap,SANDED)
      s.g.quad(a0,d0,edge.at(d,y1-.254,-.081),edge.at(0,y0-.254,-.081),cap,SANDED)
    }
  }
  s.block(walkRight-.048,walkRight+.184,12.679,13.287,-25.896,landing,'#c1b6a5',SANDED)
  s.block(walkRight-.059,walkRight+.194,13.287,13.344,-25.904,landing+.022,cap,SANDED)
  s.block(walkRight+.074,towers[1].x,12.457,13.282,-25.917,-25.678,'#c2b6a3',SANDED)
  s.block(walkRight+.194,towers[1].x,13.282,13.343,-25.924,-25.66,cap,SANDED)
  s.block(patioRight-.074,patioRight+.121,15.736,16.484,vestibuleBack,46.073,cap,SANDED)
  s.block(patioRight-.074,courtEast,15.571,16.521,vestibuleBack-.051,vestibuleBack+.139,cap,SANDED)
}

// At both ends of the palm walk the clipped grass stops at a hard kerb.
// The sloping west beds and the narrow strip at HORIBA carry ground cover.
function turf(u:number,v:number){
  return (v<entryEnd && u>=walkRight) || (v>=74.322 && u<east)
}

export function gatewayLights():Luminaire[]{
  return gatewayLanterns.map(([u,v])=>{
    const [x,z]=plan(engineeringGatewayGrid,u,v)
    return {x,z,y:grade(u,v)+4.44,reach:9.9,intensity:.813}
  })
}

export function engineeringGatewayCourt(g:Batch,film?:Batch){
  const s=new Section(g,engineeringGatewayGrid)
  const mark=courtPaving(s,gatewayGrades,turf),glass=film&&new Section(film,engineeringGatewayGrid)
  gatewayRails(s,glass)
  forecourt(s,mark)
  apron(s,mark)
  service(mark)
  copings(s)
  gatewayFurnishings(s,grade,glass)
}
