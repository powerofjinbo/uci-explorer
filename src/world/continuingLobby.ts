import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,FOYER,LIGHT,LOUVER,SANDED,TERRAZZO,WOOD} from './mesh'
import {outlineAt} from './surveySites'
import {cast,curtain,guard,side,soffit,steel,white} from './continuingGlass'
import {fifth,fourth,lobby,lobbyEnd,lobbyStart,low,north,terrace,third} from './continuingPlan'

const e=-13.085,z=3.007,rear=-22.977
function hall(s:Section,f:Section|undefined,text?:Inscriptions){
  // Double-height glass volume under the north wing. The longer face
  // runs obliquely across the outer colonnade, as on sheet 1.
  const yaw=Math.atan2(z-e,lobbyEnd-lobbyStart),width=Math.hypot(z-e,lobbyEnd-lobbyStart)
  const t=s.turn(lobbyStart,e,yaw),g=f?.turn(lobbyStart,e,yaw)
  const splits=[12.638,13.993,14.665,17.516],top=third-.654
  curtain(t,g,0,width,low,top,14,{inset:.01,splits,doors:[3,8],hue:'#628384'})
  curtain(s.turn(0,z),f?.turn(0,z),lobbyEnd,rear,low,top,9,{splits,inset:.01})
  curtain(s.turn(0,e,Math.PI),f?.turn(0,e,Math.PI),-rear,-lobbyStart,low,top,7,{inset:.01,splits})
  s.turn(rear,0,side).face(e,z,low,top,0,'#d6cfb9',FOYER)
  s.g.cap(outlineAt(s.grid,lobby),[],low+.008,'#c0b7a7',TERRAZZO)
  if(!g)return
  text?.put(t.at(width*.764,11.543,.031),t.grid.angle,'UCI',.375,.192,white)
  // Indications of the landing, stair and suspended linear lights
  // behind the glass, visible from both public entrance flights.
  s.block(-26.347,rear,terrace-.357,terrace,e,z,'#d5d2c3',FOYER)
  guard(s.turn(-26.347,0,side),e,z,0,terrace,true)
  for(let j=0;j<13;j++){
    const v=e+3.325+j*.315,h=terrace-(12-j)*.174
    s.block(-28.42,-26.364,h-.271,h,v,v+.315,'#a19e93',SANDED)
  }
  s.box(-25.12,10.813,-6.662,1.166,1.244,3.731,'#b78556',WOOD)
  s.box(-25.12,11.457,-6.662,1.331,.056,3.887,steel)
  for(let j=0;j<9;j++){
    const h=15.742+.414*((j*7)%4)
    s.box(-28.22+Math.sin(j*2.4),.5*(h+top),-9.21+.81*j,.079,top-h,.079,white,LIGHT)
  }
  for(const v of [-9.164,-4.624,-1.244])s.lid(-24.353,-25.174,v,v+1.331,top-.021,white,LIGHT)
}

function balcony(s:Section,f:Section|undefined){
  const face=15.217,end=-21.39
  const t=s.turn(0,face),g=f?.turn(0,face)
  const detail=!!f
  // The third-floor window stops one bay short of the upper balconies.
  curtain(t,g,north+.76,-24.812,third+.651,fourth-.744,6,{depth:2.132,inset:.22})
  t.face(north+.76,-24.812,third,third+.651,-.122,'#909d9f',ALUMINUM)
  t.face(north,north+.76,third,fourth-.744,0,cast,SANDED)
  s.turn(-24.812,0,-side).face(-face,-12.528,third,fourth-.744,0,cast,SANDED)
  s.face(-24.812,end,third,fourth-.744,12.528,'#ab8f6a',SANDED)
  guard(t,-24.812,end,-.2,third,detail)
  for(const [h,top] of [[fourth,fifth-.744],[fifth,30.966]]){
    curtain(t,g,north,end,h,top,9,{depth:2.12,inset:.315,doors:h===fourth?[6]:[]})
    s.block(north-.066,end+.011,h-.744,h,12.41,17.826,cast,SANDED)
    s.lid(end,north,15.15,17.826,h-.748,soffit)
    if(detail)for(const x of [-32.862,-27.782,-22.702])
      s.lid(x+.092,x-.092,16.363,16.547,h-.755,white,LIGHT)
    guard(s,north-.011,end,17.719,h,detail)
    for(const x of [north+.072,end-.045])guard(s.turn(x,0,side),15.145,17.718,0,h,detail)
  }
  s.block(end-.38,end+.38,third,fourth,14.455,15.217,cast,SANDED)
  // The outer return is a metal screen over a pair of half flights.
  for(const [lo,hi] of [[third,fourth],[fourth,fifth],[fifth,30.966]]){
    const a=end+.38,b=-18.344
    s.face(a,b,lo,hi,12.76,'#766951',SANDED)
    s.face(a,b,lo+.282,hi-.526,15.099,'#646057',LOUVER,1,47)
    guard(s,a,b,15.157,lo,detail)
    if(lo===third)s.block(end,-17.592,hi-.744,hi,12.513,15.217,cast,SANDED)
  }
}

export function continuingLobby(s:Section,f:Section|undefined,text?:Inscriptions){
  hall(s,f,text)
  balcony(s,f)
  s.face(lobbyStart,rear,8.142,low,e,cast,SANDED)
  s.turn(north,0,side).face(-16.028,15.217,8.32,low-.024,-.137,cast,SANDED)
  s.face(-33.821,-22.977,8.23,low,z,cast,SANDED)
  s.turn(-22.977,0,side).face(e,z,8.373,low,0,cast,SANDED)
  // Upper lobby doors beside the stairs, one flight above the lower pair.
  curtain(s.turn(-22.977,0,side),f?.turn(-22.977,0,side),3.013,7.18,terrace,third-.657,4,
    {inset:.062,depth:1.255,doors:[1],splits:[17.226]})
  if(f)for(const u of [-32.165,-27.493,-23.201]){
    for(const v of [-12.365,-6.933,-1.297,4.841,9.035,13.352])
      s.lid(u+.104,u-.104,v-.104,v+.104,third-.754,white,LIGHT)
  }
}
