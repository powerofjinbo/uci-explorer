import type {Section} from './construction'
import {ALUMINUM,CONCRETE,PERFORATED_STEEL,PLINTH_BLOCK,SANDED,shade,type Tint,type XYZ} from './mesh'
import {ArtTechnologySide,artTechnologyBeam,artTechnologyMesh,concrete,steel,steelDark,trim} from './artTechnologySide'
import {artTechnologyBlock} from './artTechnologyWalls'
import {flightHead,flightRun,floors,foot,halfLanding,housings,landing,landings,planes,risers,slot,stairRoof,tower,towerCanopy,wellFloor,westCanopy,yard} from './artTechnologyPlan'

type Side=ArtTechnologySide
const deckBlue='#3d4c66'
// A sheet between two points of a plan line, seen from both sides.
function web(s:Section,a:XYZ,b:XYZ,h:number,c:Tint,m=ALUMINUM){
  const p=s.at(...a),q=s.at(...b),r=s.at(b[0],b[1]+h,b[2]),t=s.at(a[0],a[1]+h,a[2]),l=Math.hypot(b[0]-a[0],b[2]-a[2])
  s.g.quad(p,t,r,q,c,m,l,h)
  s.g.quad(q,r,t,p,c,m,l,h)
}

// Canopy framed by channels with their flanges outwards, hung from two tie
// rods. Short slots in the metal deck behind the front channel throw the
// dashed line of sunlight seen above the tower door.
type Canopy={a:number,b:number,top:number,deep:number,rods:number[]}
export const canopySlot={back:.33,front:.26,pitch:.19,web:.05}
function canopy(e:Side,q:Canopy,out:number,plateY:number){
  const {a,b,top,deep}=q,lo=top-deep,lip=.075,face=out-lip,plate='#5c84ad'
  e.bar(a,b,lo+.005,top-.005,face-.02,face,steel)
  for(const [x,y] of [[a,a+.02],[b-.02,b]])e.bar(x,y,lo+.005,top-.005,0,face-.02,steel)
  for(const y of [lo,top-.022]){
    e.bar(a-lip,b+lip,y,y+.022,face-.02,out,shade(steel,1.06))
    for(const [x,z] of [[a-lip,a+.015],[b-.015,b+lip]])e.bar(x,z,y,y+.022,0,face-.02,shade(steel,1.06))
  }
  // Thin deck, cut into strips round the slots.
  const deck=(x:number,y:number,from:number,to:number)=>{
    e.shelf(x,y,from,to,top-.05,steel,ALUMINUM)
    e.shelf(x,y,from,to,top-.07,deckBlue,ALUMINUM,false)
  }
  const {back,front,pitch,web:rib}=canopySlot,n=Math.round((b-a-.04)/pitch),w=(b-a-.04)/n
  deck(a+.02,b-.02,0,out-back)
  deck(a+.02,b-.02,out-front,face-.02)
  for(let i=0;i<=n;i++){
    const x=a+.02+w*i
    deck(Math.max(a+.02,x-rib/2),Math.min(b-.02,x+rib/2),out-back,out-front)
  }
  if(e.detail){
    // Ribs of the deck and the two angles that carry it.
    for(let i=1;i<n;i++)e.bar(a+.02+w*i-.02,a+.02+w*i+.02,top-.115,top-.07,.02,out-back-.02,shade(deckBlue,1.12))
    for(const y of [.5,1.15])e.bar(a+.02,b-.02,lo+.03,top-.115,y,y+.05,steelDark,ALUMINUM,false)
  }
  for(const x of q.rods){
    // Wall plate, a tapered lug, the pin and the rod to the front channel.
    const p=(dx:number,y:number,off:number)=>e.at(x+dx*e.k,y,off),t=.012,g=e.s.g,l=plateY-.13,h=plateY+.13,z=.16
    e.bar(x-.09,x+.09,plateY-.2,plateY+.2,0,.014,plate)
    const L=[p(-t,l,.014),p(-t,h,.014),p(-t,h,z)],R=[p(t,l,.014),p(t,h,.014),p(t,h,z)]
    g.tri(L[0],L[2],L[1],plate,ALUMINUM)
    g.tri(R[0],R[1],R[2],plate,ALUMINUM)
    g.quad(L[0],R[0],R[2],L[2],plate,ALUMINUM)
    g.quad(L[1],L[2],R[2],R[1],plate,ALUMINUM)
    e.rod([x,h-.05,z-.05],[x,top+.05,out-.13],.012,'#c3cbd2',e.detail?8:4)
    e.box(x,top+.03,out-.13,.05,.07,.1,'#c3cbd2',ALUMINUM)
  }
}

