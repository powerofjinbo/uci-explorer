import {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,FORMED,LOUVER,SANDSTONE,type Batch} from './mesh'
import type {Inscriptions} from './craft'
import {channelLetters} from './studentLetters'
import {socialHallGrid} from './surveySites'
import {hallCrown} from './socialRoofs'
import {trenchHeight} from './socialSite'
import {capY,chalk,cream,dark,fog,grey,grout,hallU,navy,ninety,pavement,
  plusMinus,shade,white} from './socialPlan'

const front=9.097,back=7.951,sill=7.91,base=4.217,brow=10.681
const door='#51443f',jamb='#372f2c',reveal='#877e6c'
const pocket=7.867,flat=8.307,pocketY=9.613
const finish='#e3dfd4'

// Two thin fins form the V-shaped recess at each corner. The aligned
// mitres run right into the four tapered soffits above the fins.
function frame(s:Section,detail:boolean){
  const {g,at}=s
  s.block(-front,front,brow+.035,12.022,8.385,front,white,SANDSTONE)
  s.block(-front,front,brow,brow+.035,8.392,front-.009,grout)
  g.quad(at(-pocket,9.439,back),at(pocket,9.439,back),at(pocket,brow,front),at(-pocket,brow,front),
    '#d2cbbd',FORMED,2*pocket,1.692,.86,back-front)
  // Each rib hides the break between the long soffit and the shorter
  // mitred return over its own corner. The pair of returns ends at a
  // small square flat, leaving the re-entrant joint visible below.
  g.quad(at(pocket,pocketY,pocket),at(flat,pocketY,pocket),at(flat,pocketY,flat),
    at(pocket,pocketY,flat),'#d3cdc2',FORMED,flat-pocket,flat-pocket)
  g.quad(at(-flat,pocketY,flat),at(-pocket,pocketY,flat),at(-pocket,brow,front),
    at(-front,brow,front),finish,FORMED,front-pocket,1.328,.91,flat-front)
  g.quad(at(pocket,pocketY,flat),at(flat,pocketY,flat),at(front,brow,front),
    at(pocket,brow,front),finish,FORMED,front-pocket,1.328,.91,flat-front)
  for(const sign of plusMinus){
    const x=7.546*sign
    s.box(x,(base+brow+.036)/2,(7.384+front)/2,.642,brow+.036-base,front-7.384,white,SANDSTONE)
    s.box(x,10.696,front-.011,.642,.087,.026,white)
    if(!detail)continue
    s.face(x-.268,x-.258,base+.47,brow-.073,front+.003,'#cec9bd')
    s.box(x,6.378,front-.059,.652,.093,.152,'#d4cec1')
  }
  if(!detail)return
  s.box(0,11.738,front+.023,.224,.092,.062,'#9e9589',ALUMINUM)
  s.face(-.089,.092,11.697,11.759,front+.058,dark)
  for(let j=-2;j<=2;j++){
    const x=j*3.048
    s.face(x-.005,x+.005,10.767,capY-.089,front+.003,'#cdc8ba')
  }
}

function lectureDoors(s:Section,x:number,direction:number,high:boolean,text?:Inscriptions){
  // Each landing has three separate bronze leaves. On the east side
  // the sloping walk meets a metal sill that tapers to the high landing.
  const w=.937,head=high?8.506:8.236
  const level=(a:number)=>trenchHeight(hallU+a*direction)
  s.block(x-1.434,x+1.434,base,head+.057,7.664,sill-.084,jamb)
  for(let k=-1;k<=1;k++){
    const a=x+k*w,w2=w/2-.016,l=a-w2,r=a+w2
    const left=level(l),right=level(r),y=Math.max(left,right)
    s.block(l,r,y+.055,head-.012,sill-.111,sill-.042,door,AGED_BRONZE)
    const {g,at}=s
    g.quad(at(r,right+.012,sill-.038),at(r,y+.224,sill-.038),at(l,y+.224,sill-.038),
      at(l,left+.012,sill-.038),'#675a50',AGED_BRONZE)
    g.quad(at(l,left+.015,sill-.096),at(l,left+.015,sill+.071),
      at(r,right+.015,sill+.071),at(r,right+.015,sill-.096),'#a59a8a',ALUMINUM)
    if(!text)continue
    s.box(l-.016,(y+head)*.5,sill-.013,.038,head-y,.082,jamb,AGED_BRONZE)
    s.box(a,y+1.011,sill+.045,.742,.07,.061,'#988572',ALUMINUM)
    for(const b of [l+.124,r-.124])s.box(b,y+1.011,sill+.003,.038,.108,.099,'#847363',ALUMINUM)
    s.box(a,head-.141,sill-.016,.217,.086,.058,'#473c34')
    if(k===0){
      s.box(a,y+1.674,sill-.028,.175,.237,.037,navy)
      text.put(s.at(a,y+1.708,sill-.003),s.grid.angle,'100',.142,.083,chalk)
      s.face(a-.047,a+.047,y+1.603,y+1.619,sill-.005,'#c0b6a7')
    }
  }
  s.box(x,head+.002,sill-.013,2.888,.078,.132,jamb,AGED_BRONZE)
  s.block(x-1.434,x+1.434,head+.041,8.892,7.45,sill+.047,finish,SANDSTONE)
  s.box(x,head+.116,sill+.061,2.893,.109,.141,panelTone)
}
const panelTone='#d0c9bc'
function end(s:Section,sign:number,text?:Inscriptions){
  s.block(-7.45,7.45,base,9.435,7.402,7.698,cream,SANDSTONE)
  s.block(-2.038,2.038,base,8.873,7.666,8.493,white,SANDSTONE)
  for(const k of plusMinus){
    const high=k*sign===1,x=(high?5.642:5.154)*k
    lectureDoors(s,x,sign,high,text)
    const a=Math.abs(x)-1.437,b=Math.abs(x)+1.437
    for(const [u,v] of [[2.038,a],[b,7.425]])
      s.box((u+v)/2*k,(base+8.894)/2,7.775,v-u,8.894-base,.27,finish,SANDSTONE)
    if(text)s.box(k*2.016,7.021,8.472,.035,3.583,.052,'#d9d3c6')
  }
  s.block(-7.382,7.382,8.891,9.44,7.596,back,cream,FORMED)
  s.block(-2.038,2.038,8.872,9,7.908,8.496,finish)
  const {g,at}=s
  g.quad(at(2.038,9,8.496),at(2.038,9.439,back),
    at(-2.038,9.439,back),at(-2.038,9,8.496),white,FORMED)
}

