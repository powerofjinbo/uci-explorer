import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED,WALL,shade,type Tint} from './mesh'
import {deck,deckLip,deckPath,deckRim,east,fascia,floor,footing,gallery,inner,lower,north,porch,
  plantDeck,rimWidth,south,southDoor,studioPath,studioRim,studioSoffit,theatrePath,theatreRim,west,westDoor,wing,type P} from './cohenTheatrePlan'

// The two theatre walls are different paints. Against the cream wall in
// the same shade their red ratio is 2.4 but their green ratio is 4.3.
export const terracotta='#a45b42',maroon='#6e3232',cream='#d3cebd',redTrim='#93303c'
export const concrete='#b9b5a9',cap='#c4bcb2',dark='#3a3735',steel='#aeb2b1'

// Walk around an orthogonal plan listed clockwise from above. a and b
// are the mitred ends of the same edge, offset inwards by d.
export function mitred(s:Section,path:P[],d:number,skip:number[],
    draw:(t:Section,w:number,a:number,b:number,i:number)=>void){
  const n=path.length
  const convex=(i:number)=>{
    const [p,q,r]=[path[(i+n-1)%n],path[i%n],path[(i+1)%n]]
    return (q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])>0?1:-1
  }
  for(let i=0;i<n;i++){
    if(skip.includes(i))continue
    const p=path[(i+1)%n],q=path[i],w=Math.hypot(q[0]-p[0],q[1]-p[1])
    // A skipped neighbour is a taller wall, where the coping stops square.
    const e=(k:number,j:number)=>skip.includes((j+n)%n)?0:convex(k)*d
    draw(s.turn(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])),w,e(i+1,i+1),w-e(i,i-1),i)
  }
}
export function parapet(s:Section,path:P[],skip:number[],foot:number,top:number,d:number,c:Tint,m=SANDED,face=true){
  mitred(s,path,d,skip,(t,w,a,b)=>{
    const p=t.at,g=t.g
    if(face)t.face(0,w,foot,top,0,c,m)
    g.quad(p(a,top,-d),p(0,top,0),p(w,top,0),p(b,top,-d),c,m)
    g.quad(p(a,foot,-d),p(a,top,-d),p(b,top,-d),p(b,foot,-d),shade(c,.86),m)
  })
}
// Thin metal cap, projecting past both faces of a parapet.
export function coping(s:Section,path:P[],skip:number[],top:number,d:number,c:Tint,lip=.028,h=.055){
  mitred(s,path,d+lip,skip,(t,w,a,b)=>{
    const p=t.at,g=t.g,l=a?-lip*Math.sign(a):0,r=b===w?w:w+lip*Math.sign(w-b)
    g.quad(p(a,top,-d-lip),p(l,top,lip),p(r,top,lip),p(b,top,-d-lip),c,ALUMINUM)
    t.face(l,r,top-h,top,lip,c,ALUMINUM)
    g.quad(p(0,top-h,0),p(w,top-h,0),p(r,top-h,lip),p(l,top-h,lip),shade(c,.6),ALUMINUM)
    g.quad(p(a,top-h,-d-lip),p(a,top,-d-lip),p(b,top,-d-lip),p(b,top-h,-d-lip),shade(c,.85),ALUMINUM)
  })
}

type Leaf={a:number,b:number,top:number}
const recess=.09
// Painted hollow-metal pair in a shallow recess of the stucco.
function pair(s:Section,{a,b,top}:Leaf,sill:number,c:string,wall:string,detail:boolean){
  const p=s.at,g=s.g,v=-recess
  s.face(a,b,sill,top,v,c,WALL)
  for(const [u,f] of [[a,1],[b,-1]]){
    const q=[p(u,sill,v),p(u,top,v),p(u,top,0),p(u,sill,0)]
    if(f>0)g.quad(q[0],q[1],q[2],q[3],shade(wall,.85),SANDED)
    else g.quad(q[3],q[2],q[1],q[0],shade(wall,.85),SANDED)
  }
  g.quad(p(a,top,v),p(b,top,v),p(b,top,0),p(a,top,0),shade(wall,.7),SANDED)
  s.lid(a,b,v,.02,sill+.012,'#8d8a83',ALUMINUM)
  if(!detail)return
  const mid=(a+b)/2,frame=shade(c,.88)
  for(const u of [a+.025,b-.025])s.box(u,(sill+top)/2,v+.02,.05,top-sill,.05,frame)
  s.box(mid,top-.025,v+.02,b-a-.1,.05,.05,frame)
  s.face(mid-.004,mid+.004,sill+.02,top-.05,v+.002,dark)
  for(const u of [a+.056,b-.056])for(const h of [.27,1.05,1.84])
    s.box(u,sill+h,v+.032,.02,.115,.026,steel,ALUMINUM)
  // One lever set, just left of the meeting stiles in the photograph.
  s.box(mid-.085,sill+.965,v+.008,.055,.2,.016,steel,ALUMINUM)
  s.box(mid-.14,sill+.985,v+.052,.135,.02,.02,steel,ALUMINUM)
  s.pipe([mid-.085,sill+.985,v],[mid-.085,sill+.985,v+.052],.011,steel,7)
  s.box(mid,sill+.12,v+.006,b-a-.16,.2,.008,shade(c,.82))
}
function wallWith(s:Section,w:number,foot:number,top:number,c:string,o?:Leaf,sill=floor){
  if(!o){s.face(0,w,foot,top,0,c,SANDED);return}
  s.face(0,o.a,foot,top,0,c,SANDED)
  s.face(o.b,w,foot,top,0,c,SANDED)
  s.face(o.a,o.b,o.top,top,0,c,SANDED)
  s.face(o.a,o.b,foot,sill+.012,0,concrete,EXPOSED)
}

