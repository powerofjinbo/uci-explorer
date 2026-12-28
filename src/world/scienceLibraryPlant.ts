import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDSTONE,shade,type Tint} from './mesh'
import {duct} from './roofWorks'
import {angles,cap,cream,ink,roof,slate,zinc} from './sciencePlan'

const galvanized='#b5b2a8',rusted='#b08068',white='#d9d8ce',steel='#7c827e'
const deck=32.44

// The penthouse roof is a ring around an open well. Its floor lies at the
// main roof level, with two tall machines and a lower one inside it.
const room={west:-31.67,east:-20.66,north:-7.86,south:7.4}
const well={west:-26.62,east:-21.28,north:-3.76,south:.42}

function penthouse(s:Section,detail:boolean){
  const {west,east,north,south}=room,o=well
  const wall='#cdbb9f'
  s.turn(west,south).face(0,east-west,roof,33.05,0,wall,SANDSTONE)
  s.turn(east,north,Math.PI).face(0,east-west,roof,33.05,0,wall,SANDSTONE)
  s.turn(east,south,-Math.PI/2).face(0,south-north,roof,32.9,0,wall,SANDSTONE)
  s.turn(west,north,Math.PI/2).face(0,south-north,roof,33.05,0,wall,SANDSTONE)
  for(const [a,b,c,d] of [[west,east,north,o.north],[west,east,o.south,south],[west,o.west,o.north,o.south],[o.east,east,o.north,o.south]]){
    s.lid(a,b,c,d,deck,'#b3b3a3',MEMBRANE)
  }
  // Faces of the well look towards its centre.
  s.turn(o.east,o.north).turn(0,0,Math.PI/2).face(0,o.south-o.north,28.01,deck,0,'#a69a86')
  s.turn(o.west,o.south,-Math.PI/2).face(0,o.south-o.north,28.01,deck,0,'#a69a86')
  s.turn(o.west,o.north).face(0,o.east-o.west,28.01,deck,0,'#a69a86')
  s.turn(o.east,o.south,Math.PI).face(0,o.east-o.west,28.01,deck,0,'#a69a86')
  if(!detail)return
  // Copings, and the inside faces of the upstand.
  const t=.17
  for(const v of [north+t/2,south-t/2])s.box((west+east)/2,(deck+33.09)/2,v,east-west+.04,33.09-deck,t,'#dad5ca')
  s.box(west+t/2,(deck+33.09)/2,(north+south)/2,t,33.09-deck,south-north-2*t,'#dad5ca')
  s.box(east-t/2,(deck+32.94)/2,(north+south)/2,t,32.94-deck,south-north-2*t,'#dad5ca')
  s.curb(o.west-.2,o.east+.2,o.north-.2,o.south+.2,deck,deck+.2,'#a9a698','#c9c6b9',.2)
  s.box(-25.75,29.77,-1.93,1.35,3.5,2.15,'#a7aaa3',LOUVER)
  s.box(-22.23,29.62,-1.52,1.35,3.2,2.15,'#a7aaa3',LOUVER)
  s.box(-23.98,28.53,-1.7,1.9,1.04,1.95,'#8b9089')
  s.pipe([-21.4,31.62,-.9],[-19.1,30.62,-.9],.13,'#a9aca5',8)
  // Pipe racks cross the deck and carry the flues.
  for(const u of [-28.94,-26.86])s.box(u,33.24,(north+south)/2,.13,.17,south-north,steel,ALUMINUM)
  for(const v of [-6.07,-4.69,.62,4.79])s.box((west+east)/2,33.3,v,east-west,.14,.13,steel,ALUMINUM)
  const flue=(u:number,v:number,top:number,r:number,ax:number,az:number)=>{
    s.post(u,deck,v,r,top-deck,'#a5a89f',10)
    s.post(u,top-.14,v,r*1.23,.16,steel,10)
    for(const side of [-1,1])s.pipe([u,33.96,v],[u+ax+side*.42*Math.abs(az),deck+.05,v+az+side*.42*Math.abs(ax)],.032,slate,4)
  }
  for(const v of [-2.55,-1.45,-.4,.7,1.8])flue(-31.22,v,35.64,.17,1.1,0)
  for(const u of [-27.95,-27,-26.05,-25.1,-24.15])flue(u,-7.46,35.86,.17,0,1.1)
  for(const u of [-28.15,-27.2,-26.25,-25.3,-24.4])flue(u,7.02,35.95,.17,0,-1.1)
  flue(-21.5,6.72,34.74,.24,0,-1.1)
}

