import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,EXPOSED,FORMED,SANDED,STANDING_SEAM,WOOD,shade} from './mesh'
import {metric,type XY} from './surveySites'
import {
  atBridge,block,cellar,court,courtLevel,eave,entryOrigin,entryPoint,entryTurn,footOf,half,hillStair,lodge,northDeck,northDeckY,
  northLanding,northLower,northUpper,porch,porchY,runOf,shade as cover,shadeY,span,turnAt,undercroft,upper,
  walk,westDeck,westLanding,westStair,westSteps,wing,type Flight,
} from './athleticsPlan'
import {inclined,pour,redRoof,teal,timber} from './athleticsWall'

const quarter=Math.PI/2
export const canopyTint='#86a9ab',paving='#c8bfae'
// Deck make-up read from the bridge edge: slab, then a deep timber beam.
export const slabEdge=.2,beam=.38

// Upward surface over a polygon, following any measured height function.
export function sheet(s:Section,path:XY[],height:(u:number,v:number)=>number,c:string,m:number){
  const p=path.map(([u,v])=>s.at(u,height(u,v),v))
  for(const [a,b,d] of ShapeUtils.triangulateShape(path.map(([u,v])=>new Vector2(u,v)),[])){
    const area=(path[b][0]-path[a][0])*(path[d][1]-path[a][1])-(path[b][1]-path[a][1])*(path[d][0]-path[a][0])
    if(area>0)s.g.tri(p[d],p[b],p[a],c,m)
    else s.g.tri(p[a],p[b],p[d],c,m)
  }
}

// Side-mounted guard. The posts are bolted to the face of the edge beam,
// with a round cap, one tube below it, six thin rails and a toe plate.
export const guardTop=1.07
export function guard(s:Section,a:number,b:number,y:number,detail:boolean,mounted=true,lead=.05){
  const w=b-a,m=(a+b)/2,n=Math.max(1,Math.round((w-lead)/(detail?.98:2.1))),v=.035
  s.pipe([a,y+guardTop-.024,v],[b,y+guardTop-.024,v],.024,teal,detail?8:4)
  s.box(m,y+.075,v,w,.1,.012,teal,ALUMINUM)
  for(let i=0;i<=n;i++){
    const u=a+lead+(w-lead-.05)*i/n,lo=mounted?y-.36:y
    if(detail)for(const d of [-.019,.019])s.box(u+d,(lo+y+guardTop-.04)/2,v,.011,y+guardTop-.04-lo,.055,teal,ALUMINUM)
    else s.box(u,(lo+y+guardTop)/2,v,.05,y+guardTop-lo,.05,teal)
    if(detail&&mounted){
      s.box(u,y-.35,.01,.13,.15,.018,teal,ALUMINUM)
      for(const d of [-.045,.045])s.pipe([u+d,y-.35,.015],[u+d,y-.35,.034],.012,'#24545c',6)
    }
  }
  if(!detail)return
  s.pipe([a,y+.935,v],[b,y+.935,v],.014,teal,6)
  for(let i=0;i<6;i++)s.pipe([a,y+.215+i*.115,v],[b,y+.215+i*.115,v],.0065,teal,4)
}

