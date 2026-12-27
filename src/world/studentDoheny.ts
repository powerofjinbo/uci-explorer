import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,CHECK_TILE,GLASS,GLAZED_BRICK,HALL_GLASS,PLINTH_BLOCK,SANDED} from './mesh'
import {check,cream,fins,graphite,ink,pale,quarters,seal,sconce,parapetBand} from './studentDetails'
import {shopfront} from './studentStorefront'
import {channelLetters} from './studentLetters'
import {dohenyY as floor,dohenyBays} from './studentDohenyPlan'

const brick='#deb276',clay='#744738',plinth='#c0af96',bronze='#473933'
const lintel=-2.327,sill=-1.429,windowTop=2.983
const plaster='#dfaa6c',head=4.067
const offset=26.337
const struts=[-25.87,-22.12,-19.291,-12.561,-11.163,-4.433,-3.034,3.696,7.796,11.98]

// Each meeting-room bay has a pair of taller doors at its centre,
// with a continuous upper light. The opening is cut all the way back
// to the glazing so the piers shade the metalwork in the afternoon.
function opening(f:Section,x:number,detail:boolean){
  const a=x-3.274,b=x+3.274
  shopfront(f,a,b,floor,lintel,-.275,6,detail,2,'#4365a4',2.317,HALL_GLASS)
  f.lid(a,b,-.386,.064,floor+.014,'#bfb8a9',SANDED)
  if(!detail)return
  check(f,a,b,lintel)
  for(const [u,sign] of [[a,-1],[b,1]]){
    const q=u+sign*.312
    f.face(q-.1524,q+.1524,lintel-2.4384,lintel+.9144,.014,cream,CHECK_TILE,2,22)
    sconce(f,q,lintel-1.055,.026)
    f.box(u+sign*.029,lintel-2.133,-.126,.062,4.266,.267,brick,BUFF_BLOCK)
  }
  f.box(x,lintel+.023,-.119,b-a,.047,.271,seal,ALUMINUM)
  const u=x+3.876
  f.box(u,floor+.494,.018,.133,.188,.043,graphite,ALUMINUM)
  for(const k of [-.036,.036])f.box(u,floor+.494+k,.043,.056,.054,.016,pale)
  quarters(f,x+3.327,-1.611)
}

// The three shallow oriels stand proud of the brick. Two horizontal
// breaks separate the apron, opaque blue-grey spandrel and clear panes.
function oriel(f:Section,x:number,detail:boolean){
  const a=x-2.53,b=x+2.53,d=.358
  const skirt=-.939,light=.324
  f.block(a,b,sill,skirt,-.038,d,'#ded3c1',SANDED)
  for(const u of [a+.051,b-.051])f.box(u,(skirt+windowTop)/2,.16,.102,windowTop-skirt,.397,plaster,SANDED)
  if(!detail){
    f.face(a,b,skirt,windowTop,d,'#334f66',GLASS,4,2)
    return
  }
  f.box(x,sill+.231,d,b-a,.018,.014,'#887d72')
  f.block(a+.086,b-.086,skirt,light,.168,d-.042,'#657e8c',ALUMINUM)
  f.ribbon(a+.107,b-.107,light,windowTop,d-.105,4,'#37505f','#9a9da1',.066,2.238)
  for(let j=0;j<=4;j++){
    const u=a+.107+(b-a-.214)*j/4
    f.box(u,(light+windowTop)*.5,d+.021,.038,windowTop-light,.024,ink,ALUMINUM)
    f.box(u,(skirt+light)/2,d-.036,.021,light-skirt,.018,'#526474',ALUMINUM)
  }
  for(const y of [skirt,light,windowTop])f.box(x,y,d-.009,b-a-.11,.065,.115,pale,ALUMINUM)
}

function plinthWall(e:Section,a:number,b:number,y:number,top:number,detail:boolean){
  const split=floor+.807
  e.block(a,b,y,split,-.364,0,plinth,PLINTH_BLOCK)
  e.block(a,b,split,top,-.364,0,brick,BUFF_BLOCK)
  if(!detail)return
  for(const h of [split+.049,split+1.065])
    e.box((a+b)*.5,h,.006,b-a,.096,.017,clay,GLAZED_BRICK)
}

export function dohenyFacade(e:Section,i:number,w:number,detail:boolean){
  const main=i===1,corner=i===2
  const legs=main?struts.map(x=>x+offset):corner?[.742,w/2,w-.754]:[.418,w-.312]
  e.block(0,w,.147,head,-.396,0,plaster,SANDED)
  e.box(w/2,head+.026,-.102,w+.046,.058,.296,'#786352',ALUMINUM)
  fins(e,w,3.368,legs,detail,1.027)
  if(!main){
    plinthWall(e,0,w,corner?-7.983:floor-.442,.147,detail)
    if(!detail)return
    parapetBand(e,w,.164)
    if(corner){
      channelLetters(e.turn(w/2,0),'STUDENT CENTER',3.84,.895,.283,.014,bronze,ink,ink,.057)
      e.face(w-.762,w-.457,-4.776,-1.118,.014,cream,CHECK_TILE,2,24)
    }
    return
  }

  const f=e.turn(offset,0)
  f.block(-offset,w-offset,lintel,.147,-.359,0,brick,BUFF_BLOCK)
  let prev=-offset
  for(const x of dohenyBays){
    plinthWall(f,prev,x-3.274,floor-.531,lintel,detail)
    opening(f,x,detail)
    oriel(f,x,detail)
    prev=x+3.274
  }
  plinthWall(f,prev,w-offset,floor-.531,lintel,detail)
  if(!detail)return
  channelLetters(f.turn(-23.659,0),'113',.521,.941,.226,.014,bronze,ink,ink,.043)
  for(const x of [-25.821,11.675])f.face(x-.1524,x+.1524,-4.776,-1.118,.014,cream,CHECK_TILE,2,24)
  // A small downward-facing fixture projects above the middle bay.
  f.box(-5.14,-1.884,.047,.154,.211,.116,pale,ALUMINUM)
  f.box(-5.14,-1.884,.246,.076,.094,.356,pale,ALUMINUM)
  f.post(-5.14,-1.963,.379,.088,.132,'#d3c5aa',10,.123,ALUMINUM)
  f.post(-5.14,-2.039,.379,.041,.084,graphite,9,.078,GLASS)
}