function service(s:Section,text?:Inscriptions){
  const d=8.545,y=pavement,x=4.553
  // A small opening in the low wall and a folded return below the
  // soffit. The hall name is fixed to the wall below the building code.
  s.block(-7.352,7.352,base,8.804,7.386,d-.127,white,SANDSTONE)
  for(const [l,r] of [[-7.352,x-.537],[x+.537,7.352]])s.block(l,r,base,8.804,d-.137,d,finish,SANDSTONE)
  s.block(x-.539,x+.539,y+2.179,8.804,d-.136,d,finish,SANDSTONE)
  s.block(x-.539,x+.539,base,y,d-.136,d,cream)
  s.block(x-.536,x+.536,y,y+2.179,d-.133,d-.078,reveal)
  s.block(x-.501,x+.501,y+.014,y+2.142,d-.087,d-.048,'#d8d4c7',SANDSTONE)
  s.block(-7.356,7.356,8.803,8.887,d-.333,d+.024,chalk)
  s.g.quad(s.at(7.356,8.882,d+.023),s.at(7.356,9.439,back),
           s.at(-7.356,9.439,back),s.at(-7.356,8.882,d+.023),white,FORMED)
  s.block(-7.36,7.36,8.772,9.441,7.379,back,cream,SANDSTONE)
  if(!text)return
  s.box(x,y+2.2,d+.026,1.186,.062,.158,fog,ALUMINUM)
  s.box(x,y+2.152,d+.01,.094,.054,.048,dark)
  s.box(x+.369,y+.99,d-.009,.076,.231,.053,grey,ALUMINUM)
  s.box(x+.314,y+1.021,d+.039,.151,.031,.049,'#847968',ALUMINUM)
  for(const h of [.29,1.053,1.897])s.box(x-.506,y+h,d-.029,.029,.14,.041,grout)
  s.box(x+.697,y+1.011,d+.048,.156,.177,.097,shade,ALUMINUM)
  s.box(-5.014,7.121,d+.025,1.699,.632,.089,grey,LOUVER)
  for(let j=0;j<6;j++){
    const z=d+.073,h=6.843+j*.103
    s.g.quad(s.at(-4.16,h,z+.112),s.at(-4.16,h+.081,z),s.at(-5.862,h+.081,z),
      s.at(-5.862,h,z+.112),'#b6ad9b',ALUMINUM)
  }
  const ink='#3f3931',side='#56483b'
  channelLetters(s.turn(.846),'SOCIAL SCIENCE HALL',3.518,8.047,.192,d,ink,side,dark,.032,0,false,16)
  channelLetters(s.turn(2.986),'200',.426,8.586,.157,d,ink,side,dark,.026)
}

export function socialHall(g:Batch,text?:Inscriptions){
  const s=new Section(g,socialHallGrid)
  s.block(-7.404,7.404,base,9.489,-7.403,7.403,cream,SANDSTONE)
  s.block(-back,back,pocketY+.009,11.991,-back,back,cream,FORMED)
  s.block(-pocket+.014,pocket-.014,9.436,pocketY+.013,-pocket+.014,pocket-.014,cream,FORMED)
  s.curb(-front,front,-front,front,12.019,capY-.054,white,chalk,.635)
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,i*ninety)
    frame(t,!!text)
    if(i%2===0)end(t,i===0?1:-1,text)
    else service(t,text)
  }
  hallCrown(s,!!text)
}
