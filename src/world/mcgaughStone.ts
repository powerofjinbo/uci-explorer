import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,SANDSTONE,shade,type Batch,type Tint} from './mesh'
import {barFace,eastBar,eastWindows,facets,floorAt,ground,head,joint,lintel,nw,
  panel,portalDepth,recess,se,shadow,sill,slotNorth,slotRoof,slotRoom,slotSouth,stadium,steel,
  stone,storey,tan,teal,westBar,westWindows,windowPitch,windowWidth,type Bar} from './mcgaughPlan'
import {vary} from './mcgaughSweep'

// The courses are common to both bars. A buff band lies below every sill
// line and the smaller joints pass around the drums at sills and heads.
const band=13.24,course=[0,.91,sill-band,head-band]
const joints=[7.9,ground,10.4,12.25]
for(let k=0;k<6;k++)for(const y of course)joints.push(band+k*storey+y)
const isTan=(y:number)=>{
  const h=(y-band+storey*4)%storey
  return y>=band-.01&&h<.89
}
export function ashlar(s:Section,a:number,b:number,y:number,top:number,v:number,detail:boolean,step=windowPitch/2){
  if(b-a<.02||top-y<.02)return
  const n=detail?Math.max(1,Math.round((b-a)/step)):1
  const cuts=joints.filter(h=>h>y+.03&&h<top-.03)
  for(let j=0;j<=cuts.length;j++){
    const lo=j?cuts[j-1]:y,hi=j<cuts.length?cuts[j]:top
    const tint=isTan((lo+hi)/2)?tan:stone
    for(let i=0;i<n;i++)
      s.face(a+(b-a)*i/n,a+(b-a)*(i+1)/n,lo,hi,v,
        shade(tint,.965+.07*vary(i+s.grid.x,j+y)),SANDSTONE,-1,-1)
  }
}
type Face={length:number,from:number,first:number,count:number,bottom:number,top:number,
  low?:[end:number,y:number],portal?:number,back?:number}

