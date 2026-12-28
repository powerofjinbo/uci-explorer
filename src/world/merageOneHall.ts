import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,SANDED,TERRAZZO,WOOD,shade} from './mesh'
import {auditorium,cafe,cafeGrade,court,drumArc,galleryEdge,grade as paving,groundNorth,hallBack,hallEnd,hallGrade as grade,
  hallLine,hallPosts,levelTwo,mainStair,northDoor,onArc,shopEnd,shopGrade,shopLine,skew,southWall,wingCourt,woodCore,type MeragePoint as P} from './merageOnePlan'
import {barGuard,facadeRun,lens,mergePalette as c,metalDoor,perforated,plate,reveal} from './merageOneKit'
import {clearPane,glassGuard} from './merageOneCourt'

// Rooms seen through the glass. Drum, stair, gallery, timber core, slats
// and lamps are measured on the resected dusk photographs; the scan only
// confirms the floor. Rear walls that no photo shows stay plain.
const ceiling=15.42,loungeBack=-7.2,plaster='#d98a3c',timber='#c98a3e'
export const gallerySoffit=10.52,slatPitch=.25,slatWest=-12.2

function hallFloor(s:Section){
  const y=grade+.004,tint='#a79f90',f=TERRAZZO
  plate(s,[[mainStair.u[0]-.4,groundNorth],[woodCore.u[0],groundNorth],[woodCore.u[0],woodCore.v[1]],
    [woodCore.u[1],woodCore.v[1]],[woodCore.u[1],hallBack],[hallEnd,hallBack],[hallEnd,court],
    [wingCourt+.05,hallLine(wingCourt+.05)],...auditorium,[mainStair.u[0]-.4,3]],y,tint,f)
}

function drum(s:Section){
  // Ochre plaster cylinder around the auditorium. Its doors stand in a
  // deep square recess facing the seating area.
  for(let i=1;i<auditorium.length;i++){
    const [t,w]=facadeRun(s,auditorium[i-1],auditorium[i]),top=levelTwo+.1
    const doors=i===drumArc.door?[{a:.12,b:w-.08,y:grade,top:9.6}]:[]
    perforated(t,0,w,grade,top,0,doors,plaster,SANDED)
    for(const d of doors){
      const m=(d.a+d.b)/2
      reveal(t,d.a,d.b,d.y,d.top,0,-.95,plaster)
      t.face(d.a,d.b,grade,d.top,-.94,shade(plaster,.94).getStyle(),SANDED)
      metalDoor(t,m-.98,m+.98,grade+.02,9.16,-.93,'#c08a48',2)
      for(const x of [-.2,.2])t.face(m+x-.055,m+x+.055,7.25,8.2,-.88,'#2c3436',GLASS)
      t.box(d.b-.02,7.72,-.5,.03,.17,.2,'#b3392a',ALUMINUM)
    }
    t.box(w/2,top+.035,-.09,w+.02,.07,.24,'#aaa79c',SANDED)
  }
  // Second-floor lounge over the drum, with its rear and side walls.
  const y=levelTwo,x=wingCourt+.06,z=hallLine(x)
  plate(s,[...auditorium,[-9.5,loungeBack],[wingCourt,loungeBack]],y-.004,'#6f6b64',TERRAZZO)
  s.turn(x,z,-Math.PI/2).face(0,z-loungeBack,y,ceiling+.1,0,c.white,SANDED)
  s.face(wingCourt,mainStair.u[0]-.6,y,ceiling+.1,loungeBack,c.white,SANDED)
  s.block(-16.6,-10.6,y,y+2.1,loungeBack+.01,loungeBack+.06,'#39434a',ALUMINUM)
  for(let u=-16.5;u<-10.7;u+=1.46)s.face(u+.04,u+1.4,y+.1,y+2,loungeBack+.07,'#5d6f78',GLASS)
}

