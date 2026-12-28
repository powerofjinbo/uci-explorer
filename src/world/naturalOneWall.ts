import type {Section} from './construction'
import {ALUMINUM,GLASS,PLINTH_BLOCK,SANDED,shade,type Tint} from './mesh'
import {floors,heads,ledge,parapet,roof,sills} from './naturalOnePlan'

// Buff concrete, matched on the sunlit east front of the 2011 photograph.
// A deeper accent course sits just above each laboratory sill line.
export const pale='#c9b697',buff='#c0a581',ochre='#b98f5c',cast='#d8ccb4',stone='#80705f'
export const green='#44796a',deep='#2f5a50',tint='#6f9497',clear='#6d8587',seam='#8d7a5f',membrane='#8b7376',walkway='#8c4a49'

// Openings are given along the wall. The floors run from 0 at the low
// court to 3 below the parapet.
export type Bay={a:number,b:number,lights:number,floors:number[],door?:number}
export type Finish={foot?:number,top?:number,panels?:number[],detail:boolean}

const reveal=.3,course=.6531,accent=.41
const zones:[number,number,string,number][]=[
  [-Infinity,ledge,stone,PLINTH_BLOCK],
  [ledge,sills[1]+accent,ochre,SANDED],
  [sills[1]+accent,sills[2],buff,SANDED],
  [sills[2],sills[2]+accent,ochre,SANDED],
  [sills[2]+accent,sills[3],buff,SANDED],
  [sills[3],sills[3]+accent,ochre,SANDED],
  [sills[3]+accent,Infinity,pale,SANDED],
]
// Horizontal reveals: even courses up to the top floor, then wide panels
// with a double line at the window heads.
export const lines=[
  ...Array.from({length:14},(_,i)=>sills[1]+course*(i+1)).filter(y=>y<sills[3]-.3),
  sills[3],sills[3]+accent,heads[3]-.66,heads[3],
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

// Green aluminium frames. A heavy mullion divides each pair of lights and
// one transom lines up with the lower joint at the window heads.
export function frame(s:Section,a:number,b:number,y:number,top:number,v:number,n:number,detail:boolean){
  s.face(a,b,y,top,v,tint,GLASS,n)
  if(!detail)return
  const h=top-y,w=b-a,x=(a+b)/2
  for(let i=0;i<=n;i++){
    const end=i===0||i===n,u=i===0?a+.035:i===n?b-.035:a+w*i/n
    s.box(u,(y+top)/2,v+.04,end?.07:.13,h,.09,green,ALUMINUM)
  }
  for(const q of [y+.03,top-.66,top-.03])s.box(x,q,v+.045,w-.04,.06,.1,green,ALUMINUM)
}

export function sill(s:Section,a:number,b:number,y:number){
  s.box((a+b)/2,y-.075,-.065,b-a+.24,.15,.55,cast,SANDED)
}

export function leaves(s:Section,a:number,b:number,y:number,v:number,detail:boolean,top=y+2.16){
  const n=b-a>1.4?2:1,w=(b-a)/n
  s.face(a,b,y,top,v,green,ALUMINUM)
  for(let i=0;i<n;i++)s.face(a+w*i+.15,a+w*(i+1)-.15,y+.26,top-.15,v+.012,tint,GLASS)
  s.box((a+b)/2,top+.05,v+.04,b-a,.1,.12,green,ALUMINUM)
  if(!detail)return
  for(let i=0;i<n;i++){
    const u=a+w*(i+.5)+(n>1&&i?-1:1)*w*.36
    s.box(u,y+1.03,v+.055,.035,.32,.05,'#bfc1bd',ALUMINUM)
  }
  s.box((a+b)/2,y+.012,v+.12,b-a,.024,.36,'#a7a59d',ALUMINUM)
}

// Occasional rust and slate units among the split stone of the base.
function pieces(s:Section,a:number,b:number,y:number,top:number){
  const w=.61,h=.305,tones=['#6b5a4c','#8f7358','#74706a','#9a8168']
  for(let j=0;y+(j+1)*h<=top;j++)for(let i=0;a+(i+1)*w<=b;i++){
    const k=(i*53+j*97+Math.round(a*13)+Math.round(b*7))%23
    if(k<4)s.face(a+i*w,a+(i+1)*w-.01,y+j*h,y+(j+1)*h-.01,.004,tones[k],PLINTH_BLOCK,w,h)
  }
}

// One elevation from left to right as seen from outside.
export function elevation(s:Section,w:number,bays:Bay[],o:Finish){
  const {foot=floors[0]-.7,top=parapet,panels=[],detail}=o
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
      reveals(s,a,b,lo,hi,reveal,k?buff:stone,k?SANDED:PLINTH_BLOCK)
      if(out){
        leaves(s,a,b,lo,-reveal,detail)
        s.face(a,b,lo+2.26,hi,-reveal,tint,GLASS,lights)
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
  if(foot<ledge)s.box(w/2,(ledge+sills[1])/2,-.075,w+.3,sills[1]-ledge,.55,cast,SANDED)
  if(!detail)return
  for(const [a,b] of gaps)if(b-a>.7)pieces(s,a+.02,b-.02,Math.max(foot,floors[0]),ledge-.05)
  // Rusticated reveals stop at each opening. Panel joints continue the
  // jambs of the top windows and divide the blank walls between them.
  const line=(a:number,b:number,y:number)=>s.face(a,b,y-.011,y+.011,.004,seam)
  for(const y of lines){
    if(y<foot||y>top)continue
    for(const [a,b] of gaps)if(b-a>.02)line(a,b,y)
    for(const bay of bays)if(!bay.floors.some(k=>y>sills[k]-.16&&y<heads[k]+.004))line(bay.a,bay.b,y)
  }
  for(const b of bays)for(const u of [b.a,b.b])s.face(u-.008,u+.008,heads[3],top,.004,seam)
  for(const u of panels)s.face(u-.008,u+.008,sills[3]+accent,top,.004,seam)
}

// Parapet with a pale cap. The inner face shows above the roof membrane.
export function coping(s:Section,w:number,y=parapet,t=.46,from=0,c:Tint=shade(pale,.93),deck=roof){
  const p=s.at
  s.box((from+w)/2,y+.03,-t/2+.02,w-from+.04,.06,t+.08,cast,SANDED)
  const lo=deck-.03,q=s.g
  q.quad(p(from,lo,-t),p(from,y,-t),p(w,y,-t),p(w,lo,-t),c,SANDED,w-from,y-lo)
  // Ends stay visible where a parapet meets a lower roof.
  q.quad(p(from,lo,0),p(from,y,0),p(from,y,-t),p(from,lo,-t),c,SANDED,t,y-lo)
  q.quad(p(w,lo,-t),p(w,y,-t),p(w,y,0),p(w,lo,0),c,SANDED,t,y-lo)
}

// Tubular guard with posts and three rails, painted like the windows.
export function guard(s:Section,a:[number,number,number],b:[number,number,number],n:number,detail:boolean,h=1.07){
  const at=(f:number,y:number):[number,number,number]=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+y,a[2]+(b[2]-a[2])*f]
  s.pipe(at(0,h),at(1,h),.03,green,detail?6:4)
  if(!detail)return
  for(const y of [.13,.45,.77])s.pipe(at(0,y),at(1,y),.014,green,4)
  for(let i=0;i<=n;i++)s.pipe(at(i/n,0),at(i/n,h),.022,green,5)
}