function theatreWalls(s:Section,detail:boolean){
  const quarter=Math.PI/2,top=theatreRim-.05
  const front=s.turn(west,south),d1={a:southDoor.a-west,b:southDoor.b-west,top:southDoor.top}
  wallWith(front,porch.u-west,footing+4,top,maroon,d1)
  pair(front,d1,floor,'#5f2826',maroon,detail)
  // This wall carries on above the low studio roof.
  front.face(porch.u-west,east-west,2.4,top,0,maroon,SANDED)
  const side=s.turn(west,north,quarter),d2={a:westDoor.a-north,b:westDoor.b-north,top:westDoor.top}
  wallWith(side,south-north,footing+4,top,terracotta,d2)
  pair(side,d2,floor,'#8f4123',terracotta,detail)
  const back=s.turn(inner.deckW,north,Math.PI)
  back.face(0,inner.deckW-west,footing+4,deckLip+.02,0,terracotta,SANDED)
  back.face(inner.deckW-deck.w,inner.deckW-west,deckLip,top,0,terracotta,SANDED)
  back.face(inner.deckW-east,inner.deckW-deck.w,1.1,top,0,terracotta,SANDED)
  s.turn(east,south,-quarter).face(0,south-north,1.1,top,0,maroon,SANDED)
  parapet(s,theatrePath,[],3.85,top,rimWidth,maroon,SANDED,false)
  coping(s,theatrePath,[],theatreRim,rimWidth,cap)
  if(!detail)return
  // Wall pack over the south doors, sounder beside them, and two small
  // plates near the ground, all placed by the resected photograph.
  const at=(u:number)=>u-west
  front.box(at(-9.16),-.63,.075,.2,.3,.15,dark,ALUMINUM)
  front.box(at(-9.16),-.79,.09,.15,.02,.1,'#ded8c6')
  front.box(at(-10.6),-2.08,.035,.17,.17,.07,'#4a1c1e')
  front.box(at(-10.6),-2.08,.075,.09,.09,.012,'#d5d2c9',ALUMINUM)
  front.box(at(-9.69),-1.4,.025,.09,.075,.05,'#8d8781',ALUMINUM)
  front.box(at(-10.95),-3.26,.012,.27,.17,.024,'#9b9a97',ALUMINUM)
  front.box(at(-11.47),-3.27,.012,.13,.15,.024,'#9b9a97',ALUMINUM)
  const t=-2.8-north
  side.box(t,-.62,.09,.76,.21,.18,dark,ALUMINUM)
  side.box(t,-.735,.11,.62,.02,.12,'#ded8c6')
}

