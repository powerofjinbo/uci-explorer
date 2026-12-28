import type {Section} from './construction'
import {ALUMINUM,CONCRETE,PERFORATED_STEEL,PLINTH_BLOCK,SANDED,shade,type Tint,type XYZ} from './mesh'
import {ArtTechnologySide,artTechnologyBeam,artTechnologyMesh,concrete,steel,steelDark,trim} from './artTechnologySide'
import {artTechnologyBlock} from './artTechnologyWalls'
import {flightHead,flightRun,floors,foot,housings,landing,landings,planes,slot,stairRoof,tower,towerCanopy,westCanopy,yard} from './artTechnologyPlan'

type Side=ArtTechnologySide
const deckBlue='#3d4c66'
// A sheet between two points of a plan line, seen from both sides.
function web(s:Section,a:XYZ,b:XYZ,h:number,c:Tint,m=ALUMINUM){
  const p=s.at(...a),q=s.at(...b),r=s.at(b[0],b[1]+h,b[2]),t=s.at(a[0],a[1]+h,a[2]),l=Math.hypot(b[0]-a[0],b[2]-a[2])
  s.g.quad(p,t,r,q,c,m,l,h)
  s.g.quad(q,r,t,p,c,m,l,h)
}

// Canopy of channels and ribbed decking on two tie rods. The deck stops
// short of the front channel, which throws the dashed line of sunlight seen
// above the tower door.
type Canopy={a:number,b:number,top:number,deep:number,rods:number[]}
function canopy(e:Side,q:Canopy,out:number,plateY:number){
  const {a,b,top,deep}=q,lo=top-deep,slit=.075
  e.bar(a,b,lo,top,out-.05,out,steel)
  for(const x of [a,b-.05])e.bar(x,x+.05,lo,top,0,out-.05,steel)
  // Flanges of the channels.
  for(const y of [lo,top-.022])e.bar(a-.012,b+.012,y,y+.022,out-.09,out+.012,shade(steel,1.06))
  e.shelf(a+.05,b-.05,0,out-.05-slit,top-.05,steel,ALUMINUM)
  e.shelf(a+.05,b-.05,0,out-.05-slit,lo+.12,deckBlue,ALUMINUM,false)
  e.sheet(a+.05,b-.05,lo+.12,top-.05,out-.05-slit,steelDark,ALUMINUM)
  const n=Math.round((b-a)/.3)
  if(e.detail){
    for(let i=1;i<n;i++)e.box(a+(b-a)*i/n,top-.09,out-.05-slit/2,.05,.07,slit+.01,steelDark,ALUMINUM)
    for(let i=1;i<2*n;i++)e.bar(a+(b-a)*i/(2*n)-.022,a+(b-a)*i/(2*n)+.022,lo+.085,lo+.12,.02,out-.14,shade(deckBlue,1.12),ALUMINUM)
    for(const y of [.62,1.3])if(y<out-.3)e.bar(a+.05,b-.05,lo+.02,lo+.12,y,y+.05,steelDark,ALUMINUM,false)
  }
  for(const x of q.rods){
    // Triangular plate, a pin and the rod down to the front channel.
    const p=(dx:number,y:number,off:number)=>e.at(x+dx,y,off),w=.012,g=e.s.g,lo=plateY-.2,hi=plateY+.2
    const l=[p(-w*e.k,lo,0),p(-w*e.k,hi,0),p(-w*e.k,hi,.27)],r=[p(w*e.k,lo,0),p(w*e.k,hi,0),p(w*e.k,hi,.27)]
    g.tri(l[0],l[2],l[1],'#2d5f9b',ALUMINUM)
    g.tri(r[0],r[1],r[2],'#2d5f9b',ALUMINUM)
    g.quad(l[0],r[0],r[2],l[2],'#2d5f9b',ALUMINUM)
    g.quad(l[1],l[2],r[2],r[1],'#2d5f9b',ALUMINUM)
    const near=Math.max(a+.06,Math.min(b-.06,x))
    e.rod([x,hi-.1,.17],[near,top+.07,out-.16],.014,'#c3cbd2',e.detail?8:4)
    e.box(near,top+.04,out-.16,.06,.09,.12,'#c3cbd2',ALUMINUM)
    if(e.detail)e.bar(x-.09,x+.09,lo-.03,hi+.03,0,.014,'#2d5f9b')
  }
}