// One flight in a section whose +v axis runs down the slope.
function treads(s:Section,f:Flight,detail:boolean){
  const k=f.rise/f.tread,run=runOf(f),{a,b}=f
  for(let i=1;i<f.n;i++){
    const y=f.y-i*f.rise,z=f.from+(i-1)*f.tread
    s.block(a,b,y-f.rise,y,z,z+f.tread,paving,SANDED)
    if(detail)s.box((a+b)/2,y-.022,z+f.tread+.007,b-a,.044,.03,shade(paving,.96),SANDED)
  }
  const line=(z:number)=>f.y-(z-f.from)*k
  for(const [x,side] of [[a,-1],[b,1]] as const){
    const r=s.turn(x+side*.075,0,quarter)
    inclined(r,f.from-.06,f.from+run+.12,line(f.from-.06)+.05,line(f.from+run+.12)+.05,-.075,.075,.36,timber,WOOD)
  }
}
function handrails(s:Section,f:Flight,detail:boolean,wall?:-1|1,guarded=true){
  const run=runOf(f),k=f.rise/f.tread,z0=f.from,z1=f.from+run,line=(z:number)=>f.y-(z-z0)*k
  for(const side of [-1,1] as const){
    const x=side<0?(wall===-1?castWall.front+.17:f.a-.075):f.b+(wall===1?-.07:.075),h=.87,g=guarded&&wall!==side
    s.pipe([x,line(z0)+h,z0],[x,line(z1)+h,z1],.021,teal,detail?8:4)
    s.pipe([x,line(z0)+h,z0-.3],[x,line(z0)+h,z0],.021,teal,detail?8:4)
    s.pipe([x,line(z1)+h,z1],[x,line(z1)+h,z1+.3],.021,teal,detail?8:4)
    if(!detail)continue
    const n=Math.max(2,Math.round(run/1.15))
    for(let i=0;i<=n;i++){
      const z=z0+.05+(run-.1)*i/n,y=line(z)
      if(wall===side){
        s.pipe([x,y+h-.02,z],[side<0?castWall.front:x+.08,y+h-.07,z],.009,teal,5)
        continue
      }
      s.box(x,y+h/2-.03,z,.045,h+.02,.045,teal,ALUMINUM)
    }
    if(g)for(let i=0;i<6;i++){
      const q=.17+i*.12
      s.pipe([x,line(z0)+q,z0],[x,line(z1)+q,z1],.0065,teal,4)
    }
  }
}

function deckEdge(s:Section,a:number,b:number,y:number,detail:boolean){
  s.face(a,b,y-slabEdge,y,0,pour,FORMED,b-a,slabEdge)
  s.block(a,b,y-slabEdge-beam,y-slabEdge,-.17,-.015,timber,WOOD)
  if(detail)for(let u=a+3.6;u<b-.5;u+=3.6)s.face(u-.004,u+.004,y-slabEdge,y,.002,'#75736b')
}
function underside(s:Section,a:number,v:number,b:number,d:number,y:number){
  s.box((a+b)/2,y-slabEdge/2-.01,(v+d)/2,b-a,slabEdge-.02,d-v,pour,FORMED)
}

// The hill stair climbs to the closed east end of the bridge. The walk then
// crosses above the ramp and follows the bar below a canopy to the court.
function bridge(s:Section,detail:boolean){
  const y=upper
  sheet(s,[[walk.a,walk.v],[lodge.b,walk.v],[lodge.b,walk.d],[walk.a,walk.d]],()=>y,paving,SANDED)
  sheet(s,[[span.a,span.v],[span.b,span.v],[span.b,span.d],[span.a,span.d]],()=>y,paving,SANDED)
  underside(s,undercroft,walk.v,span.a,walk.d,y)
  underside(s,span.a,span.v,span.b,span.d,y)
  const south=s.turn(span.a,span.d),north=s.turn(span.b,span.v,Math.PI)
  const [corner,end]=[castWall.v,hillStair.b+.15].map(x=>entryPoint(x,atBridge(x))[0]-span.a)
  deckEdge(south,0,span.b-span.a,y,detail)
  deckEdge(north,0,span.b-court.b,y,detail)
  s.turn(span.b,span.d,-quarter).face(0,span.d-span.v,y-slabEdge-beam,y,0,pour,FORMED)
  // Six posts were resected along this edge, the first .40 m from the wall.
  guard(south,.01,corner,y,detail,true,.4)
  guard(south,end,span.b-span.a,y,detail)
  guard(north,0,span.b-court.b,y,detail)
  guard(s.turn(span.b,span.d,-quarter),0,span.d-span.v,y,detail)
  s.block(span.b-.36,span.b-.04,-2.9,y-slabEdge-beam,span.v+.1,span.d-.1,pour,EXPOSED)
  if(!detail)return
  // Saw cuts, cross beams and the posts of the covered lower passage.
  for(let u=walk.a+1.9;u<span.b;u+=1.83){
    const d=u>span.a?span.d:walk.d
    s.box(u,y+.001,(walk.v+d)/2,.01,.004,d-walk.v,'#8f8879')
    if(u>undercroft+.4&&(u<cellar.a-.3||u>cellar.b+.3))
      s.box(u,y-slabEdge-.13,(walk.v+d)/2,.14,.26,d-walk.v-.36,timber,WOOD)
  }
  for(const u of [16.1,18.8,21.5])
    s.box(u,(y-slabEdge-beam-3.6)/2,walk.v+.1,.2,3.6-slabEdge-beam+y,.2,pour,EXPOSED)
}

