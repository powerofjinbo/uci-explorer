import {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,FORMED,GLASS,LIGHT,LOUVER,POLISHED,SANDED,WOOD} from './mesh'
import type {XY} from './surveySites'
import {cap,ceilingLight,cement,faceOf,formed,graphite,guard,sheet,steel} from './brandywineDetail'
import {
  cheek,eastLobby,lobbyJoint,northAndEast,northFace,northLobbyA,northLobbyB,
  northWest,nwCanopy,nwJoin,shopGrade,stairToe,shopTurn,soffit,southNotch,southStep,span,streetEntries,terrace,westLanding,
} from './brandywinePlan'

// Two storeys of glass under the southeast and northeast stair windows,
// and the smaller shop below the west study room. Door pairs are set back
// inside jambs, independently of the pitch of the glass above.
function entry(s:Section,film:Section|undefined,detail:boolean,start:XY,stop:XY,y:number,top:number,door:boolean) {
  const f=faceOf(s,start,stop),g=film&&new Section(film.g,f.grid)
  const l=span(start,stop),h=y+2.248
  const left=door?(l-2.123)/2:l,right=door?l-left:l
  const framed=(a:number,b:number)=>{
    const n=Math.max(1,Math.round((b-a)/1.37))
    sheet(f,g,a,b,y+.073,top,-.078,n,'#3e585a')
    for(let j=0;j<=n;j++)f.box(a+j*(b-a)/n,(top+y)/2,-.038,.068,top-y,.165,graphite,ALUMINUM)
    for(const v of [y+.059,y+.801,h])f.box((a+b)/2,v,-.04,b-a,.082,.141,graphite,ALUMINUM)
  }
  framed(0,left)
  if(door) {
    framed(right,l)
    sheet(f,g,left,right,h,top,-.077,2)
    for(let i=0;i<=2;i++)f.box(left+(right-left)*i/2,(h+y)/2,-.232,.091,h-y,.097,graphite,ALUMINUM)
    f.box(l/2,h-.044,-.13,right-left,.112,.367,graphite,ALUMINUM)
    f.box(l/2,y+.094,-.236,right-left,.166,.091,graphite,ALUMINUM)
    for(const a of [left,right])f.box(a,(h+y)/2,-.12,.106,h-y,.241,graphite,ALUMINUM)
    sheet(f,g,left,right,y+.129,h,-.242,2)
    f.box(l/2,y-.081,-.143,right-left,.167,.416,'#c2b9a5',SANDED)
    if(detail)for(const d of [-1,1]) {
      const x=l/2+d*.148
      f.pipe([x,y+.856,-.117],[x,y+1.413,-.117],.017,steel)
      for(const v of [.89,1.38])f.pipe([x,v+y,-.117],[x,v+y,-.207],.015,steel)
    }
  }
  f.box(l/2,top-.079,-.012,l,.158,.214,graphite,ALUMINUM)
  if(!detail)return
  f.box(l/2,y-.083,-2.117,l,.164,4.228,'#b2a590',POLISHED)
  f.box(l/2,top-.029,-2.117,l,.056,4.228,'#ba936e',WOOD)
  f.face(0,l,y,top,-4.173,'#baaa8a',BUFF_BLOCK)
  for(const d of [-1,1]){
    const x=l*(.5+d*.29)
    f.box(x,y+1.034,-3.813,l*.288,2.067,.167,d===1?'#6b8979':'#354743',GLASS,2)
    f.box(x,y+.429,-2.744,l*.262,.089,.517,'#ad7950',WOOD)
    for(const k of [-1,1])f.box(x+k*l*.124,y+.206,-2.744,.092,.412,.517,'#966e4d',WOOD)
    f.box(x,top-.102,-1.478,l*.286,.073,.111,'#fff1c9',LIGHT)
  }
}
function westReturn(s:Section,film:Section|undefined,detail:boolean) {
  const [a,b,c,d,e]=shopTurn
  const front:XY[]=[nwJoin,nwCanopy,e]
  cap(s,[nwCanopy,...shopTurn],soffit,'#847f75',SANDED,true)
  for(let k=0;k<2;k++){
    const f=faceOf(s,front[k+1],front[k]),l=span(front[k],front[k+1])
    formed(f,l,soffit,terrace+.221,3,detail)
    f.block(0,l,terrace,terrace+.221,-.236,-.007,cement,FORMED)
    guard(f,[.18,-.272],[l-.18,-.272],terrace+.126,terrace+.126,detail,.824)
    if(detail)for(let j=0;j<3;j++)ceilingLight(f,l*(j+.5)/3,-.576,soffit)
  }
  formed(faceOf(s,nwJoin,northWest),span(northWest,nwJoin),9.452,terrace,2,detail,'#c3b7a3',2)
  for(const [p,q] of [[b,a],[e,d]])formed(faceOf(s,p,q),span(p,q),9.487,soffit,1,detail)
  entry(s,film,detail,c,b,shopGrade,soffit,true)
  entry(s,film,detail,d,c,shopGrade,soffit,false)
  const back=faceOf(s,northFace[2],e)
  formed(back,span(northFace[2],e),9.426,terrace,3,detail,'#b3a996',2)
}