function studioWalls(s:Section,detail:boolean){
  const quarter=Math.PI/2,{u,v,end}=porch
  const face=(t:Section,w:number,foot:number,top=fascia)=>t.face(0,w,foot,top,0,cream,SANDED)
  const flank=s.turn(u,south,quarter)
  face(flank,v-south,footing+4)
  face(s.turn(u,v),end-u,footing+3)
  face(s.turn(end,v,-quarter),v-inner.s,footing+3,studioSoffit)
  face(s.turn(end,inner.s),inner.e-end,footing,studioSoffit)
  // Upper gallery walls, set back below the east eaves.
  const e=s.turn(inner.e,inner.s,-quarter)
  face(e,inner.s-inner.n,floor,studioSoffit)
  face(s.turn(inner.e,inner.n,Math.PI),inner.e-inner.deckE,floor,studioSoffit)
  const d=s.turn(inner.deckE,inner.n,-quarter)
  face(d,inner.n-wing.n,floor,studioSoffit)
  d.face(inner.n-wing.n,inner.n-deck.n,floor,deckLip,0,cream,SANDED)
  face(s.turn(inner.deckW,deck.n,quarter),north-deck.n,footing+4,deckLip)
  // Lower storey on the lane.
  face(s.turn(lower.wing,inner.s,-quarter),inner.s-gallery.n,footing,floor-gallery.slab)
  s.turn(lower.wing,gallery.n,Math.PI).face(0,lower.wing-lower.deck,footing,floor-gallery.slab,0,cream,SANDED)
  face(s.turn(lower.deck,gallery.n,-quarter),gallery.n-deck.n,footing,floor-gallery.slab)
  // Red band around every free edge of the studio roof.
  const skip=[6,7]
  mitred(s,studioPath,rimWidth,skip,(t,w,a,b,i)=>{
    const p=t.at
    // The two porch walls already reach the band.
    if(i!==4&&i!==5)t.face(0,w,studioSoffit,fascia,0,cream,SANDED)
    // Above the plant deck the same wall continues to the membrane.
    if(i===0)t.face(wing.e-deck.e,w,1.1,studioSoffit,0,cream,SANDED)
    t.face(0,w,fascia,studioRim-.03,.012,redTrim,WALL)
    t.g.quad(p(0,fascia,0),p(w,fascia,0),p(w,fascia,.012),p(0,fascia,.012),shade(redTrim,.6))
    t.g.quad(p(a,2.4,-rimWidth),p(a,studioRim,-rimWidth),p(b,studioRim,-rimWidth),p(b,2.4,-rimWidth),shade(redTrim,.9))
  })
  coping(s,studioPath,skip,studioRim,rimWidth,redTrim,.02,.045)
  const under=(a:number,v:number,b:number,d:number,y:number,c=cream)=>{
    const p=s.at
    s.g.quad(p(a,y,d),p(a,y,v),p(b,y,v),p(b,y,d),shade(c,.83),SANDED)
  }
  under(end,inner.s,wing.e,wing.s,studioSoffit)
  under(inner.e,wing.n,wing.e,inner.s,studioSoffit)
  under(inner.deckE,wing.n,inner.e,inner.n,studioSoffit)
  under(deck.w-.3,deck.n,inner.deckW,north,deckLip)
  under(inner.deckE,deck.n,deck.e+.35,wing.n,deckLip)
  // Seen from the gallery, the edge of the plant deck closes the gap
  // between the two soffits. It has the thickness of the wall above.
  s.turn(inner.deckE,wing.n+.2).face(0,deck.e-inner.deckE,deckLip,studioSoffit,0,cream,SANDED)
  s.turn(deck.e,wing.n+.2,-quarter).face(0,.2,deckLip,studioSoffit,0,cream,SANDED)
  under(inner.deckE,wing.n,deck.e,wing.n+.2,deckLip)
  if(!detail)return
  // Two louvred vents low on the flank, a curb joint and a hose bibb.
  for(const a of [6.46,8.534]){
    const x=a-south
    flank.box(x+.13,-3.29,.008,.275,.18,.018,'#8b8c88',ALUMINUM)
    for(let i=0;i<5;i++)flank.box(x+.13,-3.357+i*.034,.02,.24,.009,.018,'#6c6d6a',ALUMINUM)
  }
  flank.face(.02,v-south,-3.646,-3.637,.002,'#8f8a7d')
  const jog=s.turn(u,v)
  jog.pipe([.457,-3.95,.09],[.457,-3.5,.09],.022,'#8a4a40',8)
  jog.pipe([.457,-3.56,0],[.457,-3.56,.15],.018,'#8a4a40',8)
  jog.box(.457,-3.49,.09,.07,.035,.07,'#6d3a34',ALUMINUM)
}

// The plant deck has a flared stucco edge, 35 cm wider at the soffit.
function plantEdges(s:Section){
  const p=s.at,g=s.g,flare=.35,top=deckRim
  const e0=deck.e,e1=deck.e+flare,w0=deck.w,w1=deck.w-.3,n=deck.n
  g.quad(p(e1,deckLip,n),p(e0,top,n),p(e0,top,wing.n),p(e1,deckLip,wing.n),cream,SANDED)
  g.quad(p(w1,deckLip,north),p(w0,top,north),p(w0,top,n),p(w1,deckLip,n),cream,SANDED)
  g.tri(p(e1,deckLip,wing.n),p(e0,top,wing.n),p(e0,deckLip,wing.n),cream,SANDED)
  // The north end butts against the flytower of the Claire Trevor
  // Theatre. Closing it keeps the wing solid whatever stands there.
  const t=s.turn(e1,n,Math.PI),x=(u:number)=>e1-u,y=plantDeck(0,n),q=t.at
  t.face(x(e0),x(w0),deckLip,y,0,cream,SANDED)
  g.tri(q(x(e0),deckLip,0),q(x(e0),top,0),q(0,deckLip,0),cream,SANDED)
  g.tri(q(x(w1),deckLip,0),q(x(w0),top,0),q(x(w0),deckLip,0),cream,SANDED)
  for(const [a,b] of [[e0,e0-.28],[w0+.28,w0]])t.face(x(a),x(b),y,top,0,cream,SANDED)
  t.face(x(inner.deckE),x(inner.deckW),floor-gallery.slab,deckLip,0,cream,SANDED)
  t.face(x(gallery.deckE),x(inner.deckE),floor-gallery.slab,floor,0,concrete,EXPOSED)
  t.face(x(lower.deck),x(inner.deckW),footing,floor-gallery.slab,0,cream,SANDED)
  // Only the two open ends have a curb. The rest abuts taller walls.
  parapet(s,deckPath,[0,2,3,4],1.1,top,.28,cream,SANDED,false)
}

export function cohenTheatreShell(s:Section,detail:boolean){
  theatreWalls(s,detail)
  studioWalls(s,detail)
  plantEdges(s)
}
