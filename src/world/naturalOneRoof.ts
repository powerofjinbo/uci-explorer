import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED,SOLAR,STANDING_SEAM,type XYZ} from './mesh'
import {outlineAt} from './surveySites'
import {annex,annexOutline,eastDeck,main,mainParapet,plantWall,roof,slot,vault,vaultY,wellSide,wells} from './naturalOnePlan'
import {buff,deep,green,membrane,pale,seam,walkway} from './naturalOneWall'

export const deck=roof-.02
const steel='#878c8b',metal='#b9bdbb',dark='#373c3a'

// Curved sheets between the fixed lines of eaves, wells and slots. Their
// ribs run up and over the building.
function sheet(s:Section,u:number,end:number,v:number,front:number,n:number){
  const p=s.at,c=Math.cos(s.grid.angle),k=Math.sin(s.grid.angle)
  const normal=(q:number):XYZ=>{
    const z=(q-vault.v)/vault.R
    return [-k*z,Math.sqrt(1-z*z),c*z]
  }
  for(let i=0;i<n;i++){
    const a=v+(front-v)*i/n,b=v+(front-v)*(i+1)/n
    s.g.smoothPanel([p(u,vaultY(a),a),p(u,vaultY(b),b),p(end,vaultY(b),b),p(end,vaultY(a),a)],
      [normal(a),normal(b),normal(b),normal(a)],steel,STANDING_SEAM,u,a,end-u,b-a)
  }
}

function barrel(s:Section,detail:boolean){
  const {n:north,s:south,w,e}=vault,p=s.at,[a,b]=wells,mid=vault.v
  sheet(s,w,e,north,wellSide.n,4)
  sheet(s,w,e,wellSide.s,south,4)
  for(const [l,r] of [[w,a.w],[b.e,e]]){
    sheet(s,l,r,wellSide.n,slot.n,1)
    sheet(s,l,r,slot.s,wellSide.s,1)
  }
  sheet(s,a.e,b.w,wellSide.n,mid,1)
  sheet(s,a.e,b.w,mid,wellSide.s,1)
  // Deep green eaves on the long sides.
  const drop=.3
  for(const [t,y] of [[s.turn(w,south),vaultY(south)],[s.turn(e,north,Math.PI),vaultY(north)]] as const){
    t.face(0,e-w,y-drop,y,0,green,ALUMINUM,(e-w)/3,1)
  }
  const under=(v:number,front:number)=>s.g.quad(p(e,vaultY(v)-drop,v),p(e,vaultY(front)-drop,front),
    p(w,vaultY(front)-drop,front),p(w,vaultY(v)-drop,v),deep,ALUMINUM,(e-w)/1.2,1)
  under(north,plantWall.n)
  under(plantWall.s,south)
  // Verge trim along both gables.
  const n=detail?12:6
  for(let i=0;i<n;i++){
    const v=north+(south-north)*i/n,f=north+(south-north)*(i+1)/n
    if(f>slot.n&&v<slot.s){
      // Keep the slots open to the sky.
      for(const [l,r] of [[v,Math.min(f,slot.n)],[Math.max(v,slot.s),f]])if(r-l>.01)verge(l,r)
    }else verge(v,f)
  }
  function verge(v:number,f:number){
    const h=.24
    s.g.quad(p(w,vaultY(v)-h,v),p(w,vaultY(v),v),p(w,vaultY(f),f),p(w,vaultY(f)-h,f),dark,ALUMINUM)
    s.g.quad(p(e,vaultY(f)-h,f),p(e,vaultY(f),f),p(e,vaultY(v),v),p(e,vaultY(v)-h,v),dark,ALUMINUM)
  }
}

// Concrete end walls continue flush up to the barrel. The slot divides
// each into two halves.
function gable(s:Section,u:number,east:boolean,detail:boolean){
  const p=s.at,x=u+(east?.004:-.004),lip=.05
  for(const [a,b] of [[plantWall.n,slot.n],[slot.s,plantWall.s]]){
    const n=4
    for(let i=0;i<n;i++){
      const v=a+(b-a)*i/n,f=a+(b-a)*(i+1)/n
      const [l,r]=east?[f,v]:[v,f]
      s.g.quad(p(u,mainParapet,r),p(u,vaultY(r)-lip,r),p(u,vaultY(l)-lip,l),p(u,mainParapet,l),pale,SANDED,f-v,2.4)
    }
    // The ends of the gable step down to the parapets.
    if(detail)for(const y of [mainParapet,27.58,28.24,28.89,29.5]){
      const reach=Math.sqrt(Math.max(0,2*vault.R*(vault.crown-lip-y)))
      const l=Math.max(a,vault.v-reach),r=Math.min(b,vault.v+reach)
      if(r-l<.2)continue
      const [c,d]=east?[r,l]:[l,r]
      s.g.quad(p(x,y-.011,d),p(x,y+.011,d),p(x,y+.011,c),p(x,y-.011,c),seam)
    }
  }
}

