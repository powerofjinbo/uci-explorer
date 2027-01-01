import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FOYER,LIGHT,SANDED,type Batch} from './mesh'
import {continuingGrid} from './surveySites'
import {cast,curtain,guard,shadow,side,soffit,steel,white} from './continuingGlass'
import {patio} from './continuingTables'
import {outside} from './continuingFacade'
import {continuingLobby} from './continuingLobby'
import {continuingRoof} from './continuingRoof'
import {continuingStairs} from './continuingStairs'
import {columns,east,fifth,fourth,inner,north,nWing,piers,south,southGate,sWing,terrace,third,west} from './continuingPlan'

function structure(s:Section,f:Section|undefined){
  for(const [u,v] of piers)s.block(u-.381,u+.381,u< -23?9.175:11.62,third-.71,v-.381,v+.381,cast,SANDED)
  // The three soffits meet only at their edges. Leave the upper
  // gallery and the corner at each open stair clear at floor three.
  for(const [a,b,z,w] of [[north,south,east,inner],[north,nWing,inner,15.217],[sWing,south,inner,west]]){
    s.block(a,b,third-.744,third,z,w,cast,SANDED)
    s.lid(b,a,z,w,third-.749,soffit)
  }
  // The public passage connects the second-floor lobby to the south
  // gate. The classroom wall is set well behind the court colonnade.
  const t=s.turn(0,southGate),g=f?.turn(0,southGate)
  for(let j=1;j<columns.length-1;j++){
    const a=Math.max(columns[j],-22.977),b=columns[j+1]
    t.face(a,b,8.62,terrace,0,shadow,SANDED)
    if(j===1||j===3||j===5||j===7){
      curtain(t,g,a,b,terrace,third-.749,j===1?4:6,{depth:1.62,splits:[17.18],doors:j===1?[1]:[2]})
    }else t.face(a,b,terrace,third-.749,0,cast,SANDED)
    t.face(a,b,third,fourth-.714,0,'#c9b090',SANDED)
    if(g)for(const x of [a+.954,b-1.31]){
      t.lid(x+.235,x-.235,.963,1.433,third-.759,white,LIGHT)
      t.lid(x+.235,x-.235,1.233,1.704,fourth-.77,white,LIGHT)
    }
  }
  t.face(28.717,south,8.58,fourth-.714,0,cast,SANDED)
  const q=s.turn(0,inner,Math.PI)
  q.face(-south,-16.559,9.8,third-.75,0,cast,SANDED)
  q.face(-south,-16.559,third,fourth-.724,0,shadow,SANDED)
  const southCourt=s.turn(16.559,0,side)
  for(const [a,b,y,h] of [[inner,.712,9.473,30.966],[13.384,west,9.473,30.966],
    [.712,13.384,9.473,terrace],[.712,13.384,third-.77,30.966]])
    southCourt.face(a,b,y,h,0,'#b59771',SANDED)
  curtain(southCourt,f?.turn(16.559,0,side),.712,13.384,terrace,third-.77,11,
    {depth:1.259,doors:[1,8],splits:[17.14]})
  s.lid(south,16.559,southGate,inner,fourth-.752,soffit,FOYER)
}

function courtGlass(s:Section,f:Section|undefined){
  const t=s.turn(0,inner),g=f?.turn(0,inner)
  s.block(north,south,fourth-.744,fourth,southGate,inner,cast,SANDED)
  s.lid(sWing,nWing,southGate,inner,fourth-.75,soffit,FOYER)
  const walls=columns.slice(2,7)
  for(let i=1;i<walls.length;i++){
    const a=walls[i-1]+.381,b=walls[i]-.381
    t.block(a-.762,a,fourth,30.966,-.677,0,steel,ALUMINUM)
    curtain(t,g,a,b,fourth,30.966,5,{depth:2.24,splits:[fifth-.459,fifth+.21],hue:'#44707e'})
    t.face(a,b,fifth-.451,fifth+.19,-.073,steel,ALUMINUM)
  }
  t.block(12.129,12.891,fourth,30.966,-.677,0,steel,ALUMINUM)
  for(const [x,a,v] of [[nWing,-side,15.217],[sWing,side,23.229]]){
    const face=s.turn(x,0,a),film=f?.turn(x,0,a)
    const sign=a<0?-1:1
    s.block(Math.min(x,x+sign*4.154),Math.max(x,x+sign*4.154),fourth-.744,fourth,inner,v,cast,SANDED)
    for(let j=0;j<2;j++){
      const b=j*7.6,w=b+7.6
      curtain(face,film,sign<0?-w:b,sign<0?-b:w,fourth,30.966,5,
        {depth:1.763,splits:[fifth-.352,fifth+.212],hue:'#496e77'})
    }
    if(sign>0)face.face(15.2,v,fourth,30.966,0,'#776c61',SANDED)
  }
  // The stairs have a view across the upper teaching gallery.
  const t3=s.turn(-21.51,0,-side)
  for(const [a,b,h] of [[-13.43,-3.015,third],[-1.06,.004,third],[-3.015,-1.06,fourth-.844]])
    t3.face(a,b,h,fourth-.679,0,'#c3af8f',SANDED)
  curtain(t3,f?.turn(-21.51,0,-side),-3.015,-1.06,third,fourth-.844,2,{depth:1.743,doors:[0]})
  for(const [u,v] of [[-17.591,12.177],[-24.548,-21.41]])
    guard(s,u,v,inner-.151,third,!!f)
}

export function continuing(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,continuingGrid),f=glass&&new Section(glass,continuingGrid)
  structure(s,f)
  outside(s,f,text)
  courtGlass(s,f)
  continuingLobby(s,f,text)
  continuingStairs(s,f)
  continuingRoof(s,!!f)
  if(f)patio(s)
}