// Open stair climbing north beside the drum. It leans gently west with
// the plaster wall as it rises.
function stair(s:Section){
  const [l,r]=mainStair.u,[a,b]=mainStair.v,n=mainStair.risers,go=(a-b)/n,rise=(levelTwo-grade)/n
  const lean=(f:number)=>-mainStair.bend*f*f
  for(let i=0;i<n;i++){
    const v=a-(i+1)*go,y=grade+(i+1)*rise,d=lean((i+.5)/n)
    s.block(l+d+.06,r+d-.06,y-rise-.05,y,v,v+go+.02,'#a39c8d',EXPOSED)
    s.box((l+r)/2+d,y+.003,v+go-.02,r-l-.14,.006,.04,'#6c685f',ALUMINUM)
    s.box((l+r)/2+d,y-.025,v+go+.021,r-l-.14,.03,.006,'#dcd6c4',ALUMINUM)
  }
  const p=s.at,g=s.g,m=6
  for(let i=0;i<m;i++){
    const f=i/m,e=(i+1)/m,v0=a+(b-a)*f,v1=a+(b-a)*e,y0=grade+(levelTwo-grade)*f,y1=grade+(levelTwo-grade)*e
    for(const side of [l,r-.06]){
      const u0=side+lean(f),u1=side+lean(e),w0=u0+.06,w1=u1+.06
      g.quad(p(w1,y1-.1,v1),p(w1,y1+.12,v1),p(w0,y0+.12,v0),p(w0,y0-.1,v0),c.steel,ALUMINUM)
      g.quad(p(u0,y0-.1,v0),p(u0,y0+.12,v0),p(u1,y1+.12,v1),p(u1,y1-.1,v1),c.steel,ALUMINUM)
      g.quad(p(u1,y1+.12,v1),p(u0,y0+.12,v0),p(w0,y0+.12,v0),p(w1,y1+.12,v1),c.steel,ALUMINUM)
      barGuard(s,[u0+.03,y0+.05,v0],[u1+.03,y1+.05,v1],7,1.4)
    }
    const [l0,l1,r0,r1]=[l+lean(f),l+lean(e),r+lean(f),r+lean(e)]
    g.quad(p(r1,y1-.3,v1),p(r0,y0-.3,v0),p(l0,y0-.3,v0),p(l1,y1-.3,v1),c.white,SANDED)
  }
}

function gallery(s:Section,film:Section){
  // The white-edged gallery crosses in front of the timber core and then
  // follows the diagonal glass at a small distance.
  const y=levelTwo,low=gallerySoffit,[l,r]=woodCore.u,u0=mainStair.u[1]+.1,e=galleryEdge,turn=(11.52-e)/.5011
  const edge:P[]=[[u0,e],[turn,e],[hallEnd-.85,court+.04],[hallEnd-.85,hallBack]]
  const deck:P[]=[[u0,mainStair.v[1]-.05],[l,mainStair.v[1]-.05],[l,woodCore.v[1]],[r,woodCore.v[1]],[r,hallBack],...edge.slice().reverse()]
  const landing:P[]=[[mainStair.u[0]-.6,groundNorth+.1],[l,groundNorth+.1],[l,mainStair.v[1]-.05],[mainStair.u[0]-.6,mainStair.v[1]-.05]]
  for(const q of [deck,landing]){
    plate(s,q,y,'#7d776b',TERRAZZO)
    plate(s,q,low,'#e2dccb',SANDED,true)
  }
  for(let i=1;i<3;i++){
    const [t,w]=facadeRun(s,edge[i-1],edge[i])
    t.face(0,w,low,y+.06,0,c.white,SANDED)
    glassGuard(t,film.g,[.05,y+.05,-.07],[w-.05,y+.05,-.07])
  }
  const well=s.turn(u0,e,Math.PI/2)
  well.face(mainStair.v[1]-e,0,low,y+.06,0,c.white,SANDED)
  glassGuard(s,film.g,[u0+.06,y,mainStair.v[1]],[u0+.06,y,e-.08])
  for(const [u,v] of [[-4.95,-8.1],[-4.95,-5.2],[-4.95,-2.4],[-4.95,.8],[-4.95,3.9],[-1.2,6.2],[1.7,6.2],[4.6,6.2]])lens(s,u,low-.012,v,.11)
  // White corridor walls above and below, closing the north side.
  const x=mainStair.u[0]-.6,back=s.turn(x,groundNorth+.12),b=l-x
  back.face(0,b,y,ceiling+.1,0,c.white,SANDED)
  back.block(.4,b-.4,y,y+2.15,.01,.05,'#47515a',ALUMINUM)
  for(let q=.5;q<b-1.3;q+=1.25)back.face(q,q+1.15,y+.08,y+2.06,.06,'#62747c',GLASS)
  const door=northDoor.map(u=>u-x)
  perforated(back,0,b,grade,low,0,[{a:door[0],b:door[1],y:grade,top:9.95}],c.white)
  s.turn(x,court,-Math.PI/2).face(0,court-groundNorth-.12,grade,ceiling+.1,0,c.white,SANDED)
  s.turn(l,groundNorth+.12,Math.PI/2).face(0,woodCore.v[0]-groundNorth-.12,grade,ceiling+.1,0,c.white,SANDED)
  // Directories and a display beside the passage.
  for(const v of [-.6,2.6])s.turn(l-.01,v,Math.PI/2).block(0,.85,7.35,8.9,0,.04,'#8fa19a',ALUMINUM)
}

