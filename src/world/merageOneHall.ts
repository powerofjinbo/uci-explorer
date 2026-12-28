import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,SANDED,TERRAZZO,WOOD,shade} from './mesh'
import {auditorium,cafe,court,grade,groundNorth,hallBack,hallEnd,hallLine,levelTwo,
  mainStair,northDoor,onArc,shopEnd,shopLine,southWall,wingCourt,woodCore,type MeragePoint as P} from './merageOnePlan'
import {barGuard,facadeRun,mergePalette as c,metalDoor,perforated,plate,reveal,rim} from './merageOneKit'
import {clearPane,glassGuard} from './merageOneCourt'

// Rooms seen through the glass. Positions of the drum, stair, passage and
// timber core are read from the two dusk photographs; the scan only
// confirms the floor. Rear walls that no photo shows stay plain.
const ceiling=15.42

function hallFloor(s:Section){
  const y=grade+.015,tint='#a79f90',f=TERRAZZO
  plate(s,[[mainStair.u[0]-.4,groundNorth-.36],[woodCore.u[0],groundNorth-.36],[woodCore.u[0],woodCore.v[1]],
    [woodCore.u[1],woodCore.v[1]],[woodCore.u[1],hallBack],[hallEnd,hallBack],[hallEnd,court],
    [wingCourt+.05,hallLine(wingCourt+.05)],[auditorium[0][0],auditorium[0][1]],...auditorium.slice(1),
    [mainStair.u[0]-.4,3]],y,tint,f)
}

function drum(s:Section){
  // Painted plaster cylinder around the auditorium, with timber doors.
  for(let i=1;i<auditorium.length;i++){
    const [t,w]=facadeRun(s,auditorium[i-1],auditorium[i]),top=levelTwo+.86
    const doors=i===3?[{a:w/2-.95,b:w/2+.95,y:grade,top:9.3}]:[]
    perforated(t,0,w,grade,top,0,doors,'#c9702f',SANDED)
    for(const d of doors){
      reveal(t,d.a,d.b,d.y,d.top,0,-.55,'#b3622a')
      t.face(d.a,d.b,8.62,9.3,-.54,'#b3622a',SANDED)
      metalDoor(t,d.a+.1,d.b-.1,grade+.02,8.58,-.54,'#bb8748',2)
      for(const x of [-.42,.42])t.face((d.a+d.b)/2+x-.05,(d.a+d.b)/2+x+.05,7.3,8.2,-.49,'#2c3436',GLASS)
    }
    t.box(w/2,top+.02,-.13,w+.03,.05,.3,'#d7cfba',SANDED)
  }
  // Second-floor lounge over the drum and its back wall.
  const y=levelTwo
  plate(s,[...auditorium,[-9.3,court],[wingCourt,court]],y,'#6f6b64',TERRAZZO)
  s.turn(wingCourt+.06,hallLine(wingCourt+.06),-Math.PI/2).face(0,hallLine(wingCourt+.06)-court,y,ceiling,0,c.white,SANDED)
}

// Open stair climbing north beside the drum to the second floor.
function stair(s:Section){
  const [l,r]=mainStair.u,[a,b]=mainStair.v,n=mainStair.risers,go=(a-b)/n,rise=(levelTwo-grade)/n
  for(let i=0;i<n;i++){
    const v=a-(i+1)*go,y=grade+(i+1)*rise
    s.block(l+.06,r-.06,y-rise-.05,y,v,v+go+.02,'#a39c8d',EXPOSED)
    s.box((l+r)/2,y+.003,v+go-.02,r-l-.14,.006,.04,'#5d5a54',ALUMINUM)
  }
  const p=s.at,g=s.g
  for(const u of [l,r-.06]){
    const w=u+.06
    g.quad(p(w,grade-.1,a),p(w,grade+.12,a),p(w,levelTwo+.1,b),p(w,levelTwo-.32,b),c.steel,ALUMINUM)
    g.quad(p(u,levelTwo-.32,b),p(u,levelTwo+.1,b),p(u,grade+.12,a),p(u,grade-.1,a),c.steel,ALUMINUM)
    barGuard(s,[u+.03,grade+.05,a],[u+.03,levelTwo+.05,b],7,1.05)
  }
  g.quad(p(r,levelTwo-.3,b),p(r,grade-.15,a),p(l,grade-.15,a),p(l,levelTwo-.3,b),c.white,SANDED)
}

