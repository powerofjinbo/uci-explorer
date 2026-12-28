import {Section} from './construction'
import type {Placement} from './craft'
import {ALUMINUM,GLASS,LIGHT,PERFORATED_STEEL,SANDED,TILES,WALL,shade,type Tint} from './mesh'
import type {XY} from './surveySites'
import {bend,collar,handed,loft,plate,sweep,under} from './engineeringTowerForms'
import {band,canopy,core,coreFront,deck,door,flank,floorAt,ground,groundFront,heel,longArm,outerCut,pier,
  portal,shortArm,slotSide,terrace} from './engineeringTowerPlan'
import {rose,white} from './engineeringTowerWalls'
import {channelLetters} from './studentLetters'

const dark='#3a3532',bronze='#55493f',panel='#6b5a50',cream='#cdc2b0',metal='#b3b0a9',ink='#34312f'
const inner=slotSide+pier.thickness

// Side view of one bearing wall: the tapered pier, a rounded shoulder and
// the cantilever. Only the outer walls continue to the re-entrant corner,
// where a second opening wraps around below the glazed bay.
export function wallOutline(e:number,outer:boolean,detail=true):XY[]{
  const n=detail?6:2,tip=e+outerCut.v
  const shoulder=bend([pier.outer,14.2],[pier.outer+.02,portal.head-.06],[portal.start,portal.head],n)
  const front:XY[]=[[pier.foot,ground-.4],[pier.atDeck,terrace.foot],...shoulder,[tip+.18,heel],[tip,band]]
  if(!outer)return [[pier.inner,ground-.4],...front,[pier.inner,band]]
  return [[pier.inner,ground-.4],...front,[flank-.02,band],[flank-.02,pier.head],
    ...bend([pier.inner-.36,pier.head],[pier.inner,pier.head],[pier.inner,pier.head-.36],detail?4:1)]
}

function bearingWalls(s:Section,e:number,detail:boolean){
  for(const sign of [-1,1])for(const outer of [true,false]){
    const outline=wallOutline(e,outer,detail)
    const [a,b]=outer?[sign*core,sign*(flank-.004)]:[sign*slotSide,sign*inner]
    const at=(r:number,y:number,t:number)=>s.at(-t,y,r)
    plate(s,at,outline,Math.min(-a,-b),Math.max(-a,-b),rose,SANDED,shade(rose,.95))
  }
}

// Two-way ribs under the arms and the terrace. Bars overlap at the joints.
function coffers(s:Section,a:number,b:number,v:number,w:number,y:number,top:number,c:Tint){
  const n=Math.max(1,Math.round((b-a)/1.5)),m=Math.max(1,Math.round((w-v)/1.5))
  const h=top-y
  for(let i=0;i<=n;i++)s.box(a+(b-a)*i/n,y+h/2,(v+w)/2,.2,h,w-v,c,SANDED)
  for(let i=0;i<=m;i++)s.box((a+b)/2,y+h/2+.005,v+(w-v)*i/m,b-a,h-.01,.2,c,SANDED)
}

function soffits(s:Section,e:number,detail:boolean){
  under(s,-slotSide,slotSide,coreFront-.4,e-1.92,floorAt(0)-.22,shade(rose,.86))
  for(const sign of [-1,1]){
    const [a,b]=[sign*inner,sign*core].sort((x,y)=>x-y)
    const front=e-.75
    under(s,a,b,coreFront-.4,front,16.62,shade(cream,.94))
    // Rear of the lower fascia, visible from the terrace.
    s.turn(0,front,Math.PI).face(-b,-a,heel,16.62,0,shade(rose,.9),SANDED)
    if(!detail)continue
    coffers(s,a,b,coreFront,front,16.16,16.62,cream)
    for(const u of [.3,.72])s.box(a+(b-a)*u,16.6,(coreFront+front)/2,.26,.05,.26,'#fff0d6',LIGHT)
  }
}

