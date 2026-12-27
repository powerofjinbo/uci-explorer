import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,PLINTH_BLOCK,SANDED,SMOKED_GLASS,shade,type Tint} from './mesh'
import {bands,glassBack,wallDepth,type P} from './icsTwoPlan'

// Sunlit block balanced against the known cream of building 302 in the
// same photograph. Bands and window surrounds use a darker unit.
export const block='#b1aaa7',band='#77706f',rim='#8f8785',cast='#c9c1b4'
export const maroon='#6b3437',muntin='#a88572',rose='#a4676a',faded='#bd9b96'
export const cream='#e9dcc2',concrete='#c3b7a4',steel='#8b8a87',tint='#2f3d44'
export const plaster='#ddd7ca',carpet='#77726c'

export type Cut={a:number,b:number,y:number,top:number}
// Matching sections of the opaque batch and the transparent glass batch.
export type Pair={s:Section,film?:Section}
export const turned=({s,film}:Pair,u:number,v:number,angle=0):Pair=>
  ({s:s.turn(u,v,angle),film:film?.turn(u,v,angle)})

const inside=(q:Cut,x:number,y:number)=>x>q.a&&x<q.b&&y>q.y&&y<q.top

// Split a facade into rectangles around real openings. The dark courses
// run through every pier between the windows without a second skin.
export function blockwork(s:Section,w:number,y:number,top:number,cuts:Cut[]=[],plain=false){
  const clip=(v:number[],lo:number,hi:number)=>
    [...new Set([lo,...v.filter(q=>q>lo+.001&&q<hi-.001),hi])].sort((a,b)=>a-b)
  const ys=clip([...cuts.flatMap(q=>[q.y,q.top]),...plain?[]:bands.flat()],y,top)
  for(let j=1;j<ys.length;j++){
    const lo=ys[j-1],hi=ys[j],mid=(lo+hi)/2
    const dark=!plain&&bands.some(([a,b])=>mid>a&&mid<b)
    const row=cuts.filter(q=>mid>q.y&&mid<q.top)
    const xs=clip(row.flatMap(q=>[q.a,q.b]),0,w)
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i]
      if(row.some(q=>inside(q,(a+b)/2,mid)))continue
      s.face(a,b,lo,hi,0,dark?band:block,PLINTH_BLOCK,b-a,hi-lo)
    }
  }
}

// Four sides of an opening, from the outer face back to its lining.
export function reveal(s:Section,{a,b,y,top}:Cut,front:number,back:number,c:Tint,finish=PLINTH_BLOCK,floor=false){
  const p=s.at,g=s.g,d=front-back
  g.quad(p(a,y,back),p(a,top,back),p(a,top,front),p(a,y,front),c,finish,d,top-y)
  g.quad(p(b,y,front),p(b,top,front),p(b,top,back),p(b,y,back),c,finish,d,top-y)
  g.quad(p(a,top,back),p(b,top,back),p(b,top,front),p(a,top,front),shade(c,.78),finish,b-a,d)
  if(floor)s.lid(a,b,back,front,y,c,finish)
}
export function ceiling(s:Section,a:number,b:number,v:number,front:number,y:number,c:string,m=SANDED){
  const p=s.at
  s.g.quad(p(a,y,v),p(b,y,v),p(b,y,front),p(a,y,front),c,m,b-a,front-v)
}

// Each office is a closed room one window wide. Only surfaces that can be
// seen from the outside are built. No interior survey is available.
function office(s:Section,q:Cut,floor:number,ceil:number,depth:number,seed:number){
  const c=(q.a+q.b)/2,half=1.5,back=-depth
  const room:Cut={a:c-half,b:c+half,y:floor,top:ceil}
  reveal(s,room,-wallDepth,back,plaster,SANDED)
  s.face(room.a,room.b,floor,ceil,back,shade(plaster,.94),SANDED)
  s.lid(room.a,room.b,back,-wallDepth,floor,carpet)
  s.face(room.a+.08,room.a+.99,floor,floor+2.1,back+.012,'#8b6f55',SANDED)
  s.box(c,ceil-.012,back/2-.2,.6,.018,1.2,'#fff3da',LIGHT)
  // Desk below the sill, shelves on alternating party walls.
  const side=seed%2?1:-1
  s.box(c+side*.55,floor+.72,-.95,1.7,.05,.78,'#a58a69',SANDED)
  s.box(c+side*1.25,floor+.36,-.95,.05,.7,.72,'#6d6a66')
  s.box(c+side*.42,floor+1.02,-1.12,.54,.34,.05,'#23272a')
  s.box(c-side*1.32,floor+1.05,back+1.15,.3,2.1,1.5,'#8d7358',SANDED)
  for(let k=0;k<4;k++)s.box(c-side*1.22,floor+.42+k*.47,back+1.15,.2,.25,1.36,['#7d4a42','#51616b','#a59a80'][(seed+k)%3])
}