function gallery(s:Section,film:Section){
  const y=levelTwo,low=10.52,[l]=woodCore.u,edge=woodCore.v[1]+.3,u0=mainStair.u[1]+.08
  const deck:P[]=[[u0,mainStair.v[1]-.05],[l,mainStair.v[1]-.05],[l,edge],[u0,edge]]
  const landing:P[]=[[mainStair.u[0]-.2,groundNorth+.1],[l,groundNorth+.1],[l,mainStair.v[1]-.05],[mainStair.u[0]-.2,mainStair.v[1]-.05]]
  for(const q of [deck,landing])plate(s,q,y,'#7d776b',TERRAZZO)
  plate(s,deck,low,'#e2dccb',SANDED,true)
  rim(s,deck,low,y+.03,c.white,SANDED)
  glassGuard(s,film.g,[u0+.06,y,edge-.06],[l-.03,y,edge-.06])
  glassGuard(s,film.g,[u0+.06,y,mainStair.v[1]],[u0+.06,y,edge-.06])
  // White corridor walls above and below, closing the north side.
  const back=s.turn(mainStair.u[0]-.2,groundNorth+.3)
  back.face(0,l-mainStair.u[0]+.2,y,ceiling,0,c.white,SANDED)
  const side=s.turn(mainStair.u[0]-.2,court,-Math.PI/2)
  side.face(0,court-groundNorth-.3,grade,ceiling,0,c.white,SANDED)
  const core=s.turn(l,groundNorth+.3,Math.PI/2)
  core.face(0,woodCore.v[0]-groundNorth-.3,grade,ceiling,0,c.white,SANDED)
  for(const v of [-8.1,-5.2,-2.4,.8,3.9])s.post(-5,low-.015,v,.1,.012,'#fff1d2',12,.1,LIGHT)
}

// Two-storey timber lining around lifts and service rooms.
function timberCore(s:Section){
  const [a,b]=woodCore.u,[v,d]=woodCore.v,y=grade,top=woodCore.top
  s.edges([[a,v],[b,v],[b,d],[a,d]],(t,_i,w)=>{
    const n=Math.max(1,Math.round(w/1.22)),m=5,h=(top-y)/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const k=.93+.05*((i*5+j*3)%4)/3
      t.face(i*w/n+.006,(i+1)*w/n-.006,y+j*h+.006,y+(j+1)*h-.006,0,shade('#b9722f',k).getStyle(),WOOD,.9,1.8)
    }
    t.face(0,w,y,top,-.012,'#5e3b20')
  })
  const t=s.turn(a,d)
  // Lift lobby opening and a public display.
  t.block(2.9,4.95,y,8.75,-.01,.05,'#3b3a37',ALUMINUM)
  for(const x of [3.43,4.42])t.face(x-.48,x+.48,y+.03,8.66,.06,'#9aa0a0',ALUMINUM)
  t.block(1.35,1.95,7.5,8.85,.005,.06,'#20282b',ALUMINUM)
  t.face(1.39,1.91,7.55,8.8,.066,'#a9c5d8',LIGHT)
  // The hall continues past the core to a pale rear wall.
  const back=s.turn(b,hallBack),w=hallEnd-b
  back.face(0,w,y,ceiling,0,c.white,SANDED)
  back.face(.4,4.1,y,9.3,.01,'#b9722f',WOOD,3,2)
  s.turn(hallEnd-.02,court,Math.PI/2).face(hallBack-court,0,y,ceiling,0,c.white,SANDED)
  for(const x of [6.4,8.4,10])back.block(x-.5,x+.5,y+.02,8.6,.004,.05,'#6f5a42',SANDED)
}

