import { Section } from './construction'
import { ALUMINUM, GLASS, LOUVER, PRECAST, SANDED, SMOKED_GLASS, type Batch, type Tint, type XYZ } from './mesh'
import { aggregate, bay, bronze, buff, buffShade, crown, deck, eaveAt, sag } from './crawfordHallPlan'

// One casting spans from slot to slot. Its barrel face is cut by half of a
// capsule at either side, and a deep channel divides the pair of stems. The
// channel continues through the flare and splits the square stub on top.
export type Panel={cove:number,low:number,high:number,stub:number,slotLow?:number,slotHigh?:number,
  infill:number,stem:number,flare:number}
export type Kind='solid'|'spandrel'|'door'|'louver'|'glass'|'open'
export type Bay={kind:Kind,lit?:boolean}

// Widths regressed over 31 bays in two photographs, seen from both sides.
const half=bay/2,slit=.03,edge=half-slit,radius=.152,reveal=.34,channel=.50
const post=.137,cut=.012
const joint='#a08d70',shadow='#7b6a54',slotFill='#65564a',pane='#2b3a4e'
// The shelf behind the crown sweeps up to the coping, as 1,900 returns on
// both roofs show once the width of the laser footprint is allowed for.
const cove=[[.72,.13],[.42,.42],[.15,1]] as const
export const face=(u:number)=>crown-sag*(u/edge)**2

function normal(s:Section,u:number,v:number):XYZ{
  const l=Math.hypot(u,v),{c,s:q}=s.grid
  return [(c*u-q*v)/l,0,(q*u+c*v)/l]
}
type Curve={at:(u:number)=>number,slope:(u:number)=>number}
const barrel:Curve={at:face,slope:u=>2*sag*u/(edge*edge)}

// A vertical strip of the barrel with independent heights on its two sides.
function strip(s:Section,f:Curve,a:number,b:number,low:[number,number],high:[number,number]){
  const p=s.at,l=normal(s,f.slope(a),1),r=normal(s,f.slope(b),1)
  s.g.smoothPanel([p(b,low[1],f.at(b)),p(b,high[1],f.at(b)),p(a,high[0],f.at(a)),p(a,low[0],f.at(a))],
    [r,r,l,l],buff,SANDED,0,0,b-a,high[0]-low[0])
}
function under(s:Section,a:number,b:number,y:number,back:number,f:Curve,tint:Tint){
  const p=s.at
  s.g.quad(p(a,y,back),p(b,y,back),p(b,y,f.at(b)),p(a,y,f.at(a)),tint)
}
export function soffit(s:Section,a:number,b:number,v:number,front:number,y:number,tint:Tint){
  const p=s.at
  s.g.quad(p(a,y,v),p(b,y,v),p(b,y,front),p(a,y,front),tint)
}

// Rectangular rings with a free back edge. The hidden face against the
// wall is omitted, as are the lower ends that stand on a deck.
export type Ring=[y:number,left:number,right:number,back:number,front:number]
export function sweep(s:Section,rows:Ring[],tint:Tint,cap=true,finish=SANDED,side:Tint=tint){
  const p=s.at
  for(let i=1;i<rows.length;i++){
    const [y,l,r,b,f]=rows[i-1],[h,m,q,c,e]=rows[i]
    s.g.quad(p(r,y,f),p(q,h,e),p(m,h,e),p(l,y,f),tint,finish)
    s.g.quad(p(r,y,b),p(q,h,c),p(q,h,e),p(r,y,f),side,finish)
    s.g.quad(p(l,y,f),p(m,h,e),p(m,h,c),p(l,y,b),side,finish)
  }
  const [y,l,r,b,f]=rows[rows.length-1]
  if(cap)s.lid(l,r,b,f,y,tint)
}

function capsule(low:number,high:number,n:number){
  const pts:[number,number][]=[]
  for(let i=0;i<=n;i++){
    const t=Math.PI*i/n
    pts.push([radius*Math.cos(t),high-radius+radius*Math.sin(t)])
  }
  for(let i=0;i<=n;i++){
    const t=Math.PI*(1+i/n)
    pts.push([radius*Math.cos(t),low+radius+radius*Math.sin(t)])
  }
  return pts
}

