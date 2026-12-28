import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDSTONE,shade,type Tint} from './mesh'
import {duct} from './roofWorks'
import type {XY} from './surveySites'
import {angles,cap,ink,roof,slate,zinc} from './sciencePlan'
import {membrane,trunk,type Station} from './scienceLibraryDeck'

const galvanized='#b5b2a8',seam='#98978f',rusted='#b08068',white='#d9d8ce',steel='#7c827e'
const deck=32.44

// The penthouse roof is a ring around an open well. Its floor lies at the
// main roof level, with two tall machines and a lower one inside it.
export const room={west:-31.67,east:-20.66,north:-7.86,south:7.4}
export const well={west:-26.62,east:-21.28,north:-3.76,south:.42,floor:28.01}
export const roomPlan:XY[]=[[room.west,room.north],[room.east,room.north],[room.east,room.south],[room.west,room.south]]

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
  const inside='#a69a86',w=o.east-o.west,d=o.south-o.north
  s.lid(o.west,o.east,o.north,o.south,o.floor,'#8f8c83',MEMBRANE)
  s.turn(o.east,o.north,Math.PI/2).face(0,d,o.floor,deck,0,inside)
  s.turn(o.west,o.south,-Math.PI/2).face(0,d,o.floor,deck,0,inside)
  s.turn(o.west,o.north).face(0,w,o.floor,deck,0,inside)
  s.turn(o.east,o.south,Math.PI).face(0,w,o.floor,deck,0,inside)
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
  for(const v of [-15.75,-14.17,-12.45,-10.8])unit(-33.92,v,1.18,1.36,31.45)
  for(const v of [-2.62,-.9,.8,2.58])unit(-33.02,v,1.16,1.48,31.47)
  unit(-35.5,-6.45,.98,1.65,31.17)
  for(const v of [-3.95,-2.95,-1.85])unit(-35.62,v,1.02,.86,31.17)
  unit(-35.6,1.15,.88,.72,30.6)
  unit(-35.42,3.6,.8,1.42,30.8)
  if(!detail)return
  // Two pipe runs step down onto the west roof and along its parapet.
  duct(s,-39.5,-9.62,-31.72,-9.62,28.95,.93,.2,'#8d938e',false)
  for(const u of [-38.32,-37.86])for(const sign of [-1,1])for(const [a,b] of [[.5,10],[10,20],[20,33.4]]){
    s.pipe([u,membrane(u,a)+.2,sign*a],[u,membrane(u,b)+.2,sign*b],.062,'#8b8f88',6)
  }
  for(let v=-32.6;v<33;v+=3.62)s.box(-38.09,membrane(-38.09,v)+.07,v,.82,.19,.13,steel)
}

// Weathered access panels cover the fan sections. Their galvanised plenums
// are lower and lie on the outer side of the two larger machines.
function machine(s:Section,u:number,end:number,v:number,front:number,top:number,cells:number,detail:boolean){
  const w=end-u,d=front-v
  s.box((u+end)/2,(roof+top)/2,(v+front)/2,w,top-roof,d,rusted,LOUVER)
  s.lid(u,end,v,front,top+.006,rusted,MEMBRANE)
  if(!detail)return
  s.box((u+end)/2,roof+.27,(v+front)/2,w+.17,.56,d+.17,'#918c81')
  for(let i=0;i<=cells;i++)s.box((u+end)/2,top+.03,v+d*i/cells,w+.05,.056,.062,'#cdbdaa')
  for(const t of [0,1/3,2/3,1])s.box(u+w*t,top+.032,(v+front)/2,.058,.06,d+.05,'#c8bcaa')
  for(let i=0;i<cells;i++)if(i%2===0)s.lid(u+.08,end-.08,v+d*i/cells+.05,v+d*(i+1)/cells-.05,top+.018,shade(rusted,1.13),MEMBRANE)
}

