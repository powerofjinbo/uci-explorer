import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,PLINTH_BLOCK,SANDED,WOOD,shade} from './mesh'
import {productionStudioCurtain,productionStudioDock,productionStudioEntry,productionStudioFloor,productionStudioHall,productionStudioLouvre,
  productionStudioRed,productionStudioRedWindows,productionStudioStreetWindows,productionStudioWestWindows,productionStudioWindow} from './productionStudioPlan'
import {productionStudioBlock,productionStudioFrames,productionStudioHoles,productionStudioRedBlock,productionStudioReveal,productionStudioStucco,productionStudioWall,productionStudioWindowHole,type ProductionStudioHole} from './productionStudioShell'

const frame='#b3bcc6',curtain='#bba68f',guide='#cdbfa9',steel='#8b8f90',plaster='#c4bcae',boards='#5c4f41'

function pane(t:Section,f:Section|undefined,a:number,b:number,y:number,h:number,v:number){
  if(f)f.face(a,b,y,h,v,'#94adb0',GLASS)
  else t.face(a,b,y,h,v,'#5d767b',GLASS)
}

// Single fixed light in a pale aluminium frame just behind the block face.
function window(t:Section,f:Section|undefined,x:number,c:string,detail:boolean,trim=frame){
  const q=productionStudioWindow,hole=productionStudioWindowHole(x),{a,b,h}=hole,d=.065
  // Near reveals meet the lining of the room behind.
  productionStudioReveal(t,hole,detail?.3:d,c,PLINTH_BLOCK)
  t.box(x,(q.sill+q.foot)/2,-.045,q.w+.05,q.sill-q.foot,.16,'#cfc6b7',SANDED)
  pane(t,f,a,b,q.sill,h,-d)
  if(!detail)return
  const y=(q.sill+h)/2
  for(const u of [a+.026,b-.026])t.box(u,y,-d+.012,.052,h-q.sill,.07,trim,ALUMINUM)
  for(const u of [q.sill+.026,h-.026])t.box(x,u,-d+.012,q.w-.104,.052,.07,trim,ALUMINUM)
}

// Rolling curtain of convex slats between two steel guides.
function rolling(t:Section,{a,b,y,h}:ProductionStudioHole,detail:boolean){
  const v=-productionStudioCurtain,p=t.at
  if(!detail){
    t.face(a,b,y,h,v+.01,curtain,ALUMINUM)
    return
  }
  const n=Math.round((h-y-.12)/.098),d=(h-y-.12)/n
  for(let i=0;i<n;i++){
    const lo=y+.12+i*d,mid=lo+d*.42,hi=lo+d
    t.g.quad(p(b,lo,v),p(b,mid,v+.014),p(a,mid,v+.014),p(a,lo,v),shade(curtain,.95),ALUMINUM)
    t.g.quad(p(b,mid,v+.014),p(b,hi,v),p(a,hi,v),p(a,mid,v+.014),curtain,ALUMINUM)
  }
  t.block(a+.05,b-.05,y,y+.12,v-.02,v+.035,shade(curtain,.72),ALUMINUM)
  for(const u of [a+.05,b-.05])t.box(u,(y+h)/2,v+.06,.1,h-y,.09,guide,ALUMINUM)
  t.box((a+b)/2,h-.03,v+.07,b-a-.2,.06,.12,shade(curtain,.6),ALUMINUM)
}

function louvre(t:Section,detail:boolean){
  const {a,b,y,h}=productionStudioLouvre,x=(a+b)/2,v=-.1
  productionStudioReveal(t,productionStudioLouvre,-v,productionStudioBlock,PLINTH_BLOCK)
  t.face(a,b,y,h,v,'#3a3732')
  if(!detail)return
  const p=t.at,n=4,d=(h-y-.08)/n
  for(let i=0;i<n;i++){
    const lo=y+.04+i*d
    t.g.quad(p(b-.03,lo,-.01),p(b-.03,lo+d*.72,v+.01),p(a+.03,lo+d*.72,v+.01),p(a+.03,lo,-.01),'#b9b0a2',ALUMINUM)
  }
  for(const u of [a+.02,b-.02])t.box(u,(y+h)/2,-.03,.04,h-y,.08,'#c4bbad',ALUMINUM)
  for(const u of [y+.02,h-.02])t.box(x,u,-.03,b-a-.08,.04,.08,'#c4bbad',ALUMINUM)
}

// Flush steel door left of the loading door, with its two notices.
function sideDoor(t:Section,detail:boolean){
  const q=productionStudioHoles.side,{a,b,y,h}=q,x=(a+b)/2,v=-.09
  productionStudioReveal(t,q,-v,productionStudioStucco,SANDED)
  t.face(a,b,y,h,v,'#c8b596',ALUMINUM)
  if(!detail)return
  for(const u of [a+.03,b-.03])t.box(u,(y+h)/2,v+.03,.06,h-y,.07,'#a99a80',ALUMINUM)
  t.box(x,h-.03,v+.03,b-a-.12,.06,.07,'#a99a80',ALUMINUM)
  t.box(x+.05,y+1.62,v+.012,.3,.32,.012,'#e2e5e6')
  t.box(x-.02,y+1.24,v+.012,.14,.12,.012,'#a8392f')
  t.box(b-.17,y+1,v+.05,.05,.16,.07,steel,ALUMINUM)
}