function slotted(s:Section,p:Panel,lit:boolean){
  const low=p.slotLow!,high=p.slotHigh!,n=6
  const loop=capsule(low,high,n)
  for(let i=0;i<n;i++){
    const [b,y]=loop[i],[a,h]=loop[i+1]
    strip(s,barrel,a,b,[h,y],[p.high,p.high])
    const [l,j]=loop[n+1+i],[r,k]=loop[n+2+i]
    strip(s,barrel,l,r,[p.low,p.low],[j,k])
  }
  const back=crown-reveal,q=s.at
  for(let i=0;i<loop.length;i++){
    const [u,y]=loop[i],[a,h]=loop[(i+1)%loop.length]
    s.g.quad(q(u,y,face(u)),q(a,h,face(a)),q(a,h,back),q(u,y,back),buffShade,SANDED)
  }
  s.face(-radius,radius,low,high,back,lit?pane:slotFill,lit?GLASS:PRECAST)
  // The casting joint runs above and below each capsule.
  for(const [y,h] of [[p.low,low],[high,p.high]])s.face(-.007,.007,y+.004,h-.004,crown+.002,joint)
}

function door(s:Section,v:number,detail:boolean){
  const head=3.65
  s.face(-.49,.49,deck+.012,head-.045,v+.012,'#cbbb99',ALUMINUM)
  if(!detail)return
  for(const k of [-1,1])s.box(k*.507,(deck+head)/2,v+.026,.047,head-deck,.07,'#b5a27e',ALUMINUM)
  s.box(0,head-.02,v+.026,1.06,.05,.07,'#b5a27e',ALUMINUM)
  s.box(.385,deck+1.02,v+.055,.055,.21,.05,bronze,ALUMINUM)
  s.box(0,deck+.02,v+.09,1.02,.026,.19,'#8d897f',ALUMINUM)
  for(const y of [.24,1.18,2.07])s.box(-.478,deck+y,v+.043,.026,.11,.03,'#8d897f',ALUMINUM)
}
function louver(s:Section,v:number,detail:boolean){
  const head=3.65
  s.face(-.5,.5,deck+.04,head,v+.01,'#443c34',LOUVER)
  if(!detail)return
  for(const k of [-1,1])s.box(k*.492,(deck+head)/2,v+.045,.04,head-deck,.08,bronze,ALUMINUM)
  for(let i=0;i<15;i++){
    const y=deck+.12+i*.153,p=s.at
    s.g.quad(p(.472,y,v+.085),p(.472,y+.085,v+.022),p(-.472,y+.085,v+.022),p(-.472,y,v+.085),'#62574a',ALUMINUM)
  }
}

// The training hall is glazed from a low bronze rail up to the ceiling
// line. A dark band behind the flares hides the roof framing inside.
function window(s:Section,p:Panel,detail:boolean,film?:Section){
  const v=p.infill,sill=2.05,head=4.35,w=half-post
  s.face(-w,w,deck,sill,v,'#2c3545',ALUMINUM)
  s.face(-w,w,head,p.low,v,'#2a323f',ALUMINUM)
  if(film){
    film.face(-w,w,sill,head,v,'#6d7677',SMOKED_GLASS)
    // Line the room side of the wall, seen through the opposite windows.
    const t=s.turn(0,0,Math.PI),q=.0006-v
    t.face(-half,half,deck,sill,q,'#263147')
    t.face(-half,half,head,p.low,q,'#263147')
    for(const k of [-1,1])t.face(k<0?-half:w,k<0?-w:half,sill,head,q,'#c9b896')
  }else s.face(-w,w,sill,head,v,'#33424c',GLASS)
  if(!detail)return
  for(const y of [deck+.05,sill,head])s.box(0,y,v+.02,w*2,.06,.09,bronze,ALUMINUM)
  for(const k of [-1,1])s.box(k*(w-.14),(sill+head)/2,v+.02,.05,head-sill,.09,bronze,ALUMINUM)
}

