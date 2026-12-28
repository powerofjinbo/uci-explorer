import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,SANDED,SMOKED_GLASS,STANDING_SEAM,TIED_PANEL,shade} from './mesh'
import {cap,capFoot,coping,flashing,joints,ledge,lip,soffit,transom,type Hole,type P} from './bioThreePlan'

export const concrete='#bea181',plaster='#a18469',limestone='#cfc5b4',stone='#736769'
export const green='#2d6354',dark='#22493f',mint='#629884',leaf='#2b7961',metal='#1f5550',tint='#3c5860'
const seam='#5b3e2b'
export const hash=(i:number,j:number)=>{const t=Math.sin(i*127.1+j*311.7)*43758.5453;return t-Math.floor(t)}

const covers=(h:Hole,a:number,b:number)=>h.a<=a+.002&&h.b>=b-.002

// Cast concrete between the openings. The finish repeats its pair of form
// ties once per tile, so each lift and each narrow pier keeps real ones.
export function panels(s:Section,w:number,lo:number,hi:number,holes:Hole[],detail:boolean,start=0,
  levels=joints,tone=concrete){
  const inside=(u:number)=>u>=start&&u<=w
  const cuts=[...new Set([start,w,...holes.flatMap(h=>[h.a,h.b]).filter(inside)])].sort((a,b)=>a-b)
  const rows=[lo,...(detail?levels.filter(y=>y>lo+.1&&y<hi-.1):[]),hi]
  const tile=(a:number,b:number,y:number,top:number)=>{
    const l=b-a
    s.face(a,b,y,top,0,tone,TIED_PANEL,l<.45?.2:l<1.6?.5:Math.max(1,Math.round(l/2.4)),Math.max(1,Math.round((top-y)/.98)))
  }
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    if(b-a<.004)continue
    const gaps=holes.filter(h=>covers(h,a,b)).sort((p,q)=>p.y-q.y)
    for(let k=1;k<rows.length;k++){
      let q=rows[k-1]
      for(const h of gaps){
        if(h.top<=q||h.y>=rows[k])continue
        if(h.y>q+.004)tile(a,b,q,h.y)
        q=Math.max(q,h.top)
      }
      if(rows[k]-q>.004)tile(a,b,q,rows[k])
    }
    if(!detail)continue
    for(const y of rows.slice(1,-1))if(!gaps.some(h=>y>h.y-.02&&y<h.top+.02))s.face(a,b,y-.014,y+.014,.004,seam)
    // Vertical joints run on from the edges of the windows.
    if(i>1){
      let q=lo
      for(const h of holes.filter(h=>a>=h.a-.002&&a<=h.b+.002).sort((m,n)=>m.y-n.y)){
        if(h.y>q+.02)s.face(a-.01,a+.01,q,Math.min(h.y,hi),.0045,seam)
        q=Math.max(q,h.top)
      }
      if(hi-q>.02)s.face(a-.01,a+.01,q,hi,.0045,seam)
    }
  }
}

export function reveal(s:Section,h:Hole,deep:number,front=0,c=concrete,floor=true){
  const p=s.at,g=s.g,{a,b,y,top}=h
  g.quad(p(a,y,-deep),p(a,top,-deep),p(a,top,front),p(a,y,front),shade(c,.93),SANDED,deep,top-y)
  g.quad(p(b,y,front),p(b,top,front),p(b,top,-deep),p(b,y,-deep),shade(c,.93),SANDED,deep,top-y)
  g.quad(p(a,top,-deep),p(b,top,-deep),p(b,top,front),p(a,top,front),shade(c,.72),SANDED,b-a,deep)
  if(floor)g.quad(p(a,y,front),p(b,y,front),p(b,y,-deep),p(a,y,-deep),limestone,SANDED,b-a,deep)
}

// A high transom with one stile below it, as in all punched windows.
export function sash(s:Section,a:number,b:number,y:number,top:number,v:number,detail:boolean,lights=1,rail=.68){
  s.face(a,b,y,top,v,tint,GLASS,lights)
  if(!detail)return
  const x=(a+b)/2,h=top-y,c=metal
  for(const u of [a+.03,b-.03])s.box(u,y+h/2,v+.035,.06,h,.09,c,ALUMINUM)
  for(const q of [y+.03,top-.03])s.box(x,q,v+.035,b-a,.06,.09,c,ALUMINUM)
  if(rail>0)s.box(x,top-rail,v+.035,b-a,.055,.085,c,ALUMINUM)
  for(let i=1;i<=lights;i++){
    const u=a+(b-a)*(i-.5)/lights
    s.box(u,(y+top-rail)/2,v+.03,.05,h-rail,.08,c,ALUMINUM)
    if(i<lights)s.box(a+(b-a)*i/lights,y+h/2,v+.035,.06,h,.09,c,ALUMINUM)
  }
}

