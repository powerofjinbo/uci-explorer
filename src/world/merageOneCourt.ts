import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,RAIL_GLASS,SANDED,TERRAZZO,shade,type Batch,type XYZ} from './mesh'
import {bridge,coping,court,deckEdge,deckLevel,deckTip,floors,glassEnd,grade,hallColumns,hallDoors,hallEnd,hallLine,
  hallModule,levelTwo,mullion,mullions,skew,southWall,terrace,vestibule,wingCourt,type MeragePoint as P} from './merageOnePlan'
import {barGuard,dogleg,facadeRun,lens,mergePalette as c,metalDoor,plate,reveal,rim} from './merageOneKit'

// Vision glass between shallow metal spandrels. Laser returns fix all shade
// heights; both dusk cameras agree on the spandrels within six centimetres.
export const courtBands:[number,number][]=[[10.55,11.7],[15.8,16.41],[20.03,20.6],[24.06,24.62],[28.2,coping]]
export const shades=[14.1,18.86,22.96,27.06]
export const shadeReach:P=[.45,1.4]
export const slabEdge:P=[15.62,16.25]
export const hallTransoms=[9.23,10.7,11.78,14.13],hallHead=15.56

export function clearPane(film:Section,a:number,b:number,y:number,top:number,v:number,back=false,tint=c.film,finish=GLASS){
  film.face(a,b,y,top,v,tint,finish)
  if(!back)return
  const p=film.at
  film.g.quad(p(a,y,v-.004),p(a,top,v-.004),p(b,top,v-.004),p(b,y,v-.004),tint,finish)
}

// Glazed guard with a metal handrail and slim joints between panels.
export function glassGuard(s:Section,film:Batch|undefined,a:XYZ,b:XYZ,h=1.05,step=1.55){
  const w=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(w/step))
  const at=(f:number,y:number)=>s.at(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+y,a[2]+(b[2]-a[2])*f)
  s.g.rod(at(0,h),at(1,h),.022,'#b6bcbd',6)
  s.g.rod(at(0,.045),at(1,.045),.03,'#4b5154',4)
  if(!film)return
  for(let i=0;i<n;i++){
    const l=(i+.008)/n,r=(i+.992)/n
    const q=[at(l,.06),at(r,.06),at(r,h-.02),at(l,h-.02)] as [XYZ,XYZ,XYZ,XYZ]
    film.quad(...q,'#a3bcb9',RAIL_GLASS)
    film.quad(q[3],q[2],q[1],q[0],'#a3bcb9',RAIL_GLASS)
  }
}

type Skin={start:number,end:number,levels:number[],posts:number[],gap?:[number,number,number],skirt?:boolean}
function curtain(t:Section,film:Section|undefined,o:Skin){
  const {start,end,levels,posts}=o,w=end-start,mid=(start+end)/2
  for(const k of levels){
    const lo=courtBands[k][1],hi=courtBands[k+1][0],line=shades[k]
    const cuts=o.gap?.[0]===k?[[start,o.gap[1]],[o.gap[2],end]]:[[start,end]]
    if(!film)for(const [a,b] of cuts)t.face(a,b,lo,hi,-.03,c.court,GLASS,Math.max(1,Math.round((b-a)/mullion)))
    if(!film&&o.gap?.[0]===k)t.face(o.gap[1],o.gap[2],line,hi,-.03,c.court,GLASS,2)
    const xs=[start,...posts.filter(x=>x>start+.2&&x<end-.2),end]
    if(film)for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i]
      if(o.gap?.[0]===k&&a>=o.gap[1]-.1&&b<=o.gap[2]+.1){
        clearPane(film,a,b,line+.2,hi,-.03)
        continue
      }
      clearPane(film,a,b,lo,hi,-.03)
    }
    t.box(mid,line,.02,w,.065,.16,c.metal,ALUMINUM)
    for(const y of [lo,hi])t.box(mid,y,.015,w,.07,.17,c.metal,ALUMINUM)
  }
  const skins=o.skirt?levels:[levels[0],...levels.map(k=>k+1)]
  for(const k of skins){
    const [y,top]=courtBands[k]
    t.block(start,end,y,top,-.16,-.012,shade(c.metal,.96).getStyle(),ALUMINUM)
  }
  if(!film)return
  const y=courtBands[skins[0]][0],top=courtBands[levels[levels.length-1]+1][1]
  for(const x of [start+.04,...posts.filter(x=>x>start+.2&&x<end-.2),end-.04])t.box(x,(y+top)/2,.035,.065,top-y,.2,c.metal,ALUMINUM)
}