function raisedCourt(s:Section,detail:boolean){
  const {a,b,v,d}=court
  sheet(s,[[a,v],[b,v],[b,2.4],[a,2.4]],courtLevel,paving,SANDED)
  sheet(s,[[a,2.4],[b,2.4],[b,d],[a,d]],courtLevel,paving,SANDED)
  s.box((undercroft+b)/2-.05,-.055,(v+d)/2,b-undercroft+.1,.18,d-v,pour,FORMED)
  const east=s.turn(b,d,-quarter)
  deckEdge(east,0,d-v,.07,detail)
  guard(east,.06,d-v-.04,.07,detail)
  if(!detail)return
  for(let u=a+1.8;u<b;u+=1.79)s.box(u,courtLevel(u,0)+.002,(v+2.4)/2,.01,.004,2.4-v,'#8f8879')
  for(const z of [-.7,1.1]){
    const p=s.at
    s.g.quad(p(a,courtLevel(a,z)+.004,z-.005),p(a,courtLevel(a,z)+.004,z+.005),
      p(b,courtLevel(b,z)+.004,z+.005),p(b,courtLevel(b,z)+.004,z-.005),'#8f8879')
  }
}

// The cast wall stands beside a flight with timber stringers. Its level
// top steps up where the bridge lands.
export const castWall={v:-.1,front:.1,end:6.41,top:-.57,step:[1.92,2.62] as const,high:-.12}
function hillside(s:Section,detail:boolean){
  const t=s.turn(...entryOrigin,entryTurn),r=t.turn(0,0,quarter),{end,top,step,high}=castWall,foot=-3.95
  treads(t,hillStair,detail)
  handrails(t,hillStair,detail,-1)
  // The flight is skewed to the bridge. A wedge of deck closes the joint.
  const {from,a:l,b:q}=hillStair,x0=l-.15,x1=q+.15,z0=atBridge(x0),e=t.turn(0,from)
  sheet(t,[[x0,z0],[x1,Math.min(from,atBridge(x1))],[x1,from],[x0,from]],()=>upper,paving,SANDED)
  e.face(x0,x1,upper-slabEdge,upper,0,pour,FORMED,x1-x0,slabEdge)
  t.turn(x0,z0,quarter).face(0,from-z0,upper-slabEdge-beam,upper,0,pour,FORMED)
  // A quarter turn reverses the cross axis: positive v faces the plaza.
  const lo=castWall.v,hi=castWall.front
  r.block(atBridge(0),step[0],foot,high,lo,hi,pour,EXPOSED)
  r.block(step[1],end,foot,top,lo,hi,pour,EXPOSED)
  r.block(step[0],step[1],foot,top,lo,hi,pour,EXPOSED)
  const p=r.at,g=r.g
  g.quad(p(step[0],high,lo),p(step[0],high,hi),p(step[1],top,hi),p(step[1],top,lo),shade(pour,1.08),EXPOSED)
  g.tri(p(step[1],top,hi),p(step[0],high,hi),p(step[0],top,hi),pour,EXPOSED)
  g.tri(p(step[0],top,lo),p(step[0],high,lo),p(step[1],top,lo),pour,EXPOSED)
  if(!detail)return
  r.box((step[1]+end)/2,top+.006,0,end-step[1]+.01,.018,.21,'#beb9ac',SANDED)
  for(const z of [step[1]])for(const v of [lo-.002,hi+.002])r.box(z,(foot+top)/2,v,.012,top-foot,.004,'#77746b')
}