// Straight flight of concrete-filled pans. dir is +1 towards the court.
function flight(s:Section,a:number,b:number,from:number,dir:number,y0:number,y1:number,detail:boolean,open:number,n:number){
  const r=(y1-y0)/n,g=s.g,p=(u:number,y:number,v:number)=>s.at(u,y,v)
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
  const rear=flightHead,[first,second]=landings,half=halfLanding
  const {west:bank,rear:pad,edge,fold,rise:[r0,r1]}=wellFloor,z=tower.south-.01,q=s.at
  // The ground rises to the west wall under the first flight.
  s.g.quad(q(w,bank,slot.back),q(w,bank,r0),q(e,pad,r0),q(e,pad,slot.back),concrete,CONCRETE)
  s.g.tri(q(w,bank,r0),q(w,pad,r1),q(e,pad,r0),concrete,CONCRETE)
  s.g.tri(q(w,pad,r1),q(e,pad,r1),q(e,pad,r0),concrete,CONCRETE)
  s.lid(w,e,r1,fold,pad,concrete,CONCRETE)
  s.g.quad(q(w,pad,fold),q(w,edge,z),q(e,edge,z),q(e,pad,fold),concrete,CONCRETE)
  s.face(w,e,foot,edge,z,concrete,CONCRETE)
  const up=(l:[number,number],y0:number,y1:number,n:number)=>flight(s,...l,rear+flightRun*(n-1),-1,y0,y1,detail,l[1],n)
  const down=(l:[number,number],y0:number,y1:number,n:number)=>flight(s,...l,rear,1,y0,y1,detail,l[0],n)
  const levels=[pad,half,first,floors[1],second,floors[2]]
  for(const [i,n] of risers.entries())(i%2?down:up)(i%2?east:west,levels[i],levels[i+1],n)
  // Rear landings in the covered part of the well.
  for(const y of [half,floors[1],floors[2]]){
    s.lid(w,e,slot.back,rear,y,'#918d86',CONCRETE)
    s.block(w+.005,e-.005,y-.24,y-.004,rear-.06,rear-.01,steelDark,ALUMINUM)
    const p=s.at
    s.g.quad(p(w,y-.16,slot.back),p(e,y-.16,slot.back),p(e,y-.16,rear),p(w,y-.16,rear),deckBlue,ALUMINUM)
  }
  // The topmost landing is guarded across the unused lane.
  s.pipe([mid,floors[2]+1.05,rear],[e,floors[2]+1.05,rear],.024,steel,detail?7:4)
  if(detail)web(s,[mid,floors[2]+.1,rear],[e,floors[2]+.1,rear],.86,steelDark,PERFORATED_STEEL)
  for(const y of landings)frontLanding(s,y,detail)
  roof(s,detail)
  // Braces from the long wall to the underside of each projecting plate.
  for(const [y,top] of [[2.46,first-landing.deep],[7.28,second-landing.deep],[12.06,stairRoof.flat-stairRoof.deep]])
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
  const lower=y-deep+.005,upper=y+.015
  s.block(w,e,lower,upper,front-.06,front,steel,ALUMINUM)
  s.block(w,w+.05,lower,upper,back,front-.06,steel,ALUMINUM)
  s.block(e-.05,e,lower,upper,back,front-.06,steel,ALUMINUM)
  s.block(w+.05,e-.05,y-deep,y-.01,back,back+.06,steelDark,ALUMINUM)
  lips(s,w,e,back,front,[y-deep,y-.002],.035)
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
// Flanges of the channels that frame a plate, along its three free sides.
function lips(s:Section,w:number,e:number,back:number,front:number,levels:number[],out:number){
  const c=shade(steel,1.07)
  for(const y of levels){
    s.block(w-.004,e+out,y,y+.022,front-.05,front+out,c,ALUMINUM)
    s.block(e-.05,e+out,y,y+.022,Math.max(back,planes.south+.01),front-.05,c,ALUMINUM)
  }
}
// Flat metal awning, folded up under the parapet over the inner flights.
function roof(s:Section,detail:boolean){
  const w=slot.west+.01,e=-21.93,q=stairRoof,p=s.at,g=s.g,inner=slot.east-.01
  const line:[number,number][]=[[slot.head,q.high],[q.knee,q.low],[q.front,q.flat]]
  for(let i=1;i<line.length;i++){
    const [v0,y0]=line[i-1],[v1,y1]=line[i],x=i===1?inner:e
    g.quad(p(w,y0,v0),p(w,y1,v1),p(x,y1,v1),p(x,y0,v0),'#8c96a8',ALUMINUM)
    g.quad(p(x,y0-.16,v0),p(x,y1-.16,v1),p(w,y1-.16,v1),p(w,y0-.16,v0),deckBlue,ALUMINUM)
  }
  s.block(w,e,q.flat-q.deep+.005,q.flat+.015,q.front-.06,q.front,steel,ALUMINUM)
  for(const u of [w,e-.05])s.block(u,u+.05,q.flat-q.deep+.005,q.flat+.015,q.knee,q.front-.06,steel,ALUMINUM)
  lips(s,w,e,q.knee,q.front,[q.flat-q.deep,q.flat-.002],.065)
  if(!detail)return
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
// The slab is level beside the housings and falls to the court.
export const yardPad=(v:number)=>yard.pad[0]+(yard.pad[1]-yard.pad[0])*Math.max(0,(v-housings.a.south)/(planes.southBlock-yard.screen.thick-housings.a.south))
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
  g.quad(p(E+.01,yardLevel(north)-t,north),p(E+.01,yardLevel(north)+.02,north),p(E+.01,lip+.02,yard.south),p(E+.01,lip-t,yard.south),trim,ALUMINUM)
  for(const [u,v] of yard.columns){
    s.box(u,(foot+yardLevel(v)-t)/2,v,.2,yardLevel(v)-t-foot,.2,'#8a8f90',ALUMINUM)
    if(detail)s.box(u,yardPad(v)+.05,v,.34,.1,.34,'#8a8f90',ALUMINUM)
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
  const w=b.east,e=eb-q.thick,end=sb-q.thick,[level,low]=yard.pad
  g.quad(p(w,level,a.south),p(w,low,end),p(e,low,end),p(e,level,a.south),concrete,CONCRETE)
  s.lid(a.east,e,north,a.south,level,concrete,CONCRETE)
  g.quad(p(w,foot,end),p(w,low,end),p(w,yardPad(b.south),b.south),p(w,foot,b.south),concrete,CONCRETE)
  if(!detail)return
  s.box(31.4,level+.09,3.2,2.1,.18,1.5,'#a9a294',CONCRETE)
}

export function artTechnologySteel(s:Section,detail:boolean){
  stairwell(s,detail)
  canopy(new ArtTechnologySide(s,'S',tower.south,detail),towerCanopy,towerCanopy.out-tower.south,4.42)
  canopy(new ArtTechnologySide(s,'W',planes.westBlock,detail),westCanopy,planes.westBlock-westCanopy.out,4.45)
  serviceYard(s,detail)
}