export function doors(s:Section,a:number,b:number,y:number,top:number,v:number,detail:boolean,pair=true){
  s.face(a,b,y,top,v,leaf,ALUMINUM)
  if(!detail)return
  const n=pair?2:1,w=(b-a)/n
  for(const u of [a+.035,b-.035])s.box(u,(y+top)/2,v+.03,.07,top-y,.1,dark,ALUMINUM)
  s.box((a+b)/2,top-.035,v+.03,b-a,.07,.1,dark,ALUMINUM)
  if(pair)s.box((a+b)/2,(y+top)/2,v+.004,.012,top-y,.012,dark)
  for(let i=0;i<n;i++){
    const u=pair?(a+b)/2+(i?.13:-.13):b-.2
    s.pipe([u,y+.9,v+.075],[u,y+1.2,v+.075],.014,'#c4c6c1',6)
    for(const h of [.9,1.2])s.pipe([u,y+h,v],[u,y+h,v+.075],.012,'#c4c6c1',5)
    s.box(a+w*(i+.5),y+.12,v+.006,w*.86,.2,.01,'#8d938d',ALUMINUM)
  }
}

export function fill(s:Section,h:Hole,detail:boolean){
  const deep=h.deep??.25,{a,b,y,top}=h
  if(h.kind==='open')return
  reveal(s,h,deep)
  if(h.kind==='door'){
    // Laboratory exit below a tall glazed transom.
    const head=Math.min(top,y+2.05)
    doors(s,a,b,y,head,-deep,detail,b-a>1.5)
    if(top-head>.1)sash(s,a,b,head,top,-deep,detail,1,.02)
  }else if(h.kind==='louver'){
    s.face(a,b,y,top,-deep,'#39453f')
    const n=detail?Math.round((top-y)/.16):6
    for(let i=0;i<n;i++)s.box((a+b)/2,y+(i+.5)*(top-y)/n,-deep+.05,b-a,(top-y)/n*.5,.08,green,ALUMINUM)
  }else{
    sash(s,a,b,y,top,-deep,detail,h.lights??1)
    if(detail)s.box((a+b)/2,y-.03,-deep/2+.012,b-a,.06,deep+.02,limestone,SANDED)
  }
}

// Random square ashlar in grey, plum and occasional rust-coloured slate.
const palette=['#7b7072','#6d6264','#857a78','#64505a','#5b4852','#745f67','#897d73','#6a5d61','#7c6b70']
function ashlar(s:Section,a:number,b:number,lo:number,hi:number,v:number,detail:boolean,seed:number){
  if(!detail){s.face(a,b,lo,hi,v,stone,EXPOSED,b-a,hi-lo);return}
  s.face(a,b,lo-.03,hi,v-.007,'#413a39')
  const widths=[.41,.6,.5,.36,.55]
  for(let j=0,top=hi;top>lo+.03;j++){
    const y=Math.max(lo,top-.405)
    for(let u=a,i=0;u<b-.01;i++){
      const r=hash(i+seed*17,j+seed)
      let end=u+widths[Math.floor(r*5)]*(i?1:.45+.55*hash(j,seed))
      if(b-end<.2)end=b
      const c=hash(i*3+7,j*5+seed),tone=c>.965?'#97683a':c>.94?'#8f7a58':palette[Math.floor(c/.94*9)]
      // Stones run to the very edge at both ends, so corners stay closed.
      s.face(i?u+.004:u,end===b?b:end-.004,y+.004,top-.004,i&&end!==b?v+.006*hash(j,i):v,tone,EXPOSED,end-u,top-y)
      u=end
    }
    top=y
  }
}