// Two-storey timber lining around lifts and service rooms.
function timberCore(s:Section){
  const [a,b]=woodCore.u,[v,d]=woodCore.v,y=grade,top=woodCore.top
  s.edges([[a,v],[b,v],[b,d],[a,d]],(t,_i,w)=>{
    const n=Math.max(1,Math.round(w/1.22)),m=5,h=(top-y)/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const k=.95+.05*((i*5+j*3)%4)/3
      t.face(i*w/n+.006,(i+1)*w/n-.006,y+j*h+.006,y+(j+1)*h-.006,0,shade(timber,k).getStyle(),WOOD,.9,1.8)
    }
    t.face(0,w,y,top,-.012,'#6e4722')
  })
  s.edges([[a,v],[b,v],[b,d],[a,d]],(t,_i,w)=>t.face(0,w,top,ceiling+.1,0,c.white,SANDED))
  const t=s.turn(a,d)
  // Lift doors on both levels and a public display.
  for(const [h,q] of [[y,8.81],[levelTwo,13.5]] as P[]){
    t.block(2.3,4.55,h+.01,q+.06,-.01,.05,'#4a4a47',ALUMINUM)
    for(const x of [2.88,3.97])t.face(x-.52,x+.52,h+.03,q,.06,'#85898a',ALUMINUM)
  }
  t.block(.98,1.52,7.45,8.85,.005,.06,'#20282b',ALUMINUM)
  t.face(1.02,1.48,7.5,8.8,.066,'#c5dbe6',LIGHT)
  // The hall continues past the core to a pale rear wall.
  const back=s.turn(b,hallBack),w=hallEnd-b
  back.face(0,w,y,ceiling+.1,0,c.white,SANDED)
  for(const h of [y,levelTwo]){
    back.face(.4,4.1,h+.02,h+2.75,.01,timber,WOOD,3,2)
    for(const x of [6.4,8.4,10])back.block(x-.5,x+.5,h+.02,h+2.2,.004,.05,'#6f5a42',SANDED)
  }
  s.turn(hallEnd-.02,court,Math.PI/2).face(hallBack-court,0,y,ceiling+.1,0,c.white,SANDED)
}