function eastFoyer(s:Section,film:Section|undefined,detail:boolean,i:number) {
  const {from,to,y}=streetEntries[i],l=span(from,to),f=faceOf(s,from,to)
  entry(s,film,detail,from,to,y,terrace,true)
  // Upper transoms rise through the precast plinth to the overhanging bay.
  f.face(.026,l-.026,terrace,18.655,.027,'#3b5050',GLASS,5)
  f.box(l/2,19.142,.033,l,.975,.162,'#535454',ALUMINUM)
  for(let j=0;j<=5;j++)f.box(j*l/5,17.117,.092,.061,3.108,.162,graphite,ALUMINUM)
  for(const h of [terrace+.019,18.69])f.box(l/2,h,.089,l,.103,.179,graphite,ALUMINUM)
  if(detail) {
    f.box(l/2,y+2.476,.482,3.091,.107,1.083,'#5c5b55',ALUMINUM)
    for(const d of [-1,1]){
      ceilingLight(f,l/2+d*.816,.538,y+2.423)
      f.pipe([l/2+d*1.253,y+2.499,.899],[l/2+d*1.253,y+3.147,.071],.017,steel)
    }
  }
}

export function street(s:Section,film:Section|undefined,detail:boolean) {
  westReturn(s,film,detail)
  eastFoyer(s,film,detail,0)
  eastFoyer(s,film,detail,1)
  const edges:XY[]=[[westLanding,cheek],...northAndEast,[stairToe[0],18.187]]
  for(let i=1;i<edges.length;i++) {
    const a=edges[i],b=edges[i-1],l=span(a,b),e=faceOf(s,a,b)
    if(a===nwCanopy||b===nwCanopy||a===northLobbyB&&b===northLobbyA||a===southNotch&&b===eastLobby)continue
    if(a===eastLobby&&b===lobbyJoint){
      entry(s,film,detail,a,b,13.322,terrace,false)
      continue
    }
    if(a===northWest){
      e.face(0,l,14.161,terrace,0,'#beb19f',FORMED)
      entry(s,film,detail,a,b,10.673,14.161,true)
      continue
    }
    const wall=a===southStep||b===southStep||a===northFace[8]||b===northFace[8]
    formed(e,l,9.182,terrace,Math.max(1,Math.round(l/4.371)),detail,wall?'#caba9e':cement,3)
    if(!detail||l<8.48)continue
    if(a===northFace[3]||a===northFace[8]||b===southStep){
      const x=l*.44,base=b===southStep?12.722:a===northFace[8]?12.781:10.393
      e.box(x,(base+14.989)/2,.061,2.237,14.989-base,.165,graphite,ALUMINUM)
      e.face(x-.984,x+.984,base+.113,14.909,.149,'#726f67',LOUVER,2,13)
      e.box(x,15.093,.312,2.593,.113,.818,'#817e76',ALUMINUM)
      for(const d of [-1,1])ceilingLight(e,x+d*.727,.541,15.037)
    }
  }
}