// Seven horizontal blades on cantilevered arms at every mullion.
function sunshade(t:Section,a:number,b:number,y:number,detail:boolean,posts:number[]){
  const [near,out]=shadeReach
  if(!detail){t.block(a,b,y-.03,y+.02,near,out,c.fin,ALUMINUM);return}
  for(let i=0;i<7;i++)t.box((a+b)/2,y,near+.07+i*(out-near-.1)/6.2,b-a,.036,.105,c.metal,ALUMINUM)
  for(const x of [a+.03,...posts.filter(x=>x>a+.3&&x<b-.3),b-.03])t.box(x,y-.045,(out+.02)/2,.04,.07,out,c.fin,ALUMINUM)
}

// Corridor doors on the rear wall, as widths read from the raised view.
export const corridorDoors:P[][]=[[],[[18.4,19.4],[22.9,23.9],[27.1,28.1],[30.3,31.4]],
  [[-14.95,-13.95],[-9.2,-7.95],[14.85,16.05],[18.8,19.75],[22.2,23.15],[24.95,26],[28.5,29.6]],
  [[-14.45,-13.5],[-9.15,-8.2],[17.8,18.95],[23.2,24.4],[27,28]],
  [[-13.6,-12.6],[12.1,13.05],[13.75,14.6],[18,19.05],[28.1,29.2]]]
export const officeStair:P=[-8,-3.4]
function officeRooms(s:Section){
  const wall='#d8cfb4',floor='#817a6d',ceiling='#e4e0d2',back=1.55,front=court-.17,stair=officeStair
  for(const [k,y] of floors.entries()){
    if(k===0)continue
    const a=k===1?hallEnd+.25:wingCourt-2.45,b=glassEnd-.06,top=courtBands[k][0]+.03
    s.lid(a,b,back,front,y,floor,TERRAZZO)
    plate(s,[[a,back],[b,back],[b,front],[a,front]],top,ceiling,SANDED,true)
    for(const [l,r] of k===1?[[a,b]]:[[a,stair[0]],[stair[1],b]])s.face(l,r,y,top,back,wall,SANDED)
    for(let u=k===1?17.2:-16.1,i=0;u<31;u+=mullion,i++)if(k===1||u<stair[0]||u>stair[1])lens(s,u,top-.012,i%2?3.2:2.3,.075,'#fff0cd',8)
    for(const [i,[l,r]] of corridorDoors[k].entries()){
      s.block(l,r,y,y+2.2,back+.004,back+.045,i%4===2?'#4c504f':'#8a4f2b',SANDED)
      s.box(r-.14,y+1.02,back+.075,.03,.16,.05,'#b8bab4',ALUMINUM)
    }
    if(k===1){s.turn(a,front,-Math.PI/2).face(-.17,front-back,y,top,0,wall,SANDED);continue}
    // Two lifts and a lit directory repeat on each upper floor.
    for(const [l,r] of [[1.5,2.7],[3.3,4.4]]){
      s.block(l-.08,r+.08,y,y+2.25,back+.004,back+.03,'#2f3638',ALUMINUM)
      s.face(l,r,y+.02,y+2.16,back+.04,'#59646b',ALUMINUM)
    }
    s.block(5,5.62,y+1.02,y+2.04,back+.004,back+.05,'#1f272b',ALUMINUM)
    s.face(5.05,5.57,y+1.07,y+1.99,back+.055,'#a9d6e8',LIGHT)
    s.block(6.98,7.36,y+.86,y+1.52,back+.004,back+.09,'#4a5152',ALUMINUM)
    // The corridor turns into the wing behind its own glass wall.
    const side=s.turn(wingCourt-2.45,southWall(wingCourt)-.3,-Math.PI/2),n=southWall(wingCourt)-.3-court
    s.lid(wingCourt-2.45,wingCourt-.17,front,southWall(wingCourt)-.3,y,floor,TERRAZZO)
    plate(s,[[wingCourt-2.45,front],[wingCourt-.17,front],[wingCourt-.17,southWall(wingCourt)-.3],[wingCourt-2.45,southWall(wingCourt)-.3]],top,ceiling,SANDED,true)
    side.face(0,n+court-back,y,top,0,wall,SANDED)
    for(let x=1.6,i=0;x<n;x+=3.07,i++){
      side.block(x-.5,x+.5,y,y+2.18,.004,.045,c.wood,SANDED)
      lens(s,wingCourt-1.2,top-.012,southWall(wingCourt)-.3-x-1.2,.075,'#fff0cd',8)
    }
  }
  s.turn(glassEnd-.06,court,Math.PI/2).face(back-court,-.03,levelTwo,28.25,0,wall,SANDED)
  s.turn(wingCourt-2.45,southWall(wingCourt)-.29,Math.PI).face(-2.3,0,16.35,28.25,0,wall,SANDED)
  // Open office stair visible through the glass beside the terrace door.
  const [l,r]=stair,h=28.25
  s.face(l,r,16.35,h,-1.15,'#cdc4aa',SANDED)
  s.turn(l,back,-Math.PI/2).face(0,2.7,16.35,h,0,'#d3cab0',SANDED)
  s.turn(r,-1.15,Math.PI/2).face(0,2.7,16.35,h,0,'#d3cab0',SANDED)
  s.lid(l,r,-1.15,back,16.35,floor,TERRAZZO)
  plate(s,[[l,-1.15],[r,-1.15],[r,back],[l,back]],h-.02,ceiling,SANDED,true)
  const t=s.turn(r,.2,Math.PI)
  dogleg(t,{floors:floors.slice(2),mids:[18.42,22.52],near:0,start:.45,end:3.3,far:4.4,
    lower:[-1.3,-.06],upper:[.06,1.3],width:[-1.33,1.33]},true)
}