function westEntry(s:Section,detail:boolean){
  const d=westDeck,l=westLanding,y=d.y
  sheet(s,[[d.a,d.v],[d.b,d.v],[d.b,d.d],[d.a,d.d]],()=>y,paving,SANDED)
  underside(s,d.a,d.v,d.b,d.d,y)
  const west=s.turn(d.a,d.v,quarter),north=s.turn(d.b,d.v,Math.PI)
  deckEdge(west,0,d.d-d.v,y,detail)
  deckEdge(north,0,d.b-d.a,y,detail)
  s.turn(d.a,d.d).face(0,d.b-d.a,y-slabEdge-beam,y,0,pour,FORMED)
  guard(west,.05,d.d-d.v-.3,y,detail)
  guard(north,0,d.b-d.a-.05,y,detail)
  treads(s,westStair,detail)
  handrails(s,westStair,detail,1)
  for(const v of [d.v+.2,d.d-.2])s.box(d.a+.16,(y-slabEdge-beam-4)/2,v,.2,4-slabEdge-beam+y,.2,pour,EXPOSED)
  // The lower landing bears on the bank to the west, and is carried on a
  // timber edge above the falling ground at the corner of the wing.
  sheet(s,[[l.a,l.v],[l.b,l.v],[l.b,l.d],[l.a,l.d]],()=>l.y,paving,SANDED)
  underside(s,l.a,l.v,l.b,l.d,l.y)
  const south=s.turn(l.a,l.d),east=s.turn(l.b,l.d,-quarter),back=s.turn(l.b,l.v,Math.PI)
  for(const [t,w] of [[south,l.b-l.a],[east,l.d-l.v],[back,l.b-l.a]] as const)deckEdge(t,0,w,l.y,detail)
  guard(south,0,l.b-l.a,l.y,detail)
  guard(east,0,l.d-l.v,l.y,detail)
  const down=s.turn(l.a,0,quarter)
  deckEdge(s.turn(l.a,l.v,quarter),0,l.d-l.v,l.y,detail)
  treads(down,westSteps,detail)
  handrails(down,westSteps,detail,undefined,false)
  for(const v of [l.v+.25,l.d-.25])s.box(l.b-.2,(l.y-slabEdge-beam-4.1)/2,v,.2,4.1-slabEdge-beam+l.y,.2,pour,EXPOSED)
}

function gardenStair(s:Section,detail:boolean){
  const y=northDeckY
  sheet(s,northDeck,()=>y,paving,SANDED)
  s.edges(northDeck,(t,_i,w)=>{
    const [u,v]=metric(s.grid,t.grid.x,t.grid.z)
    const inner=Math.abs(u-block.a)<.01&&Math.abs(v+14.6)<.01
    t.face(0,w,y-slabEdge-beam,y,0,inner?pour:shade(pour,.97),FORMED,w,.5)
  })
  // Soffit, facing down, repeats the outline at the bottom of the beams.
  const p=northDeck.map(([u,v])=>s.at(u,y-slabEdge-beam,v))
  for(const [a,b,c] of ShapeUtils.triangulateShape(northDeck.map(q=>new Vector2(...q)),[])){
    const o=ShapeUtils.area(northDeck.map(q=>new Vector2(...q)))>0
    s.g.tri(p[o?a:c],p[b],p[o?c:a],shade(pour,.7))
  }
  const west=s.turn(1.87,-14.6,quarter),north=s.turn(block.a,-14.6,Math.PI),side=s.turn(4.36,-8.75)
  guard(west,.05,5.6,y,detail)
  guard(north,.04,block.a-1.92,y,detail)
  guard(side,0,block.a-4.4,y,detail)
  for(const [u,v] of [[2.05,-14.4],[2.05,-9.6],[5.2,-14.4],[4.6,-9.05]])
    s.box(u,(y-slabEdge-beam-4.5)/2,v,.2,4.5-slabEdge-beam+y,.2,pour,EXPOSED)
  // The upper flight falls to the south-west, the lower to the north-west.
  const one=s.turn(...turnAt,Math.PI/4),two=s.turn(...turnAt,Math.PI*.75)
  treads(one,northUpper,detail)
  handrails(one,northUpper,detail)
  treads(two,northLower,detail)
  handrails(two,northLower,detail)
  one.block(-half,half,northLanding-slabEdge,northLanding,-half+.017,half,paving,SANDED)
  for(const [t,a,b] of [[one,-half,half],[two.turn(0,0,-Math.PI),-half,half]] as const){
    const face=t.turn(0,half)
    face.block(a,b,northLanding-slabEdge-beam,northLanding-slabEdge,-.17,0,timber,WOOD)
    guard(face,a,b,northLanding,detail)
  }
  for(const [x,z] of [[-.8,.8],[.8,.8],[-.8,-.8],[.8,-.8]])
    one.box(x,(northLanding-slabEdge-beam-4.5)/2,z,.18,4.5+northLanding-slabEdge-beam,.18,pour,EXPOSED)
}