// Stone base with a square limestone cap. Openings cut the cap, and a
// raised sill keeps the masonry below a tall ground-floor window.
export function plinth(s:Section,w:number,foot:number,holes:Hole[],detail:boolean,deep=foot-1.5,
  ends:P=[.08,.08],top=cap,start=0){
  const under=top-(cap-capFoot),gaps=holes.filter(h=>h.y<top-.05&&h.top>foot).sort((a,b)=>a.a-b.a)
  const p=s.at,seed=Math.abs(Math.round(s.grid.x*3+s.grid.z*7+s.grid.angle*5))%97
  let edge=start-ends[0]
  const run=(a:number,b:number,hi:number,capped:boolean)=>{
    if(b-a<.02)return
    if(hi>foot)ashlar(s,a,b,foot,hi,.08,detail,seed+Math.round(a))
    s.face(a,b,deep,foot,.08,stone,EXPOSED,b-a,foot-deep)
    if(!capped)return
    // At a corner the end stays just behind the face of the next wall.
    for(const [u,k] of [[a===start-ends[0]?a+.012:a,1],[b===w+ends[1]?b-.012:b,0]]){
      const q=[p(u,deep,-.25),p(u,hi,-.25),p(u,hi,.08),p(u,deep,.08)] as const
      if(k)s.g.quad(q[3],q[2],q[1],q[0],stone,EXPOSED,.33,hi-deep)
      else s.g.quad(q[0],q[1],q[2],q[3],stone,EXPOSED,.33,hi-deep)
    }
    s.box((a+b)/2,(under+top)/2,-.06,b-a+.05,top-under,.4,limestone,SANDED)
  }
  for(const h of gaps){
    run(edge,h.a,under,true)
    if(h.y>foot+.05){
      run(h.a,h.b,h.y-.09,false)
      s.box((h.a+h.b)/2,h.y-.045,-.06,h.b-h.a+.04,.09,.36,limestone,SANDED)
    }
    edge=h.b
  }
  run(edge,w+ends[1],under,true)
}

// Third-floor ribbon. Wide and narrow plaster piers stand in the plane
// of the wall, with the glass set back between them.
export function ribbon(s:Section,w:number,posts:P[],detail:boolean,film?:Section){
  const lo=ledge,hi=soffit+.04,v=-.2,all=[...posts].sort((a,b)=>a[0]-b[0])
  s.block(0,w,ledge-.13,ledge,-.34,.045,plaster,SANDED)
  s.block(0,w,soffit-.012,hi,-.34,-.002,dark,ALUMINUM)
  for(const [c,t] of all)s.block(Math.max(0,c-t/2),Math.min(w,c+t/2),lo,hi,-.4,0,plaster,SANDED)
  const edge=[0,...all.flatMap(([c,t])=>[c-t/2,c+t/2]),w]
  for(let i=0;i<edge.length;i+=2){
    const a=Math.max(0,edge[i]),b=Math.min(w,edge[i+1]),l=b-a
    if(l<.12)continue
    const n=Math.max(1,Math.round(l/1.28)),m=film??s
    m.face(a,b,lo,hi,v,film?'#66787c':tint,film?SMOKED_GLASS:GLASS,n)
    if(film)for(let k=0;k<n;k++){
      // Vertical blinds. Several are drawn aside or only half lowered.
      const r=hash(k+i,Math.round(w*7)),x=a+l*k/n
      if(r>.68)continue
      s.face(x+.03,x+l/n-.03,r<.2?lo+1.1:lo+.03,hi-.03,v-.13,shade('#b9c1bb',.9+.2*hash(i,k)),SANDED)
    }
    if(!detail)continue
    for(const y of [lo+.03,transom,soffit-.04])s.box((a+b)/2,y,v+.03,l,.06,.09,metal,ALUMINUM)
    for(let k=0;k<=n;k++)s.box(Math.min(b-.03,Math.max(a+.03,a+l*k/n)),(lo+hi)/2,v+.03,.055,hi-lo,.09,metal,ALUMINUM)
  }
}

