import type {Section} from './construction'
import type {CourtGrade} from './highBayGrade'
import type {Finish} from './studentGradeField'
import {ALUMINUM,CONCRETE,PERFORATED_STEEL,SANDED,WOOD,type XYZ} from './mesh'
import {annexApron,annexRamp,hallRear,kuciDeck,passage,rearDoor,westPad} from './kuciPlan'
import {annexFall,kuciFall,kuciTreads,kuciWalk} from './kuciSite'
import {profile} from './highBayGrade'
import {kuciPipe} from './kuciShell'
import {kuciBar} from './kuciWall'

const plank='#b0987a',painted='#c6c5bd',rail='#c9c8c0',steel='#989da1',concrete='#b9b3a6'
const materials:Partial<Record<Finish,[string,number]>>={
  stone:[plank,WOOD],step:['#8d9293',PERFORATED_STEEL],walk:[concrete,CONCRETE],curb:[painted,SANDED],
}

// Boards, gratings and landings use the triangles of the walking surface.
// A lining closes each edge down to the ground, as on the photographed deck.
export function kuciSurface(s:Section,field:CourtGrade,skirt=painted){
  const p=([u,y,v]:XYZ,h=0)=>s.at(u,y-h,v)
  for(const {a,b,c,finish} of field.faces){
    const [tint,m]=materials[finish]!
    s.g.tri(p(a),p(b),p(c),tint,m)
  }
  for(const {a,b,drop} of field.edges){
    s.g.quad(p(a,drop),p(a),p(b),p(b,drop),skirt,SANDED)
    s.g.quad(p(b,drop),p(b),p(a),p(a,drop),skirt,SANDED)
  }
}
// Shadow gaps between planks. They run across the direction of travel.
function joints(s:Section,a:number,b:number,v:number,d:number,y:(u:number)=>number,acrossU=true){
  const n=Math.round((b-a)/.145),w=.0035
  for(let i=1;i<n;i++){
    const u=a+(b-a)*i/n,h=y(u)+.0025
    if(acrossU)s.g.quad(s.at(u-w,h,v),s.at(u-w,h,d),s.at(u+w,h,d),s.at(u+w,h,v),'#6f5d47')
    else s.g.quad(s.at(v,h,u-w),s.at(v,h,u+w),s.at(d,h,u+w),s.at(d,h,u-w),'#6f5d47')
  }
}
const mix=(a:XYZ,b:XYZ,t:number):XYZ=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const lift=([u,y,v]:XYZ,h:number):XYZ=>[u,y+h,v]

export type KuciRail={path:XYZ[],height?:number,drop?:number,footings?:(u:number,v:number)=>number}
// Painted timber: square posts, a flat cap and evenly spaced boards. The
// photographed bays are about 1.5 m wide. Points lie on the deck level.
export function kuciTimber(s:Section,{path,height=.95,drop=.34,footings}:KuciRail,detail:boolean){
  const boards=detail?[.145,.31,.475,.64,.79]:[.23,.62]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[2]-a[2])
    const n=Math.max(1,Math.round(length/1.5))
    kuciBar(s,lift(a,height),lift(b,height),.142,.04,rail)
    for(const h of boards)kuciBar(s,lift(a,h),lift(b,h),.036,detail?.088:.21,rail)
    for(let k=i===1?0:1;k<=n;k++){
      const [u,y,v]=mix(a,b,k/n)
      s.box(u,y+(height-.04-drop)/2,v,.092,height-.04+drop,.092,rail)
      if(footings&&detail){
        const ground=footings(u,v)
        s.box(u,ground-.05,v,.3,.32,.3,'#aca99f',SANDED)
      }
    }
  }
}
// Galvanized square tube with one low rail and a slimmer inside handrail.
export function kuciSteel(s:Section,path:XYZ[],detail:boolean,height=.92,spacing=1.35,inside=0){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(length/spacing))
    kuciBar(s,lift(a,height),lift(b,height),.05,.05,steel,ALUMINUM)
    kuciBar(s,lift(a,.18),lift(b,.18),.04,.04,steel,ALUMINUM)
    for(let k=i===1?0:1;k<=n;k++){
      const [u,y,v]=mix(a,b,k/n)
      s.box(u,y+(height-.07)/2,v,.05,height+.03,.05,steel,ALUMINUM)
    }
    if(!inside||!detail)continue
    const dx=-(b[2]-a[2])/length*inside,dz=(b[0]-a[0])/length*inside
    const q=(p:XYZ):XYZ=>[p[0]+dx,p[1]+.78,p[2]+dz]
    s.pipe(q(a),q(b),.019,steel,8)
    for(let k=0;k<=n;k++){
      const p=mix(a,b,k/n)
      s.pipe(lift(p,.73),q(p),.011,steel)
    }
  }
}

// Existing ground beside the photographed front and the ramp of 306. These
// lines only seat footings and legs. They are not walking surfaces.
export const kuciFront=profile([[3.02,4.6],[9.4,4],[11.3,3.88],[14.43,3.78]])
const annexGrade=profile(annexApron)

