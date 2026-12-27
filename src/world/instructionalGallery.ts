import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,CONCRETE,GLASS,PLINTH_BLOCK,RAIL_GLASS,SANDED,shade,type Batch,type Tint,type XYZ} from './mesh'
import {arc,canopy,canopyBearing,canopyTop,floors,gallery,lowCanopies,lowCanopy,park,parkPortal,plaza,polar,porch,
  type P} from './instructionalPlan'
import {Wall,bands,block,buff,cast,clay,concrete,downlight,groove,opening,pale,railing,site,steel,steps,taupe} from './instructionalWall'
import {door,floor,soffit} from './instructionalUpper'

const rad=Math.PI/180
export const porchFloor=plaza+.03
// A section with +u tangent to the arc and +v towards the plaza.
export const facing=(s:Section,r:number,t:number)=>s.turn(...polar(r,t),(t+90)*rad)

// A straight flight climbing in +u from height y0, with closed or open risers.
export function flight(s:Section,y0:number,n:number,going:number,rise:number,half:number,c:Tint,detail:boolean,solid:boolean){
  const p=(u:number,y:number,v:number)=>s.at(u,y0+y,v),g=s.g,run=n*going,h=n*rise
  const wedge=(v:number,right:boolean,drop:number)=>{
    const q=[p(0,-drop,v),p(0,.02,v),p(run,h,v),p(run,h-drop-(solid?0:.02),v)] as const
    if(right)g.quad(q[3],q[2],q[1],q[0],c,SANDED)
    else g.quad(q[0],q[1],q[2],q[3],c,SANDED)
  }
  if(!detail){
    g.quad(p(0,0,-half),p(0,0,half),p(run,h,half),p(run,h,-half),c,SANDED)
    wedge(half,true,.3);wedge(-half,false,.3)
    return
  }
  for(let i=0;i<n;i++){
    const a=i*going,y=(i+1)*rise
    s.box(a+going/2+.012,y0+y-.025,0,going+.024,.05,2*half,c,SANDED)
    if(solid)g.quad(p(a+.004,y-rise,half),p(a+.004,y,half),p(a+.004,y,-half),p(a+.004,y-rise,-half),shade(c,.93),SANDED)
    g.quad(p(a+.012,y+.002,-half),p(a+.012,y+.002,half),p(a+.045,y+.002,half),p(a+.045,y+.002,-half),shade(c,.62))
  }
  wedge(half,true,.28);wedge(-half,false,.28)
  if(solid)g.quad(p(run,h-.28,-half),p(run,h-.28,half),p(0,-.28,half),p(0,-.28,-half),shade(c,.72),SANDED)
  else{
    // Open risers show the inner face and underside of both stringers.
    wedge(half-.05,false,.28);wedge(-half+.05,true,.28)
    for(const k of [-half,half-.05])
      g.quad(p(run,h-.3,k),p(run,h-.3,k+.05),p(0,-.28,k+.05),p(0,-.28,k),shade(c,.72),SANDED)
  }
}
// Handrail pair following a flight.
export function banister(s:Section,y0:number,n:number,going:number,rise:number,v:number,c:Tint=steel,tubes=4){
  const run=n*going,h=n*rise,m=Math.max(2,Math.round(run/1.5))
  for(let i=0;i<=m;i++)s.box(run*i/m,y0+h*i/m+.5,v,.045,1,.045,c,ALUMINUM)
  for(let k=0;k<=tubes;k++){
    const y=y0+.2+.78*k/tubes
    s.pipe([0,y,v],[run,h+y,v],k===tubes?.025:.011,c,k===tubes?7:4)
  }
}