// Straight flight of concrete-filled pans. dir is +1 towards the court.
function flight(s:Section,a:number,b:number,from:number,dir:number,y0:number,y1:number,detail:boolean,open:number){
  const n=14,r=(y1-y0)/n,g=s.g,p=(u:number,y:number,v:number)=>s.at(u,y,v)
  const v=(i:number)=>from+dir*flightRun*i,flip=dir>0
  for(let i=0;i<n;i++){
    const z=v(i),lo=y0+r*i,hi=lo+r
    if(flip)g.quad(p(a,lo,z),p(a,hi,z),p(b,hi,z),p(b,lo,z),steelDark,ALUMINUM)
    else g.quad(p(b,lo,z),p(b,hi,z),p(a,hi,z),p(a,lo,z),steelDark,ALUMINUM)
    if(i<n-1)s.lid(a,b,Math.min(z,v(i+1)),Math.max(z,v(i+1)),hi,'#918d86',CONCRETE)
  }
  const end=v(n-1),q=[p(a,y0-.1,from),p(b,y0-.1,from),p(b,y1-r-.1,end),p(a,y1-r-.1,end)]
  if(flip)g.quad(q[0],q[1],q[2],q[3],deckBlue,ALUMINUM)
  else g.quad(q[3],q[2],q[1],q[0],deckBlue,ALUMINUM)
  for(const u of [a,b])artTechnologyBeam(s,[u,y0+r+.05,from],[u,y1+.05,end],.05,.3,steelDark)
  // Guard on the open side and a rail on the wall.
  const x=open,o=open===a?b-.06:a+.06
  s.pipe([x,y0+r+.98,from],[x,y1+.98,end],.024,steel,detail?7:4)
  if(!detail)return
  web(s,[x,y0+r+.12,from],[x,y1+.12,end],.74,steelDark,PERFORATED_STEEL)
  s.pipe([o,y0+r+.88,from],[o,y1+.88,end],.02,steel,6)
}

function stairwell(s:Section,detail:boolean){
  const w=slot.west,e=slot.eastBlock,mid=(w+e)/2,west:[number,number]=[w+.09,mid-.1],east:[number,number]=[mid+.1,e-.07]
  const front=landing.back,rear=flightHead,[first,second]=landings,half=1.3
  s.lid(w,e,slot.back,tower.south,-.66,concrete,CONCRETE)
  s.face(w,e,foot,-.66,tower.south-.01,concrete,CONCRETE)
  const up=(l:[number,number],y0:number,y1:number)=>flight(s,...l,front,-1,y0,y1,detail,l[1])
  const down=(l:[number,number],y0:number,y1:number)=>flight(s,...l,rear,1,y0,y1,detail,l[0])
  up(west,-.65,half)
  down(east,half,first)
  up(west,first,floors[1])
  down(east,floors[1],second)
  up(west,second,floors[2])
  // Rear landings in the covered part of the well.
  for(const y of [half,floors[1],floors[2]]){
    s.lid(w,e,slot.back,rear,y,'#918d86',CONCRETE)
    s.block(w+.005,e-.005,y-.24,y-.004,rear-.05,rear,steelDark,ALUMINUM)
    const p=s.at
    s.g.quad(p(w,y-.16,slot.back),p(e,y-.16,slot.back),p(e,y-.16,rear),p(w,y-.16,rear),deckBlue,ALUMINUM)
  }
  // The topmost landing is guarded across the unused lane.
  s.pipe([mid,floors[2]+1.05,rear],[e,floors[2]+1.05,rear],.024,steel,detail?7:4)
  if(detail)web(s,[mid,floors[2]+.1,rear],[e,floors[2]+.1,rear],.86,steelDark,PERFORATED_STEEL)
  for(const y of landings)frontLanding(s,y,detail)
  roof(s,detail)
  // Braces from the long wall to the underside of each projecting plate.
  for(const [y,top] of [[2.42,first-landing.deep],[7.22,second-landing.deep],[12.02,stairRoof.flat-stairRoof.deep]])
    artTechnologyBeam(s,[slot.east+.01,y+.12,9],[-23.6,top+.02,9],.1,.23,steel)
}