// Recessed glazing behind the upper portals.
function upperFront(s:Section,detail:boolean){
  const at=(a:number,y:number,t:number)=>s.at(a,y,t)
  for(const sign of [-1,1]){
    const a=2.9,b=9.9,head=pier.head-.05,n=detail?4:1
    const hole:XY[]=[[inner,deck-.02],[a,deck-.02],...bend([a,head-.42],[a,head],[a+.42,head],n),
      ...bend([b-.42,head],[b,head],[b,head-.42],n),[b,deck-.02],[core,deck-.02],[core,16.64],[inner,16.64]]
    const ring=handed(sign,hole)
    // Reflection reverses the winding, which handed() restores.
    plate(s,at,ring,coreFront-.42,coreFront,rose,SANDED,shade(rose,.94))
    const [x0,x1]=[sign*a,sign*b].sort((x,y)=>x-y),v=12.42
    if(detail){
      s.ribbon(x0-.2,x1+.2,deck+.75,head+.1,v,5,dark,bronze,.07,deck+2.2)
      s.face(x0-.2,x1+.2,deck,deck+.75,v+.02,panel)
      s.lid(x0-.2,x1+.2,v,coreFront-.42,deck+.004,'#a08271',TILES)
      under(s,x0-.2,x1+.2,v,coreFront-.42,head+.1,cream)
    }else s.face(x0-.2,x1+.2,deck,head+.1,v,dark,GLASS,5)
  }
  // A header spans the slot. The glass behind it is another step back.
  s.block(-slotSide,slotSide,14.75,band+.2,12.98,coreFront,rose,SANDED)
  if(detail)s.ribbon(-slotSide,slotSide,deck,14.8,12.36,3,dark,bronze,.07,deck+2.2)
  else s.face(-slotSide,slotSide,deck,14.8,12.36,dark,GLASS,3)
  if(detail)under(s,-slotSide,slotSide,12.36,12.98,14.79,cream)
}

// The enclosed corners are set behind the wrapped opening on both floors.
function cornerRooms(s:Section,detail:boolean){
  for(const [side,w] of [[1,0],[-1,1]] as const){
    const t=w?s.turn(0,0,-Math.PI/2):s
    for(const [lo,hi,r] of [[deck,pier.head+.12,core-.12],[ground,terrace.foot+.28,core-.03]]){
      const [a,b]=[side*r,side*(coreFront-.05)].sort((x,y)=>x-y)
      if(detail)t.ribbon(a,b,lo+.72,hi,r,2,dark,bronze,.07,lo+2.15)
      else t.face(a,b,lo,hi,r,dark,GLASS,2)
      if(detail)t.face(a,b,lo,lo+.72,r+.02,panel)
    }
    const [a,b]=[side*(core-.12),side*coreFront].sort((x,y)=>x-y)
    t.face(a,b,pier.head+.1,band,core-.1,rose,SANDED)
  }
  under(s,core-.13,flank,core-.13,flank,pier.head+.12,shade(rose,.8))
}

// Ground floor under the terrace. Dark metal panels above and below one
// horizontal band of glass follow the entrance photograph.
function groundFloor(s:Section,west:boolean,detail:boolean){
  const top=terrace.foot+.28
  const runs:[number,number,number][]=[[-core,-inner,6],[inner,core,6]]
  if(!west)runs.push([-slotSide,slotSide,2])
  for(const [a,b,n] of runs){
    if(!detail){s.face(a,b,ground,top,groundFront,dark,GLASS,n,2);continue}
    s.face(a,b,ground,ground+1.05,groundFront,panel,ALUMINUM)
    s.face(a,b,ground+1.05,ground+2.2,groundFront-.05,dark,GLASS,n)
    s.face(a,b,ground+2.2,top,groundFront,bronze,ALUMINUM)
    for(let i=0;i<=n;i++)s.box(a+(b-a)*i/n,(ground+top)/2,groundFront+.03,.07,top-ground,.12,ink,ALUMINUM)
    for(const y of [.06,1.05,2.2])s.box((a+b)/2,ground+y,groundFront+.03,b-a,.07,.13,ink,ALUMINUM)
  }
}

// One post of the terrace rail: wide below the handrail and tapering
// down over the sloping fascia.
function posts(t:Section,w:number,d:number,detail:boolean){
  const {posts:n,top,rail,lean}=terrace
  const length=2*(w-.45)
  for(let i=0;i<=n;i++){
    const u=-length/2+length*i/n
    if(!detail){
      if(i%2)t.box(u,top+.13,d-.42,.32,.28,.34,white)
      continue
    }
    const out=d-lean*((12.1-terrace.joint)/(top-terrace.joint))+.02
    const foot:XY[]=[[u-.095,d-.62],[u-.095,out],[u+.095,out],[u+.095,d-.62]]
    const head:XY[]=[[u-.22,d-.7],[u-.22,d-.2],[u+.22,d-.2],[u+.22,d-.7]]
    loft(t,foot,12.1,head,rail-.17,white)
    loft(t,[[u+.095,d-.62],[u-.095,d-.62]],12.1,[[u+.22,d-.7],[u-.22,d-.7]],rail-.17,shade(white,.92))
  }
}