function galleries(g:Batch,detail:boolean){
  const s=site(g),{from,to,back}=gallery
  const edge=Wall.bow(s,arc.plaza,from,to,detail),rear=Wall.bow(s,back,from,to,detail),d=back-arc.plaza
  for(const [i,y] of floors.entries()){
    const head=(floors[i+1]??gallery.head+.5)-.5,under=y-.5
    edge.sheet(0,edge.length,under,y,0,taupe,SANDED)
    edge.shelf(0,edge.length,-d,0,y,concrete,CONCRETE)
    if(i)edge.shelf(0,edge.length,-d,0,under,shade(concrete,.82),SANDED,false)
    // The rear wall is set out from the plan. Its door and window pattern is
    // repeated from the structural bays, as no photograph shows it squarely.
    const us=steps(-99.8,3.75,11).map(t=>rear.bearing(t))
    const views=us.filter((_,k)=>k%2!==i%2).map(u=>({u,w:1.2,panel:y+.95,glass:y+.95,rail:y+1.95,head:y+2.45}))
    rear.masonry(0,rear.length,y,head+.02,views.map(opening),buff)
    for(const l of views)rear.window(l,buff)
    for(const u of us.filter((_,k)=>k%2===i%2))door(rear,u,y+.01,1.02,2.13,0,detail)
    if(detail){
      edge.line(under-.012,.03,groove,[],.006)
      // The free stair arrives through a gap in the first balustrade.
      const cut=i?[]:[[edge.bearing(stair.head-2.4),edge.bearing(stair.head)]]
      let a=.08
      for(const [l,r] of [...cut,[edge.length-.08,edge.length]]){railing(edge,a,l,y,-.1,1.03,6,steel);a=r}
      for(let k=0;k<6;k++)downlight(facing(s,(back+arc.plaza)/2,canopyBearing(k)),0,head-.03,0)
    }
  }
  edge.shelf(0,edge.length,-d,0,gallery.head,shade(concrete,.82),SANDED,false)
  for(const t of gallery.columns){
    const p=facing(s,canopy.columns,t),n=detail?18:8
    p.post(0,porchFloor,0,.25,gallery.head-porchFloor,concrete,n,.25,SANDED)
    if(detail)for(const y of floors)p.post(0,y,0,.28,.05,shade(concrete,.86),n,.27,SANDED)
  }
}