// Edges were digitised from the registered 2026 aerial view and adjusted to
// the returns. The third value of each station is its measured top.
const ducts:Station[][]=[
  // North: plenum and outer trunk, then the inner trunk from the fan section.
  [[[-15.25,-19.2],[-14.15,-17.3],30.44],[[-12.7,-20.68],[-11.6,-18.78],30.44]],
  [[[-12.7,-20.68],[-11.65,-18.9],29.95],[[-10.95,-21.6],[-9.6,-20.1],29.95]],
  [[[-10.95,-21.6],[-9.6,-20.55],30.45],[[-6.6,-23.86],[-5.25,-22.5],30.49],[[-4.5,-25.12],[-4.4,-23.33],30.44],
    [[7.28,-25.03],[6.47,-23.13],30.39],[[20.18,-12.12],[19.37,-10.28],30.31]],
  [[[20.18,-12.12],[19.37,-10.28],30.05],[[23.3,-12.12],[23.7,-10.28],30.07],[[25.8,-12.15],[25.8,-11.6],30.09]],
  [[[-6.6,-21.05],[-5,-18],30.35],[[-4.5,-22.05],[-2.55,-19.4],30.36],[[-.75,-23.13],[-.75,-21.1],30.4],
    [[6.22,-22.98],[5.95,-21],30.38],[[19.37,-9.98],[18.65,-8.22],30.37],[[25.8,-9.98],[25.8,-8.22],30.46]],
  [[[25.8,-12.15],[25.8,-8.2],30.49],[[27.5,-12.15],[27.5,-8.2],30.49]],
  // South-west: two trunks beside the lower machine room door.
  [[[-26.12,10.53],[-26.12,8.5],30.19],[[-16.6,10.53],[-15,8.48],30.17],[[-14.9,11.14],[-14.4,9.08],30.17]],
  [[[-14.9,11.14],[-14.4,9.08],30.43],[[-12.24,12.75],[-11,10.72],30.43],[[-10.2,13.95],[-9.05,11.93],30.43]],
  [[[-10.2,13.95],[-9.05,11.93],30.14],[[-9.05,14.65],[-7.95,12.62],30.14]],
  [[[-9.05,14.65],[-7.95,12.62],30.42],[[-5.45,16.9],[-4.35,14.97],30.42]],
  [[[-26.12,12.4],[-26.12,10.68],30.28],[[-20.6,12.4],[-20.6,10.68],30.22],[[-17.3,14.55],[-16.55,10.85],30.22],
    [[-13.9,16.92],[-12.28,12.82],30.37]],
  // South-east: trunk below the fan section and the slot-side plenum.
  [[[17.92,3.8],[22.3,3.9],30.34],[[17.92,7],[22.3,6.4],30.34],[[18.76,8.1],[20.55,8.05],30.33]],
  [[[18.76,8.1],[20.55,8.05],29.96],[[18.76,12.07],[20.55,10.28],29.95],[[23.5,12.07],[23.5,10.28],29.98],[[25.8,12.07],[25.8,11.25],30]],
  [[[22.4,-4.05],[24.25,-4.05],30.4],[[22.4,-.75],[24.25,-.75],30.4]],
  [[[22.4,-.75],[24.25,-.75],29.98],[[22.4,2.75],[24.25,2.75],29.98]],
  [[[22.4,2.75],[24.25,2.75],30.4],[[22.45,8.1],[24.25,7.98],30.41],[[22.6,9.82],[24.4,7.98],30.41],[[25.8,9.82],[25.8,7.98],30.43]],
  [[[25.8,7.98],[25.8,12.07],30.48],[[27.45,7.98],[27.45,12.07],30.48]],
  [[[17.15,-4.1],[18.95,-4.1],30.38],[[17.15,-5.35],[18.95,-5.35],30.38]],
]

function handlers(s:Section,detail:boolean){
  machine(s,17.95,22.28,-4.1,3.82,30.44,6,detail)
  // North-west and south-west machines are laid out from the court centre.
  machine(s.turn(0,0,angles[1]),17.15,22.15,-3.95,4.3,30.44,6,detail)
  machine(s.turn(0,0,angles[2]),17.05,22.1,-3.95,4.28,30.44,6,detail)
  for(const line of ducts)trunk(s,line,roof,galvanized,seam,detail)
  // Grey end sections of the fan boxes.
  const n=s.turn(-12.95,-14.45,-Math.PI/6)
  n.box(-.32,(roof+30.46)/2,.1,.95,30.46-roof,2.1,galvanized)
  s.turn(-8.62,-14.3,-Math.PI/6).box(0,(roof+30.41)/2,0,1.75,30.41-roof,1.15,'#a6a69e')
  s.turn(-6.45,19.95,Math.PI/6).box(0,(roof+30.41)/2,0,1.2,30.41-roof,2.05,'#a6a69e')
  s.box(16.74,(roof+30.38)/2,-.6,1.08,30.38-roof,1.55,'#a6a69e')
  // Coil headers stand along the court side of the eastern fan section.
  s.box(17.61,(roof+30.38)/2,-.14,.66,30.38-roof,7.88,'#b1a797')
  if(!detail)return
  for(const [a,b] of [[-12.2,room.north],[room.south,12.2]])s.pipe([-31.8,28.62,a],[-31.8,28.62,b],.11,'#a3a59d',8)
  s.box(-12.72,28.87,-9.73,1.25,1.4,1.55,'#9b9f97')
  s.box(-12.72,29.95,-9.73,.48,.96,.48,steel)
  for(const [u,v] of [[12.75,15.2],[5.7,19.2]])s.box(u,membrane(u,v)+.1,v,1.02,.19,1.02,'#77786f')
  crossing(s)
}

