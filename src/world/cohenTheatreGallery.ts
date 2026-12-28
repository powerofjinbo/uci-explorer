import type {Section} from './construction'
import {ALUMINUM,EXPOSED,MEMBRANE,SANDED,shade} from './mesh'
import {cabinet,deck,floor,footing,gallery as walk,inner,stairBox,wing,type P} from './cohenTheatrePlan'
import {concrete,cream,parapet,steel} from './cohenTheatreShell'

// Horizontal bars between flat posts, the pattern of the front terrace.
// Low returns under the eaves show an open guard with a broad top rail.
export function guard(s:Section,a:P,b:P,foot:number,top:number,pitch:number,detail:boolean,wide=.09,ends=[true,true]){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
  t.box(w/2,top-.03,0,w+(wide>.1?wide:0),.06,wide,steel,ALUMINUM)
  const n=Math.max(1,Math.round(w/pitch)),step=w/n
  for(let i=0;i<=n;i++){
    if(i===0&&!ends[0]||i===n&&!ends[1])continue
    t.box(i*step,(foot+top)/2-.03,0,.06,top-foot-.06,.1,steel,ALUMINUM)
  }
  if(!detail)return
  const rows=6,gap=(top-foot-.06)/(rows+.6)
  for(let j=1;j<=rows;j++)t.pipe([0,top-.06-j*gap,0],[w,top-.06-j*gap,0],.0085,steel,6)
}

function slab(s:Section,a:number,v:number,b:number,d:number){
  const p=s.at,lo=floor-walk.slab
  s.lid(a,b,v,d,floor,concrete,EXPOSED)
  s.g.quad(p(a,lo,d),p(a,lo,v),p(b,lo,v),p(b,lo,d),shade(concrete,.75),EXPOSED)
}

export function cohenTheatreGallery(s:Section,detail:boolean){
  const lo=floor-walk.slab,q=Math.PI/2
  slab(s,inner.deckE,deck.n,walk.deckE,walk.n)
  slab(s,inner.deckE,walk.n,walk.e,inner.n)
  slab(s,inner.e,inner.n,walk.e,inner.s)
  slab(s,inner.e,inner.s,walk.e,walk.s)
  // Exposed slab edges: plant deck, north return, studio side, south end.
  s.turn(walk.deckE,walk.n,-q).face(0,walk.n-deck.n,lo,floor,0,concrete,EXPOSED)
  s.turn(walk.e,walk.n,Math.PI).face(0,walk.e-walk.deckE,lo,floor,0,concrete,EXPOSED)
  s.turn(walk.e,walk.s,-q).face(0,walk.s-walk.n,lo,floor,0,concrete,EXPOSED)
  s.turn(inner.e,walk.s).face(0,walk.e-inner.e,lo,floor,0,concrete,EXPOSED)
  s.turn(inner.e,inner.s,q).face(0,walk.s-inner.s,lo,floor,0,concrete,EXPOSED)
  const line:[P,P,[boolean,boolean]][]=[
    [[walk.deckGuard,deck.n+.06],[walk.deckGuard,wing.n],[true,true]],
    [[walk.deckGuard,wing.n],[walk.guard,wing.n],[false,true]],
    [[walk.guard,wing.n],[walk.guard,walk.s-.06],[false,true]],
    [[inner.e+.1,walk.s-.12],[stairBox.a,walk.s-.12],[true,true]],
  ]
  for(const [a,b,ends] of line)guard(s,a,b,floor,walk.rail,1.55,detail,.2,ends)

  // Enclosed stair at the south-east corner, one storey below the roof.
  const {a,v,b,d,roof,rim}=stairBox
  const shell:P[]=[[a,v],[b,v],[b,d],[a,d]]
  s.edges(shell,(t,_i,w)=>t.face(0,w,footing,rim,0,cream,SANDED))
  s.lid(a+.1,b-.1,v+.1,d-.1,roof,'#aaa197',MEMBRANE)
  parapet(s,shell,[],roof-.05,rim,.16,shade(cream,.95),SANDED,false)

  // Low steel enclosure on the lane, seen in the scan and both aerials.
  const c=cabinet,x=(c.a+c.b)/2,z=(c.v+c.d)/2
  s.box(x,(c.foot-.3+c.top)/2,z,c.b-c.a,c.top-c.foot+.3,c.d-c.v,'#6f7c80',ALUMINUM)
  if(!detail)return
  s.box(x,c.top+.02,z,c.b-c.a+.05,.04,c.d-c.v+.05,'#829093',ALUMINUM)
  for(let i=1;i<4;i++)for(const k of [c.v-.004,c.d+.004])
    s.box(c.a+(c.b-c.a)*i/4,(c.foot+c.top)/2,k,.025,c.top-c.foot-.1,.012,'#56625f',ALUMINUM)
}