export function kuciHallDeck(s:Section,field:CourtGrade,detail:boolean){
  const D=kuciDeck,{a,b,n,low}=D.stair
  kuciSurface(s,field)
  const front=D.wide-.05,edge=D.narrow-.05,q=D.narrow+.06
  // The run turns at the wide landing and stops at the head of the stair.
  kuciTimber(s,{path:[[D.start+.05,D.head,front],[D.ramp,D.y,front],[D.jog-.05,D.y,front],[D.jog-.05,D.y,edge],[a-.05,D.y,edge]],
    footings:kuciFront},detail)
  kuciTimber(s,{path:[[D.start+.05,D.head,q],[D.ramp,D.y,q],[D.lane,D.y,q]],drop:.4},detail)
  kuciTimber(s,{path:[[a+.045,D.y,edge],[b+.12,low+.11,edge]],drop:.2,footings:kuciFront},detail)
  // White pipe rail on the kerb between the yard and the lower alley. Its
  // top sits on the horizon of the street photograph, 5.56.
  const kerb:XYZ[]=[[1.2,4.6,20.95],[2.1,4.62,20.58],[3,4.62,20.22]],cream='#d9dad6'
  for(const h of [.94,.5])kuciPipe(s,kerb.map(p=>lift(p,h)),.024,cream,8)
  for(const p of kerb)kuciPipe(s,[lift(p,-.1),lift(p,.95)],.024,cream,8)
  // Handrails of the lower lane pass its south end and return in a loop.
  for(const [v,side] of [[D.wall+.075,-1],[D.narrow-.02,1]]){
    const y=(u:number)=>kuciWalk(u)+.86,end=2.45
    const path:XYZ[]=[[D.ramp-.2,y(D.ramp-.2),v],[D.start,y(D.start),v],[end,y(end),v],[end-.09,y(end)-.09,v],[end-.09,y(end)-.2,v],[end,y(end)-.29,v],[D.start+.05,y(end)-.29,v]]
    kuciPipe(s,path,.019,steel,detail?8:5)
    if(detail)for(let u=D.start+.35;u<D.ramp-.3;u+=1.46)s.pipe([u,y(u)-.05,v+side*.07],[u,y(u),v],.011,steel)
  }
  if(detail){
    joints(s,D.start,D.ramp,D.wall,D.narrow,kuciWalk)
    joints(s,D.start,D.ramp,q,D.wide,kuciFall)
    joints(s,D.ramp,D.jog,D.wall,D.wide,()=>D.y)
    joints(s,D.jog,a,D.wall,D.narrow,()=>D.y)
    const run=(b-a)/(n-1)
    for(const {k,y,rise} of kuciTreads(D.y,low,n)){
      // Two boards to a tread, with a projecting nose and closed risers.
      const u=a+(k-1)*run
      s.box(u+run+.012,y-.018,(D.wall+D.narrow)/2,.05,.036,D.narrow-D.wall,plank,WOOD)
      s.box(u+run/2,y+.002,(D.wall+D.narrow)/2,.006,.004,D.narrow-D.wall-.02,'#6f5d47')
      s.box(u+.006,y+rise/2-.02,(D.wall+D.narrow)/2,.012,rise-.04,D.narrow-D.wall-.01,'#a08a6d',WOOD)
    }
  }
  // The back stair on the garden side. Aerials show its outline and rails.
  const r=hallRear,foot=r.v-(r.n-1)*r.run
  for(const u of [r.a+.05,r.b-.05]){
    kuciTimber(s,{path:[[u,r.y,r.d-.12],[u,r.y,r.v+.04]],drop:.28},detail)
    kuciTimber(s,{path:[[u,r.y-.06,r.v-.06],[u,r.low+.2,foot+.05]],drop:.24},detail)
    // Stringers carry the open treads down to the slope.
    kuciBar(s,[u,r.y+.02,r.v],[u,r.low+.12,foot-.1],.05,.3,painted)
    for(const v of [r.v+.1,r.d-.16])s.box(u,(r.y-.24+2.3)/2,v,.1,r.y-.24-2.3,.1,painted)
  }
  if(detail)joints(s,r.v,r.d,r.a,r.b,()=>r.y,false)
}