// Paired pipes run around the court on low blocks. A short stile carries the
// maintenance route over them near the south crest.
const pipes:XY[]=[[-25.5,7.9],[-15.2,7.9],[-9.3,11.5],[-.2,16.8],[3.94,19.26],[7.9,16.9],[13.1,13.8],[15.05,12.8],[15.05,1.4]]
function crossing(s:Section){
  for(const shift of [0,.34])for(let i=1;i<pipes.length;i++){
    const [a,b]=[pipes[i-1],pipes[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5)
    for(let j=0;j<n;j++){
      const [p,q]=[j/n,(j+1)/n].map((t):[number,number,number]=>{
        const u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t-shift*(i<8?1:0),x=u-(i<8?0:shift)
        return [x,membrane(x,v)+.27,v]
      })
      s.pipe(p,q,.07,'#a3a59d',6)
      if(shift===0)s.box(p[0],p[1]-.17,p[2]-.17,.24,.2,.62,'#777a74')
    }
  }
  const q=s.turn(.72,18.2,-1.06),top=29.72,base=28.45
  q.box(0,top-.04,0,1.5,.08,.9,steel,ALUMINUM)
  for(const end of [-1,1]){
    for(let i=1;i<=5;i++)q.box(end*(.78+.21*i),top-.04-(top-base)*i/6,0,.25,.05,.9,steel,ALUMINUM)
    for(const side of [-1,1]){
      const v=side*.45
      q.pipe([end*.75,top-.05,v],[end*1.95,base,v],.04,steel,5)
      q.pipe([end*.75,top+1.06,v],[end*1.95,base+1.06,v],.025,cap,5)
      q.post(end*.75,base,v,.03,top+1.06-base,cap,5)
      q.post(end*1.95,base,v,.025,1.06,cap,5)
    }
  }
  for(const v of [-.45,.45])for(const h of [.53,1.06])q.pipe([-.75,top+h,v],[.75,top+h,v],.025,cap,5)
}

function endUnits(s:Section,detail:boolean){
  for(const sign of [-1,1]){
    const box=(a:number,b:number,c:number,d:number,top:number,tint:Tint,m=0)=>
      s.box((a+b)/2,(roof+top)/2,sign*(c+d)/2,b-a,top-roof,d-c,tint,m)
    const run=(...line:[number,number,number,number][])=>
      trunk(s,line.map(([u,a,b,y]):Station=>[[u,sign*a],[u,sign*b],y]),roof,galvanized,seam,detail)
    const south=sign>0
    box(-48.7,-41.54,35.05,38.62,30.44,rusted,LOUVER)
    s.lid(-48.7,-41.54,Math.min(sign*35.05,sign*38.62),Math.max(sign*35.05,sign*38.62),30.448,rusted,MEMBRANE)
    box(-48.7,-41.5,38.62,39.85,30.34,galvanized)
    box(-49.65,-48.7,35.35,37.5,south?30.26:30.23,'#a6a69e')
    const [a,b]=south?[30.31,30.5]:[30.27,30.33]
    run([-41.54,38,35.9,a],[-38.3,37.97,35.95,a],[-37,37.92,36.6,a+.04],[-34.1,37.92,36.6,b])
    const [c,d]=south?[30.7,30.72]:[30.44,30.02]
    run([-41.5,39.85,38.75,30.36],[-39.8,39.85,38.1,c],[-36.85,39.85,38.02,c])
    run([-36.85,39.85,38.02,d],[-34.62,39.55,38.02,d])
    if(!detail)continue
    for(let i=0;i<=5;i++)s.box(-48.7+7.16*i/5,30.47,sign*36.83,.06,.05,3.6,'#cdbdaa')
    for(const v of [35.05,36.24,37.43,38.62])s.box(-45.12,30.47,sign*v,7.18,.05,.055,'#c8bcaa')
    s.box(-46.05,29.27,sign*34.45,1.35,2.2,1.1,'#aeb0a8',LOUVER)
    s.post(-44.35,roof,sign*34.3,.15,1.95,'#b9bcb4',10)
    // Header pipes along the inner face of the fan section.
    for(const y of [29.65,30.3])s.pipe([-45.2,y,sign*34.8],[-42.3,y,sign*34.8],.11,'#b9bcb4',8)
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
    s.curb(34.36,36.24,v-.93,v+.93,roof,28.31,'#b9b2a1',zinc,.12)
    s.lid(34.47,36.13,v-.82,v+.82,28.33,'#b59c7e',MEMBRANE)
    s.box(36.17,28.33,v,.06,.05,.36,ink)
  }
}