function slatCeiling(s:Section){
  // Hemlock battens run north-south below a dark plenum. A plain soffit
  // band follows the glass, as in the evening views.
  const edge=(u:number)=>hallLine(u)-1.3,start=wingCourt+.35
  plate(s,[[wingCourt+.05,court],[hallEnd,court],[wingCourt+.05,hallLine(wingCourt+.05)]],ceiling+.12,'#35312c',SANDED,true)
  const band:P[]=[[start,edge(start)],[hallEnd-2.6,edge(hallEnd-2.6)],[hallEnd,court],[start,hallLine(start)]]
  plate(s,band,ceiling-.06,'#efe9d9',SANDED,true)
  plate(s,[[mainStair.u[0]-.2,groundNorth+.1],[hallEnd,groundNorth+.1],[hallEnd,court],[mainStair.u[0]-.2,court]],ceiling-.02,'#ebe5d5',SANDED,true)
  for(let u=start+.12;u<hallEnd-2.8;u+=.32){
    const front=edge(u)
    if(front-court<.2)break
    s.box(u,ceiling-.17,(front+court)/2,.045,.2,front-court,c.slat,WOOD)
  }
  for(let i=0;i<16;i++){
    const u=start+1.1+i*1.9,v=court+1.4+(i*2.9)%6
    if(v<edge(u)-.6)s.box(u,ceiling-.24,v,.09,.05,1.15,'#fff0d0',LIGHT)
  }
}

function pendants(s:Section){
  for(const [u,v,n] of [[-9.2,13.35,5],[-5.4,11.6,5],[-14.3,16.2,4]]){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,x=u+.46*Math.cos(a),z=v+.46*Math.sin(a)
      s.pipe([x,12.3,z],[x,ceiling-.1,z],.008,'#8a8b86',4)
      s.post(x,11.05,z,.25,1.25,'#fff0cf',16,.25,LIGHT)
      for(const y of [11.04,12.27])s.post(x,y,z,.256,.03,'#77736a',16,.256,ALUMINUM)
    }
  }
  // Exposed round columns inside the two-storey volume.
  for(const [u,v] of [[-12.2,7.9],[6.18,3.6],[-3.4,7.4]] as P[])
    s.block(u-.3,u+.3,grade,ceiling,v-.3,v+.3,c.concrete,EXPOSED)
}

function entrances(s:Section,film:Section){
  const [a,b]=northDoor,t=s.turn(b,groundNorth,Math.PI),f=film.turn(b,groundNorth,Math.PI),w=b-a,y=grade
  for(const x of [.05,w-.05])t.box(x,(y+9.35)/2,-.2,.1,9.35-y,.14,'#9fa6a8',ALUMINUM)
  for(const h of [8.66,9.3])t.box(w/2,h,-.2,w,.1,.14,'#9fa6a8',ALUMINUM)
  clearPane(f,.1,w-.1,8.71,9.25,-.2,true)
  for(const [x,dir] of [[.1,1],[w-.1,-1]]){
    const leaf=t.turn(x,-.14,dir*1.42),pane=f.turn(x,-.14,dir*1.42),n=w/2-.12,p=(q:number)=>dir*q
    const l=Math.min(p(.09),p(n-.09)),r=Math.max(p(.09),p(n-.09))
    clearPane(pane,l,r,y+.28,8.5,0,true)
    for(const q of [.045,n-.045])leaf.box(p(q),7.52,0,.09,2.2,.05,'#9ea5a8',ALUMINUM)
    for(const [h,k] of [[y+.15,.24],[8.57,.12],[7.4,.05]])leaf.box(p(n/2),h,0,n,k,.05,'#9ea5a8',ALUMINUM)
  }
}

function cafeRoom(s:Section){
  const [a,b]=cafe.u,l=hallEnd,y=grade+.012,top=10.28,v=cafe.back,d=cafe.v
  s.lid(l,b,v,d,y,'#988f7f',TERRAZZO)
  plate(s,[[l,v],[b,v],[b,d],[l,d]],top,'#e3ddcc',SANDED,true)
  s.face(l,b,y,top,v,'#d59b45',SANDED)
  s.turn(l+.01,d,-Math.PI/2).face(0,d-v,y,top,0,c.white,SANDED)
  s.turn(b-.01,v,Math.PI/2).face(0,d-v,y,top,0,c.white,SANDED)
  s.block(a+1,a+7.2,y,y+1.06,v+1.1,v+1.75,'#7c4c2a',WOOD)
  s.block(a+.95,a+7.25,y+1.06,y+1.11,v+1.04,v+1.82,'#c9c3b5',SANDED)
  for(let i=0;i<4;i++)s.block(a+1.1+i*1.5,a+2.48+i*1.5,8.55,9.4,v+.02,v+.06,'#2d3231',ALUMINUM)
  for(let u=l+1.2,i=0;u<b-1;u+=1.9,i++)s.post(u,top-.02,i%2?-1.6:1.1,.09,.014,'#fff0cd',10,.09,LIGHT)
}