export function castBay(s:Section,p:Panel,b:Bay,detail:boolean,film?:Section){
  if(detail&&p.slotLow)slotted(s,p,!!b.lit)
  else {
    // Mapped in one piece from a distance, with a thin capsule laid on it.
    strip(s,barrel,-radius,radius,[p.low,p.low],[p.high,p.high])
    if(p.slotLow){
      const y=p.slotLow,h=p.slotHigh!,v=crown+.004
      s.face(-radius*.86,radius*.86,y+.05,h-.05,v,b.lit?pane:slotFill)
    }
  }
  const stops=detail?[radius,.42,edge]:[radius,edge]
  for(let i=1;i<stops.length;i++)for(const k of [-1,1]){
    const a=k<0?-stops[i]:stops[i-1],c=k<0?-stops[i-1]:stops[i]
    strip(s,barrel,a,c,[p.low,p.low],[p.high,p.high])
  }
  const at=s.at,rim=face(edge)
  if(detail)for(const k of [-1,1]){
    const u=k*edge,a=k<0?rim:channel,c=k<0?channel:rim
    s.g.quad(at(u,p.low,a),at(u,p.high,a),at(u,p.high,c),at(u,p.low,c),shadow,SANDED)
  }
  // Shelves and soffits share every station of the barrel, so the curved
  // arris stays closed when seen from the lawn or from the air.
  const arcs=detail&&p.slotLow?[-.866,-.5,0,.5,.866].map(k=>k*radius):[]
  const rows=[...stops.map(u=>-u).reverse(),...arcs,...stops]
  const back=b.kind==='open'?eaveAt:p.infill
  for(let i=1;i<rows.length;i++){
    const l=rows[i-1],r=rows[i]
    under(s,l,r,p.low,back,barrel,'#8d7c63')
    s.g.quad(at(l,p.high+p.cove*.13,.72),at(l,p.high,face(l)),at(r,p.high,face(r)),at(r,p.high+p.cove*.13,.72),'#ded0b2')
  }
  const sweepUp=detail?cove:[cove[0],cove[2]]
  for(let i=1;i<sweepUp.length;i++){
    const [d,h]=sweepUp[i-1],[e,k]=sweepUp[i]
    s.g.quad(at(-half,p.high+p.cove*k,e),at(-half,p.high+p.cove*h,d),at(half,p.high+p.cove*h,d),at(half,p.high+p.cove*k,e),'#ded0b2')
  }
  if(b.kind==='open'){
    // The link abuts this bay, so only its room side is ever seen.
    if(film)s.turn(0,0,Math.PI).face(-half,half,deck,p.low,.0006-p.infill,'#c9b896')
    return
  }
  if(b.kind==='glass'){window(s,p,detail,film);return}
  const v=p.infill
  const top=b.kind==='spandrel'?4.48:p.low
  s.face(-half,half,deck,top,v,aggregate,PRECAST)
  if(b.kind==='spandrel'){
    // The cast spandrel is almost flush with the stems beside it.
    const front=p.stem-.025
    s.face(-half,half,top,p.low,front,buff,SANDED)
    soffit(s,-half,half,v,front,top,buffShade)
  }
  if(b.kind==='door')door(s,v,detail)
  if(b.kind==='louver')louver(s,v,detail)
}

// Successive heights along the quarter ellipse of the supporting flare.
function flare(p:Panel,n:number){
  const start=p.low-p.flare,out=face(edge)-.012
  return Array.from({length:n+1},(_,i)=>{
    const t=Math.PI/2*i/n
    return {y:start+p.flare*Math.sin(t),v:p.stem+(out-p.stem)*(1-Math.cos(t)),w:post+.12*(1-Math.cos(t))**1.6}
  })
}
export function shoulders(p:Panel,back:number,front=0):[number,number,number][]{
  const h=p.stub-p.high
  return ([[0,.50,.92],[.07,.37,.72],[.18,.26,.55],[.36,.19,.43],[.58,.155,.36],[1,.145,.33]] as const)
    .map(([t,w,f])=>[p.high+t*h,w,Math.max(back+.05,f+front)])
}