// One mitred strip of the metal eave between the wall and its gutter.
export function eave(s:Section,inner:[P,P],outer:[P,P],detail:boolean,close:[boolean,boolean]=[false,false]){
  const [a,b]=inner,[c,d]=outer,p=s.at,g=s.g,low=lip-.24
  const w=Math.hypot(d[0]-c[0],d[1]-c[1]),t=s.turn(c[0],c[1],Math.atan2(d[1]-c[1],d[0]-c[0]))
  g.quad(p(a[0],flashing,a[1]),p(c[0],lip,c[1]),p(d[0],lip,d[1]),p(b[0],flashing,b[1]),green,STANDING_SEAM)
  g.mapUV(0,1.5,0,0,w,0,w,1.5)
  g.quad(p(b[0],soffit,b[1]),p(d[0],low,d[1]),p(c[0],low,c[1]),p(a[0],soffit,a[1]),dark,ALUMINUM)
  t.face(0,w,low,lip,0,green,ALUMINUM)
  for(const [on,i,o,k] of [[close[0],a,c,0],[close[1],b,d,1]] as [boolean,P,P,number][]){
    if(!on)continue
    const q=[p(i[0],soffit,i[1]),p(i[0],flashing,i[1]),p(o[0],lip,o[1]),p(o[0],low,o[1])] as const
    if(k)g.quad(q[0],q[1],q[2],q[3],green,ALUMINUM)
    else g.quad(q[3],q[2],q[1],q[0],green,ALUMINUM)
  }
  if(!detail)return
  t.box(w/2,lip-.075,.012,w,.02,.03,dark,ALUMINUM)
  t.box(w/2,lip+.01,-.03,w,.035,.09,'#3a7565',ALUMINUM)
  // Boards of the soffit run out from the wall to the gutter.
  const n=Math.round(w/1.2)
  const mix=(m:P,q:P,f:number):P=>[m[0]+(q[0]-m[0])*f,m[1]+(q[1]-m[1])*f]
  for(let i=1;i<n;i++){
    const f=i/n,e=.008/w,i0=mix(a,b,f-e),i1=mix(a,b,f+e),o0=mix(c,d,f-e),o1=mix(c,d,f+e)
    g.quad(p(i1[0],soffit-.004,i1[1]),p(o1[0],low-.004,o1[1]),p(o0[0],low-.004,o0[1]),p(i0[0],soffit-.004,i0[1]),'#152f29')
  }
}

// Plaster parapet above the eave, or the cap of a concrete wall.
export function parapet(s:Section,w:number,foot:number,top:number,detail:boolean,c=plaster,t=.3){
  s.block(0,w,foot,top-.06,-t,-.012,c,SANDED)
  s.box(w/2,top-.03,-t/2,w+.05,.06,t+.08,green,ALUMINUM)
  if(detail&&c===plaster)for(let u=3.05;u<w-1;u+=3.05)s.face(u-.006,u+.006,foot,top-.07,-.008,'#c9a48c')
}
export const roofEdge=(s:Section,w:number,detail:boolean)=>parapet(s,w,20.7,coping,detail)

// Metal trellis of the entrances: a channel at the front, a deeper beam
// on brackets at the wall, and purlins with open sky between them.
export function trellis(s:Section,a:number,b:number,v:number,front:number,top:number,detail:boolean,pitch=.42,across=true){
  if(front<v)[v,front]=[front,v]
  const x=(a+b)/2,z=(v+front)/2,d=front-v
  s.box(x,top-.1,front-.04,b-a,.2,.08,mint,ALUMINUM)
  s.box(x,top-.1,v+.04,b-a,.2,.08,mint,ALUMINUM)
  for(const u of [a+.04,b-.04])s.box(u,top-.1,z,.08,.2,d,mint,ALUMINUM)
  const span=across?b-a:d,n=Math.max(2,Math.round(span/(detail?pitch:pitch*2)))
  for(let i=1;i<n;i++){
    if(across)s.box(a+span*i/n,top-.09,z,.06,.14,d-.1,mint,ALUMINUM)
    else s.box(x,top-.09,v+span*i/n,b-a-.1,.14,.06,mint,ALUMINUM)
  }
}

export function guard(s:Section,a:number,b:number,y:number,v:number,detail:boolean,h=.95){
  s.box((a+b)/2,y+h,v,b-a,.05,.06,green,ALUMINUM)
  s.box((a+b)/2,y+.08,v,b-a,.04,.04,green,ALUMINUM)
  const n=Math.max(1,Math.round((b-a)/(detail?1.2:3)))
  for(let i=0;i<=n;i++)s.box(a+(b-a)*i/n,y+h/2,v,.05,h,.05,green,ALUMINUM)
  if(!detail)return
  // Woven infill, reduced to its horizontal wires and main pickets.
  for(let q=.16;q<h-.04;q+=.075)s.box((a+b)/2,y+q,v,b-a,.014,.014,green,ALUMINUM)
  for(let i=1,k=Math.round((b-a)/.24);i<k;i++)s.box(a+(b-a)*i/k,y+h/2,v,.014,h-.1,.014,green,ALUMINUM)
}

// Octagonal lens in a soffit, facing down.
export function downlight(s:Section,u:number,y:number,v:number,r=.09){
  const k=r*Math.SQRT1_2,p=(a:number,b:number)=>s.at(u+a,y-.012,v+b),g=s.g
  g.quad(p(-r,0),p(-k,-k),p(0,-r),p(k,-k),'#fff0d2',LIGHT)
  g.quad(p(-r,0),p(k,-k),p(r,0),p(k,k),'#fff0d2',LIGHT)
  g.quad(p(-r,0),p(k,k),p(0,r),p(-k,k),'#fff0d2',LIGHT)
}
