import {ecologyLink} from './ecologyLink'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ecologyGrid} from './surveySites'
import {ALUMINUM,BOND,GLASS,LOUVER,MEMBRANE,TILE_BASE,type Batch} from './mesh'
import {stairs} from './plazaStairs'
import {row,lobby,fourBay} from './plazaWindows'
import {ecologyRoof} from './ecologyRoof'
import {ecologyPortico} from './ecologyPortico'
import {highFlat,lowFlat,highCap,lowCap,bayOffset as a,mainEnd,junction,eastCourt as e,
  westFloor,eastFloor,portals,stairsWest,stairsEast,northReturn} from './ecologyPlan'
import {signs,halfSide as b,halfWidth as arm,head,moduleWidth as bay,glass,brick,turn,buff,
  soffit,putty,soldier,sill,metal,denim,graphite} from './plazaPlan'

const d=a+b,c=a-b
function insetFront(s:Section,detail:boolean){
  const w=3*bay/2
  s.box(0,head+.029,junction-.872,2*c,.097,1.74,soffit)
  s.block(-c+.027,c-.027,head+.059,highFlat-.011,b-.06,junction-.229,brick)
  s.lid(-c,c,b,junction,highFlat,'#795e54',MEMBRANE)
  s.box(0,highFlat+.142,junction-.089,2*c,.316,.186,buff)
  s.box(0,highFlat+.316,junction-.021,2*c,.067,.453,sill,ALUMINUM)
  let level=head
  for(let j=0;j<2;j++){
    const y=j===0?13.028:17.038
    s.face(-c,c,level,y,junction,buff,BOND)
    row(s,junction,-w,3,j,j===1,detail)
    level=y+(j===0?1.127:1.731)
    for(const k of signs)s.face(k<0?-c:w,k<0?-w:c,y,level,junction+.003,putty,ALUMINUM)
  }
  s.face(-c,c,level,highFlat,junction,buff,BOND)
  lobby(s,-c,c,eastFloor,head,junction-.296,detail)
  if(detail)for(const k of signs){
    const x=k*3.295
    s.ribbon(x-1.524,x+1.524,eastFloor+1.41,head-.517,junction-.27,3,glass,sill,.067,head-1.16)
  }
}

function connector(s:Section,detail:boolean){
  const r=e-b
  s.block(d-.004,r+.002,eastFloor-1.4,lowFlat-.027,-arm+.228,arm-.228,brick)
  s.lid(d,r,-arm,arm,lowFlat,'#68524a',MEMBRANE)
  for(const sign of signs){
    const t=s.turn(0,0,sign===1?0:Math.PI)
    const u=sign===1?d:-r,x=sign===1?r:-d
    t.face(u,x,eastFloor-1.6,eastFloor+1.187,arm,denim,TILE_BASE)
    t.face(u,x,eastFloor+1.187,lowCap,arm,buff,BOND)
    t.box((x+u)/2,lowFlat+.429,arm-.115,x-u,.873,.228,buff,BOND)
    t.box((x+u)/2,lowCap,arm-.129,x-u,.061,.307,sill,ALUMINUM)
    if(detail)for(let j=0;j<3;j++){
      const q=u+(x-u)*(j+.5)/3
      t.face(q-1.455,q+1.455,eastFloor+1.035,head-.406,arm+.016,graphite)
      t.ribbon(q-1.382,q+1.382,eastFloor+1.107,head-.432,arm+.048,3,glass,sill,.067,head-1.169)
      t.box(q,eastFloor+1.06,arm+.116,2.86,.102,.254,putty)
      t.face(q-.123,q+.123,11.191,11.414,arm+.012,metal,LOUVER)
    }
  }
  const t=s.turn(mainEnd,0,-turn)
  t.block(-b+.018,b-.018,lowFlat-.073,highFlat-.024,-6.11,-.292,brick)
  fourBay(t,0,highFlat,lowFlat,0,2,detail)
  t.lid(-b,b,-6.096,0,highFlat,'#725954',MEMBRANE)
  t.block(-b,b,highFlat,highCap,-.557,0,buff,BOND)
  t.box(0,highCap,-.196,2*b+.27,.068,.705,sill,ALUMINUM)
  for(const sign of signs){
    const q=s.turn(0,0,sign===1?0:Math.PI)
    const u=sign===1?d:-mainEnd,x=sign===1?mainEnd:-d
    q.face(u,x,lowFlat,highCap,b,buff,BOND)
    q.box((u+x)/2,highFlat+.546,b-.142,x-u,1.091,.258,brick)
    q.box((u+x)/2,highCap,b-.142,x-u,.068,.294,sill)
    if(detail)for(const y of [12.84,14.119,16.894,18.744])
      q.face(u,x,y,y+.184,b+.007,soldier,BOND)
  }
  if(detail){
    for(const x of [e-1.621,e+.634]){
      s.box(x,lowFlat+.473,8.723,1.828,.937,1.314,'#c9c4ba',ALUMINUM)
      s.post(x,lowFlat+.931,8.723,.501,.084,graphite,12,.523,LOUVER)
    }
  }
}