// Rows of condensers stand on an open steel deck, not directly on the roof.
function condensers(s:Section,detail:boolean){
  const y=29.31
  const decks:[number,number,number,number][]=[[-37.2,-33.05,-18.2,-9.1],[-36.6,-32.2,-7.4,4.3]]
  for(const [a,b,c,d] of decks){
    s.box((a+b)/2,y-.08,(c+d)/2,b-a,.16,d-c,'#5e6665',LOUVER)
    if(!detail)continue
    for(const u of [a,b])s.box(u,y-.12,(c+d)/2,.12,.28,d-c+.12,steel,ALUMINUM)
    const n=Math.round((d-c)/2.9)
    for(let i=0;i<=n;i++)for(const u of [a,b])s.post(u,roof,c+(d-c)*i/n,.05,y-roof-.1,steel,6)
  }
  const unit=(u:number,v:number,w:number,d:number,top:number)=>{
    s.box(u,(top+y)/2,v,w,top-y,d,white)
    if(!detail)return
    for(const side of [-1,1])s.box(u+side*w/2,(top+y)/2-.08,v,.03,(top-y)*.68,d*.83,'#84897f',LOUVER)
    s.post(u,top,v,Math.min(w,d)*.36,.035,'#4a5050',14)
    s.post(u,top+.03,v,Math.min(w,d)*.1,.03,white,8)
  }
  for(let i=0;i<4;i++)unit(-33.86,-16.02+1.69*i,1.2,1.3,31.45)
  for(let i=0;i<4;i++)unit(-32.95,-2.46+1.63*i,1.22,1.3,31.47)
  for(const v of [-6.35,-4.02,-1.72])unit(-35.75,v,1.14,1.45,31.17)
  unit(-34.96,3.77,1.1,1.36,30.8)
  if(!detail)return
  // Two pipe runs step down onto the west roof and along its parapet.
  duct(s,-39.5,-9.62,-31.72,-9.62,28.95,.93,.2,'#8d938e',false)
  for(const u of [-38.32,-37.86])for(const [a,b] of [[-33.4,-9.7],[-9.6,33.4]])s.pipe([u,28.42,a],[u,28.42,b],.062,'#8b8f88',6)
  for(let v=-32.6;v<33;v+=3.62)s.box(-38.09,28.27,v,.82,.21,.13,steel)
}

// Weathered access panels cover the fan sections. Their galvanised plenums
// are lower and lie on the outer side of the two larger machines.
function machine(s:Section,u:number,end:number,v:number,front:number,top:number,cells:number,detail:boolean){
  const w=end-u,d=front-v
  s.box((u+end)/2,(roof+top)/2,(v+front)/2,w,top-roof,d,rusted,LOUVER)
  s.lid(u,end,v,front,top+.006,rusted,MEMBRANE)
  if(!detail)return
  s.box((u+end)/2,roof+.17,(v+front)/2,w+.17,.36,d+.17,'#918c81')
  for(let i=0;i<=cells;i++)s.box((u+end)/2,top+.03,v+d*i/cells,w+.05,.056,.062,'#cdbdaa')
  for(const t of [0,1/3,2/3,1])s.box(u+w*t,top+.032,(v+front)/2,.058,.06,d+.05,'#c8bcaa')
  for(let i=0;i<cells;i++)if(i%2===0)s.lid(u+.08,end-.08,v+d*i/cells+.05,v+d*(i+1)/cells-.05,top+.018,shade(rusted,1.13),MEMBRANE)
}