// The entrance porch behind the piers and the open way through to the park.
const radial=(s:Section,t:number,a:number,b:number,detail:boolean)=>Wall.flat(s,polar(a,t),polar(b,t),detail)
export const passageStair={foot:-3.8,top:porchFloor,n:21,from:50.6,to:44.05}
function porchWalls(g:Batch,detail:boolean){
  const s=site(g),[pa,pb]=porch.passage,under=floors[0]-.5
  const at=(r:number,t:number)=>polar(r,t)
  const west:P[]=[at(35.15,-98.6),at(37.5,-99.3),at(38,-91.4),at(porch.inner,-90.5),at(porch.inner,pa)]
  const east:P[]=[at(porch.inner,pb),at(porch.back,-76.74)]
  const wall=(a:P,b:P)=>Wall.flat(s,a,b,detail)
  // Walls listed with the porch on their outer side.
  for(let i=1;i<west.length;i++){
    const w=wall(west[i-1],west[i])
    w.sheet(0,w.length,-.6,under+.02,0,buff)
    if(i===2)for(const u of [1.2,3.6])door(w,u,porchFloor+.01,1.02,2.13,0,detail)
    if(i===4)door(w,w.length/2,porchFloor+.01,1.85,2.13,0,detail)
  }
  const nook=wall(at(34.6,gallery.from),at(35.15,-98.6))
  nook.sheet(0,nook.length,-.6,under+.02,0,buff)
  const jog=wall(east[0],east[1])
  jog.sheet(0,jog.length,-.6,under+.02,0,buff)
  // Two lifts open beside the way through.
  if(detail)for(const u of [1.6,3.9]){
    const p=jog.turn(u)
    p.box(0,1.08,.03,1.35,2.36,.07,'#8c918f',ALUMINUM)
    for(const k of [-1,1])p.face(k<0?-.53:.004,k<0?-.004:.53,-.1,2.03,.07,'#b9bdba',ALUMINUM)
    p.box(.92,1,.03,.11,.2,.03,'#d3d5d0',ALUMINUM)
  }
  const back=Wall.bow(s,porch.back,-76.74,-54.1,detail)
  const views=[-70.6,-63.1].map(t=>({u:back.bearing(t),w:1.5,panel:.75,glass:.75,rail:2.05,head:2.6}))
  back.masonry(0,back.length,-.6,under+.02,views.map(opening),buff)
  for(const l of views)back.window(l,buff)
  for(const t of [-74.4,-66.9,-59.4])door(back,back.bearing(t),porchFloor+.01,t===-74.4?1.85:1.02,2.13,0,detail)
  const n=15,ring=[...Array.from({length:n+1},(_,i)=>at(arc.plaza,gallery.from+(-53.6-gallery.from)*i/n)),
    ...Array.from({length:8},(_,i)=>at(porch.back,-54.1+(pb+54.1)*i/7)),at(44.05,pb),at(44.05,pa),at(porch.inner,-90.5),at(38,-91.4),at(37.5,-99.3)]
  floor(g,ring.slice().reverse(),porchFloor,'#ab9f90',CONCRETE)
  soffit(g,ring,under,'#bdb4a4',SANDED)

  // The passage is two storeys high at the park and drops 3.65 m.
  const mouth=arc.park+.03,top=parkPortal.head
  const l=radial(s,pa,porch.inner,mouth,detail),r=radial(s,pb,mouth,porch.inner,detail)
  for(const w of [l,r])w.sheet(0,w.length,park-1,top,0,buff)
  // The upper masonry narrows to the portal's own jambs.
  const lintel=Wall.bow(s,porch.inner,pa,pb,detail)
  lintel.sheet(0,lintel.length,under-.02,top,0,buff,BUFF_BLOCK,true)
  const mid=(pa+pb)/2
  soffit(g,[at(porch.inner,pa),at(mouth,pa),at(mouth+.05,mid),at(mouth,pb),at(porch.inner,pb)],top,'#bdb4a4',SANDED)
  floor(g,[at(passageStair.from-.05,pa),at(passageStair.from-.05,pb),at(mouth+.3,pb),at(mouth+.35,mid),at(mouth+.3,pa)].reverse(),park+.02,'#a79c8d',CONCRETE)
  const {foot,n:count,from,to}=passageStair,going=(from-to)/count,rise=(passageStair.top-foot)/count
  const climb=s.turn(...polar(from,mid),(mid+180)*rad),half=2.35
  flight(climb,foot,count,going,rise,half,'#a69d90',detail,true)
  // Sloping kerbs close the wedges between the flight and the radial walls.
  const open=Math.tan((pb-pa)/2*rad),q=climb.at,h=count*rise+.1
  for(const k of [-1,1]){
    const a=q(0,foot+.1,k*half),b=q(0,foot+.1,k*from*open)
    const c=q(from-to,foot+h,k*to*open),d=q(from-to,foot+h,k*half)
    if(k>0)g.quad(a,b,c,d,cast,SANDED);else g.quad(d,c,b,a,cast,SANDED)
  }
  if(!detail)return
  for(const v of [-half+.12,0,half-.12])banister(climb,foot,count,going,rise,v,steel,v?2:3)
  for(const k of [46.2,49.8])downlight(facing(s,k,mid),0,top-.03,0,.12)
  for(let k=0;k<canopy.bays;k++)downlight(facing(s,(arc.plaza+porch.back)/2,canopyBearing(k)),0,under-.03,0)
}

