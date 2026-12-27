import type {Section} from './construction'
import {ALUMINUM,GLASS,PLINTH_BLOCK,SANDED,shade} from './mesh'
import {floors,heads,ledge,parapet,sills} from './naturalOnePlan'

// Buff concrete, matched on the sunlit east front of the 2011 photograph.
// The accent course sits just above the sill line of each laboratory floor.
export const pale='#c9b697',buff='#c0a581',ochre='#b98f5c',cast='#d8ccb4',stone='#80705f'
export const green='#44796a',deep='#2f5a50',tint='#6f9497',seam='#8d7a5f'

// Openings are given along the wall. The floors run from 0 at the low
// court to 3 below the parapet.
export type Bay={a:number,b:number,lights:number,floors:number[],door?:number}
export type Finish={foot?:number,top?:number,joints?:number[],detail:boolean}

const reveal=.3,course=.6531
// Accent courses and the plain upper panels, in absolute height.
const zones:[number,number,string,number][]=[
  [-Infinity,ledge,stone,PLINTH_BLOCK],
  [ledge,sills[1]+.41,ochre,SANDED],
  [sills[1]+.41,sills[2],buff,SANDED],
  [sills[2],sills[2]+.41,ochre,SANDED],
  [sills[2]+.41,sills[3],buff,SANDED],
  [sills[3],sills[3]+.41,ochre,SANDED],
  [sills[3]+.41,Infinity,pale,SANDED],
]
// Horizontal reveals: an even course below the top floor, then three wide
// panels with double lines at the window heads.
export const lines=[
  ...Array.from({length:14},(_,i)=>sills[1]+course*(i+1)).filter(y=>y<sills[3]-.3),
  sills[3],sills[3]+.41,heads[3]-.66,heads[3],
]

export function stack(s:Section,a:number,b:number,lo:number,hi:number,v=0,k=1){
  if(b-a<.004)return
  for(const [y,h,c,m] of zones){
    const l=Math.max(lo,y),t=Math.min(hi,h)
    if(t-l>.004)s.face(a,b,l,t,v,k===1?c:shade(c,k),m,b-a,t-l)
  }
}

export function reveals(s:Section,a:number,b:number,y:number,top:number,d:number,c:string,m=SANDED){
  const p=s.at,g=s.g
  g.quad(p(a,y,-d),p(a,top,-d),p(a,top,0),p(a,y,0),c,m,d,top-y)
  g.quad(p(b,y,0),p(b,top,0),p(b,top,-d),p(b,y,-d),c,m,d,top-y)
  g.quad(p(a,top,-d),p(b,top,-d),p(b,top,0),p(a,top,0),shade(c,.76),m,b-a,d)
}

// Green aluminium frames: a pair of vision lights between narrow side
// lights where the bay is wide, with one transom near the head.
export function frame(s:Section,a:number,b:number,y:number,top:number,v:number,n:number,detail:boolean){
  s.face(a,b,y,top,v,tint,GLASS,n)
  if(!detail)return
  const h=top-y,w=b-a,x=(a+b)/2
  for(let i=0;i<=n;i++){
    const end=i===0||i===n,u=i===0?a+.03:i===n?b-.03:a+w*i/n
    s.box(u,(y+top)/2,v+.04,end?.06:n===2?.13:.075,h,.09,green,ALUMINUM)
  }
  for(const q of [y+.03,top-.62,top-.03])s.box(x,q,v+.045,w-.04,.06,.1,green,ALUMINUM)
}

export function sill(s:Section,a:number,b:number,y:number){
  s.box((a+b)/2,y-.075,-.02,b-a+.24,.15,.46,cast,SANDED)
}

export function leaves(s:Section,a:number,b:number,y:number,v:number,detail:boolean){
  const top=y+2.16,n=b-a>1.4?2:1,w=(b-a)/n
  s.face(a,b,y,top,v,green,ALUMINUM)
  for(let i=0;i<n;i++)s.face(a+w*i+.16,a+w*(i+1)-.16,y+.28,top-.16,v+.012,tint,GLASS)
  s.box((a+b)/2,top+.05,v+.04,b-a,.1,.12,green,ALUMINUM)
  if(!detail)return
  for(let i=0;i<n;i++){
    const u=a+w*(i+.5)+(n>1?(i?-1:1):1)*w*.36
    s.box(u,y+1.03,v+.055,.035,.32,.05,'#bfc1bd',ALUMINUM)
  }
  s.box((a+b)/2,y+.012,v+.12,b-a,.024,.36,'#a7a59d',ALUMINUM)
}

// One elevation from left to right as seen from outside.
export function elevation(s:Section,w:number,bays:Bay[],o:Finish){
  const {foot=floors[0]-.7,top=parapet,joints=[],detail}=o
  let edge=0
  const gaps:[number,number][]=[]
  for(const bay of [...bays].sort((p,q)=>p.a-q.a)){
    const {a,b,lights,floors:open,door}=bay
    stack(s,edge,a,foot,top)
    gaps.push([edge,a])
    let y=foot
    for(const k of [...open].sort()){
      const out=door===k,lo=out?floors[k]+.02:sills[k],hi=heads[k]
      stack(s,a,b,y,lo)
      if(hi>top)continue
      const c=k===0?shadeStone:buff
      reveals(s,a,b,lo,hi,reveal,c,k===0?PLINTH_BLOCK:SANDED)
      if(out){
        leaves(s,a,b,lo,-reveal,detail)
        frame(s,a,b,lo+2.26,hi,-reveal,lights,false)
      }else{
        frame(s,a,b,lo,hi,-reveal,lights,detail)
        if(k!==1)sill(s,a,b,lo)
      }
      y=hi
    }
    stack(s,a,b,y,top)
    edge=b
  }
  stack(s,edge,w,foot,top)
  gaps.push([edge,w])
  if(foot<ledge)s.box(w/2,(ledge+sills[1])/2,-.03,w+.24,sills[1]-ledge,.46,cast,SANDED)
  if(!detail)return
  // Rusticated reveals stop at each opening. Panel joints run full height.
  for(const y of lines){
    if(y<foot||y>top)continue
    for(const [a,b] of gaps)if(b-a>.02)s.face(a,b,y-.011,y+.011,.004,seam)
    for(const bay of bays)if(!bay.floors.some(k=>y>sills[k]-.16&&y<heads[k]+.004))
      s.face(bay.a,bay.b,y-.011,y+.011,.004,seam)
  }
  for(const u of joints){
    const hit=bays.some(b=>u>b.a+.02&&u<b.b-.02)
    s.face(u-.009,u+.009,hit?heads[3]+.01:sills[3]+.42,top,.004,seam)
  }
}
const shadeStone='#75675a'

// Parapet with a pale cap. The inner face shows above the roof membrane.
export function coping(s:Section,w:number,y=parapet,deck=25.3,t=.46){
  s.box(w/2,y+.03,-t/2+.02,w+.04,.06,t+.08,cast,SANDED)
  const p=s.at
  s.g.quad(p(0,deck,-t),p(0,y,-t),p(w,y,-t),p(w,deck,-t),shade(pale,.93),SANDED)
}