function terraceDoor(s:Section,film:Section|undefined){
  const [a,b]=vestibule,y=16.35,top=18.98,out=1.12,t=s.turn(a,court),w=b-a
  t.block(0,w,top,top+.16,-.05,out+.06,c.metal,ALUMINUM)
  if(!film){
    t.face(0,w,y,top,out,c.court,GLASS,4)
    for(const [q,r] of [facadeRun(t,[0,0],[0,out]),facadeRun(t,[w,out],[w,0])])q.face(0,r,y,top,0,c.court,GLASS)
    return
  }
  const f=film.turn(a,court),xs=[.05,.62,w/2,w-.62,w-.05]
  for(const x of xs)t.box(x,(y+top)/2,out-.03,x===w/2?.1:.09,top-y,.12,'#a4abae',ALUMINUM)
  for(const x of [.05,w-.05])t.box(x,(y+top)/2,.05,.09,top-y,.1,'#a4abae',ALUMINUM)
  for(const h of [y+.09,18.55])t.box(w/2,h,out-.03,w,h<17?.18:.09,.1,'#a4abae',ALUMINUM)
  for(let i=1;i<xs.length;i++)clearPane(f,xs[i-1]+.04,xs[i]-.04,y+.18,18.5,out-.03,true)
  for(const [l,r] of [[[0,0],[0,out]],[[w,out],[w,0]]] as [P,P][]){
    const [q,d]=facadeRun(f,l,r)
    clearPane(q,.05,d-.05,y+.08,18.94,-.03,true)
  }
  for(const x of [w/2-.13,w/2+.13])t.pipe([x,y+.85,out+.08],[x,y+1.3,out+.08],.015,'#d0d3d1',6)
  t.box(w/2,18.8,out+.02,.36,.12,.05,'#d5432d',LIGHT)
}

// Unit pavers follow the bar grid and stop at the diagonal edge.
function deckPaving(s:Section,detail:boolean){
  const bed=terrace.map(([u,v]):P=>[u,v>court?v-.12:v])
  if(!detail){plate(s,bed,deckLevel,'#aaa396',EXPOSED);return}
  const size=.6096,tones=['#b0a99c','#a8a298','#b3a794','#a0a09b']
  for(let i=0;wingCourt+i*size<deckTip;i++){
    const a=wingCourt+i*size,b=Math.min(deckTip,a+size)-.006
    for(let j=0;court+j*size<deckEdge(a)-.3;j++){
      const v=court+j*size,d=v+size-.006,l=Math.min(d,deckEdge(a)-.3),r=Math.min(d,deckEdge(b)-.3)
      const tint=tones[(i*7+j*13+(i*j)%5)%4],p=s.at,y=deckLevel
      if(r>v+.01){s.g.quad(p(a,y,v),p(a,y,l),p(b,y,r),p(b,y,v),tint,EXPOSED);continue}
      const f=(deckEdge(a)-.3-v)/.5011
      if(l>v+.01)s.g.tri(p(a,y,v),p(a,y,l),p(Math.min(b,a+f),y,v),tint,EXPOSED)
    }
  }
  plate(s,bed,deckLevel-.025,'#6f6b64',SANDED)
}