// Shallow bays with ten openings, each cut a second time through the stone.
function openings(s:Section,f:Face,detail:boolean){
  const {from,first,count,portal}=f
  const end=f.back??from+recess.width
  const half=windowWidth/2,back=-recess.depth
  for(let k=-1;k<4;k++){
    const bottom=k<0?ground:recess.low+k*storey,roof=recess.high+k*storey
    const y=k<0?ground+.25:sill+k*storey,top=head+k*storey
    if(bottom>f.top)break
    if(k>=0)ashlar(s,from,end,recess.high+(k-1)*storey,bottom,0,detail)
    else if(f.bottom<ground)ashlar(s,from,end,f.bottom,ground,0,detail)
    s.face(from,end,top,roof,back,panel,SANDSTONE,-1,-1)
    const open=(i:number)=>k<0&&portal!==undefined&&(i===portal||i===portal+1)
    let x=from
    for(let i=0;i<=count;i++){
      const u=first+i*windowPitch,next=i<count?u-half:end
      if(next-x>.02&&!(open(i)&&open(i-1)))
        s.face(x,next,bottom,top,back,shade(panel,.98+.04*vary(i,k)),SANDSTONE,-1,-1)
      x=u+half
      if(i===count||open(i))continue
      s.face(u-half,u+half,bottom,y,back,panel,SANDSTONE,-1,-1)
      s.face(u-half,u+half,y,top,-recess.glass,teal,GLASS)
      if(detail)frameReveal(s,u-half,u+half,y,top,back,-recess.glass)
    }
    if(detail)frameReveal(s,from,end,bottom,roof,0,back,k<0)
  }
  ashlar(s,from,end,recess.high+3*storey,f.top,0,detail)
}
// Head, threshold and jambs face into an opening.
export function frameReveal(s:Section,a:number,b:number,y:number,top:number,front:number,back:number,
  open=false,c:Tint=joint){
  const p=s.at,q=s.g
  q.quad(p(a,y,back),p(a,top,back),p(a,top,front),p(a,y,front),c,SANDSTONE)
  q.quad(p(b,y,front),p(b,top,front),p(b,top,back),p(b,y,back),c,SANDSTONE)
  q.quad(p(b,top,back),p(b,top,front),p(a,top,front),p(a,top,back),lintel,SANDSTONE)
  if(!open)q.quad(p(a,y,back),p(a,y,front),p(b,y,front),p(b,y,back),c,SANDSTONE)
}
function face(s:Section,f:Face,detail:boolean){
  const [limit,y]=f.low??[0,0]
  const end=f.back??f.from+recess.width
  if(limit>0)ashlar(s,0,limit,y,f.top,0,detail)
  ashlar(s,limit,f.from,f.bottom,f.top,0,detail)
  openings(s,f,detail)
  if(f.back===undefined)ashlar(s,end,f.length,f.bottom,f.top,0,detail,1)
}
// Two pairs of leaves stand well behind the stone at the main doors.
function portal(s:Section,x:number,detail:boolean){
  const a=x-windowWidth/2,b=x+windowPitch+windowWidth/2,back=-portalDepth
  frameReveal(s,a,b,ground,head-storey,-recess.depth,back,true,panel)
  s.lid(a,b,back,.02,ground+.012,'#b8b1a6')
  s.ribbon(a,b,ground+.02,head-storey-.04,back+.02,4,teal,shadow,.075,ground+2.36)
  if(!detail)return
  const mid=(a+b)/2,w=(b-a)/4
  for(let i=0;i<4;i++){
    const u=a+(i+.5)*w+(i%2?-1:1)*w*.36
    s.pipe([u,ground+.86,back+.2],[u,ground+1.36,back+.2],.019,'#c9cbc8')
  }
  for(const d of [-.9,-1.6])s.box(mid,head-storey-.012,d,.5,.022,.16,'#fff1d8',LIGHT)
}
function ends(s:Section,b:Bar,detail:boolean){
  const points=stadium(b)
  for(let i=0;i<2*facets+1;i++){
    if(i===facets)continue
    const p=points[i],q=points[i+1]
    const f=s.turn(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0]))
    ashlar(f,0,Math.hypot(q[0]-p[0],q[1]-p[1]),7.9,b.cap-.32,0,detail)
  }
}
function coping(s:Section,b:Bar,width:number,floor:number){
  const outer=stadium(b,b.r+.025),inner=stadium(b,b.r-width)
  const p=s.at,y=b.cap,low=y-.32,c=shade(stone,1.02)
  outer.forEach((v,i)=>{
    const w=outer[(i+1)%outer.length],a=inner[i],z=inner[(i+1)%outer.length]
    const long=Math.hypot(w[0]-v[0],w[1]-v[1])>5
    const n=long?18:1
    for(let j=0;j<n;j++){
      const at=(r:number[],q:number[],t:number,h:number)=>p(r[0]+(q[0]-r[0])*t,h,r[1]+(q[1]-r[1])*t)
      const t=j/n,e=(j+1)/n
      s.g.quad(at(v,w,e,low),at(v,w,e,y),at(v,w,t,y),at(v,w,t,low),c,SANDSTONE,-1,-1)
      s.g.quad(at(v,w,t,y),at(v,w,e,y),at(a,z,e,y),at(a,z,t,y),c,SANDSTONE,-1,-1)
    }
    s.g.quad(p(a[0],floor,a[1]),p(a[0],y,a[1]),p(z[0],y,z[1]),p(z[0],floor,z[1]),shade(stone,.93),SANDSTONE)
  })
}
// The clear curtain wall at either end of the slot sits in front of a
// narrow lobby. Floors and the stone of both bars continue through it.
function slot(s:Section,north:boolean,detail:boolean,film?:Batch){
  const w=barFace(eastBar,-1)-barFace(westBar,1)
  const f=north?s.turn(barFace(eastBar,-1),slotNorth,Math.PI):s.turn(barFace(westBar,1),slotSouth)
  const room=film?f.at:undefined
  const foot=floorAt(1)-1.72,sash=(y:number,top:number)=>{
    if(!room)f.face(0,w,y,top,0,teal,GLASS,2)
    else for(let i=0;i<2;i++)
      film!.quad(room(w*(i+1)/2,y,0),room(w*(i+1)/2,top,0),room(w*i/2,top,0),room(w*i/2,y,0),teal,COATED_GLASS)
  }
  for(let k=1;k<=5;k++){
    const y=floorAt(k)
    const [lo,hi]=[y-.75,Math.min(y+.12,slotRoof-.1)]
    f.face(0,w,lo,hi,.015,'#6ba3b2',ALUMINUM)
    sash(k===1?foot:floorAt(k-1)+.12,lo)
    if(!detail)continue
    for(const h of [lo,hi,lo-.96,lo-2.66])
      if(h>foot-.1)f.box(w/2,h,.03,w,.055,.11,shadow)
    f.block(0,w,y-.42,y,-slotRoom,-.09,'#cbc6bc')
    f.box(w/2,y-.44,-1.9,.24,.035,1.1,'#fff0d2',LIGHT)
  }
  if(detail){
    for(const u of [.035,w/2,w-.035])f.box(u,(foot+slotRoof)/2,.045,.07,slotRoof-foot,.14,shadow)
    f.face(0,w,ground,slotRoof,-slotRoom,'#c3bbae')
    f.lid(0,w,-slotRoom,.02,ground+.01,'#aaa49b')
  }
  // The drum on the right stops short of this end of the lobby.
  // Return the stone into the recess so the jamb meets the door and
  // the glazed storeys look into the lobby instead of through the bar.
  const jamb=f.turn(w,0,Math.PI/2)
  ashlar(jamb,detail?-slotRoom:-.92,0,ground,slotRoof,0,detail)
  // The lower door is set back below a small soffit.
  const p=f.at
  f.g.quad(p(w,foot,-.92),p(w,foot,.02),p(0,foot,.02),p(0,foot,-.92),'#8e9292',ALUMINUM)
  f.ribbon(0,w,ground+.02,foot,-.92,2,teal,shadow,.075,ground+2.15)
  f.box(w/2,slotRoof-.06,-.05,w,.2,.3,shadow)
}
export function limestone(s:Section,detail:boolean,film?:Batch){
  const west=barFace(westBar,-1),east=barFace(eastBar,1)
  const wl=westBar.s-westBar.n,el=eastBar.s-eastBar.n
  const first=(centre:number)=>centre-4.5*windowPitch
  const wFrom=westWindows-recess.width/2-westBar.n
  const eMid=eastBar.s-eastWindows
  const w=s.turn(west,westBar.n,Math.PI/2),e=s.turn(east,eastBar.s,-Math.PI/2)
  face(w,{length:wl,from:wFrom,first:first(westWindows-westBar.n),count:10,bottom:7.9,top:westBar.cap-.32,
    low:[nw.south-.6-westBar.n,nw.roof-.3],portal:4},detail)
  face(e,{length:el,from:eMid-recess.width/2,first:first(eMid),count:10,bottom:7.9,top:eastBar.cap-.32,
    low:[eastBar.s-se.north-.6,se.roof-.3],portal:4},detail)
  portal(w,first(westWindows-westBar.n)+4*windowPitch,detail)
  portal(e,first(eMid)+4*windowPitch,detail)
  // The inner sides are visible at the ends of the slot and above it.
  for(const [b,side,length,glass] of [[eastBar,-1,el,slotNorth-eastBar.n],[westBar,1,wl,westBar.s-slotSouth]] as const){
    const q=side<0?s.turn(barFace(b,-1),b.n,Math.PI/2):s.turn(barFace(b,1),b.s,-Math.PI/2)
    const back=glass+(detail?slotRoom:.05)
    face(q,{length,from:.08,first:.08+recess.width/2-4.5*windowPitch,
      count:detail?3:1,bottom:7.9,top:slotRoof,back},detail)
    ashlar(q,0,length,slotRoof,b.cap-.32,0,detail)
  }
  for(const b of [westBar,eastBar])ends(s,b,detail)
  coping(s,westBar,.34,westBar.roof)
  coping(s,eastBar,.3,32.4)
  slot(s,true,detail,film)
  slot(s,false,detail,film)
  service(s,detail)
}
// A plain steel door is set into the north-west drum beside the slot.
function service(s:Section,detail:boolean){
  const a=-Math.PI/4,{u,n,r}=westBar,k=r*Math.cos(Math.PI/facets/2)
  const f=s.turn(u+k*Math.cos(a),n+k*Math.sin(a),a-Math.PI/2)
  f.block(-.46,.46,ground,11.68,-.05,.03,'#9aa3a6',ALUMINUM)
  f.face(-.4,.4,ground+.03,11.6,.036,steel,ALUMINUM)
  if(detail)f.pipe([.3,ground+1.03,.09],[.18,ground+1.03,.09],.014,'#73787a')
}