function cheek(s:Section,x:number,y:number,h:number,lo:number,hi:number,sign:number,detail:boolean){
  const t=s.turn(x,0,-sign*turn)
  const u=sign>0?-hi:lo,v=sign>0?-lo:hi
  t.face(u,v,y,h,0,buff,BOND)
  if(detail&&h>16)for(const q of [12.841,14.128,16.89,18.727]){
    if(q>y)t.face(u,v,q,q+.182,.006,soldier,BOND)
  }
}

export function ecologyII(g:Batch,text?:Inscriptions){
  const s=new Section(g,ecologyGrid),detail=!!text
  const r=e-b
  s.block(-d,d,5.26,highFlat,-b,b,buff,BOND)
  s.block(r,e+b,5.14,lowFlat,-b,b,buff,BOND)
  for(const portal of portals)ecologyPortico(s,portal,text)
  for(const sign of signs){
    const t=s.turn(0,0,sign===1?0:Math.PI)
    insetFront(t,detail)
    for(const dir of signs){
      const x=sign*dir
      const flank=x===1&&sign===-1?northReturn:c
      const right=x===1?eastFloor:westFloor
      const level=x===1?lowFlat:right-1.28
      cheek(t,dir*d,level,highCap,b,arm-3.077,dir,detail)
      cheek(t,dir*flank,right-1.42,highCap-.026,b,arm-3.077,-dir,detail)
    }
    if(sign===-1){
      const x0=-northReturn,x1=-c
      t.face(x0,x1,6.091,highFlat,junction-.011,buff,BOND)
      t.block(x0,x1,head+.04,highFlat-.039,b-.017,junction-.231,soffit)
      t.lid(x0,x1,b,junction,highFlat,'#725954',MEMBRANE)
      t.box((x0+x1)/2,highFlat+.09,junction-.104,x1-x0,.18,.203,sill)
      t.box((x0+x1)/2,highFlat+.211,junction-.024,x1-x0,.087,.483,putty,ALUMINUM)
      if(detail)for(const h of [7.93,12.036,16.102]){
        t.ribbon(x0+.091,x1-.093,h+.781,h+2.611,junction+.046,6,glass,sill,.066,h+1.931)
        t.face(x0,x1,h+.421,h+.653,junction+.021,'#6a7880',GLASS)
      }
    }
  }
  for(const sign of signs){
    const lo=sign>0?b:-arm+3.084,hi=sign>0?arm-3.084:-b
    cheek(s,e+b,eastFloor-1.15,lowCap,lo,hi,1,detail)
    const t=s.turn(0,0,sign===1?0:Math.PI)
    const u=sign>0?e+b:-e-arm+3.076,v=sign>0?e+arm-3.076:-e-b
    t.face(u,v,eastFloor-1.15,lowCap,b,buff,BOND)
    const x=sign===1?-mainEnd+3.075:d,k=sign===1?-d:mainEnd-3.075
    t.face(x,k,westFloor-1.386,highCap-.054,b,buff,BOND)
  }
  ecologyRoof(s,detail)
  connector(s,detail)
  ecologyLink(s,detail)
  stairs(s,stairsWest,detail,8,true)
  stairs(s,stairsEast,detail,4)
}