function slatCeiling(s:Section){
  // Timber battens run exactly along the bar grid beneath a dark plenum.
  // Plain plaster follows the glass, the west end and the timber core.
  const front=(u:number)=>hallLine(u)-1.6,y=ceiling
  const [l,r]=woodCore.u,w=l-2.6,b=woodCore.v[1]+.55
  plate(s,[[slatWest,-.1],[w,-.1],[w,3.5],[l,3.5],[l,b],[r,b],[r,hallBack],[hallEnd,hallBack],[hallEnd,court],[slatWest,front(slatWest)]],y+.1,'#35312c',SANDED,true)
  plate(s,[[slatWest,loungeBack],[l,loungeBack],[l,3.5],[w,3.5],[w,-.1],[slatWest,-.1]],y-.04,'#ebe5d5',SANDED,true)
  const band:P[]=[[wingCourt+.05,front(slatWest)],[slatWest,front(slatWest)],[hallEnd-3.1,front(hallEnd-3.1)],[hallEnd,court],[wingCourt+.05,hallLine(wingCourt+.05)]]
  plate(s,band,y-.05,'#efe9d9',SANDED,true)
  plate(s,[[wingCourt+.05,loungeBack],[slatWest,loungeBack],[slatWest,front(slatWest)],[wingCourt+.05,front(slatWest)]],y-.05,'#efe9d9',SANDED,true)
  plate(s,[[mainStair.u[0]-.6,groundNorth+.1],[woodCore.u[0],groundNorth+.1],[woodCore.u[0],loungeBack],[mainStair.u[0]-.6,loungeBack]],y-.02,'#ebe5d5',SANDED,true)
  plate(s,[[woodCore.u[0],woodCore.v[1]-.1],[woodCore.u[1],woodCore.v[1]-.1],[woodCore.u[1],woodCore.v[1]+.55],[woodCore.u[0],woodCore.v[1]+.55]],y-.04,'#ebe5d5',SANDED,true)
  for(let u=slatWest+.06;u<hallEnd-3;u+=slatPitch){
    const back=u<w?0:u<l?3.6:u<r?b+.05:hallBack+.1,to=front(u)
    if(to-back<.2)break
    s.box(u,y-.17,(to+back)/2,.045,.2,to-back,c.slat,WOOD)
  }
  // Short linear lights lie between the battens.
  for(let i=0;i<14;i++){
    const u=slatWest+1.31+i*1.5,v=1.2+(i*2.9)%9
    if(v>front(u)-.8||u>woodCore.u[0]-.5&&u<woodCore.u[1]&&v<6.6)continue
    s.block(u-.045,u+.045,y-.26,y-.2,v-.58,v+.58,'#fff0d0',LIGHT)
  }
}

function pendants(s:Section){
  for(const [u,v,low] of [[-8.56,12.6,11.65],[-5.62,7.8,11.55]]){
    for(let i=0;i<4;i++){
      const a=Math.PI/4+i*Math.PI/2,x=u+.4*Math.cos(a),z=v+.4*Math.sin(a)
      s.pipe([x,low+1.4,z],[x,ceiling-.1,z],.008,'#8a8b86',4)
      s.post(x,low,z,.29,1.45,'#fff0cf',18,.29,LIGHT)
      for(const y of [low-.01,low+1.42])s.post(x,y,z,.297,.035,'#6f6a60',18,.297,ALUMINUM)
      lens(s,x,low-.012,z,.27,'#ffeccb',18)
    }
    s.box(u,low+.72,v,.62,.05,.06,'#8a857a',ALUMINUM)
    s.box(u,low+.72,v,.06,.05,.62,'#8a857a',ALUMINUM)
  }
  // Exposed columns inside the two-storey volume.
  for(const [i,[u,v]] of hallPosts.entries()){
    const t=i?s.turn(u,v,skew):s.turn(u,v)
    t.block(-.32,.32,i?levelTwo:grade,ceiling+.1,-.32,.32,c.concrete,EXPOSED)
  }
}

