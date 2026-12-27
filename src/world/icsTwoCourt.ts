import type {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,GLASS,MEMBRANE,PLINTH_BLOCK,SANDED,shade,type Tint,type XYZ} from './mesh'
import {
  areaway,corner,courtCorner,courtEdge,courtLevel,courtMeets,eastWing,endStair,flank,highFloor,link,linkPlan,
  lowFloor,middle,plinthHalf,ring,stair,toRing,westWing,wings,type P,type Wing,
} from './icsTwoPlan'
import {block,blockwork,concrete,cream,faded,hood,rose,steel,type Pair} from './icsTwoWall'
import {end,foot,north,south} from './icsTwoWing'

const paving='#c9c0b1'
type Level=(p:number,d:number)=>number
const court:Level=(_,d)=>courtLevel(d)

// Sloping slab, drawn from one corner that sees the entire outline.
function apron(s:Section,outline:P[],y:Level,c:Tint){
  const at=([p,d]:P)=>s.at(p,y(p,d),d)
  const [o,...rest]=outline
  for(let i=1;i<rest.length;i++){
    const a=rest[i-1],b=rest[i]
    const up=(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])<0
    s.g.tri(at(o),at(up?a:b),at(up?b:a),c,CONCRETE)
  }
}

// Steel panels in the faded red of the frame. Bars are 11 cm apart.
export function railing(s:Section,a:XYZ,b:XYZ,detail:boolean,c:Tint=rose,h=1.06){
  const l=Math.hypot(b[0]-a[0],b[2]-a[2]),p=(t:number,y:number):XYZ=>
    [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+y,a[2]+(b[2]-a[2])*t]
  s.pipe(p(0,h),p(1,h),.028,c,detail?7:4)
  s.pipe(p(0,.12),p(1,.12),.018,c,4)
  const n=Math.max(1,Math.round(l/1.5))
  for(let i=0;i<=n;i++)s.pipe(p(i/n,0),p(i/n,h),.026,c,detail?6:4)
  const bars=Math.round(l/(detail?.11:.5))
  for(let i=1;i<bars;i++)s.pipe(p(i/bars,.12),p(i/bars,h),detail?.008:.014,c,3)
}

// A flight without hidden inner volume. It climbs towards +v.
function flight(s:Section,half:number,from:number,to:number,y:number,top:number,n:number,c:Tint,m:number){
  const rise=(top-y)/n,run=(to-from)/(n-1),back=s.turn(0,0,Math.PI)
  for(let i=0;i<n;i++){
    const d=from+run*i,h=y+rise*i
    back.face(-half,half,h,h+rise,-d,shade(c,.9),m)
    if(i<n-1)s.lid(-half,half,d,d+run,h+rise,c,m)
  }
}
const slope=(d:number,[a,b]:P,y:number,top:number)=>y+(top-y)*Math.max(0,Math.min(1,(d-a)/(b-a)))

export const stairLevel=(d:number)=>d<stair.lower[1]
  ?slope(d,stair.lower,lowFloor,stair.landing):slope(d,stair.upper,stair.landing,courtLevel(stair.upper[1]))