// Rolled teal panels on a light steel frame. Ribs run down the main fall.
function canopy(s:Section,path:XY[],height:(u:number,v:number)=>number,detail:boolean){
  const p=s.at,g=s.g,t=.13,[a,b,c,d]=path,at=([u,v]:XY,h=0)=>p(u,height(u,v)+h,v)
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),l=Math.hypot(d[0]-a[0],d[1]-a[1])
  g.quad(at(a),at(d),at(c),at(b),canopyTint,STANDING_SEAM,w,l)
  g.quad(at(a,-t),at(b,-t),at(c,-t),at(d,-t),shade(canopyTint,.7),ALUMINUM)
  s.edges(path,(e,_i,q)=>{
    const m=(x:number):XY=>{
      const [u,v]=metric(s.grid,...([0,1].map(k=>k?e.grid.z+e.grid.s*x:e.grid.x+e.grid.c*x) as XY))
      return [u,v]
    }
    const y=height(...m(0)),h=height(...m(q))
    inclined(e,0,q,y+.025,h+.025,-.03,.035,t+.05,teal,ALUMINUM)
  })
  if(!detail)return
  const n=Math.max(2,Math.round(w/1.5))
  for(let i=0;i<=n;i++){
    const f=(i+.02)/(n+.04),x:XY=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],z:XY=[d[0]+(c[0]-d[0])*f,d[1]+(c[1]-d[1])*f]
    g.rod(at(x,-t-.05),at(z,-t-.05),.045,teal,6)
  }
}
export const coverPosts=[10.35,13.6,16.9,20.2,23.4],porchPosts=[.04,.34,.66,.96]
function canopies(s:Section,detail:boolean){
  const {a,b,v,d}=cover
  canopy(s,[[a,v],[b,v],[b,d],[a,d]],shadeY,detail)
  for(const u of coverPosts){
    const y=shadeY(u,walk.v+.13)-.16
    s.box(u,(y+upper)/2,walk.v+.13,.1,y-upper,.1,teal,ALUMINUM)
  }
  canopy(s,porch,porchY,detail)
  const [,n,m]=porch
  for(const f of porchPosts){
    const u=n[0]+(m[0]-n[0])*f-.2,z=n[1]+(m[1]-n[1])*f,y=porchY(u,z)-.16
    s.box(u,(y-4.35)/2,z,.11,y+4.35,.11,teal,ALUMINUM)
  }
  // The red roof falls to a thin edge outside the glazed gallery.
  const p=s.at,x=wing.b,q=eave.u,lo=block.d,hi=lodge.v,y=eave.y+.03,h=y-eave.fall*(q-x)
  s.g.quad(p(x,y,lo),p(x,y,hi),p(q,h,hi),p(q,h,lo),redRoof,SANDED,q-x,hi-lo)
  s.g.quad(p(x,h-.17,lo),p(q,h-.17,lo),p(q,h-.17,hi),p(x,h-.17,hi),'#cbc3b4',SANDED,q-x,hi-lo)
  s.turn(q,hi,-quarter).block(0,hi-lo,h-.19,h+.025,-.04,.02,teal,ALUMINUM)
}

export function athleticsLinks(s:Section,detail:boolean){
  bridge(s,detail)
  raisedCourt(s,detail)
  hillside(s,detail)
  westEntry(s,detail)
  gardenStair(s,detail)
  canopies(s,detail)
}
export const stairFeet={hill:footOf(hillStair),north:footOf(northLower),west:footOf(westStair)}