function entrances(s:Section,film:Section){
  // Glazed north entrance at the end of the passage.
  const [a,b]=northDoor,t=s.turn(b,groundNorth,Math.PI),f=film.turn(b,groundNorth,Math.PI),w=b-a,y=grade,top=9.9
  t.block(0,w,paving-.2,y+.008,-.34,.02,'#8d9294',ALUMINUM)
  for(const x of [.05,w-.05])t.box(x,(y+top)/2,-.2,.1,top-y,.14,'#6d757a',ALUMINUM)
  for(const h of [8.9,top-.05])t.box(w/2,h,-.2,w,.1,.14,'#6d757a',ALUMINUM)
  clearPane(f,.1,w-.1,8.95,top-.1,-.2,true)
  for(const [x,dir] of [[.1,1],[w-.1,-1]]){
    const leaf=t.turn(x,-.14,dir*1.42),pane=f.turn(x,-.14,dir*1.42),n=w/2-.12,p=(q:number)=>dir*q
    const l=Math.min(p(.09),p(n-.09)),r=Math.max(p(.09),p(n-.09))
    clearPane(pane,l,r,y+.28,8.74,0,true)
    for(const q of [.045,n-.045])leaf.box(p(q),7.67,0,.09,2.3,.05,'#8f979b',ALUMINUM)
    for(const [h,k] of [[y+.15,.24],[8.8,.12],[7.4,.05]])leaf.box(p(n/2),h,0,n,k,.05,'#8f979b',ALUMINUM)
  }
}

function cafeRoom(s:Section){
  const [a,b]=cafe.u,l=hallEnd,y=cafeGrade,top=10.28,v=cafe.back,d=cafe.v
  s.lid(l,b,v,d,y,'#988f7f',TERRAZZO)
  plate(s,[[l,v],[b,v],[b,d],[l,d]],top,'#e3ddcc',SANDED,true)
  s.face(l,b,y,top,v,'#d59b45',SANDED)
  s.turn(l+.01,d,-Math.PI/2).face(0,d-v,y,top,0,c.white,SANDED)
  s.turn(b-.01,v,Math.PI/2).face(0,d-v,y,top,0,c.white,SANDED)
  s.block(a+1,a+7.2,y,y+1.06,v+1.1,v+1.75,'#7c4c2a',WOOD)
  s.block(a+.95,a+7.25,y+1.06,y+1.11,v+1.04,v+1.82,'#c9c3b5',SANDED)
  for(let i=0;i<4;i++)s.block(a+1.1+i*1.5,a+2.48+i*1.5,8.55,9.4,v+.02,v+.06,'#2d3231',ALUMINUM)
  for(let u=l+1.2,i=0;u<b-1;u+=1.9,i++)lens(s,u,top-.01,i%2?-1.6:1.1,.12,'#fff0cd',10)
}

// Corner shop beneath the curve, glazed to the west plaza.
function cornerShop(s:Section,film:Section|undefined){
  const top=10.6,y=shopGrade,door:P=[5.38,6.34]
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
  const room:P[]=[...shopLine,...inner.slice().reverse(),[-22.4,south]]
  plate(s,room,y,'#8a8172',TERRAZZO)
  plate(s,room,top-.12,'#d9d2c0',SANDED,true)
  for(let i=1;i<inner.length;i++){
    const [b,n]=facadeRun(s,inner[i],inner[i-1])
    b.face(0,n,y,top,0,'#c18a50',SANDED)
    if(i<4){b.block(.05,n-.05,y,y+1.08,1.1,1.7,'#5f4029',WOOD);b.block(.02,n-.02,y+1.08,y+1.13,1.05,1.76,'#cdc7ba',SANDED)}
    b.post(n/2,9.1,1.9,.12,.2,'#ffe9c4',12,.05,LIGHT)
    b.pipe([n/2,9.3,1.9],[n/2,top-.1,1.9],.008,'#3e3f3d',4)
  }
  // Side walls face into the room from both ends of the curve.
  for(const [p,q] of [[onArc(shopEnd,53.5),onArc(shopEnd,49.6)],[inner[0],onArc(.4,53.5)]] as [P,P][]){
    const [r,n]=facadeRun(s,p,q)
    r.face(0,n,y,top,.03,'#d9cdb2',SANDED)
    r.turn(n,.03,Math.PI).face(0,n,y,top,0,'#d9cdb2',SANDED)
  }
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
