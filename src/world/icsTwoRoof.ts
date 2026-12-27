import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,MEMBRANE,PLINTH_BLOCK,SANDED,shade,type XYZ} from './mesh'
import {
  coping,curbWidth,eastWing,parapet,roofAt,screen,screenTop,terraceAt,vault,westWing,type Wing,
} from './icsTwoPlan'
import {block,blockwork,copingRun,cream,span,steel,type Cut,type Pair} from './icsTwoWall'
import {end,innerFace,north,south} from './icsTwoWing'

const c=curbWidth,low=14.62,metal='#b3b4ae',dark='#3a3d3d'

function sloped(s:Section,a:number,b:number,v:number,front:number,y:(b:number)=>number){
  const p=s.at
  s.g.quad(p(a,y(v),v),p(a,y(front),front),p(b,y(front),front),p(b,y(v),v),cream,MEMBRANE,b-a,front-v)
}

// Low curbs around the long roofs, and block screens around the plant at
// both inner ends. A gap in the middle of each screen reaches the roof.
function edges(p:Pair,w:Wing){
  const a=innerFace(w),out=w.sign,[lo,hi]=span([a,w.far]),{s}=p
  const coat=(t:Section,l:number)=>t.face(0,l,low,parapet,0,shade(cream,.95),SANDED)
  coat(south(p,lo,w.north+c).s,hi-lo)
  coat(north(p,hi,w.south-c).s,hi-lo)
  coat(end(p,w.far-out*c,w.north,w.south,out>0?-1:1).t.s,w.south-w.north)
  copingRun(north(p,hi,w.north).s,0,hi-lo,parapet,coping,.42)
  copingRun(south(p,lo,w.south).s,0,hi-lo,parapet,coping,.42)
  copingRun(end(p,w.far,w.north,w.south,out).t.s,.36,w.south-w.north-.36,parapet,coping,.42)

  const [il,ih]=span([w.end,a]),depth=w.deep-w.north
  const cross=(q:number,from:number,to:number,dir:1|-1)=>{
    const e=end(p,q,from,to,dir),gap:Cut=e.cut(...w.gate,low-.1,screen+.1)
    blockwork(e.t.s,e.w,low,screen,[gap],true)
    return e
  }
  const main=cross(a,w.north,w.south,out)
  cross(a-out*c,w.north+c,w.deep-c,out>0?-1:1)
  // Ends of the masonry on either side of the open gap.
  const g=main.cut(...w.gate,low,screen),q=main.t.s.at,m=s.g
  m.quad(q(g.a,low,-c),q(g.a,screen,-c),q(g.a,screen,0),q(g.a,low,0),block,PLINTH_BLOCK,c,screen-low)
  m.quad(q(g.b,low,0),q(g.b,screen,0),q(g.b,screen,-c),q(g.b,low,-c),block,PLINTH_BLOCK,c,screen-low)
  blockwork(south(p,il+c,w.north+c).s,ih-il-2*c,low,screen,[],true)
  blockwork(north(p,ih-c,w.deep-c).s,ih-il-2*c,low,screen,[],true)
  const rear=end(p,w.end+out*c,w.north+c,w.deep-c,out)
  blockwork(rear.t.s,rear.w,low,screen,[],true)
  copingRun(north(p,ih,w.north).s,-.03,ih-il+.03,screen,screenTop,.42)
  copingRun(south(p,il,w.deep).s,-.03,ih-il+.03,screen,screenTop,.42)
  copingRun(end(p,w.end,w.north,w.deep,out>0?-1:1).t.s,.36,depth-.36,screen,screenTop,.42)
  const top=end(p,a,w.north,w.deep,out)
  const [l,r]=span([top.x(w.gate[0]),top.x(w.gate[1])])
  copingRun(top.t.s,.36,l,screen,screenTop,.42)
  copingRun(top.t.s,r,depth-.36,screen,screenTop,.42)
}

function surfaces(s:Section,w:Wing){
  const a=innerFace(w),out=w.sign
  const [lo,hi]=span([a,w.far-out*c]),[il,ih]=span([w.end+out*c,a-out*c]),[tl,th]=span([a-out*c,a])
  sloped(s,lo,hi,w.north+c,w.south-c,b=>roofAt(w,b))
  sloped(s,il,ih,w.north+c,w.deep-c,b=>terraceAt(w,b))
  sloped(s,tl,th,...w.gate,b=>Math.max(roofAt(w,b),terraceAt(w,b)))
}

function vent(s:Section,a:number,b:number,y:number,r=.13,h=.42){
  s.post(a,y,b,r*.55,h,metal,10)
  s.post(a,y+h,b,r,.05,metal,12,r*.92,ALUMINUM)
  s.post(a,y+h+.05,b,r*.92,.07,metal,12,.02,ALUMINUM)
  s.post(a,y,b,r*1.35,.025,shade(cream,.85),10)
}

