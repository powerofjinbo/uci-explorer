import type {Section} from './construction'
import {ALUMINUM,BRONZE,GLASS,LIGHT,LOUVER,SANDED} from './mesh'
import {brown,trim,shadow,module,quarter,soffit} from './ecologyOnePlan'

export type WindowSlot={x:number,w:number,h:number,y:number,deep?:number,
  door?:boolean,screen?:boolean,wide?:boolean}
const black='#393431',fascia='#c3a489',reveal='#9e7e66'
const narrowGlass='#293436'

// The units are separate punched windows. The tan concrete turns
// into each opening for 24 cm before the deep red window frames.
function opening(s:Section,p:WindowSlot,colour:string,detail:boolean,number:number){
  const {x,w,y,h,deep=.236,door,screen,wide}=p
  const z=-deep,top=y+h,a=x-w/2,b=x+w/2
  const {g,at}=s
  const mid=y+(door?2.115:.646)
  if(!detail){
    s.face(a,b,y,top,-.064,narrowGlass,door?GLASS:screen?LOUVER:GLASS)
    return
  }
  g.quad(at(a,top,0),at(a,top,z),at(b,top,z),at(b,top,0),soffit,SANDED)
  s.lid(a,b,z,.006,y,fascia,SANDED)
  for(const side of [-1,1]){
    const u=side<0?a:b
    const t=s.turn(u,0,side*quarter)
    t.face(side<0?0:z,side<0?-z:0,y,top,0,colour,SANDED)
  }
  s.face(a,b,y,top,z-.058,black)
  const sections=door?2:wide?3:1
  const col=door?'#213643':number%5===1?'#283c46':number%3===2?'#402f2a':narrowGlass
  if(screen){
    s.face(a+.054,b-.054,y+.033,top-.047,z,col,LOUVER)
    for(let j=1;j<11;j++)s.box(a+w*j/11,y+h/2,z+.036,.027,h-.073,.041,'#855743',BRONZE)
  }else{
    s.face(a+.05,b-.05,y+.033,top-.03,z,col,GLASS,sections)
    s.box(x,mid,z+.044,w,.099,.098,brown,BRONZE)
  }
  for(let j=0;j<=sections;j++){
    const u=a+.037+j*(w-.074)/sections
    s.box(u,y+h/2,z+.04,.077,h,.106,brown,BRONZE)
  }
  for(const k of [y+.038,top-.039])s.box(x,k,z+.043,w,.077,.11,brown,BRONZE)
  if(!door){
    s.box(x,y-.015,-deep*.38,w+.063,.055,deep+.062,trim,ALUMINUM)
    s.face(a-.021,b+.021,y-.074,y-.044,.014,reveal)
    if(!screen&&number%5===2){
      // Slat-backed office glazing, including a short tilted upper light.
      const count=10,dy=(h-.81)/count
      for(let i=0;i<count;i++){
        const b=top-.081-i*dy
        s.box(x,b,z+.008,w-.161,.011,.022,'#c6b796',ALUMINUM)
      }
    }
    return
  }
  s.box(x,y+.142,z+.042,w,.213,.118,'#866349',BRONZE)
  for(const dir of [-1,1]){
    const t=s.turn(x+w*.25*dir,z)
    t.box(0,y+1.023,.088,w*.445,.121,.073,brown,BRONZE)
    const u=-dir*(w*.25-.151)
    t.pipe([u,y+.807,.208],[u,y+1.314,.208],.016,'#bba177',7)
    for(const k of [.817,1.306])t.pipe([u,y+k,.072],[u,y+k,.215],.018,'#b69b70',7)
    t.box(0,y+2.168,.145,.336,.054,.086,trim)
  }
  s.box(x,y+.011,z/2,w+.062,.034,deep+.085,'#b9aa8f',ALUMINUM)
}

export function paired(centres:number[],base:number,w=1.384,transom=false){
  const slots:WindowSlot[]=[]
  for(const x of centres){
    for(const d of [-1,1])slots.push({x:x+d*(w+.323)*.5,w,
      y:base+.839,h:1.699,screen:transom&&d<0})
  }
  return slots
}

export function light(s:Section,x:number,h:number){
  const t=s.turn(x,0)
  t.box(0,h,.079,.223,.119,.136,black,ALUMINUM)
  t.box(0,h+.058,.115,.269,.032,.224,trim,ALUMINUM)
  t.box(0,h-.013,.159,.186,.06,.089,'#e9d8ba',LIGHT)
  t.box(0,h-.035,.18,.247,.012,.123,'#aba193',ALUMINUM)
}

export function panels(s:Section,len:number,y:number,top:number,colour:string,
  openings:WindowSlot[],detail:boolean,joints:number[]=[],grooves:number[]=[]){
  let start=0
  const slots=openings.filter(p=>p.x>=p.w/2+.041&&p.x<len-p.w/2-.039).sort((a,b)=>a.x-b.x)
  for(const [j,p] of slots.entries()){
    const a=p.x-p.w/2,b=p.x+p.w/2
    if(a<start||p.y<y||p.y+p.h>=top)throw Error('Ecology I opening outside panel')
    s.face(start,a,y,top,0,colour,SANDED)
    if(p.y-y>.001)s.face(a,b,y,p.y,0,colour,SANDED)
    s.face(a,b,p.y+p.h,top,0,colour,SANDED)
    opening(s,p,colour,detail,j)
    start=b
  }
  if(len-start>.001)s.face(start,len,y,top,0,colour,SANDED)
  if(!detail)return
  for(const x of joints){
    if(x<.03||x>len-.03)continue
    let a=y
    for(const p of slots){
      if(Math.abs(x-p.x)<.5*p.w+.026){
        a=p.y+p.h;break
      }
    }
    s.face(x-.009,x+.009,a,top,.003,'#876e58')
    s.face(x+.008,x+.018,a,top,.004,'#d5be9f')
  }
  for(const h of grooves){
    if(h<y+.02||h>top-.032)continue
    const spans=slots.filter(p=>p.y-.012<h&&p.y+p.h+.012>h)
    let u=0
    for(const p of [...spans,{x:len,w:0}]){
      const v=p.x-p.w/2
      if(v-u>.006){
        s.face(u,v,h-.022,h+.017,.007,shadow)
        s.box((u+v)*.5,h+.026,.012,v-u,.018,.035,colour,SANDED)
        s.face(u,v,h-.032,h-.021,.009,trim)
      }
      u=p.x+p.w/2
    }
  }
}
export const centres=(len:number,step=module,offset=module*.5)=>
  Array.from({length:Math.max(0,Math.floor((len-offset-.12)/step)+1)},(_,i)=>offset+i*step)

