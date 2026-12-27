import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,CHECK_TILE,GLASS,LIGHT,SANDED, shade} from './mesh'

export const straw='#dcaf7b',sunbleach='#e3bb86',golden='#ce9556',honey='#d9a065'
export const baseboard='#b69875',capstone='#cbaa83',joint='#926a4c'
export const ink='#252a36',graphite='#3c414a',bronze='#56483f'
export const glass='#2a3b49',greyGlass='#3a4b56',pale='#bfc2c1',cream='#e7c49d'
export const blue='#203365',tile='#edb34a',seal='#52443f',paint='#78584c'
export const panel=.1524

export function check(s:Section,a:number,b:number,y:number,v=0,rows=2){
  const n=Math.max(1,Math.round((b-a)/panel))
  s.face(a,b,y,y+panel*rows,v+.011,tile,CHECK_TILE,n,rows)
}

// These are the paired blue corner tiles set into the masonry. They
// continue above the two rows of tall windows facing the west lawn.
export function quarters(s:Section,x:number,y:number,v=0){
  s.face(x-.153,x+.153,y-.153,y+.153,v+.011,cream,CHECK_TILE,2,2)
}

export function sconce(s:Section,u:number,y:number,v=0){
  s.box(u,y,v+.037,.203,.582,.073,graphite,ALUMINUM)
  s.box(u,y,v+.115,.125,.436,.084,'#ebdbc1',LIGHT)
  for(const k of [-1,0,1])s.box(u,y+k*.236,v+.108,.186,k===0?.022:.05,.153,ink,ALUMINUM)
}

export function reveal(s:Section,a:number,b:number,y:number,t:number,d:number,c=capstone){
  const p=s.at
  for(const [x,f,g] of [[a,-d,0],[b,0,-d]]){
    s.g.quad(p(x,y,f),p(x,t,f),p(x,t,g),p(x,y,g),c,BUFF_BLOCK,d,t-y)
  }
  s.lid(a,b,-d,.002,y,c,SANDED)
  s.g.quad(p(a,t,-d),p(b,t,-d),p(b,t,0),p(a,t,0),shade(c,.78),BUFF_BLOCK,b-a,d)
}

export type Light={x:number,w:number}
// Build the spandrels and piers around real openings. The west and ring
// elevations share a floor line but use different depths and coursing.
export function windows(s:Section,w:number,base:number,head:number,lights:Light[],sill:number,
                        top:number,detail:boolean,square=false,c=straw,finish=BUFF_BLOCK){
  const d=square?.183:.249
  const frame=square?pale:'#655d63'
  const fill=(a:number,b:number,y:number,t:number)=>{
    if(t-y>.001&&b-a>.001)s.face(a,b,y,t,0,c,finish,b-a,t-y)
  }
  fill(0,w,base,sill)
  fill(0,w,top,head)
  let edge=0
  for(const {x,w:size} of lights){
    const a=x-size/2,b=x+size/2,h=top-sill
    fill(edge,a,sill,top)
    edge=b
    if(detail)reveal(s,a,b,sill,top,d,c)
    s.face(a,b,sill,top,detail?-d:0,glass,GLASS)
    if(!detail)continue
    const y=(top+sill)/2,Z=-d+.034
    for(const u of [a+.034,b-.034])s.box(u,y,Z,.068,h,.082,frame,ALUMINUM)
    for(const q of [sill+.035,top-.035])s.box(x,q,Z,size-.124,.07,.082,frame,ALUMINUM)
    if(square){
      for(const u of [a-.034,b+.034])s.box(u,y,.016,.068,h+.087,.064,cream,SANDED)
      for(const q of [sill-.032,top+.032])s.box(x,q,.017,size,.064,.067,cream,SANDED)
    }else{
      s.box(x,y,Z+.012,.047,h-.102,.091,pale,ALUMINUM)
      s.box(x,top-.453,Z+.013,size-.103,.047,.091,pale,ALUMINUM)
      s.box(x,sill-.031,-.081,size+.08,.062,.308,capstone,SANDED)
      quarters(s,a-.34,top-.109)
    }
  }
  fill(edge,w,sill,top)
}

// An open four-blade sunshade around the top storey. Keeping distinct
// blades is important for the striped shadow on the recessed windows.
export function fins(s:Section,w:number,y:number,supports:number[],detail:boolean,out=.925){
  s.box(w/2,y+.089,.067,w,.178,.181,graphite,ALUMINUM)
  s.box(w/2,y+.015,out,w,.082,.086,ink,ALUMINUM)
  if(!detail)return
  for(let j=1;j<=4;j++){
    const v=out*(j-.189)/4.53
    s.box(w/2,y+.045,v,w,.044,.096,graphite,ALUMINUM)
  }
  for(const u of supports){
    s.box(u,y-.362,.097,.093,.873,.192,ink,ALUMINUM)
    s.box(u,y-.064,out*.496,.106,.131,out+.106,ink,ALUMINUM)
    s.pipe([u,y-.679,.121],[u,y-.109,.74*out],.046,graphite,5)
  }
}

export function parapetBand(s:Section,w:number,y:number){
  s.box(w*.5,y,.012,w,.069,.073,capstone,BUFF_BLOCK)
  s.box(w*.5,y-.044,.006,w,.016,.026,joint)
}

export function steelRail(s:Section,w:number,y:number,v=0,detail=true,h=1.087){
  const n=Math.max(1,Math.ceil(w/1.402))
  s.box(w/2,y+h,v,w+.045,.062,.069,graphite,ALUMINUM)
  s.box(w/2,y+.089,v,w,.041,.041,ink,ALUMINUM)
  for(let k=0;k<=n;k++)s.box(w*k/n,y+.5*h,v,.056,h,.055,graphite,ALUMINUM)
  if(!detail)return
  const m=Math.max(2,Math.round(w/(.12*n)))
  for(let j=0;j<n;j++)for(let k=1;k<m;k++){
    const x=w*(j+k/m)/n
    s.box(x,y+h/2+.05,v,.016,h-.112,.017,ink)
  }
}