function terraceDeck(s:Section,film:Batch|undefined,detail:boolean){
  deckPaving(s,detail)
  const [low,high]=slabEdge,west:P=[wingCourt,deckEdge(wingCourt)],east:P=[deckTip,deckEdge(deckTip)]
  const [t,w]=facadeRun(s,west,east)
  t.block(0,w,low,high,-.34,0,c.concrete,EXPOSED)
  t.block(0,w,high,deckLevel+.01,-.34,-.03,'#777a78',ALUMINUM)
  const [tip,k]=facadeRun(s,east,[deckTip,court])
  tip.block(0,k,low,deckLevel,-.3,0,c.concrete,EXPOSED)
  plate(s,terrace,low,shade(c.concrete,.95).getStyle(),EXPOSED,true)
  glassGuard(t,film,[.05,deckLevel,-.13],[w-.05,deckLevel,-.13])
  glassGuard(tip,film,[.13,deckLevel,-.13],[k-.03,deckLevel,-.13])
  if(detail)for(let x=2.2;x<w-1;x+=3.43){
    // Form joints align on both the edge beam and the exposed soffit.
    t.face(x-.004,x+.004,low+.02,high,.003,'#7a776f')
  }
  for(const [u,v] of hallColumns){
    const q=s.turn(u,v,skew)
    q.block(-.31,.31,grade-.5,low+.02,-.31,.31,c.concrete,EXPOSED)
    // The slab folds down to each column as a shallow inverted pyramid,
    // widest at the edge beam and coming to a point at the glazing.
    const p=q.at,g=q.g,y=low+.005,h=low-.25,k=.31,front=.36,rear=-1.95,tone=c.concrete
    const down=(a:XYZ,b:XYZ,d:XYZ)=>{g.tri(a,b,d,tone,EXPOSED)}
    for(const j of [-1,1]){
      const A=p(j*.92,y,front),B=p(0,y,rear),C=p(j*k,h,k),D=p(j*k,h,-k)
      for(const f of [[A,C,D],[A,D,B]] as [XYZ,XYZ,XYZ][])if(j>0)down(f[0],f[1],f[2]);else down(f[2],f[1],f[0])
      const E=p(0,y,front),F=p(0,h,k)
      if(j>0){down(A,E,F);down(A,F,C)}else{down(F,E,A);down(C,F,A)}
    }
    g.tri(p(0,y,rear),p(k,h,-k),p(-k,h,-k),tone,EXPOSED)
  }
  if(!detail)return
  // Two cylindrical downlights in every structural bay.
  for(let i=-1;i<4;i++)for(const f of [.3,.7]){
    const u=-12.2+9.19*(i+f),v=deckEdge(u)-1.62
    if(u<wingCourt+1||u>17.8)continue
    s.post(u,low-.42,v,.12,.42,'#686b69',14,.12,ALUMINUM)
    lens(s,u,low-.424,v,.108,'#fff1d6',14)
  }
}

