import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,PLINTH_BLOCK,SANDED,SMOKED_GLASS,TERRAZZO,WALL,shade,type Tint} from './mesh'
import {annex,annexOutline,floors,link,lowGrade,main,pavilion,pier,roof,slot,undercroft,wingSW} from './naturalOnePlan'
import {buff,cast,clear,coping,deep,green,leaves,ochre,pale,stack,stone,tint} from './naturalOneWall'

const foot=lowGrade-.7
export const fascia=25.7

// Unitised glazing with the same green profiles as the entrance hall.
export function curtain(s:Section,film:Section|undefined,w:number,y:number,top:number,n:number,rows:number,detail:boolean){
  if(film)film.face(0,w,y,top,-.03,clear,SMOKED_GLASS,n,rows)
  else s.face(0,w,y,top,detail?-.03:0,tint,GLASS,n,rows)
  if(!detail)return
  for(let i=0;i<=n;i++)s.box(Math.min(w-.04,Math.max(.04,w*i/n)),(y+top)/2,.02,.08,top-y,.17,green,ALUMINUM)
  for(let i=0;i<=rows;i++)s.box(w/2,Math.min(top-.04,Math.max(y+.05,y+(top-y)*i/rows)),.02,w-.05,.07,.13,green,ALUMINUM)
}

function under(s:Section,a:number,b:number,v:number,f:number,y:number,c:Tint,m=SANDED){
  const p=s.at
  s.g.quad(p(b,y,v),p(b,y,f),p(a,y,f),p(a,y,v),c,m,b-a,f-v)
}

// A single tall room bridges the open court. Its floor stands clear of a
// passage at the level of the car park.
function atrium(s:Section,detail:boolean,film?:Section){
  const y=link.deck,top=link.beam,back=8.2
  const sides=[
    {u:link.e,v:link.n,turn:Math.PI,w:link.e-main.e,n:8},
    {u:main.e,v:link.s,turn:0,w:pavilion.w-main.e,n:3},
  ]
  for(const {u,v,turn,w,n} of sides){
    const t=s.turn(u,v,turn)
    curtain(t,film?.turn(u,v,turn),w,y+.08,top,n,9,detail)
    t.face(0,w,undercroft.soffit,y+.08,.03,cast,SANDED,w,.5)
    t.face(0,w,top,fascia,.03,pale,SANDED,w,1.3)
    coping(t,w,fascia,.4)
  }
  // Doors at the end of the link lead into the laboratory wing.
  if(detail)leaves(s.turn(main.e,slot.s,-Math.PI/2),.1,1.85,y+.02,.02,detail)
  under(s,main.e,pavilion.w,link.n,link.s,undercroft.soffit,'#b5a78e')
  under(s,pavilion.w,undercroft.e,link.n,undercroft.s,undercroft.soffit,'#b5a78e')
  if(!film)return
  const wall='#cdbfa6'
  // The room widens behind the south glass into the pavilion.
  const inside=pavilion.w+.25
  for(const [a,b,f] of [[main.e,inside,link.s],[inside,link.e,back]]){
    s.lid(a,b,link.n,f,y+.01,'#a99f90',TERRAZZO)
    under(s,a,b,link.n,f,top-.02,'#dcd6c9',WALL)
  }
  s.turn(link.e,back,Math.PI).face(0,link.e-inside,y,top,0,wall,SANDED,5.7,13)
  s.turn(link.e,link.n,Math.PI/2).face(0,back-link.n,y,top,0,wall,SANDED,4.6,13)
  s.turn(inside,back,-Math.PI/2).face(0,back-link.s,y,top,0,wall,SANDED,1.9,13)
  const inner=s.turn(link.e,back,Math.PI)
  for(const h of [floors[1],floors[2],floors[3]])inner.face(1.9,3.9,h+.03,h+2.2,.015,'#7a5c41',WALL)
  for(const u of [8.4,11.6,14.6])s.box(u,top-.04,5,.22,.03,.22,'#fff0d2',LIGHT)
}