function balcony(s:Section,detail:boolean){
  const {u,v,foot,joint,top,rail,lean}=terrace
  collar(s,u,v,[[-.95,foot],[0,foot],[0,joint-.02]],white)
  collar(s,u,v,[[-.03,joint-.02],[-.03,joint+.02]],'#9b968c')
  collar(s,u,v,[[0,joint+.02],[-lean,top],[-lean-.3,top],[-lean-.34,deck]],white)
  collar(s,u,v,[[-.7,rail-.18],[-.2,rail-.18],[-.18,rail-.02],[-.66,rail],[-.7,rail-.18]],white)
  s.lid(-u+.6,u-.6,-v+.6,v-.6,deck,'#b1806b',TILES)
  under(s,-u+.9,u-.9,-v+.9,v-.9,foot+.28,shade(cream,.94))
  for(let k=0;k<4;k++){
    const t=s.turn(0,0,k*Math.PI/2),[w,d]=k%2?[v,u]:[u,v]
    posts(t,w,d,detail)
    if(!detail)continue
    const side=k%2?groundFront:w-.95
    coffers(t,-side,side,groundFront,d-.95,foot+.02,foot+.28,cream)
    // Vertical joints of the precast fascia, one to each rail post.
    const n=terrace.posts,l=2*(w-.45)
    for(let i=0;i<n;i++){
      const a=-l/2+l*(i+.5)/n
      sweep(t,a-.007,a+.007,[[d+.006,foot],[d+.006,joint],[d-lean+.006,top]],'#a8a298',WALL)
    }
  }
}

// Letters lie on the fascia, which leans back by 0.36 m over its height.
class Leaning extends Section {
  override readonly at:Placement
  constructor(s:Section,y:number,v:number,slope:number){
    super(s.g,s.grid)
    const base=s.at,c=Math.cos(slope),n=Math.sin(slope)
    this.at=(u,h,d)=>base(u,y+(h-y)*c+(d-v)*n,v+(d-v)*c-(h-y)*n)
  }
}

export const westName={u:-.3,length:2.55,y:11.94,height:.2}
export const southName={u:-10.35,length:2.8,y:11.94,height:.2}
function name(s:Section,d:number,at:typeof westName){
  const slope=Math.atan2(terrace.lean,terrace.top-terrace.joint)
  const v=d-(at.y-terrace.joint)*Math.tan(slope)+.004
  channelLetters(new Leaning(s.turn(at.u,0),at.y,v,slope),'ENGINEERING TOWER',at.length,at.y,at.height,v,
    ink,'#4b4743','#4b4743',.03)
}

function entrance(s:Section,film:Section|undefined,detail:boolean){
  const {half,front}=door,v=front,top=terrace.foot
  const pane=film??s,tint=film?'#6f7f80':dark
  if(!detail){
    s.block(-half,half,ground,top,groundFront,v,dark,GLASS,4,2)
    for(const u of [-half,-.93,.93,half])s.box(u,(ground+top)/2,v,.14,top-ground,.16,metal)
    for(const y of [ground+2.35,top-.14])s.box(0,y,v,2*half,.2,.16,metal)
    return
  }
  // A clear lobby in front of the inner doors.
  s.lid(-half,half,groundFront-1.6,v,ground+.012,'#8c8379')
  under(s,-half,half,groundFront-1.6,v,ground+2.5,'#d8d2c6',WALL)
  s.face(-half,half,ground,ground+2.5,groundFront-1.6,'#bfb29d',SANDED)
  s.box(0,ground+1.08,groundFront-1.55,1.86,2.14,.06,'#5d4a3b')
  for(const sign of [-1,1]){
    const side=s.turn(sign*half,0,-sign*Math.PI/2)
    const [a,b]=[-sign*groundFront,-sign*v].sort((x,y)=>x-y)
    const g=film?film.turn(sign*half,0,-sign*Math.PI/2):side
    g.face(a+.1,b-.1,ground+.24,ground+2.2,-.02,tint,GLASS,2)
    for(const y of [ground+.12,ground+2.35,top-.15])side.box((a+b)/2,y,-.03,b-a,y<ground+1?.24:.28,.14,metal,ALUMINUM)
    side.box((a+b)/2,(ground+2.5+top)/2,-.05,b-a,top-ground-2.5,.05,shade(metal,.8),PERFORATED_STEEL)
    s.turn(sign*(half-.02),0,sign*Math.PI/2).face(Math.min(sign*groundFront,sign*(groundFront-1.6)),
      Math.max(sign*groundFront,sign*(groundFront-1.6)),ground,ground+2.5,0,'#b5a994',SANDED)
    s.box(sign*2.98,11.44,v+.1,.42,.17,.27,'#45423f')
    s.box(sign*2.98,11.35,v+.1,.34,.03,.2,'#fff1d6',LIGHT)
  }
  pane.face(-half+.1,half-.1,ground+.1,ground+2.24,v-.03,tint,GLASS,4)
  for(const u of [-half+.08,half-.08])s.box(u,(ground+top)/2,v,.18,top-ground,.18,metal,ALUMINUM)
  for(const u of [-.95,.95])s.box(u,(ground+top)/2,v,.1,top-ground,.16,metal,ALUMINUM)
  for(const u of [-1.7,1.7])s.box(u,ground+1.2,v,.07,2.16,.13,metal,ALUMINUM)
  for(const [y,h] of [[.12,.24],[1.07,.08],[2.34,.24],[3.98,.28]])s.box(0,ground+y,v,2*half,h,.17,metal,ALUMINUM)
  // Three wire-mesh lights above the transom and a pair of leaves below.
  s.block(-half+.1,half-.1,ground+2.46,ground+3.86,v-.05,v-.02,'#85837d',PERFORATED_STEEL)
  for(const sign of [-1,1]){
    s.box(sign*.06,ground+1.2,v+.01,.09,2.1,.15,metal,ALUMINUM)
    s.box(sign*.15,ground+1.05,v+.14,.035,.5,.035,'#d5d5cf',ALUMINUM)
    for(const y of [.84,1.26])s.box(sign*.15,ground+y,v+.09,.03,.03,.1,'#d5d5cf')
  }
}