// Corner shop beneath the curve, glazed to the west plaza.
function cornerShop(s:Section,film:Section|undefined){
  const top=10.6,y=grade,door:P=[5.38,6.34]
  for(let i=1;i<shopLine.length;i++){
    const [t,w]=facadeRun(s,shopLine[i],shopLine[i-1]),f=film&&facadeRun(film,shopLine[i],shopLine[i-1])[0]
    if(!f)t.face(0,w,y-.3,top,0,c.court,GLASS,1,2)
    else{clearPane(f,0,w,9.42,top-.03,0);clearPane(f,0,w,y+.12,9.36,0)}
    for(const h of [y+.07,9.39,top-.05])t.box(w/2,h,.01,w+.01,h<7?.14:.08,.14,c.metal,ALUMINUM)
    t.box(0,(y+top)/2,.01,.08,top-y,.15,c.metal,ALUMINUM)
  }
  const [end,w]=facadeRun(s,onArc(shopEnd,51.35),onArc(shopEnd,53.62))
  end.face(-.02,w,y-.5,top,0,c.orange,SANDED)
  if(!film)return
  const [t,k]=facadeRun(s,onArc(door[1],53.63),onArc(door[0],53.63))
  for(const x of [.05,k-.05])t.box(x,(y+9.36)/2,.03,.1,9.36-y,.13,'#aab0b1',ALUMINUM)
  t.box(k/2,8.66,.03,k,.1,.12,'#aab0b1',ALUMINUM)
  t.box(k/2,y+.16,.03,k-.1,.24,.08,'#aab0b1',ALUMINUM)
  t.pipe([.2,7.1,.13],[.2,8,.13],.017,'#c8cbc9',6)
  // Floor, warm rear wall and service counter inside the shop.
  const inner=[.4,2.6,5,7.4,9.45].map(q=>onArc(q,49.6)),south=southWall(-22.4)-.2
  plate(s,[...shopLine,...inner.slice().reverse(),[-22.4,south]],y+.012,'#8a8172',TERRAZZO)
  plate(s,[...shopLine,...inner.slice().reverse(),[-22.4,south]],top-.12,'#d9d2c0',SANDED,true)
  for(let i=1;i<inner.length;i++){
    const [b,n]=facadeRun(s,inner[i],inner[i-1])
    b.face(0,n,y,top,0,'#c18a50',SANDED)
    if(i<4){b.block(.05,n-.05,y,y+1.08,1.1,1.7,'#5f4029',WOOD);b.block(.02,n-.02,y+1.08,y+1.13,1.05,1.76,'#cdc7ba',SANDED)}
    b.post(n/2,9.1,1.9,.12,.2,'#ffe9c4',12,.05,LIGHT)
    b.pipe([n/2,9.3,1.9],[n/2,top-.1,1.9],.008,'#3e3f3d',4)
  }
  const [r,n]=facadeRun(s,onArc(shopEnd,53.5),onArc(shopEnd,49.6))
  r.face(0,n,y,top,.03,'#d9cdb2',SANDED)
  const [q,m]=facadeRun(s,inner[0],shopLine[0])
  q.face(0,m,y,top,0,'#d9cdb2',SANDED)
}

export function merageOneHall(s:Section,film?:Section){
  cornerShop(s,film)
  if(!film)return
  hallFloor(s)
  drum(s)
  stair(s)
  gallery(s,film)
  timberCore(s)
  slatCeiling(s)
  pendants(s)
  entrances(s,film)
  cafeRoom(s)
}