// The free stair in front of the galleries, set out on the curve.
export const stair={foot:-60.1,head:-71.4,inner:33.02,outer:34.42,n:24}
function plazaStair(g:Batch,detail:boolean){
  const s=site(g),{foot,head,inner,outer,n}=stair,rise=(floors[0]-porchFloor)/n
  const e=(i:number)=>foot+(head-foot)*i/n
  const p=(r:number,t:number,y:number)=>s.at(...((q:P)=>[q[0],y,q[1]] as XYZ)(polar(r,t)))
  const colour='#a5a198'
  if(!detail){
    for(let i=0;i<4;i++){
      const a=e(6*i),b=e(6*i+6),y=porchFloor+6*i*rise,h=y+6*rise
      g.quad(p(inner,a,y),p(outer,a,y),p(outer,b,h),p(inner,b,h),colour,SANDED)
      g.quad(p(inner,b,h-.35),p(inner,a,y-.35),p(inner,a,y),p(inner,b,h),steel)
    }
  }else for(let i=0;i<n;i++){
    const a=e(i),b=e(i+1.06),y=porchFloor+(i+1)*rise,o=y-.05
    g.quad(p(inner,a,y),p(outer,a,y),p(outer,b,y),p(inner,b,y),colour,SANDED)
    g.quad(p(outer,a,o),p(outer,a,y),p(inner,a,y),p(inner,a,o),shade(colour,.9),SANDED)
    g.quad(p(inner,b,o),p(outer,b,o),p(outer,a,o),p(inner,a,o),shade(colour,.7))
    for(const r of [inner,outer]){
      const out=r===inner?-1:1,q=porchFloor+i*rise
      const A=[p(r,a,q-.12),p(r,a,q+.24),p(r,e(i+1),q+rise+.24),p(r,e(i+1),q+rise-.12)] as const
      const B=A.map((_,k)=>p(r+out*.06,k<2?a:e(i+1),[q-.12,q+.24,q+rise+.24,q+rise-.12][k])) as XYZ[]
      // c lies nearer the common centre and d further from it.
      const [c,d]=out<0?[B,A]:[A,B]
      g.quad(c[0],c[1],c[2],c[3],steel,ALUMINUM)
      g.quad(d[3],d[2],d[1],d[0],steel,ALUMINUM)
      g.quad(c[1],d[1],d[2],c[2],steel,ALUMINUM)
      g.quad(c[3],d[3],d[0],c[0],steel,ALUMINUM)
      for(let k=0;k<5;k++){
        const h=.42+.15*k
        g.rod(p(r,a,q+h),p(r,e(i+1),q+rise+h),k===4?.025:.01,steel,k===4?7:4)
      }
      if(i%4===0)g.rod(p(r,a,q),p(r,a,q+1.02),.022,steel,5)
    }
  }
  // Landing between the stair head and the first gallery.
  const land=Wall.bow(s,inner,head-2.3,head,detail),y=floors[0]
  land.bar(0,land.length,y-.3,y,-(arc.plaza-inner),0,taupe,SANDED)
  if(detail)railing(land,.05,land.length-.02,y,-.06,1.03,6,steel)
}

export const pierTop=9.5,pierShoulder=7.9
function piers(g:Batch,detail:boolean){
  const s=site(g)
  for(let i=0;i<canopy.bays;i++){
    const t=canopyBearing(i),p=facing(s,canopy.piers,t),lo=plaza-.35
    p.box(0,(lo+pierShoulder)/2,0,.88,pierShoulder-lo,.88,clay,BUFF_BLOCK)
    p.box(0,(pierShoulder+pierTop)/2,0,.7,pierTop-pierShoulder,.7,clay,BUFF_BLOCK)
    p.box(0,(lo+1.45)/2,0,.93,1.45-lo,.93,block,PLINTH_BLOCK)
    p.box(0,pierShoulder+.03,0,.93,.09,.93,cast,SANDED)
    p.box(0,pierTop+.035,0,.76,.07,.76,cast,SANDED)
    if(!detail){
      p.box(0,(pierTop+canopyTop)/2,0,.2,canopyTop-pierTop-.1,.2,steel)
      continue
    }
    for(const q of bands(1.45,3.5)){
      p.box(0,q,0,.915,.1,.915,pale,BUFF_BLOCK)
      p.box(0,q-.062,0,.888,.022,.888,groove)
    }
    // Twin posts, a cast node and four arms which carry the main rib.
    const node=10.62
    for(const k of [-1,1])p.box(k*.11,(pierTop+node)/2+.04,.02,.09,node-pierTop,.16,steel,ALUMINUM)
    p.box(0,node,.02,.42,.22,.26,steel,ALUMINUM)
    p.box(0,pierTop+.09,.02,.5,.05,.4,steel,ALUMINUM)
    const up=canopyTop-.17
    for(const [u,v] of [[-1.35,.95],[1.35,.95],[-1.35,-.85],[1.35,-.85]])p.pipe([.1*Math.sign(u),node,.02],[u,up,v],.062,steel,8)
    p.pipe([0,node,.02],[0,up,1.95],.062,steel,8)
    p.pipe([0,node,.02],[0,up,-1.35],.062,steel,8)
    // Tie back to the round columns or to the solid ends.
    p.box(0,10.5,-(canopy.columns-canopy.piers)/2,.09,.12,canopy.columns-canopy.piers,steel,ALUMINUM)
  }
}