export const canopyY=(u:number,r:number)=>{
  const {half,rise,crown,fall}=canopy,radius=(half*half+rise*rise)/(2*rise)
  return crown-fall*Math.max(0,21.6-r)-radius+Math.sqrt(radius*radius-u*u)
}
function shelter(s:Section,detail:boolean){
  const {half,rear,front}=canopy,n=detail?14:6,ribs=detail?6:2
  const p=(i:number,r:number,d=0)=>{const u=half*(2*i/n-1);return s.at(u,canopyY(u,r)+d,r)}
  for(let i=0;i<n;i++){
    s.g.quad(p(i,rear),p(i,front),p(i+1,front),p(i+1,rear),'#a5a099',WALL)
    s.g.quad(p(i+1,rear,-.035),p(i+1,front,-.035),p(i,front,-.035),p(i,rear,-.035),'#8d8882',WALL)
    for(let k=0;k<ribs;k++){
      const r=rear+(front-rear)*k/(ribs-1),a=Math.max(rear,r-.05),b=Math.min(front+.03,r+.05)
      s.g.quad(p(i,b,-.17),p(i+1,b,-.17),p(i+1,b,.01),p(i,b,.01),'#77726d',ALUMINUM)
      if(!detail)continue
      s.g.quad(p(i+1,a,-.17),p(i,a,-.17),p(i,a,.01),p(i+1,a,.01),'#77726d',ALUMINUM)
      s.g.quad(p(i+1,a,-.17),p(i+1,b,-.17),p(i,b,-.17),p(i,a,-.17),'#6c6863',ALUMINUM)
    }
  }
  for(const sign of [-1,1]){
    const y=(r:number)=>canopyY(half,r)-.1
    s.pipe([sign*half,y(rear),rear],[sign*half,y(front),front],.075,'#77726d',detail?7:4)
    if(!detail)continue
    // Hangers to the walls of the slot above; their pitch is inferred.
    for(const r of [17.7,20.2,21.7])s.pipe([sign*1.95,canopyY(1.95,r),r],[sign*1.95,16,r],.025,'#77726d',5)
  }
}

export function towerBase(s:Section,detail:boolean,film?:Section){
  s.box(0,(2.1+ground)/2,0,2*groundFront,ground-2.1,2*groundFront,'#8d8175')
  balcony(s,detail)
  for(let k=0;k<4;k++){
    const arm=s.turn(0,0,k*Math.PI/2),e=k%2?longArm:shortArm,west=k===1
    bearingWalls(arm,e,detail)
    soffits(arm,e,detail)
    upperFront(arm,detail)
    cornerRooms(arm,detail)
    groundFloor(arm,west,detail)
    if(west){
      entrance(arm,film?.turn(0,0,k*Math.PI/2),detail)
      shelter(arm,detail)
    }
    if(!detail)continue
    if(west)name(arm,terrace.u,westName)
    if(k===0)name(arm,terrace.v,southName)
  }
}
