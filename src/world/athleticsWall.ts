import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,PLINTH_BLOCK,SANDED,TERRAZZO,WOOD,shade} from './mesh'

// Matched against the overcast ground photograph and both city aerials.
export const buff='#c0af9b',plaster='#c4bbaa',copingTint='#d9d2c5',teal='#2f7785',frame='#2b6b73'
export const pour='#aba89d',timber='#8b5c3f',paneTint='#7f949c',redRoof='#985247'
export type Skin={tint:string,finish:number}
export const masonrySkin:Skin={tint:buff,finish:PLINTH_BLOCK}
export const plasterSkin:Skin={tint:plaster,finish:SANDED}

// Apertures measured along a wall. Rooms are modelled behind clear doors
// nearby, while the distant mesh closes them with an opaque pane.
export type Aperture={a:number,b:number,y:number,top:number,kind?:'window'|'door'|'store',
  leaf?:[number,number],deep?:number,lights?:number,room?:number}

export function surface(s:Section,a:number,b:number,y:number,top:number,skin:Skin,v=0){
  if(b-a>.004&&top-y>.004)s.face(a,b,y,top,v,skin.tint,skin.finish,b-a,top-y)
}
// Inward-facing sides, head and floor of a recess between two planes.
export function recess(s:Section,a:number,b:number,y:number,top:number,front:number,back:number,
    skin:Skin,floor?:string,finish=skin.finish){
  const p=s.at,g=s.g,d=front-back,c=skin.tint
  g.quad(p(a,y,back),p(a,top,back),p(a,top,front),p(a,y,front),c,skin.finish,d,top-y)
  g.quad(p(b,y,front),p(b,top,front),p(b,top,back),p(b,y,back),c,skin.finish,d,top-y)
  g.quad(p(a,top,back),p(b,top,back),p(b,top,front),p(a,top,front),shade(c,.78),skin.finish,b-a,d)
  if(floor)s.lid(a,b,back,front,y,floor,finish)
}

// A wall with openings. Strips between jambs keep their full height.
export function facade(s:Section,w:number,foot:number,top:number,holes:Aperture[],skin:Skin,start=0){
  const cuts=[...new Set([start,w,...holes.flatMap(h=>[h.a,h.b])])].filter(q=>q>=start&&q<=w).sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    let y=foot
    for(const h of holes.filter(h=>h.a<=a+.001&&h.b>=b-.001).sort((m,n)=>m.y-n.y)){
      surface(s,a,b,y,h.y,skin)
      y=h.top
    }
    surface(s,a,b,y,top,skin)
  }
}

function sash(s:Section,h:Aperture,skin:Skin,detail:boolean){
  const {a,b,y,top}=h,d=h.deep??.14,m=(a+b)/2,q=(y+top)/2
  recess(s,a,b,y,top,0,-d,skin,shade(skin.tint,.92).getStyle())
  s.face(a,b,y,top,-d,paneTint,GLASS,h.lights??1)
  if(!detail)return
  const n=h.lights??1
  for(let i=0;i<=n;i++){
    const u=i===0?a+.03:i===n?b-.03:a+(b-a)*i/n
    s.box(u,q,-d+.032,.06,top-y,.07,frame,ALUMINUM)
  }
  for(const k of [y+.03,top-.03])s.box(m,k,-d+.032,b-a-.06,.06,.07,frame,ALUMINUM)
  s.box(m,y-.018,-d/2+.03,b-a+.05,.04,d+.05,frame,ALUMINUM)
}

// Painted steel leaves with a tall light, or glazed storefront leaves.
function leaves(s:Section,film:Section|undefined,a:number,b:number,y:number,head:number,v:number,glazed:boolean,detail:boolean){
  const n=b-a>1.3?2:1,w=(b-a)/n
  if(!detail){
    s.face(a,b,y,head,v,glazed?paneTint:frame,glazed?GLASS:ALUMINUM,n)
    return
  }
  for(let i=0;i<n;i++){
    const l=a+i*w+.012,r=l+w-.024,m=(l+r)/2,side=n===2&&i===0?r-.09:l+.09
    const rail=glazed?.075:.17
    for(const u of [l+rail/2,r-rail/2])s.box(u,(y+head)/2,v,rail,head-y-.01,.05,frame,ALUMINUM)
    s.box(m,head-.055,v,r-l-2*rail,.1,.05,frame,ALUMINUM)
    const kick=glazed?.24:1
    s.box(m,y+.01+kick/2,v,r-l-2*rail,kick,.05,frame,ALUMINUM)
    ;(film??s).face(l+rail,r-rail,y+.01+kick,head-.105,v+.004,paneTint,GLASS)
    s.box(side,y+1.02,v+.055,.028,.32,.03,'#bfc1bc',ALUMINUM)
    for(const k of [.88,1.16])s.box(side,y+k,v+.035,.02,.02,.05,'#bfc1bc',ALUMINUM)
  }
  s.box((a+b)/2,y+.008,v,b-a,.022,.2,'#a19f97',ALUMINUM)
}