function centralStair(s:Section,detail:boolean){
  const {half,wall,lower,upper,landing,counts}=stair,top=courtLevel(upper[1])
  flight(s,half,...lower,lowFloor,landing,counts[0],concrete,EXPOSED)
  s.lid(-half,half,lower[1],upper[0],landing,concrete,EXPOSED)
  flight(s,half,...upper,landing,top,counts[1],concrete,EXPOSED)
  // Low cheeks beside the free flight and full retaining walls in the cut.
  const line:P[]=[[lower[0]-.15,lowFloor+.32],[lower[1],landing+.2],[upper[0],landing+.2],[courtEdge,stairLevel(courtEdge)+.2]]
  const p=s.at,g=s.g
  for(const k of [-1,1]){
    const a=k<0?-half-wall:half,b=a+wall
    for(let i=1;i<line.length;i++){
      const [d,y]=line[i-1],[e,h]=line[i]
      g.quad(p(b,foot,d),p(b,y,d),p(b,h,e),p(b,foot,e),concrete,SANDED,e-d,y-foot)
      g.quad(p(a,foot,e),p(a,h,e),p(a,y,d),p(a,foot,d),concrete,SANDED,e-d,y-foot)
      g.quad(p(a,y,d),p(a,h,e),p(b,h,e),p(b,y,d),shade(concrete,1.03),SANDED,wall,e-d)
    }
    const [d,y]=line[0]
    g.quad(p(a,foot,d),p(a,y,d),p(b,y,d),p(b,foot,d),concrete,SANDED,wall,y-foot)
    // Retaining wall in the cut, seen only from the steps.
    const x=k*half,q=(d:number,y:number)=>p(x,y,d),e=upper[1]
    const order=[q(courtEdge,8.8),q(courtEdge,courtLevel(courtEdge)),q(e,top),q(e,8.8)]
    if(k>0)order.reverse()
    g.quad(order[0],order[1],order[2],order[3],block,PLINTH_BLOCK,e-courtEdge,2.2)
    // The wall head between the two flights remains visible at the edge.
    const f=k<0?s.turn(-half-wall,courtEdge,Math.PI):s.turn(half+wall,courtEdge,Math.PI)
    f.face(k<0?-wall:0,k<0?0:wall,foot,courtLevel(courtEdge),0,block,PLINTH_BLOCK)
    // A handrail on both sides follows the nosings.
    const u=k*(half-.07),r=.86
    const rail:P[]=[[lower[0]-.3,lowFloor+r],[lower[0],lowFloor+r+.12],[lower[1],landing+r+.05],
      [upper[0],landing+r+.05],[upper[1],top+r],[upper[1]+.3,top+r]]
    for(let i=1;i<rail.length;i++)s.pipe([u,rail[i-1][1],rail[i-1][0]],[u,rail[i][1],rail[i][0]],.021,rose,detail?7:4)
    for(const d of [lower[0],-8.2,lower[1],-5.75,upper[0],-3.25,upper[1]])
      s.pipe([u,stairLevel(d)-.02,d],[u,stairLevel(d)+r+.05,d],.018,rose,5)
  }
}

function floor(s:Section,detail:boolean){
  const hole=stair.half,e=stair.upper[1],o=ring.apothem+.85
  const [x,z]=[o,o*Math.tan(Math.PI/8)]
  s.g.quad(s.at(-hole,courtLevel(e),e),s.at(-hole,courtLevel(x),x),s.at(hole,courtLevel(x),x),s.at(hole,courtLevel(e),e),paving,CONCRETE)
  for(const w of wings){
    const k=w.sign,meet=toRing(w,[w.end,courtMeets(w)]),deep=toRing(w,[w.end,w.deep])
    apron(s,[[k*x,z],[k*z,x],[k*hole,x],[k*hole,courtEdge],[k*courtCorner,courtEdge],meet,deep],court,paving)
    // A shallow edge below the paving hides chinks along the lawn.
    const rim:P[]=[deep,[k*x,z],[k*z,x],[0,x]]
    for(let i=1;i<rim.length;i++){
      const [a,b]=k>0?[rim[i-1],rim[i]]:[rim[i],rim[i-1]]
      const at=([p,d]:P,h:number)=>s.at(p,courtLevel(d)-h,d)
      s.g.quad(at(a,.3),at(a,0),at(b,0),at(b,.3),concrete,EXPOSED,Math.hypot(a[0]-b[0],a[1]-b[1]),.3)
    }
    // Retaining walls down to the passage between the wings.
    const y=courtLevel(courtEdge)
    const drop=(a:P,b:P)=>{
      const [l,r]=a[0]>b[0]?[a,b]:[b,a]
      const f=s.turn(l[0],l[1],Math.atan2(r[1]-l[1],r[0]-l[0])),n=Math.hypot(r[0]-l[0],r[1]-l[1])
      f.face(0,n,foot,y,0,block,PLINTH_BLOCK,n,y-foot)
      f.box(n/2,y-.06,.02,n,.24,.1,concrete,EXPOSED)
      const h=(q:P)=>courtLevel(q[1])
      railing(s,[a[0],h(a),a[1]+.07],[b[0],h(b),b[1]+.07],detail)
    }
    drop([k*(hole+stair.wall),courtEdge],[k*courtCorner,courtEdge])
    drop([k*courtCorner,courtEdge],meet)
    const u=k*(hole+.08)
    railing(s,[u,courtLevel(courtEdge),courtEdge+.07],[u,courtLevel(e),e],detail)
  }
}