// Full-height glass set back beneath the diagonal terrace edge.
function hallGlass(s:Section,film:Section|undefined){
  const a:P=[wingCourt+.05,hallLine(wingCourt+.05)],b:P=[hallEnd,court]
  const [t,w]=facadeRun(s,a,b),k=w/(hallEnd-wingCourt-.05),x=(u:number)=>(u-a[0])*k
  const f=film&&facadeRun(film,a,b)[0]
  // Both pairs of doors are centred on a mullion, with narrow sidelights.
  const doors=hallDoors.map(([l,r])=>[x(l),x(r)])
  const grid=Array.from({length:30},(_,i)=>hallModule(i-12)).filter(u=>u>a[0]+.4&&u<b[0]-.3).map(x)
  const lines=[0,...grid.filter(q=>!doors.some(([l,r])=>q>l&&q<r)),...doors.flat(),w].sort((m,n)=>m-n)
  const rails=[grade+.06,...hallTransoms,hallHead]
  if(!f)t.face(0,w,grade-.3,hallHead,0,c.court,GLASS,Math.round(w/mullion),4)
  else for(let i=1;i<lines.length;i++){
    const l=lines[i-1],r=lines[i],door=doors.some(d=>Math.abs(d[0]-l)<.1)
    for(let j=door?2:1;j<rails.length;j++)clearPane(f,l,r,rails[j-1],rails[j],0,true)
  }
  for(const [i,q] of rails.entries()){
    if(i===0){
      let last=0
      for(const [l,r] of [...doors,[w,w]]){if(l-last>.1)t.box((last+l)/2,q,.01,l-last,.13,.2,c.metal,ALUMINUM);last=r}
    }else if(f||i%2===1)t.box(w/2,q,.01,w,i===5?.16:.075,.19,c.metal,ALUMINUM)
  }
  const upper=[0,...grid,w],jambs=doors.flat()
  for(const q of [...new Set([...lines,...upper])]){
    const lo=lines.includes(q)?grade:rails[1],hi=jambs.includes(q)?rails[1]:hallHead
    t.box(Math.min(w-.04,Math.max(.04,q)),(lo+hi)/2,.01,.085,hi-lo,.22,c.metal,ALUMINUM)
  }
  t.block(0,w,hallHead,slabEdge[0]+.02,-.1,.1,c.metal,ALUMINUM)
  if(!f)return
  for(const [l,r] of doors){
    // One leaf of each pair stands open to keep the route clear.
    const m=(l+r)/2,top=rails[1]
    t.box(m,8.72,.02,r-l,.09,.12,c.metal,ALUMINUM)
    clearPane(f,l+.06,r-.06,8.77,top,0,true)
    for(const [hinge,dir] of [[l+.06,1],[r-.06,-1]]){
      const leaf=t.turn(hinge,.04,dir*1.45),leafGlass=f.turn(hinge,.04,dir*1.45),n=(r-l)/2-.08
      const p=(q:number)=>dir>0?q:-q,lo=(a:number,b:number)=>[Math.min(p(a),p(b)),Math.max(p(a),p(b))]
      const [g0,g1]=lo(.09,n-.09)
      clearPane(leafGlass,g0,g1,grade+.28,8.55,0,true)
      for(const q of [.045,n-.045])leaf.box(p(q),7.55,0,.09,2.28,.05,'#9ea5a8',ALUMINUM)
      for(const [y,h] of [[grade+.15,.24],[8.62,.12],[7.42,.05]])leaf.box(p(n/2),y,0,n,h,.05,'#9ea5a8',ALUMINUM)
      leaf.pipe([p(n-.16),7.1,.09],[p(n-.16),7.75,.09],.015,'#c9cdcc',6)
    }
  }
}

// Storefront under the overhang. Wide folding leaves front the café.
function cafeFront(s:Section,film:Section|undefined){
  const a=hallEnd,b=33.1,v=2.6,t=s.turn(a,v),w=b-a,f=film?.turn(a,v),y=grade,top=bands0
  const posts=[0,1.35,4.1,6.85,9.6,12.35,15.1,w]
  if(!f)t.face(0,w,y-.2,top,0,c.court,GLASS,12,2)
  else for(let i=1;i<posts.length;i++){
    const l=posts[i-1],r=posts[i],m=(l+r)/2
    clearPane(f,l,r,9.02,top,0,true)
    for(const [p,q] of r-l>2?[[l,m],[m,r]]:[[l,r]]){
      clearPane(f,p+.07,q-.07,y+.2,8.9,0,true)
      t.box((p+q)/2,y+.11,0,q-p-.05,.2,.07,c.metal,ALUMINUM)
      for(const x of [p+.05,q-.05])t.box(x,(y+8.95)/2,.005,.09,8.95-y,.08,c.metal,ALUMINUM)
    }
  }
  for(const x of posts)t.box(Math.min(w-.05,Math.max(.05,x)),(y+top)/2,0,.1,top-y,.16,c.metal,ALUMINUM)
  for(const h of [8.96,top-.05])t.box(w/2,h,.01,w,.1,.17,c.metal,ALUMINUM)
  // Soffit under the projecting second floor, with recessed lights.
  plate(s,[[a,v],[b,v],[b,court],[a,court]],courtBands[0][0]+.01,'#cfc9b9',SANDED,true)
  const side=s.turn(b,v,Math.PI/2)
  side.face(0,court-v,y-.3,top+.2,0,c.stucco,SANDED)
  // The hall glass returns to the storefront behind the last column.
  s.turn(a+.02,court,-Math.PI/2).face(0,court-v,y-.3,top+.02,0,c.court,GLASS,1,2)
  if(f)for(let u=a+1;u<b;u+=2.3)lens(s,u,courtBands[0][0]-.002,3.4,.1,'#fff0cf',10)
}
const bands0=courtBands[0][0]