// The stubs stand a little above the coping, so their tips have a back.
function tip(s:Section,p:Panel,back:number){
  s.turn(0,0,Math.PI).face(-.145,.145,p.stub-.16,p.stub,-back,buffShade,SANDED)
}

export function castRib(s:Section,p:Panel,lower:boolean,detail:boolean,back=eaveAt,front=0){
  tip(s,p,back)
  if(!detail){
    const y=lower?deck:p.low
    s.face(-slit-.004,slit+.004,p.low,p.high,face(edge)+.002,shadow)
    if(lower){
      const bottom=p.low-p.flare,out=face(edge)
      sweep(s,[[y,-post,post,p.infill,p.stem],[bottom,-post,post,p.infill,p.stem],[p.low,-.25,.25,p.infill,out-.02]],buff,false)
    }
    sweep(s,[[p.high,-.3,.3,back,.7+front],[p.high+.3*(p.stub-p.high),-.17,.17,back,.45+front],
      [p.stub,-.145,.145,back,.33+front]],buff)
    return
  }
  s.face(-slit,slit,p.low,p.high,channel,shadow)
  const rows=shoulders(p,back,front)
  for(const k of [-1,1]){
    const ring=(y:number,w:number,b:number,f:number,gap:number):Ring=>k<0?[y,-w,-gap,b,f]:[y,gap,w,b,f]
    sweep(s,rows.map(([y,w,f])=>ring(y,w,back,f,.026)),buff)
    if(lower){
      const curve=flare(p,6)
      sweep(s,[ring(deck,post,p.infill,p.stem,cut),...curve.map(q=>ring(q.y,q.w,p.infill,q.v,cut))],
        buff,false,SANDED,'#c5b28d')
    }
  }
  for(const k of [-1,1])soffit(s,k<0?-slit:.026,k<0?-.026:slit,channel,rows[0][2],p.high,shadow)
  s.face(-.03,.03,p.high,p.stub-.003,back+.06,shadow)
  if(!lower)return
  const at=s.at,curve=[{y:deck,v:p.stem},...flare(p,4)]
  for(let i=1;i<curve.length;i++){
    const a=curve[i-1],b=curve[i]
    s.g.quad(at(cut,a.y,a.v-.05),at(cut,b.y,b.v-.05),at(-cut,b.y,b.v-.05),at(-cut,a.y,a.v-.05),shadow)
  }
}

// Half a stem of either elevation, joined by a chamfer. Plan points are
// distances from the two grid lines; the frame looks along the diagonal.
function cornerStem(s:Section,p:Panel,n:number){
  const out=face(edge)-.012,start=p.low-p.flare
  const ring=(y:number,k:number)=>{
    const f=p.stem+(out-p.stem)*k,w=post+.12*k**1.6,c=.18-.2*k
    return ([[p.infill,-w],[f,-w],[f,c],[c,f],[-w,f],[-w,p.infill]] as const)
      .map(([a,b])=>s.at((b-a)/Math.SQRT2,y,(a+b)/Math.SQRT2))
  }
  const rows=[ring(deck,0),...Array.from({length:n+1},(_,i)=>{
    const t=Math.PI/2*i/n
    return ring(start+p.flare*Math.sin(t),1-Math.cos(t))
  })]
  for(let i=1;i<rows.length;i++)for(let j=1;j<6;j++)
    s.g.quad(rows[i-1][j],rows[i][j],rows[i][j-1],rows[i-1][j-1],buff,SANDED)
}