// Glass over steel ribs, one main rib above every pier and three lights
// between them. The lip is a continuous dark gutter tube.
function glassRoof(g:Batch,film:Batch|undefined,from:number,to:number,bays:number,inner:number,lip:number,top:number,lights:number,rows:number,rib:number){
  const s=site(g),q=(r:number,t:number,y:number):XYZ=>{const [u,v]=polar(r,t);return s.at(u,y,v)}
  const n=bays*lights,step=(to-from)/n,tint='#a9cfcd',y=top-.03
  const target=film??g
  for(let i=0;i<n;i++){
    const a=from+step*i,b=a+step
    for(let j=0;j<(film?rows:1);j++){
      const k=film?rows:1,r0=lip+(inner-lip)*j/k,r1=lip+(inner-lip)*(j+1)/k
      const A=q(r0,a,y),B=q(r1,a,y),C=q(r1,b,y),D=q(r0,b,y)
      target.quad(A,D,C,B,tint,film?RAIL_GLASS:GLASS)
      target.quad(B,C,D,A,tint,film?RAIL_GLASS:GLASS)
    }
  }
  const ring=Wall.bow(s,lip,from,to,!!film)
  ring.bar(0,ring.length,top-rib-.06,top+.02,-.09,.05,steel,ALUMINUM,true)
  const mid=(inner+lip)/2,w=inner-lip
  for(let i=0;i<=n;i++){
    const main=i%lights===0
    if(!film&&!main)continue
    const p=facing(s,mid,from+step*i)
    p.box(0,top-rib/2-(main?.03:0),0,main?.1:.055,main?rib+.06:rib*.6,w,steel,ALUMINUM)
  }
  if(!film)return
  for(let j=1;j<=rows;j++){
    const r=lip+(inner-lip)*j/rows,c=Wall.bow(s,r,from,to,true)
    c.bar(0,c.length,top-rib*.75,top-.035,-.03,.03,steel,ALUMINUM,true)
  }
}

function canopies(g:Batch,film:Batch|undefined){
  const s=site(g),detail=!!film
  glassRoof(g,film,canopy.from,canopy.to,canopy.bays,34.36,canopy.lip,canopyTop,3,4,.2)
  // The dark tube runs just outside the last pane.
  const tube=Wall.bow(s,canopy.lip-.1,canopy.from,canopy.to,detail)
  tube.bar(0,tube.length,canopyTop-.29,canopyTop-.02,-.02,.17,'#535f5f',ALUMINUM)
  for(const [a,b] of lowCanopies){
    glassRoof(g,film,a,b,Math.round((b-a)/7.5),lowCanopy.inner,lowCanopy.lip,lowCanopy.top,3,3,.13)
    if(!detail)continue
    for(let i=0;i<canopy.bays;i++){
      const t=canopyBearing(i)
      if(t<a-.1||t>b+.1)continue
      const p=facing(s,canopy.piers,t)
      for(const k of [-.3,.3])p.pipe([k,4.55,.44],[k,lowCanopy.top,2.35],.02,steel,6)
      p.box(0,lowCanopy.top-.13,1.5,.12,.16,2.15,steel,ALUMINUM)
    }
  }
}

export function plazaSide(g:Batch,film:Batch|undefined,detail:boolean){
  galleries(g,detail)
  porchWalls(g,detail)
  plazaStair(g,detail)
  piers(g,detail)
  canopies(g,film)
}