function handlers(s:Section,detail:boolean){
  const run=(a:number,b:number,c:number,d:number,w:number,top:number,tint:Tint=galvanized)=>{
    if(detail)duct(s,a,b,c,d,28.46,w,top-28.46,tint)
    else s.run(a,b,c,d,(top+roof)/2,w,top-roof,tint)
  }
  // East: fan section, plenum on the slot side, then two return ducts.
  machine(s,17.03,22.05,-4.1,3.95,30.44,6,detail)
  s.block(22.05,24.18,roof,30.3,-4.08,3.95,galvanized)
  run(19.95,3.95,19.95,8.2,3.75,30.4)
  run(23.3,3.95,23.3,8.15,1.75,30.4)
  run(22.42,9.02,27.38,9.02,1.8,30.48)
  run(18.55,10.95,24,10.95,1.95,29.96)
  run(24,10.95,27.38,10.95,1.95,30.42)
  run(18.05,-4.1,18.05,-5.25,1.7,30.38)
  // North-west and south-west machines are laid out from the court centre.
  for(let i=1;i<3;i++){
    const a=s.turn(0,0,angles[i]),north=i===2
    const [u,end,v,front]=north?[17.05,22.1,-3.95,4.28]:[17.15,22.15,-3.95,4.3]
    machine(a,u,end,v,front,30.44,6,detail)
    if(north)a.block(end,end+2.2,roof,30.32,v+.4,front-1.2,galvanized)
    else a.block(u-2.02,u,roof,30.34,v+.3,front-.3,galvanized)
  }
  // Twin supply ducts from the north-west machine around to the east wing.
  run(-6.45,-20.05,-2.3,-22.55,2.3,30.4)
  run(-10.6,-21.95,-4.55,-24.05,1.9,29.85)
  run(-4.55,-23.86,7.3,-23.86,1.55,30.4)
  run(-2.6,-22.2,6.55,-22.2,1.66,30.36)
  run(6.85,-23.35,19.25,-10.95,1.6,30.4)
  run(6.15,-21.75,18.55,-9.35,1.62,30.36)
  run(18.6,-9.05,27.3,-9.05,1.85,30.46)
  run(19.2,-10.92,27.3,-10.92,1.8,30.09)
  // South-west ducts run on both sides of the lower machine room door.
  run(-15.2,10.05,-21.9,8.95,1.72,30.42)
  run(-21.9,8.95,-26.1,9.6,1.75,30.2)
  run(-14.7,14.1,-19.2,11.6,1.72,30.4)
  run(-19.2,11.55,-26.1,11.3,1.65,30.2)
  if(!detail)return
  s.box(1.12,29.42,18.1,1.35,2.6,1.25,'#a2a49c',LOUVER)
  s.box(1.12,30.75,18.1,1.45,.08,1.35,cap)
  s.box(-12.72,28.85,-9.73,1.25,1.4,1.55,'#9b9f97')
  s.box(-12.72,29.6,-9.73,.48,.36,.48,steel)
  for(const [u,v] of [[12.75,15.2],[5.7,19.2]])s.box(u,28.25,v,1.02,.19,1.02,'#77786f')
}

function endUnits(s:Section,detail:boolean){
  for(const sign of [-1,1]){
    const f=s.turn(0,0,0),z=(v:number)=>sign*v
    const box=(a:number,b:number,c:number,d:number,top:number,tint:Tint,m=0)=>
      f.box((a+b)/2,(roof+top)/2,z((c+d)/2),b-a,top-roof,d-c,tint,m)
    box(-48.75,-41.62,35.05,38.62,30.44,rusted,LOUVER)
    f.lid(-48.75,-41.62,Math.min(z(35.05),z(38.62)),Math.max(z(35.05),z(38.62)),30.448,rusted,MEMBRANE)
    box(-48.7,-41.5,38.62,39.82,30.34,galvanized)
    if(detail){
      duct(f,-41.62,z(37.02),-34.3,z(37.02),28.42,1.35,1.95,galvanized)
      duct(f,-41.5,z(38.93),-34.75,z(38.93),28.42,1.72,2.18,galvanized)
      for(let i=0;i<=5;i++)f.box(-48.75+7.13*i/5,30.47,z(36.83),.06,.05,3.6,'#cdbdaa')
      for(const v of [35.05,36.24,37.43,38.62])f.box(-45.18,30.47,z(v),7.18,.05,.055,'#c8bcaa')
      f.box(-46.05,29.17,z(34.45),1.35,2,1.1,'#aeb0a8',LOUVER)
      f.post(-44.35,roof,z(34.3),.15,1.75,'#b9bcb4',10)
    }else box(-41.6,-34.4,36.3,39.8,30.4,galvanized)
  }
}

export function scienceLibraryPlant(s:Section,detail:boolean){
  penthouse(s,detail)
  condensers(s,detail)
  handlers(s,detail)
  endUnits(s,detail)
  if(!detail)return
  // One square roof hatch serves each eastern reading tower.
  for(const v of [-10.8,10.68]){
    s.curb(34.36,36.24,v-.93,v+.93,roof,28.38,'#b9b2a1',zinc,.12)
    s.lid(34.47,36.13,v-.82,v+.82,28.4,'#b59c7e',MEMBRANE)
    s.box(36.17,28.4,v,.06,.05,.36,ink)
  }
  s.box((room.west+room.east)/2,deck+.012,3.1,.02,.01,6,cream)
}