// Eight block piers carry ladder-like posts of four tubes each. Pairs of
// beams join them at two heights, open to the sky in the middle.
export function icsTwoFrame(s:Section,detail:boolean){
  const {apothem,top,lower,cap}=ring,h=plinthHalf,g=.17
  const points=Array.from({length:8},(_,i)=>corner(i))
  points.forEach(([p,d],i)=>{
    const f=s.turn(p,d,Math.PI*(i*.25+.125)),base=i===5||i===6?foot:10.4
    f.box(0,(base+cap-.1)/2,0,2*h,cap-.1-base,2*h,block,PLINTH_BLOCK)
    f.box(0,cap-.05,0,2*h+.09,.1,2*h+.09,concrete,EXPOSED)
    // Two posts meet the corner of a link block, so only their inner pair
    // of tubes stands free.
    const sides=i===4||i===7?[-g]:[-g,g]
    for(const x of sides){
      if(!detail){f.box(x,(cap+top)/2,0,.07,top-cap,.4,rose,ALUMINUM);continue}
      for(const z of [-g,g]){
        f.box(x,(cap+top+.06)/2,z,.065,top+.06-cap,.065,rose,ALUMINUM)
        f.box(x,cap+.012,z,.14,.024,.14,steel,ALUMINUM)
      }
      for(let y=cap+.51;y<top-.16;y+=.46)f.pipe([x,y,-g],[x,y,g],.017,rose,5)
    }
    if(!detail||sides.length<2)return
    for(let y=cap+.42;y<top-.25;y+=.46)for(const q of [-g,g])f.pipe([-g,y,q],[g,y,q],.017,rose,5)
  })
  for(let i=0;i<8;i++){
    const t=Math.PI*(i+1)/4,f=s.turn(0,0,t-Math.PI/2)
    for(const o of [-.2,.2]){
      const l=2*(apothem+o)*Math.tan(Math.PI/8)
      f.box(0,top-.075,apothem+o,l+.03,.15,.1,faded,ALUMINUM)
      f.box(0,lower-.05,apothem+o,l+.02,.1,.08,rose,ALUMINUM)
    }
    if(!detail){f.box(0,lower+.55,apothem,2.9,.05,.05,rose,ALUMINUM);continue}
    const l=2*apothem*Math.tan(Math.PI/8)-.6
    for(let k=0;k<=8;k++){
      const x=-l/2+l*k/8
      f.box(x,top-.04,apothem,.045,.05,.5,faded,ALUMINUM)
      f.box(x,lower-.05,apothem,.035,.035,.42,rose,ALUMINUM)
      f.pipe([x,lower-.05,apothem+.2],[x,top-.1,apothem+.2],.013,rose,5)
    }
    for(const y of [lower+.36,lower+.72])f.pipe([-l/2-.12,y,apothem+.2],[l/2+.12,y,apothem+.2],.013,rose,5)
  }
}

// Block volumes below the two small roofs between the frame and the wings.
function linkBlock(p:Pair,w:Wing,detail:boolean){
  const s=p.s,path=linkPlan(w),low=link.roof-.25,k=w.sign
  // The slanted edge needs its own mitres on the inner face of the curb.
  const slant=(path[3][0]-path[0][0])/(path[3][1]-path[0][1]),t=.2
  const inner=(b:number)=>path[0][0]+slant*(b-path[0][1])+k*t*Math.hypot(1,slant)
  const [b0,b1]=[path[0][1]+t,path[3][1]-t]
  const lining:P[]=[[w.end,b0],[inner(b0),b0],[inner(b1),b1],[w.end,b1]]
  const line=(a:P,b:P,flip:boolean,draw:(f:Section,n:number)=>void)=>{
    const [l,r]=flip?[b,a]:[a,b]
    draw(s.turn(l[0],l[1],Math.atan2(r[1]-l[1],r[0]-l[0])),Math.hypot(r[0]-l[0],r[1]-l[1]))
  }
  const rim:P[]=[path[1],path[0],path[3],path[2]]
  for(let i=0;i<3;i++){
    line(rim[i],rim[i+1],k<0,(f,n)=>{
      blockwork(f,n,10.4,link.top-.05,[])
      f.box(n/2,link.top-.025,-.09,n+.02,.05,.24,cream,ALUMINUM)
    })
    line(lining[i],lining[i+1],k>0,(f,n)=>f.face(0,n,low,link.top-.05,0,shade(cream,.95),SANDED))
  }
  const flat=path.flatMap(([a,b])=>{const q=s.at(a,0,b);return [q[0],q[2]]})
  s.g.cap(flat,[],link.roof,cream,MEMBRANE)
  if(!detail)return
  const b=(path[1][1]+path[2][1])/2,a=w.end-w.sign*1.1
  s.box(a,link.roof+.02,b,.3,.04,.3,'#8f8c84',ALUMINUM)
  // Climbing wires in front of the slanted wall beside the frame.
  const [q,r]=[path[0],path[3]],n=Math.hypot(r[0]-q[0],r[1]-q[1])
  const nx=-w.sign*.12*Math.abs(r[1]-q[1])/n,nz=.12*Math.sign(r[0]-q[0])*w.sign*(r[0]-q[0])/n
  for(let i=0;i<=9;i++){
    const t=.06+.88*i/9,x=q[0]+(r[0]-q[0])*t+nx,z=q[1]+(r[1]-q[1])*t+nz
    s.pipe([x,10.95,z],[x,14,z],.012,rose,5)
  }
}