// One perforated panel between posts: a flat frame, clips and a sheet with
// real holes in the near mesh.
function panel(s:Section,a:XYZ,b:XYZ,detail:boolean){
  const lo=.1,hi=.98,d=Math.hypot(b[0]-a[0],b[2]-a[2]),t:[number,number]=[(b[0]-a[0])/d,(b[2]-a[2])/d]
  const at=(x:number,h:number):XYZ=>[a[0]+t[0]*x,a[1]+h,a[2]+t[1]*x],gap=.07,c=shade(steel,1.05)
  if(!detail){
    web(s,at(gap,lo),at(d-gap,lo),hi-lo,steel,PERFORATED_STEEL)
    return
  }
  const f=.045,n=Math.round((d-2*gap-2*f)/.082),m=Math.round((hi-lo-2*f)/.082)
  for(const h of [lo+f,hi])artTechnologyBeam(s,at(gap,h),at(d-gap,h),.022,f,c)
  for(const x of [gap+f/2,d-gap-f/2])s.pipe(at(x,lo+f),at(x,hi-f),f/2,c,4)
  const w=d-2*gap-2*f,h=hi-lo-2*f
  artTechnologyMesh(s,at(gap+f,lo+f),[t[0]*w,0,t[1]*w],[0,h,0],Math.max(w/n,h/m),c)
  for(const x of [.03,d-.03])for(const y of [lo+.14,hi-.14])s.pipe(at(x,y),at(x+(x<d/2?.05:-.05),y),.016,c,5)
}
function frontLanding(s:Section,y:number,detail:boolean){
  const {west:w,east:e,back,front,deep}=landing,p=s.at
  s.lid(w,e,back,front,y,'#918d86',CONCRETE)
  s.g.quad(p(w,y-.14,back),p(e,y-.14,back),p(e,y-.14,front),p(w,y-.14,front),deckBlue,ALUMINUM)
  // Channel fascia, turned round the free sides.
  s.block(w,e,y-deep,y+.02,front-.06,front,steel,ALUMINUM)
  s.block(w,w+.05,y-deep,y+.02,back,front-.06,steel,ALUMINUM)
  s.block(e-.05,e,y-deep,y+.02,back,front-.06,steel,ALUMINUM)
  s.block(w+.05,e-.05,y-deep,y-.01,back,back+.06,steelDark,ALUMINUM)
  if(detail)for(const h of [y-deep,y-.002])s.block(w-.004,e+.012,h,h+.022,front-.09,front+.012,shade(steel,1.07),ALUMINUM)
  const z=front-.035,x0=w+.03,x1=e-.03,mid=-23.4,inner=planes.south+.12
  const posts:[number,number][]=[[x0,z],[mid,z],[x1,z],[x0,inner+.12],[x1,inner]]
  for(const [u,v] of posts)s.box(u,y+.55,v,.055,1.06,.055,steel,ALUMINUM)
  artTechnologyBeam(s,[x0-.03,y+1.1,z],[x1+.03,y+1.1,z],.06,.045,steel)
  artTechnologyBeam(s,[x0,y+1.1,inner+.1],[x0,y+1.1,z],.06,.045,steel)
  artTechnologyBeam(s,[x1,y+1.1,inner-.02],[x1,y+1.1,z],.06,.045,steel)
  panel(s,[x0,y,z],[mid,y,z],detail)
  panel(s,[mid,y,z],[x1,y,z],detail)
  panel(s,[x0,y,inner+.12],[x0,y,z],detail)
  panel(s,[x1,y,inner],[x1,y,z],detail)
}
// Flat metal awning, folded up under the parapet over the inner flights.
function roof(s:Section,detail:boolean){
  const w=slot.west+.01,e=-21.88,q=stairRoof,p=s.at,g=s.g,inner=slot.east-.01
  const line:[number,number][]=[[slot.head,q.high],[q.knee,q.low],[q.front,q.flat]]
  for(let i=1;i<line.length;i++){
    const [v0,y0]=line[i-1],[v1,y1]=line[i],x=i===1?inner:e
    g.quad(p(w,y0,v0),p(w,y1,v1),p(x,y1,v1),p(x,y0,v0),'#8c96a8',ALUMINUM)
    g.quad(p(x,y0-.16,v0),p(x,y1-.16,v1),p(w,y1-.16,v1),p(w,y0-.16,v0),deckBlue,ALUMINUM)
  }
  s.block(w,e,q.flat-q.deep,q.flat+.02,q.front-.06,q.front,steel,ALUMINUM)
  for(const u of [w,e-.05])s.block(u,u+.05,q.flat-q.deep,q.flat+.02,q.knee,q.front-.06,steel,ALUMINUM)
  if(!detail)return
  for(const y of [q.flat-q.deep,q.flat-.002])s.block(w-.004,e+.012,y,y+.022,q.front-.09,q.front+.012,shade(steel,1.07),ALUMINUM)
  // Ribs of the decking.
  const n=16
  for(let i=1;i<n;i++){
    const u=w+(e-w)*i/n
    s.block(u-.03,u+.03,q.flat-.2,q.flat-.15,q.knee,q.front-.06,shade(deckBlue,1.15),ALUMINUM)
  }
}