export type Room={floor:number,ceil:number,depth:number,seed:number}
// Three slim lights and three rows inside a maroon frame. Muntins stand at
// 31 and 69 percent across and 28 and 75 percent up in the photograph.
export function window3({s,film}:Pair,q:Cut,detail:boolean,room?:Room){
  const {a,b,y,top}=q,w=b-a,h=top-y,x=(a+b)/2,m=(y+top)/2,v=-glassBack,r=.2032
  for(const [l,e,lo,hi] of [[a-r,b+r,top,top+r],[a-r,b+r,y-r,y],[a-r,a,y,top],[b,b+r,y,top]])
    s.face(l,e,lo,hi,0,rim,PLINTH_BLOCK,e-l,hi-lo)
  reveal(s,q,0,v-.03,rim)
  s.box(x,y-.035,(v+.045)/2,w-.004,.07,.045-v,cast,SANDED)
  if(!film){
    s.face(a,b,y,top,v,tint,GLASS,1)
    return
  }
  film.face(a,b,y,top,v,'#66787c',SMOKED_GLASS,1,2)
  for(const u of [a+.03,b-.03])s.box(u,m,v+.02,.06,h,.085,maroon,ALUMINUM)
  for(const k of [y+.03,top-.03])s.box(x,k,v+.02,w-.12,.06,.085,maroon,ALUMINUM)
  if(detail){
    for(const f of [.31,.69])s.box(a+w*f,m,v+.022,.026,h-.12,.04,muntin,ALUMINUM)
    for(const f of [.28,.75])s.box(x,y+h*f,v+.024,w-.12,.026,.04,muntin,ALUMINUM)
  }
  if(!room)return
  office(s,q,room.floor,room.ceil,room.depth,room.seed)
  // Some roller blinds are drawn, as in the two clear windows at the east
  // end of the photographed wall.
  const k=room.seed*7%5
  if(k<3)s.face(a+.05,b-.05,top-h*[.24,.45,.7][k],top-.04,v-.07,'#cdbb94',SANDED)
}

// A pair of glazed doors with a transom, used at the court, below each
// hood and at the outside stair. Leaf details are inferred.
export function doorway({s,film}:Pair,q:Cut,v:number,detail:boolean,leaf=rose){
  const {a,b,y,top}=q,x=(a+b)/2,head=Math.min(y+2.14,top-.1),w=b-a
  const glazed=(l:number,r:number,lo:number,hi:number)=>{
    if(film)film.face(l,r,lo,hi,v,'#6f7f80',GLASS)
    else s.face(l,r,lo,hi,v,tint,GLASS)
  }
  if(!film)s.face(a,b,y,top,v-.03,maroon,ALUMINUM)
  if(top-head>.2)glazed(a+.05,b-.05,head+.05,top-.05)
  for(const u of [a+.035,b-.035])s.box(u,(y+top)/2,v+.01,.07,top-y,.13,maroon,ALUMINUM)
  for(const k of [head+.03,top-.03])s.box(x,k,v+.01,w-.14,.06,.13,maroon,ALUMINUM)
  const n=w>1.4?2:1,each=(w-.14)/n
  for(let i=0;i<n;i++){
    const l=a+.07+i*each+.008,r=l+each-.016,c=(l+r)/2
    glazed(l+.11,r-.11,y+.26,head-.11)
    if(!detail){s.face(l,r,y,y+.26,v+.02,leaf,ALUMINUM);continue}
    for(const u of [l+.055,r-.055])s.box(u,(y+head)/2,v,.11,head-y,.05,leaf,ALUMINUM)
    s.box(c,head-.055,v,r-l-.22,.11,.05,leaf,ALUMINUM)
    s.box(c,y+.13,v,r-l-.22,.26,.05,leaf,ALUMINUM)
    const u=n===2&&i===0?r-.1:l+.1
    s.pipe([u,y+.86,v+.075],[u,y+1.2,v+.075],.013,'#c9cac6',6)
    for(const k of [.88,1.18])s.pipe([u,y+k,v+.02],[u,y+k,v+.075],.01,'#c9cac6',5)
  }
  s.box(x,y+.008,v,w,.016,.2,'#a4a29b',ALUMINUM)
}

// Metal coping, now painted cream with the 2026 roof.
export function copingRun(s:Section,a:number,b:number,y:number,top:number,width:number){
  s.box((a+b)/2,(y+top)/2,.03-width/2,b-a,top-y,width,cream,ALUMINUM)
}
export function hood(s:Section,a:number,b:number,y:number,v:number,out:number,detail:boolean){
  s.block(a,b,y,y+.14,v,out,concrete,EXPOSED)
  if(!detail)return
  s.box((a+b)/2,y+.147,(v+out)/2,b-a+.05,.016,out-v+.05,steel,ALUMINUM)
  s.box((a+b)/2,y-.008,(v+out)/2,.62,.018,.16,'#fff0cf',LIGHT)
}
export const span=(p:P):P=>p[0]<p[1]?p:[p[1],p[0]]