// A plain barrel turns the corner at forty five degrees. It has the
// same width as a regular bay and the split stub follows the diagonal.
export function castCorner(s:Section,p:Panel,detail:boolean){
  const w=(face(edge)+half-edge)/Math.SQRT2,out=(face(edge)-half+edge)/Math.SQRT2,rise=.12
  const f:Curve={at:u=>out+rise*(1-(u/w)**2),slope:u=>2*rise*u/(w*w)}
  const at=s.at,g=detail?slit:.02
  const near=(p.infill+half-edge)/Math.SQRT2,inset=(p.infill-half+edge)/Math.SQRT2
  const y=p.high
  for(const k of [-1,1]){
    const n=detail?3:1
    for(let i=0;i<n;i++){
      const a=g+(w-g)*i/n,b=g+(w-g)*(i+1)/n
      if(k<0)strip(s,f,-b,-a,[p.low,p.low],[y,y])
      else strip(s,f,a,b,[p.low,p.low],[y,y])
    }
  }
  if(detail)s.face(-g,g,p.low,y,out-.24,shadow)
  else s.face(-g-.004,g+.004,p.low,y,f.at(g)+.002,shadow)
  if(detail)for(const k of [-1,1]){
    const a=k<0?f.at(g):out-.24,b=k<0?out-.24:f.at(g)
    // The two walls of the channel face each other across the diagonal.
    s.g.quad(at(-k*g,p.low,a),at(-k*g,y,a),at(-k*g,y,b),at(-k*g,p.low,b),shadow,SANDED)
  }
  if(detail){
    soffit(s,-g,g,out-.24,f.at(g),y-.002,shadow)
    s.face(-.03,.03,y,p.stub-.003,eaveAt*Math.SQRT2+.06,shadow)
  }
  const corner=eaveAt*Math.SQRT2,wall=p.infill*Math.SQRT2
  // The cove turns the corner on the grid lines of both elevations.
  const turn=([[f.at(0),0,w,out],...cove.map(([d,h],i)=>[[.74,.56,.212][i],h,d/Math.SQRT2,d/Math.SQRT2])])
  for(let i=1;i<turn.length;i++){
    const [m,h,a,b]=turn[i-1],[n,k,c,d]=turn[i],lo=y+p.cove*h,hi=y+p.cove*k
    s.g.quad(at(-c,hi,d),at(-a,lo,b),at(0,lo,m),at(0,hi,n),'#ded0b2')
    s.g.quad(at(0,hi,n),at(0,lo,m),at(a,lo,b),at(c,hi,d),'#ded0b2')
  }
  if(p.infill>0){
    s.g.quad(at(-near,p.low,inset),at(0,p.low,wall),at(0,p.low,f.at(0)),at(-w,p.low,out),'#8d7c63')
    s.g.quad(at(0,p.low,wall),at(near,p.low,inset),at(w,p.low,out),at(0,p.low,f.at(0)),'#8d7c63')
  }else{
    s.g.tri(at(0,p.low,wall),at(0,p.low,f.at(0)),at(-w,p.low,out),'#8d7c63')
    s.g.tri(at(0,p.low,wall),at(w,p.low,out),at(0,p.low,f.at(0)),'#8d7c63')
  }
  const back=corner,rows=shoulders(p,back,-.2)
  if(detail)for(const k of [-1,1])
    sweep(s,rows.map(([h,a,b]):Ring=>k<0?[h,-a,-.026,back,b]:[h,.026,a,back,b]),buff)
  else sweep(s,[rows[0],rows[2],rows[5]].map(([h,a,b]):Ring=>[h,-a,a,back,b]),buff)
  tip(s,p,back)
  cornerStem(s,p,detail?6:2)
}

// The frame has its origin at the middle of an elevation, on the grid.
// Bays are counted from the left, as seen from outside.
export function castSide(s:Section,n:number,p:Panel,plan:(i:number)=>Bay,detail:boolean,film?:Batch){
  for(let i=1;i<=n;i++){
    const t=s.turn((i-.5-n/2)*bay)
    castBay(t,p,plan(i),detail,film&&new Section(film,t.grid))
  }
  for(let i=1;i<n;i++)
    castRib(s.turn((i-n/2)*bay),p,plan(i).kind!=='open'||plan(i+1).kind!=='open',detail)
}