// Concrete base of the wing and the suspended second-floor link to the
// south-west stair. The slab is visible in both the scan and the photos.
function wingBase(s:Section,film:Batch|undefined,detail:boolean){
  const end=southWall(wingCourt),t=s.turn(wingCourt,end,-Math.PI/2),w=end-hallLine(wingCourt)
  const door={a:1.4,b:2.42,y:levelTwo+.01,top:levelTwo+2.2}
  t.face(0,w,grade-.6,levelTwo,0,c.concrete,EXPOSED)
  t.face(0,door.a,levelTwo,courtBands[1][1],0,c.concrete,EXPOSED)
  t.face(door.b,w,levelTwo,courtBands[1][1],0,c.concrete,EXPOSED)
  t.face(door.a,door.b,door.top,courtBands[1][1],0,c.concrete,EXPOSED)
  reveal(t,door.a,door.b,door.y,door.top,0,-.16,c.concrete,EXPOSED)
  metalDoor(t,door.a+.05,door.b-.05,door.y,door.top-.05,-.16,'#6f7678')
  plate(s,bridge,levelTwo,'#8f8b82',EXPOSED)
  plate(s,bridge,levelTwo-.31,shade(c.concrete,.94).getStyle(),EXPOSED,true)
  rim(s,bridge,levelTwo-.31,levelTwo,c.concrete)
  if(!detail)return
  const [,b,d,e]=bridge,y=levelTwo,inset=.07
  glassGuard(s,film,[b[0]-inset,y,b[1]+.12],[d[0]-inset,y,d[1]-.1])
  barGuard(s,[d[0]-inset,y,d[1]-.1],[(d[0]+e[0])/2,y,(d[1]+e[1])/2-.06])
}

export function merageOneCourt(s:Section,film:Section|undefined,detail:boolean){
  const posts=mullions.map(u=>u-wingCourt).reverse(),t=s.turn(wingCourt,court),f=film?.turn(wingCourt,court)
  const x=(u:number)=>u-wingCourt,w=x(glassEnd)
  if(film)officeRooms(s)
  hallGlass(s,film)
  cafeFront(s,film)
  curtain(t,f,{start:0,end:w,levels:[1,2,3],posts,gap:[1,x(vestibule[0]),x(vestibule[1])]})
  curtain(t,f,{start:x(hallEnd)+.02,end:w,levels:[0],posts,skirt:true})
  t.box(w+.03,(10.55+coping)/2,-.02,.13,coping-10.55,.28,c.metal,ALUMINUM)
  // A square post closes the inside corner of the two glazed wings.
  t.block(-.12,.07,16.3,coping,-.12,.07,c.metal,ALUMINUM)
  t.box(w/2,coping+.02,-.13,w,.05,.36,'#a9b0b3',ALUMINUM)
  for(const [i,y] of shades.entries()){
    const start=i?x(-16.8):x(17.75),stop=x(31.42)
    if(i===1){
      // The low terrace shade breaks around the projecting entrance.
      sunshade(t,start,x(vestibule[0])-.12,y,detail,posts)
      sunshade(t,x(vestibule[1])+.12,stop,y,detail,posts)
    }else sunshade(t,start,stop,y,detail,posts)
  }
  terraceDoor(s,film)
  // The wing repeats the glazed skin without any exterior louvres.
  const end=southWall(wingCourt),wing=s.turn(wingCourt,end,-Math.PI/2),span=end-court
  const line=Array.from({length:14},(_,i)=>span-mullion*i).filter(q=>q>.3)
  curtain(wing,film?.turn(wingCourt,end,-Math.PI/2),{start:0,end:span,levels:[1,2,3],posts:line})
  wing.box(span/2,coping+.02,-.13,span,.05,.36,'#a9b0b3',ALUMINUM)
  wingBase(s,film?.g,detail)
  terraceDeck(s,film?.g,detail)
}