// Outside stair to the upper corridor, on the west end wall. The deck and
// landing are slabs with clear ground below them.
function endFlight(s:Section,detail:boolean){
  const {left,right,foot:from,top,landing,steps,deck:[da,db,de],south:edge,short,wall,wallTop,wallFrom,north:nb,curbTop}=endStair
  const w=westWing,mid=(left+right)/2,half=(right-left)/2
  const f=s.turn(mid,0)
  flight(f,half,from,top,lowFloor,landing,steps,concrete,EXPOSED)
  // Inner string wall below the flight.
  const p=s.at,t=.15
  for(const [a,outer] of [[right+t,true],[right,false]] as [number,boolean][]){
    const q=[p(a,foot,top),p(a,landing+.15,top),p(a,lowFloor+.3,from),p(a,foot,from)]
    if(outer)q.reverse()
    s.g.quad(q[0],q[1],q[2],q[3],concrete,EXPOSED,top-from,3)
  }
  s.g.quad(p(right,lowFloor+.3,from),p(right,landing+.15,top),p(right+t,landing+.15,top),p(right+t,lowFloor+.3,from),concrete,EXPOSED,t,5)
  s.g.quad(p(right,foot,from),p(right,lowFloor+.3,from),p(right+t,lowFloor+.3,from),p(right+t,foot,from),concrete,EXPOSED,t,1)
  s.turn(right+t,top,0).face(-t,0,foot,landing,0,concrete,EXPOSED)
  s.block(left,w.far,landing-.26,landing,top,edge,concrete,EXPOSED)
  flight(s.turn((da+w.far)/2,0).turn(0,0,Math.PI),(w.far-da)/2,-short,-de,landing,highFloor,4,concrete,EXPOSED)
  s.block(da,w.far,highFloor-.26,highFloor,db,de,concrete,EXPOSED)
  s.block(da,w.far,landing-.26,landing,de,top,concrete,EXPOSED)
  s.box((da+w.far)/2,(landing+highFloor)/2-.05,de-.06,w.far-da,highFloor-landing-.02,.12,concrete,EXPOSED)
  // The two corners of the open landing stand on slim posts (inferred).
  for(const a of [left+.2,da-.1])s.box(a,(foot+landing)/2,edge-.2,.25,landing-foot-.26,.25,block,PLINTH_BLOCK)
  // Side wall towards the slope, with a lower curb around the platform.
  s.block(wall[0],wall[1],4.7,wallTop,wallFrom,edge,block,PLINTH_BLOCK)
  s.box((wall[0]+wall[1])/2,wallTop+.03,(wallFrom+edge)/2,.36,.06,edge-wallFrom+.06,concrete,EXPOSED)
  s.block(wall[0],wall[1],4.4,curbTop,nb,wallFrom,block,PLINTH_BLOCK)
  s.lid(wall[1],w.far,nb,edge+.4,lowFloor,concrete,EXPOSED)
  north({s},w.far,nb).s.face(0,w.far-wall[0],2.9,lowFloor,0,block,PLINTH_BLOCK,4.2,4)
  s.box((wall[1]+w.far)/2,lowFloor-.07,nb,w.far-wall[1],.2,.12,concrete,EXPOSED)
  railing(s,[wall[1],lowFloor,nb+.08],[w.far-.05,lowFloor,nb+.08],detail)
  // Guards at every open side of the raised levels.
  railing(s,[left,landing,edge-.06],[w.far-.05,landing,edge-.06],detail)
  railing(s,[da+.05,highFloor,db+.05],[w.far-.05,highFloor,db+.05],detail)
  railing(s,[da+.05,highFloor,db+.05],[da+.05,highFloor,de],detail)
  railing(s,[right+.05,lowFloor+.3,from],[right+.05,landing+.15,top],detail,rose,.82)
  s.pipe([left+.06,lowFloor+.95,from],[left+.06,landing+.95,top],.021,rose,6)
}