function plantFloor(s:Section,detail:boolean){
  const w=main.e-main.w,top=(v:number)=>vaultY(v)-.12
  const wall=(t:Section,l:number,v:number)=>t.face(0,l,deck,top(v),0,'#4b665d',LOUVER,Math.round(l/1.5),16)
  wall(s.turn(main.e,plantWall.n,Math.PI),w,plantWall.n)
  wall(s.turn(main.w,plantWall.s),w,plantWall.s)
  // Side walls are set back below the edges of the two roof wells.
  const inner=[1.25,8.95]
  for(const {w:l,e:r} of wells){
    wall(s.turn(l,inner[0]),r-l,inner[0])
    wall(s.turn(r,inner[1],Math.PI),r-l,inner[1])
    s.lid(l,r,...inner as [number,number],deck,membrane,MEMBRANE)
    const cheek=(t:Section)=>t.face(0,inner[1]-inner[0],deck,top(inner[0]),0,buff,SANDED,7.7,4.5)
    if(l===wells[0].w)cheek(s.turn(r,inner[1],-Math.PI/2))
    else cheek(s.turn(l,inner[0],Math.PI/2))
  }
  // Slots at the outer ends open into the wells.
  const [a,b]=wells
  for(const [u,v,length,turn] of [
    [main.w,slot.n,a.w-main.w,0],[a.w,slot.s,a.w-main.w,Math.PI],
    [b.e,slot.n,main.e-b.e,0],[main.e,slot.s,main.e-b.e,Math.PI],
  ])s.turn(u,v,turn).face(0,length,deck,vaultY(slot.n)-.05,0,buff,SANDED,length,4.6)
  s.lid(b.e,main.e,slot.n,slot.s,deck,membrane,MEMBRANE)
  // Short returns beside the slots close the outer ends of each well.
  for(const [l,r] of [[inner[0],slot.n],[slot.s,inner[1]]]){
    for(const t of [s.turn(a.w,r,-Math.PI/2),s.turn(b.e,l,Math.PI/2)])
      t.face(0,r-l,deck,top(inner[0]),0,buff,SANDED,r-l,4.5)
  }
  s.box(main.e-.17,29.55,(slot.n+slot.s)/2,.3,.62,slot.s-slot.n,green,ALUMINUM)
  // Edges of the sheet roof and the exposed beams across the openings.
  for(const {w:l,e:r} of wells){
    s.turn(l,wellSide.n).face(0,r-l,vaultY(wellSide.n)-.34,vaultY(wellSide.n),0,green,ALUMINUM)
    s.turn(r,wellSide.s,Math.PI).face(0,r-l,vaultY(wellSide.s)-.34,vaultY(wellSide.s),0,green,ALUMINUM)
  }
  for(const u of [-37.8,-34.3,-27.6,-21.2,-13.95,-7.4,-.6,2.85])
    s.box(u,29.72,vault.v,.2,.36,wellSide.s-wellSide.n,green,ALUMINUM)
  if(!detail)return
  for(const [l,r,v,f] of [[-33,-28,3.8,6.3],[-25.7,-21.7,4.2,6.1],[-7,-1.8,3.8,6.3]])
    s.block(l,r,deck,25.6,v,f,'#c3c3bd',MEMBRANE)
}

const ducts=[{v:-8.85,y:26.62,east:.8,wall:plantWall.n},{v:19,y:26.55,east:.6,wall:plantWall.s}]
const radii:[number,number][]=[[-36.2,.35],[-33.5,.35],[-33,.5],[-30.2,.5],[-29,.85],[-6.5,.85],[-5.2,.5],[-2,.5],[-1.4,.35]]