// The leaves are inferred: only the depth and width of the opening were
// measured. Panelled timber follows the brief.
function entry(t:Section,f:Section|undefined,detail:boolean){
  const q=productionStudioHoles.entry,{a,b,y,h}=q,x=(a+b)/2,v=-productionStudioEntry.depth,head=y+2.16,timber='#7b4f30'
  pane(t,f,a,b,head+.06,h,v)
  t.face(a,b,y,head+.06,v,timber,WOOD)
  if(!detail)return
  if(f){
    const back=t.turn(0,v),d=1.1
    productionStudioReveal(back,{a,b,y:head+.06,h},d,plaster,SANDED)
    back.face(a,b,head+.06,h,-d,plaster,SANDED)
  }
  for(const u of [a+.035,b-.035])t.box(u,(y+h)/2,v+.045,.07,h-y,.11,'#5b3a24',WOOD)
  for(const u of [head+.03,h-.035])t.box(x,u,v+.045,b-a-.14,.07,.11,'#5b3a24',WOOD)
  const w=(b-a-.14)/2
  for(const s of [-1,1]){
    const c=x+s*w/2
    t.box(c,(y+head)/2,v+.025,w-.012,head-y-.012,.05,timber,WOOD)
    for(const [lo,hi] of [[.16,.92],[1.06,1.98]])t.box(c,y+(lo+hi)/2,v+.056,w-.26,hi-lo,.016,'#8d5d3a',WOOD)
    t.box(x+s*.07,y+1.03,v+.1,.028,.42,.028,'#c9c5bb',ALUMINUM)
    for(const u of [.86,1.2])t.box(x+s*.07,y+u,v+.075,.024,.024,.05,'#c9c5bb',ALUMINUM)
  }
  t.block(a,b,y-.03,y+.015,v,.06,'#a9a497',ALUMINUM)
}

// Two shallow rooms give the clear windows something to look into. Their
// inner linings repeat the openings of the outer walls.
function rooms(s:Section){
  const f=productionStudioFrames(s),floor=productionStudioFloor,ceiling=.55,wall=-.3,{west}=productionStudioHall
  const west0=productionStudioWestWindows.map(productionStudioWindowHole),street0=productionStudioStreetWindows.map(productionStudioWindowHole)
  const back=3.55,right=-7.65,inner=f.street.turn(0,wall)
  const p=s.at,q=(x:number,y:number)=>inner.at(x,y,0)
  const far=(right-west)/Math.cos(f.street.grid.angle-s.grid.angle)+.05
  const plate=(y:number,up:boolean,c:string)=>{
    const [i,j,k,l]=[p(west+.3,y,back),q(.1,y),q(far,y),p(right,y,back)]
    if(up)s.g.quad(i,j,k,l,c,SANDED)
    else s.g.quad(i,l,k,j,c,SANDED)
  }
  plate(floor,true,boards)
  plate(ceiling,false,'#bdb8ad')
  s.face(west+.3,right,floor,ceiling,back,plaster)
  s.turn(right,0,Math.PI/2).face(back,9.6,floor,ceiling,0,plaster)
  productionStudioWall(f.west,back,7.9,floor,ceiling,west0,plaster,0,wall,true)
  productionStudioWall(f.street,.1,far,floor,ceiling,street0,plaster,0,wall,true)
  // Costume tables, racks and strip lights, kept clear of the glass.
  for(const [u,v] of [[-14.6,5.6],[-10.9,5.9]]){
    s.box(u,floor+.88,v,2.1,.05,.95,'#a9855c',WOOD)
    for(const d of [-.95,.95])s.box(u+d,floor+.43,v,.06,.86,.8,steel,ALUMINUM)
    s.box(u-.4,floor+.98,v+.1,.5,.15,.32,'#40464a')
    s.box(u,ceiling-.35,v,1.6,.06,.2,'#fff0d6',LIGHT)
  }
  for(const [u,c] of [[-13.4,'#5a3340'],[-12.95,'#32455c'],[-12.5,'#8c7a53'],[-12.05,'#40403e']] as const)
    s.box(u,floor+1.15,back+.35,.34,1.15,.42,c)
  s.pipe([-13.75,floor+1.78,back+.35],[-11.7,floor+1.78,back+.35],.018,steel,6)
  s.box(-9.2,floor+1,back+.22,1.6,2,.4,'#8e8067',WOOD)

  const {south}=productionStudioRed,a=13.3,b=18.9,rear=10.9,top=.6
  s.lid(a,b,rear,south+wall,floor,boards,SANDED)
  s.g.quad(p(a,top,rear),p(b,top,rear),p(b,top,south+wall),p(a,top,south+wall),'#bdb8ad',SANDED)
  s.face(a,b,floor,top,rear,plaster)
  s.turn(a,0,-Math.PI/2).face(-south-wall,-rear,floor,top,0,plaster)
  s.turn(b,0,Math.PI/2).face(rear,south+wall,floor,top,0,plaster)
  productionStudioWall(f.red,a,b,floor,top,productionStudioRedWindows.map(productionStudioWindowHole),plaster,0,wall,true)
  s.box(16.1,floor+.55,12.1,3.4,1.1,.55,'#8a6242',WOOD)
  s.box(16.1,floor+1.12,12.1,3.55,.05,.7,'#c9bda8')
  s.box(16.1,top-.3,12.2,2.8,.06,.2,'#fff0d6',LIGHT)
}