// Straight extension of the end wall holds the court above the west bank.
function flankWall(s:Section){
  const {a,from,to,top}=flank
  s.block(a-.15,a+.15,6.6,top-.08,from,to,block,PLINTH_BLOCK)
  s.box(a,top-.04,(from+to)/2+.03,.38,.08,to-from+.06,concrete,EXPOSED)
}

// Window well below the south lawn of the east wing. The purpose is not
// documented. Levels and extent come from returns through the grating.
function well(p:Pair,detail:boolean){
  const {a,b,slot,edge,floor,top,ledge:[l,r,e,y]}=areaway,s=p.s,w=eastWing
  s.lid(a,b,w.south,slot,floor,concrete,EXPOSED)
  s.lid(a-.2,l,slot,edge,top,concrete,EXPOSED)
  s.lid(l,r,e,edge,top,concrete,EXPOSED)
  s.lid(r,b+.2,slot,edge,top,concrete,EXPOSED)
  const far=north(p,b,slot).s
  far.face(0,b-r,floor,top,0,concrete,EXPOSED)
  far.face(b-r,b-l,floor,y,0,concrete,EXPOSED)
  far.face(b-l,b-a,floor,top,0,concrete,EXPOSED)
  s.lid(l,r,slot,e,y,concrete,EXPOSED)
  north(p,r,e).s.face(0,r-l,y,top,0,concrete,EXPOSED)
  for(const [q,i,j,k,h] of [[a,w.south,slot,1,floor],[b,w.south,slot,-1,floor],[l,slot,e,1,y],[r,slot,e,-1,y]] as const)
    end(p,q,i,j,k).t.s.face(0,j-i,h,top,0,concrete,EXPOSED)
  // The outer kerb stops at the lawn level.
  south(p,a-.2,edge).s.face(0,b-a+.4,top-.45,top,0,concrete,EXPOSED)
  for(const [q,k] of [[a-.2,-1],[b+.2,1]] as const)end(p,q,w.south,edge,k).t.s.face(0,edge-w.south,top-.45,top,0,concrete,EXPOSED)
  for(const [i,j] of [[a-.2,a],[b,b+.2]])s.lid(i,j,w.south,slot,top,concrete,EXPOSED)
  // Bearing bars keep the actual gaps, so the well below stays visible.
  const bars=(i:number,j:number,v:number,f:number)=>{
    const n=Math.round((j-i)/(detail?.1:.4))
    for(let k=0;k<=n;k++)s.box(i+(j-i)*k/n,top-.02,(v+f)/2,detail?.012:.05,.04,f-v,steel,ALUMINUM)
    for(const q of [v+.03,(v+f)/2,f-.03])s.box((i+j)/2,top-.015,q,j-i,.03,.02,steel,ALUMINUM)
  }
  bars(a,b,w.south+.02,slot)
  bars(l,r,slot,e)
  // High basement windows that borrow light from the well (inferred).
  for(let i=0;i<4;i++){
    const c=a+.95+i*1.56
    if(detail)s.box(c,9.1,w.south+.03,1.1,1.02,.06,'#8f8785',ALUMINUM)
    s.box(c,9.1,w.south+.035,.98,.9,.06,'#2f3d44',GLASS)
  }
}

export function icsTwoCourtyard(p:Pair,detail:boolean){
  const west=p.s.turn(0,0,westWing.turn),s=p.s.turn(ring.x,ring.z,ring.turn)
  floor(s,detail)
  centralStair(s,detail)
  icsTwoFrame(s,detail)
  linkBlock(p,eastWing,detail)
  linkBlock({s:west,film:undefined},westWing,detail)
  endFlight(west,detail)
  flankWall(west)
  well(p,detail)
  // Door hoods at the court ends of both upper corridors.
  for(const [q,w] of [[p.s,eastWing],[west,westWing]] as const){
    const e=end({s:q},w.end,w.north,w.deep,w.sign>0?-1:1),c=e.x(middle(w))
    hood(e.t.s,c-1.2,c+1.2,13.62,0,.75,detail)
  }
}