// Insulated extract mains taper away from a central riser.
function extract(s:Section,detail:boolean){
  const sides=detail?14:7
  for(const {v,y,east,wall} of ducts){
    const run:[number,number][]=[...radii,[east,.35]]
    for(let i=1;i<run.length;i++){
      const [a,r]=run[i-1],[b,q]=run[i]
      s.pipe([a,y,v],[b,y,v],r,metal,sides,q)
    }
    s.pipe([run[0][0]-.012,y,v],[run[0][0],y,v],.002,metal,sides,.35)
    s.pipe([east,y,v],[east+.012,y,v],.35,metal,sides,.002)
    const [l,r]=wall<0?[v-1.02,wall]:[wall,v+1.02]
    s.block(-18.6,-16.4,deck,27.5,l,r,'#aeb2ae',ALUMINUM)
    if(!detail)continue
    for(let u=-35.4;u<.3;u+=2.98){
      const j=run.findIndex(([x])=>x>u),[a,p]=run[j-1],[b,q]=run[j],k=p+(q-p)*(u-a)/(b-a)
      if(u>-19&&u<-16)continue
      s.pipe([u-.04,y,v],[u+.04,y,v],k+.045,'#a2a7a5',sides)
      // Saddles carry the main clear of the membrane.
      s.block(u-.05,u+.05,deck,y-k*.82,v-k*.62,v+k*.62,'#8b908d')
    }
  }
}

// Four tall stacks. Laser pulses miss their thin rims, so their height is
// from photographs and shadows. Square elbows feed them from both sides.
export const stacks=[
  {u:-31.8,top:33.15,from:2.7},{u:-29.1,top:33.2,from:7.8},
  {u:-5.9,top:33.1,from:7.8},{u:-2.9,top:33.15,from:2.7},
]
function chimneys(s:Section,detail:boolean){
  const v=5.1,p=s.at,light='#c4c5bd'
  for(const {u,top,from} of stacks){
    s.post(u,deck,v,.7,top-deck,light,detail?18:8)
    s.post(u,top,v,.6,.012,'#2a2d2c',detail?18:8)
    if(detail)for(const y of [27.4,30.4,top-.09])s.post(u,y,v,.735,.07,'#aaaca4',18)
    // Sloping square elbow in section along +v or -v.
    const out=Math.sign(from-v),near=v+out*.55,w=.56,lo=27.25,hi=28.25,h=.62
    const q=(x:number,f:number,y:number)=>p(u+x*w,y,f)
    const [l,r]=out>0?[-1,1]:[1,-1]
    s.g.quad(q(l,near,hi+h),q(l,from,lo+h),q(r,from,lo+h),q(r,near,hi+h),metal)
    s.g.quad(q(r,near,hi-h),q(r,from,lo-h),q(l,from,lo-h),q(l,near,hi-h),'#8d918e')
    s.g.quad(q(r,from,lo-h),q(r,from,lo+h),q(l,from,lo+h),q(l,from,lo-h),metal)
    s.g.quad(q(l,from,lo-h),q(l,from,lo+h),q(l,near,hi+h),q(l,near,hi-h),'#a7aba7')
    s.g.quad(q(r,near,hi-h),q(r,near,hi+h),q(r,from,lo+h),q(r,from,lo-h),'#a7aba7')
    s.block(u-.5,u+.5,deck,lo-.3,Math.min(from,from-out*.9),Math.max(from,from-out*.9),'#9fa39f',ALUMINUM)
  }
}

function terraces(s:Section,detail:boolean){
  const t=.5,{w,e}=main
  for(const [v,f] of [[main.n+t,plantWall.n],[plantWall.s,main.s-t]]){
    s.lid(w+t,e-t,v,f,deck,membrane,MEMBRANE)
    if(!detail)continue
    // Red walkway sheets run beside the parapets and cross at the ends.
    const edge=v<0?[v,v+.95]:[f-.95,f]
    s.lid(w+t,e-t,edge[0],edge[1],deck+.02,walkway,MEMBRANE)
    const rest=v<0?[edge[1],f]:[v,edge[0]]
    for(const u of [-36.9,1.3])s.lid(u-.5,u+.5,rest[0],rest[1],deck+.02,walkway,MEMBRANE)
    s.lid(e-t-.95,e-t,rest[0],rest[1],deck+.02,walkway,MEMBRANE)
  }
  s.block(-39.2,-37.3,deck,27.47,-8.35,-6.9,'#c0c2bc',ALUMINUM)
  s.block(-39,-37.5,deck,26.35,-10.2,-8.35,'#adb0ab',ALUMINUM)
}