// Translucent barrel vault, new in the 2026 aerial. The laser scan shows
// the previous flat box on the same curb, so the rise is an estimate.
function barrel(s:Section,detail:boolean){
  const {a,b,north:n,south:f,rise}=vault,m=(n+f)/2,half=(f-n)/2
  const base=roofAt(eastWing,m)-.05,spring=15.2,p=s.at,k=detail?14:6
  for(const v of [n,f])s.box((a+b)/2,(base+spring)/2,v,b-a+.1,spring-base,.1,cream,ALUMINUM)
  for(const u of [a,b])s.box(u,(base+spring)/2,m,.1,spring-base,2*half+.1,cream,ALUMINUM)
  const at=(u:number,i:number,d=0):XYZ=>{
    const t=Math.PI*i/k
    return p(u,spring+(rise+d)*Math.sin(t),m-(half+d)*Math.cos(t))
  }
  for(let i=0;i<k;i++){
    s.g.quad(at(a,i),at(a,i+1),at(b,i+1),at(b,i),'#e8ebee',SANDED)
    s.g.tri(p(b,spring,m),at(b,i),at(b,i+1),'#3c4a50',GLASS)
    s.g.tri(p(a,spring,m),at(a,i+1),at(a,i),'#3c4a50',GLASS)
  }
  if(!detail)return
  for(let j=0;j<=5;j++){
    const u=a+(b-a)*j/5
    for(let i=0;i<k;i++)s.g.rod(at(u,i,.012),at(u,i+1,.012),.022,'#8f9291',5)
  }
  for(const u of [a,b]){
    s.pipe([u,spring,m],[u,spring+rise,m],.025,dark,5)
    s.pipe([u,spring+rise*.52,m-half*.85],[u,spring+rise*.52,m+half*.85],.02,dark,5)
  }
}

// Free-standing guard rail on weighted feet around the vault.
function guard(s:Section){
  const us=[20.1,22.05,24.02,25.9],vs=[3.38,6.9],h=1.07
  const feet:[number,number][]=[...us.flatMap(u=>vs.map(v=>[u,v] as [number,number])),[19.95,5.2]]
  for(const [u,v] of feet){
    const y=roofAt(eastWing,v)
    s.box(u,y+.05,v,.4,.1,.4,'#76766f',SANDED)
    s.pipe([u,y+.1,v],[u,y+h,v],.024,steel,7)
  }
  const line=(a:[number,number],b:[number,number])=>{
    for(const q of [.55,h])s.pipe([a[0],roofAt(eastWing,a[1])+q,a[1]],[b[0],roofAt(eastWing,b[1])+q,b[1]],.021,steel,7)
  }
  for(const v of vs)line([us[0],v],[us[3],v])
  line([us[0],vs[0]],[19.95,5.2]);line([19.95,5.2],[us[0],vs[1]])
  line([us[3],vs[0]],[us[3],vs[1]])
}

// Compact equipment behind the screens. Blue covers stand out in 2026;
// heights use the few returns that rise above the terrace membrane.
function plant(s:Section,w:Wing,detail:boolean){
  const unit=(a:number,b:number,l:number,d:number,h:number,tone:string)=>{
    const y=terraceAt(w,b)
    s.box(a,y+.06,b,l+.12,.12,d+.12,'#8d8a81')
    s.box(a,y+.12+h/2,b,l,h,d,tone,ALUMINUM)
    if(detail){
      s.box(a,y+.12+h*.5,b+d/2+.008,l*.8,h*.6,.016,'#7d827f',LOUVER)
      s.box(a,y+.12+h+.012,b,l+.03,.024,d+.03,shade(tone,.9),ALUMINUM)
    }
  }
  if(w.id==='east'){
    unit(-3.05,3.78,1.25,1.05,.5,'#4b86c4')
    unit(-1.83,3.92,1.15,1.05,.32,'#d7d2c4')
    unit(-1.3,2.05,1,1.35,.88,'#b7a58f')
    if(!detail)return
    duct(s,w,[[-3.35,1.2],[-2.05,1.6],[-1.75,2.05]])
    for(const [a,b] of [[-3.9,7.3],[-2.6,7.1],[-1.7,8.9],[-3.3,10.6]])vent(s,a,b,terraceAt(w,b))
  }else{
    unit(-14.62,11.92,1.2,1,.48,'#4b86c4')
    if(!detail)return
    unit(-13.6,10.1,1.5,.8,.26,'#d7d2c4')
    duct(s,w,[[-15.9,9.3],[-15.1,9.7],[-14.9,11.2]])
    for(const [a,b] of [[-14.9,14.1],[-14.1,14.6],[-14.5,15.9],[-14.6,17.8],[-13.5,17.4]])vent(s,a,b,terraceAt(w,b))
  }
}
function duct(s:Section,w:Wing,path:[number,number][]){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i]
    s.pipe([a,terraceAt(w,b)+.24,b],[u,terraceAt(w,v)+.24,v],.09,'#cfd0cb',10)
  }
  for(const [a,b] of path)s.box(a,terraceAt(w,b)+.08,b,.2,.16,.2,'#77756d')
}

export function icsTwoRoof(p:Pair,w:Wing,detail:boolean){
  edges(p,w)
  surfaces(p.s,w)
  plant(p.s,w,detail)
  if(w===eastWing){
    barrel(p.s,detail)
    if(!detail)return
    guard(p.s)
    for(const [a,b] of [[24.13,9.6],[26.2,9.5],[36.4,9.4],[12.6,1.6]])vent(p.s,a,b,roofAt(w,b),.09,.3)
  }else if(detail&&w===westWing){
    for(const [a,b] of [[-31.2,14.8],[-24.1,10.4]])vent(p.s,a,b,roofAt(w,b),.09,.3)
  }
}