export function kuciPassageDeck(s:Section,field:CourtGrade,detail:boolean){
  const p=passage
  kuciSurface(s,field)
  kuciTimber(s,{path:[[p.a+.06,p.y,p.v+.12],[p.a+.06,p.y,p.d-.06]]},detail)
  kuciTimber(s,{path:[[p.b-.06,p.y,p.v+.12],[p.b-.06,p.y,7.44]]},detail)
  if(detail)joints(s,p.v,p.d,p.a,rearDoor.b,()=>p.y,false)
  const {a,b,v,d,y,landing:l}=westPad
  // A small steel stair stands on the retained concrete terrace.
  const foot=l.b+(l.n-1)*l.run
  s.lid(l.a,foot,l.v,d,y,concrete,CONCRETE)
  kuciSteel(s,[[l.a+.04,l.y,d-.06],[l.a+.04,l.y,l.v+.04],[l.b,l.y,l.v+.04],[foot,y+.14,l.v+.04]],detail)
  for(const u of [l.a+.05,l.b-.05])for(const z of [l.v+.06,d-.08])s.box(u,(l.y-.05+y)/2,z,.05,l.y-.05-y,.05,steel,ALUMINUM)
  if(!detail)return
  for(let u=a+1.83;u<b-.5;u+=1.83)s.g.quad(s.at(u-.006,y+.003,v),s.at(u-.006,y+.003,d),s.at(u+.006,y+.003,d),s.at(u+.006,y+.003,v),'#7f7a70')
}

export function kuciTrailerSteps(s:Section,field:CourtGrade,detail:boolean){
  const r=rearDoor,t=r.steps,foot=r.a-(t.n-1)*t.run
  kuciSurface(s,field)
  kuciTimber(s,{path:[[r.b-.06,r.y,r.d-.1],[r.b-.06,r.y,r.v]]},detail)
  for(const v of [r.v+.05,r.d-.06])
    kuciTimber(s,{path:[[r.a-.04,r.y-.05,v],[foot,t.low+.16,v]],drop:.2},detail)
  kuciTimber(s,{path:[[-2.86,r.y,r.v+.05],[r.a+.02,r.y,r.v+.05]]},detail)
  if(detail)joints(s,r.a,r.b,r.v,r.d,()=>r.y)
}

// This one is drawn in the frame of 306, whose grid turns by eight degrees.
export function kuciAnnexRamp(ground:Section,s:Section,field:CourtGrade,detail:boolean){
  const r=annexRamp,outer=r.b-.04,inner=r.a+.04,rise=.83
  kuciSurface(ground,field,steel)
  // Posts are photographed at about one metre. They stand on the apron and
  // carry the tray, both rails and the slimmer handrail on the inside.
  for(const [a,from,inside] of [[outer,r.east,-.07],[inner,r.turn,.07]]){
    const stops=r.posts.filter(b=>b<=from),first=Math.min(from-.04,stops[0])
    for(const [h,w,k] of [[rise,.05,.05],[.16,.04,.04]]){
      if(first>r.turn)kuciBar(s,[a,r.y+h,first],[a,r.y+h,r.turn],w,k,steel,ALUMINUM)
      kuciBar(s,[a,annexFall(Math.min(first,r.turn))+h,Math.min(first,r.turn)],[a,r.low+h,r.end],w,k,steel,ALUMINUM)
    }
    for(const b of stops){
      const low=annexGrade(b),top=annexFall(b)+rise-.04
      s.box(a,(top+low)/2,b,.05,top-low,.05,steel,ALUMINUM)
      if(detail)s.box(a,low+.006,b,.14,.012,.14,steel,ALUMINUM)
    }
    if(detail){
      const path:XYZ[]=[[a+inside,r.y+.71,Math.min(first,.9)],[a+inside,r.y+.71,r.turn],[a+inside,r.low+.71,r.end-.12],
        [a+inside,r.low+.45,r.end-.12],[a+inside,r.low+.45,r.end+.05]]
      kuciPipe(s,first>r.turn+.05?path:path.slice(1),.019,steel,8)
      for(const b of stops)if(b<.9)s.pipe([a,annexFall(b)+.66,b],[a+inside,annexFall(b)+.71,b],.011,steel)
    }
    // The tray edge is a rolled channel below the grating.
    if(a===outer)kuciBar(s,[a,r.y-.02,r.east],[a,r.y-.02,r.turn],.05,.12,steel,ALUMINUM)
    kuciBar(s,[a,r.y-.02,r.turn],[a,r.low-.01,r.end],.05,.1,steel,ALUMINUM)
  }
  kuciBar(s,[inner,r.y+rise,r.east-.04],[outer,r.y+rise,r.east-.04],.05,.05,steel,ALUMINUM)
  kuciBar(s,[inner,r.y+.16,r.east-.04],[outer,r.y+.16,r.east-.04],.04,.04,steel,ALUMINUM)
  kuciBar(s,[inner,r.y-.02,r.east-.03],[outer,r.y-.02,r.east-.03],.05,.12,steel,ALUMINUM)
  s.box(inner,(r.y+rise-.04+annexGrade(r.east))/2,r.east-.04,.05,r.y+rise-.04-annexGrade(r.east),.05,steel,ALUMINUM)
  if(!detail)return
  // Pairs of braces spread below the platform.
  for(const [b,d] of [[1.08,.6],[.07,.54],[.07,-.42],[-.98,-.5]])
    s.pipe([outer,annexGrade(b)+.06,b],[outer,r.y-.13,d],.02,steel,6)
  for(const b of [1.08,.07,-.93])s.box((inner+outer)/2,r.y-.1,b,outer-inner,.06,.05,steel,ALUMINUM)
}