// The room behind a glazed opening continues to a finished rear wall.
function room(s:Section,h:Aperture,front:number,floor:number,ceiling:number){
  const depth=h.room!,a=h.a-.7,b=h.b+.7,back=front-depth,paint:Skin={tint:'#cfc7b7',finish:0}
  const p=s.at,g=s.g
  recess(s,a,b,floor,ceiling,front,back,paint,'#8d8577',TERRAZZO)
  s.face(a,b,floor,ceiling,back,'#d5cdbd',0)
  // Close the inside of the piers left and right of the opening.
  for(const [l,r] of [[a,h.a],[h.b,b]])g.quad(p(l,floor,front),p(l,ceiling,front),p(r,ceiling,front),p(r,floor,front),'#c5bdad')
  if(ceiling-h.top>.02)g.quad(p(h.a,h.top,front),p(h.a,ceiling,front),p(h.b,ceiling,front),p(h.b,h.top,front),'#c5bdad')
  const m=(a+b)/2
  s.box(m,floor+.05,back+.015,b-a,.1,.03,'#5d5b56')
  s.box(m-.2,floor+1.06,back+.03,.95,2.12,.05,'#8a5f41',WOOD)
  s.box(m-.2,floor+2.15,back+.03,1.07,.07,.07,frame,ALUMINUM)
  for(let u=a+.9;u<b-.4;u+=2.1)s.box(u,ceiling-.02,(front+back)/2,1.1,.03,.28,'#fff1d6',LIGHT)
}

function portal(s:Section,film:Section|undefined,h:Aperture,skin:Skin,detail:boolean){
  const {a,b,y,top}=h,d=h.deep??.16,glazed=h.kind==='store'
  const [l,r]=h.leaf??[a,b],head=Math.min(top,y+2.13)
  recess(s,a,b,y,top,0,-d,skin,'#a5a297')
  if(!detail){
    s.face(a,b,y,top,-d,glazed?paneTint:frame,glazed?GLASS:ALUMINUM,Math.max(1,Math.round((b-a)/1.2)))
    return
  }
  if(h.room)room(s,h,-d-.02,y,top+.32)
  const v=-d+.03,pane=(p:number,q:number,lo:number,hi:number)=>{
    if(q-p<.1||hi-lo<.1)return
    ;(film??s).face(p,q,lo,hi,v,paneTint,GLASS,Math.max(1,Math.round((q-p)/1.2)))
  }
  leaves(s,film,l+.05,r-.05,y,head-.04,v,glazed,true)
  pane(l+.05,r-.05,head+.03,top)
  for(const [p,q] of [[a,l],[r,b]] as const){
    pane(p,q,y+.1,top)
    const n=Math.max(1,Math.round((q-p)/1.2))
    if(q-p>.1){
      for(let i=1;i<n;i++)s.box(p+(q-p)*i/n,(y+top)/2,v,.055,top-y,.1,frame,ALUMINUM)
      s.box((p+q)/2,y+.055,v,q-p,.11,.1,frame,ALUMINUM)
      s.box((p+q)/2,y+.86,v,q-p,.05,.09,frame,ALUMINUM)
    }
  }
  for(const u of [a+.03,l+.02,r-.02,b-.03])s.box(u,(y+top)/2,v,.06,top-y,.11,frame,ALUMINUM)
  for(const k of [head,top-.03])if(k<top-.05||k===top-.03)s.box((a+b)/2,k,v,b-a,.06,.11,frame,ALUMINUM)
}

export function apertures(s:Section,film:Section|undefined,holes:Aperture[],skin:Skin,detail:boolean){
  for(const h of holes)h.kind&&h.kind!=='window'?portal(s,film,h,skin,detail):sash(s,h,skin,detail)
}

// A bar between two inclined ends, with vertical sides and square ends.
export function inclined(s:Section,a:number,b:number,ya:number,yb:number,v:number,front:number,h:number,c:string,m=0){
  const p=s.at,g=s.g,l=Math.hypot(b-a,yb-ya)
  g.quad(p(a,ya,v),p(a,ya,front),p(b,yb,front),p(b,yb,v),c,m,front-v,l)
  g.quad(p(b,yb-h,front),p(b,yb,front),p(a,ya,front),p(a,ya-h,front),c,m,l,h)
  g.quad(p(a,ya-h,v),p(a,ya,v),p(b,yb,v),p(b,yb-h,v),c,m,l,h)
  g.quad(p(a,ya-h,front),p(a,ya-h,v),p(b,yb-h,v),p(b,yb-h,front),shade(c,.7),m,front-v,l)
  g.quad(p(a,ya-h,front),p(a,ya,front),p(a,ya,v),p(a,ya-h,v),c,m,h,front-v)
  g.quad(p(b,yb-h,v),p(b,yb,v),p(b,yb,front),p(b,yb-h,front),c,m,h,front-v)
}

// Back of a parapet above the roof, with its pale coping. Tops may climb.
export const parapet={t:.33,h:.085}
export function rim(s:Section,a:number,b:number,roof:number,top:number,skin:Skin,end=top,ends:[number,number]=[.03,.03]){
  const {t,h}=parapet,p=s.at
  s.g.quad(p(a,roof-.12,-t),p(a,top-h,-t),p(b,end-h,-t),p(b,roof-.12,-t),shade(skin.tint,.94),skin.finish,b-a,top-roof)
  const k=(end-top)/(b-a)
  inclined(s,a-ends[0],b+ends[1],top-k*ends[0],end+k*ends[1],-t-.03,.035,h,copingTint,SANDED)
}