export type Row={a:number,b:number,v:number,f:number,n:number,hi:number,lo:number}
const north=[-29.45,-27.06,-24.59,-22.13,-19.67],top=26.41,foot=25.78
// Panel rows in the turned grid of the north wing.
export const solar:Row[]=[
  ...north.map(v=>({a:22.3,b:45.4,v,f:v+1.82,n:23,hi:top,lo:foot})),
  {a:22.1,b:35.4,v:-17.17,f:-15.44,n:13,hi:top,lo:foot},
  ...[[25.2,-6.84],[25.2,-4.2],[24.2,-1.67],[24.1,.66]].map(([a,v])=>({a,b:a+4.15,v,f:v+1.72,n:4,hi:26.38,lo:25.72})),
  ...[3.22,5.63,8.05].map(v=>({a:16.05,b:28.2,v,f:v+1.8,n:12,hi:26.32,lo:25.69})),
]
function panels(s:Section,detail:boolean){
  const p=s.at,g=s.g,d=.045,frame='#8f9493'
  for(const {a,b,v,f,n,hi,lo} of solar){
    g.quad(p(a,hi,v),p(a,lo,f),p(b,lo,f),p(b,hi,v),'#193055',SOLAR,n,1)
    g.quad(p(b,hi-d,v),p(b,lo-d,f),p(a,lo-d,f),p(a,hi-d,v),'#50575a')
    g.quad(p(a,hi-d,v),p(a,hi,v),p(b,hi,v),p(b,hi-d,v),frame,ALUMINUM)
    s.face(a,b,lo-d,lo,f,frame,ALUMINUM)
    g.quad(p(a,hi-d,v),p(a,lo-d,f),p(a,lo,f),p(a,hi,v),frame)
    g.quad(p(b,lo-d,f),p(b,hi-d,v),p(b,hi,v),p(b,lo,f),frame)
    if(!detail)continue
    const legs=Math.max(2,Math.round((b-a)/3.2))
    for(let i=0;i<=legs;i++){
      const u=a+.35+(b-a-.7)*i/legs
      s.box(u,roof+.05,(v+f)/2,.12,.1,f-v+.3,'#b6b6ae')
      s.pipe([u,roof+.08,v+.12],[u,hi-.08,v+.12],.025,frame,4)
    }
  }
}

function eastRoof(s:Section,detail:boolean){
  s.g.cap(outlineAt(s.grid,eastDeck),[],roof,membrane,MEMBRANE)
  s.block(22.25,23.75,roof,25.75,.45,1.95,'#c9c8c0',ALUMINUM)
  s.block(29.55,30.45,roof,25.72,-7.05,-6.15,'#c1c1ba',ALUMINUM)
  const sides=detail?16:8
  for(const [u,v,y,r] of [[23.4,-7.8,26.06,.5],[25,-7.7,26.24,.5],[25.1,-9.1,25.72,.42],[13,10.4,25.8,.4]]){
    s.post(u,roof,v,r*.72,y-roof-.16,metal,sides)
    s.post(u,y-.16,v,r,.16,'#cdceca',sides,r*.55)
  }
  if(!detail)return
  const red=(a:number,b:number,v:number,f:number)=>s.lid(a,b,v,f,roof+.02,walkway,MEMBRANE)
  red(10.8,21.4,4.1,5.5)
  red(21.4,24.8,2.4,5.5)
  red(21.4,24.8,-.4,.45)
  red(21.4,22.25,.45,2.4)
  red(23.75,24.8,.45,2.4)
  red(22.3,26.2,-10.2,-6.7)
}

function annexRoof(s:Section){
  s.g.cap(outlineAt(s.grid,annexOutline),[],annex.roof,membrane,MEMBRANE)
}

export function naturalRoof(s:Section,w:Section,detail:boolean){
  barrel(s,detail)
  gable(s,main.w,false,detail)
  gable(s,main.e,true,detail)
  plantFloor(s,detail)
  terraces(s,detail)
  extract(s,detail)
  chimneys(s,detail)
  eastRoof(s,detail)
  panels(w,detail)
  annexRoof(s)
}