function fittings(s:Section){
  const f=productionStudioFrames(s),t=f.west
  // Square downpipe between the hall and the low wing.
  t.box(-.75,-.18,.07,.12,6.9,.11,'#cbb39c',ALUMINUM)
  for(const y of [2.6,.6,-1.4])t.box(-.75,y,.075,.18,.05,.13,'#b59e88',ALUMINUM)
  // Hooded flood light above the loading door, and the red alarm bell.
  t.box(-2.63,3.1,.04,.16,.18,.08,'#2c2f31',ALUMINUM)
  t.box(-2.63,3.12,.17,.28,.24,.18,'#26292b',ALUMINUM)
  t.box(-2.63,2.995,.17,.22,.012,.13,'#fff1d4',LIGHT)
  // Small dark boxes near the ground on the street and red walls.
  for(const [w,x] of [[f.street,9.39],[f.red,10.87]] as const){
    w.box(x,-3.18,.05,.17,.2,.1,'#33312f',ALUMINUM)
    w.box(x,-3.07,.06,.2,.03,.14,'#413e3b',ALUMINUM)
  }
  const n=16
  for(let i=0;i<n;i++){
    const at=(k:number,r:number,v:number)=>t.at(3.07+r*Math.cos(k*2*Math.PI/n),-.78+r*Math.sin(k*2*Math.PI/n),v)
    t.g.tri(t.at(3.07,-.78,.085),at(i,.1,.08),at(i+1,.1,.08),'#b52f3b',ALUMINUM)
    t.g.quad(at(i,.14,.02),at(i+1,.14,.02),at(i+1,.1,.08),at(i,.1,.08),'#a52733',ALUMINUM)
  }
  // Lamp on a short arm below the rear eave, seen in both aerials.
  const y=5.84,{north}=productionStudioHall
  s.pipe([-.8,y,north-.74],[-.8,y,north-1.22],.03,steel,6)
  s.box(-.8,y-.04,north-1.26,.36,.14,.26,'#6d7072',ALUMINUM)
  s.box(-.8,y-.115,north-1.26,.28,.012,.18,'#fff1d4',LIGHT)
}

// Concrete dock along the hall. The truck well falls to 1.2 m below it.
function dock(s:Section,detail:boolean){
  const {a,b,from,edge,top,well}=productionStudioDock,c='#b9b0a0'
  s.lid(a,b,from,edge,top,c,SANDED)
  s.face(a,b,well-.4,top,edge,shade(c,.92),SANDED)
  s.turn(a,0,Math.PI/2).face(from,edge,-4.4,top,0,shade(c,.92),SANDED)
  s.turn(0,from,Math.PI).face(-b,-a,-4.4,top,0,shade(c,.92),SANDED)
  if(!detail)return
  s.block(a,b,top-.1,top+.006,edge-.09,edge+.008,'#8a8376',ALUMINUM)
  for(let u=a+1.7;u<b;u+=1.72)s.lid(u-.006,u+.006,from,edge-.09,top+.003,'#8d8577')
}

export function productionStudioOpenings(s:Section,film:Section|undefined,detail:boolean){
  const f=productionStudioFrames(s),g=film&&productionStudioFrames(film)
  for(const x of productionStudioWestWindows)window(f.west,g?.west,x,productionStudioBlock,detail)
  for(const x of productionStudioStreetWindows)window(f.street,g?.street,x,productionStudioBlock,detail)
  for(const x of productionStudioRedWindows)window(f.red,g?.red,x,productionStudioRedBlock,detail,'#4d4947')
  rolling(f.west,productionStudioHoles.west,detail)
  rolling(f.east,productionStudioHoles.east,detail)
  rolling(f.midNorth,productionStudioHoles.slot,detail)
  louvre(f.west,detail)
  sideDoor(f.west,detail)
  entry(f.midEast,g?.midEast,detail)
  dock(s,detail)
  if(!detail)return
  fittings(s)
  if(film)rooms(s)
}