// Low roof over the service yard, falling to the court. Its supports and
// what stands below it are not visible in any source.
export const yardLevel=(v:number)=>yard.roof[0]+(yard.roof[1]-yard.roof[0])*(v-planes.lowSouth)/(yard.south-planes.lowSouth)
function serviceYard(s:Section,detail:boolean){
  const {a,b}=housings,p=s.at,g=s.g,c='#cfc6b2',t=yard.deep
  for(const [u0,u1,v0] of [[a.east,yard.east,planes.lowSouth],[b.east,a.east,a.south],[yard.west,b.east,b.south]]){
    const [y0,y1]=[yardLevel(v0),yardLevel(yard.south)],z=yard.south
    g.quad(p(u0,y0,v0),p(u0,y1,z),p(u1,y1,z),p(u1,y0,v0),c,SANDED)
    g.quad(p(u1,y0-t,v0),p(u1,y1-t,z),p(u0,y1-t,z),p(u0,y0-t,v0),shade(c,.8),SANDED)
    if(detail){
      // Steel joists below the soffit.
      const n=Math.round((u1-u0)/1.55)
      for(let i=0;i<n;i++){
        const u=u0+(u1-u0)*(i+.5)/n
        artTechnologyBeam(s,[u,y0-t,v0],[u,y1-t,z-.1],.1,.18,'#8f938f')
      }
    }
  }
  const lip=yardLevel(yard.south)
  s.block(yard.west,yard.east+.03,lip-t-.02,lip+.03,yard.south-.02,yard.south+.03,trim,ALUMINUM)
  const north=planes.lowSouth,E=yard.east
  g.quad(p(E+.01,yardLevel(yard.south)-t,yard.south),p(E+.01,lip+.02,yard.south),p(E+.01,yardLevel(north)+.02,north),p(E+.01,yardLevel(north)-t,north),trim,ALUMINUM)
  for(const [u,v] of yard.columns){
    s.box(u,(foot+yardLevel(v)-t)/2,v,.2,yardLevel(v)-t-foot,.2,'#8a8f90',ALUMINUM)
    if(detail)s.box(u,yard.pad+.05,v,.34,.1,.34,'#8a8f90',ALUMINUM)
  }
  // Screen wall with a cast coping.
  const q=yard.screen,sb=planes.southBlock,eb=planes.lowEastBlock,top=q.top-.08
  const side=(kind:'S'|'N'|'W'|'E',plane:number)=>new ArtTechnologySide(s,kind,plane,detail)
  artTechnologyBlock(side('S',sb),q.a,eb,foot,top)
  artTechnologyBlock(side('N',sb-q.thick),q.a,eb-q.thick,foot,top)
  artTechnologyBlock(side('E',eb),north,sb,foot,top)
  artTechnologyBlock(side('W',eb-q.thick),north,sb-q.thick,foot,top)
  side('W',q.a).sheet(sb-q.thick,sb,foot,top,0,'#cfbf9f',PLINTH_BLOCK)
  s.block(q.a-.02,eb+.02,top,q.top,sb-q.thick-.02,sb+.02,'#c9c0ae',CONCRETE)
  s.block(eb-q.thick-.02,eb+.02,top,q.top,north,sb-q.thick-.02,'#c9c0ae',CONCRETE)
  s.lid(b.east,eb-q.thick,a.south,sb-q.thick,yard.pad,concrete,CONCRETE)
  s.lid(a.east,eb-q.thick,north,a.south,yard.pad,concrete,CONCRETE)
  s.face(b.east,q.a+.01,foot,yard.pad,sb-q.thick,concrete,CONCRETE)
  side('W',b.east).sheet(b.south,sb-q.thick,foot,yard.pad,0,concrete,CONCRETE)
  if(!detail)return
  s.box(31.4,yard.pad+.09,3.2,2.1,.18,1.5,'#a9a294',CONCRETE)
}

export function artTechnologySteel(s:Section,detail:boolean){
  stairwell(s,detail)
  canopy(new ArtTechnologySide(s,'S',tower.south,detail),towerCanopy,towerCanopy.out-tower.south,4.41)
  canopy(new ArtTechnologySide(s,'W',planes.westBlock,detail),westCanopy,planes.westBlock-westCanopy.out,4.45)
  serviceYard(s,detail)
}