function passage(s:Section){
  const {e,s:v,soffit}=undercroft
  const wall=(t:Section,w:number)=>t.face(0,w,foot,soffit,0,stone,PLINTH_BLOCK,w,soffit-foot)
  wall(s.turn(e,link.n,Math.PI/2),v-link.n)
  wall(s.turn(e,v,Math.PI),e-pavilion.w)
  wall(s.turn(wingSW[0],link.n,Math.PI),wingSW[0]-e)
  const m=pier,mid=(k:0|1)=>(m[0][k]+m[2][k])/2
  s.box(mid(0),(foot+soffit)/2,mid(1),m[2][0]-m[0][0],soffit-foot,m[2][1]-m[0][1],stone,PLINTH_BLOCK)
}

// Tall recess between the west gables. Its rear glazing lies in shadow in
// every image, so only the plane and frame colour are taken as given.
function westSlot(s:Section,detail:boolean){
  const depth=slot.back-main.w,w=slot.s-slot.n
  for(const [u,v,turn] of [[main.w,slot.n,0],[slot.back,slot.s,Math.PI]] as const)
    stack(s.turn(u,v,turn),0,depth,foot,roof,0,.9)
  const t=s.turn(slot.back,slot.n,Math.PI/2)
  t.face(0,w,foot,lowGrade+.02,0,cast,SANDED)
  leaves(t,.08,w-.08,lowGrade+.02,0,detail,lowGrade+2.3)
  curtain(t,undefined,w,lowGrade+2.42,link.beam,2,10,detail)
  t.face(0,w,link.beam,roof,0,buff,SANDED,w,.9)
}

function plantRoom(s:Section){
  for(let i=1;i<annexOutline.length-1;i++){
    const [a,b]=[annexOutline[i-1],annexOutline[i]]
    const t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),w=Math.hypot(b[0]-a[0],b[1]-a[1])
    stack(t,0,w,foot,annex.rim)
    coping(t,w,annex.rim,.4,0,shade(ochre,.9),annex.roof)
  }
}

// Glazed patio cover beside the north wing, given in the turned grid.
export const canopy={w:15.4,e:19.64,n:-30.3,s:-16,y:10.78,tail:-10.7}
function patio(s:Section,detail:boolean,film?:Section){
  const {w,e,n,s:end,y,tail}=canopy,count=5
  const pane=film??s,c=film?clear:tint,m=film?SMOKED_GLASS:GLASS
  for(let i=0;i<count;i++){
    const v=n+(end-n)*i/count,f=n+(end-n)*(i+1)/count
    pane.lid(w+.05,e,v+.05,f-.05,y,c,m)
    if(!film)under(s,w+.05,e,v+.05,f-.05,y-.05,deep,WALL)
  }
  pane.lid(e-.9,e,end,tail,y,c,m)
  s.box(w+.05,y-.09,(n+end)/2,.12,.2,end-n+.1,green,ALUMINUM)
  for(let i=0;i<=count;i++){
    const v=n+(end-n)*i/count
    s.box((w+e)/2,y-.1,v,e-w,.17,.09,green,ALUMINUM)
    s.box(w+.05,(foot+y)/2-.09,v,.12,y-foot-.18,.12,green,ALUMINUM)
    if(detail&&i<count)s.box((w+e)/2,y-.04,v+(end-n)/count/2,e-w,.07,.05,green,ALUMINUM)
  }
  s.box(e-.87,y-.06,(end+tail)/2,.07,.12,tail-end,green,ALUMINUM)
}

export function connections(s:Section,wing:Section,detail:boolean,film?:Section,wingFilm?:Section){
  atrium(s,detail,film)
  passage(s)
  westSlot(s,detail)
  plantRoom(s)
  patio(wing,detail,wingFilm)
}
