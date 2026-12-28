import type {Section} from './construction'
import {ALUMINUM,BOND,EXPOSED,LIGHT,MULCH,SANDED,TIED_PANEL,WOOD,type Tint} from './mesh'
import {GatewayLine,GatewayShell,gatewayPlate} from './gatewayHumanitiesShell'
import {curtain,gatewayDrum,slab,under} from './gatewayHumanitiesGlass'
import {belt,brick,brickStorey,cast,frame,gatewayBelt,gatewayPane,inside,rooms,upstand,white} from './gatewayHumanitiesStone'
import {arcade,arcadePiers,coreFace,courtFace,courtFloor,hallCeiling,hallCourt,hallDoors,hallFace,hallNorth,hallPiers,lobbyFace,lobbySide,loungeFace,north,notch,
  plazaStation,roofs,secondSouth,soffits,terraceFace,west,type GatewayPoint} from './gatewayHumanitiesPlan'
import {bayPanes,bayPanesInferred,courtPanes,directory,lobbyDoors,lobbyPanes,loggiaPanes,loungePanes,passageDoors,terraceDoors,
  terracePanes,type Panes} from './gatewayHumanitiesRhythm'

type P=GatewayPoint
type Pair=[GatewayShell,GatewayShell|undefined]
const concrete='#a19d95',joint='#6d6963',bronze='#4b4a47',leafMetal='#c7c9c7'
const lo=.05,transom=2.45,top=soffits[0]+.01,foot=-.5

function face(s:Section,film:Section|undefined,path:P[],detail:boolean):Pair{
  const l=new GatewayLine(path)
  return [new GatewayShell(s,l,detail),film&&new GatewayShell(film,l,detail)]
}
// Cast walls have joints 0.75 and 2.45 m above the floor.
function castWall(e:GatewayShell,a:number,b:number,seams:number[]=[]){
  for(const [y,h] of [[foot,.75],[.75,transom],[transom,top]])e.face(a,b,y,h,0,concrete,TIED_PANEL,1.25)
  if(!e.detail)return
  inside(e,a,b,0,top,-.12)
  for(const y of [.75,transom])e.face(a,b,y-.012,y+.012,.004,joint)
  for(const t of seams)e.chord(t-.01,t+.01,0,top,.005,joint)
}
// Two tiers of glass and enamelled panels, divided by a transom.
function tall([e,f]:Pair,panes:Panes[],a:number,b:number,seed:number){
  curtain(e,f,panes,lo,transom-.03,a,b,seed)
  curtain(e,f,panes,transom+.03,top-.02,a,b,seed+3)
  e.face(a,b,foot,lo,-.012,slab,EXPOSED)
  e.face(a,b,transom-.03,transom+.03,.02,frame,ALUMINUM)
}
function leaf([e,f]:Pair,a:number,b:number,pull:number,seed:number,head=2.4){
  // Glass door with a deep foot rail and a long vertical pull.
  gatewayPane(e,f,a+.07,b-.07,.31,head-.05,-.03,seed,false)
  e.chord(a,b,.03,.31,-.01,leafMetal,ALUMINUM)
  e.chord(a,b,head-.05,head,-.01,leafMetal,ALUMINUM)
  if(!e.detail)return
  for(const t of [a+.035,b-.035])e.stud(t,.07,.03,head,-.055,.012,leafMetal,ALUMINUM)
  const t=pull>0?b-.11:a+.11
  e.stud(t,.028,.4,2.05,.055,.085,'#dcdedd',ALUMINUM)
  for(const y of [.62,1.82])e.stud(t,.02,y,y+.02,.01,.06,'#dcdedd',ALUMINUM)
}
function flush(e:GatewayShell,a:number,b:number,pull:number,c:Tint,head=2.4,sign=false){
  e.chord(a,b,.03,head,.006,c,ALUMINUM)
  if(!e.detail)return
  for(const t of [a,b])e.chord(t-.011,t+.011,.03,head,.012,'#7b7e7f')
  const t=pull>0?b-.13:a+.13
  e.stud(t,.03,.42,2.02,.055,.085,'#dcdedd',ALUMINUM)
  if(sign)e.stud(pull>0?b+.22:a-.22,.2,1.42,1.62,.004,.02,bronze,ALUMINUM)
}

// Entrance hall opposite the lawn: a cast wall with a display case, seven
// glass doors below a clerestory, then panels with two service doors.
function lobby(s:Section,film:Section|undefined,detail:boolean){
  const pair=face(s,film,lobbyFace,detail),[e,f]=pair,w=e.line.length,d=lobbyDoors
  castWall(e,0,8.15,[1.5,4.7,7.4])
  if(detail){
    e.bar(.5,1.6,.95,2.15,0,.09,bronze,ALUMINUM)
    e.chord(.57,1.53,1.02,2.08,.095,'#d8d4c6')
  }
  curtain(e,f,[],foot,top,8.15,d.a,1)
  curtain(e,f,d.clerestory,transom+.03,top-.02,d.a,d.end,5)
  e.face(d.a,d.end,transom-.03,transom+.03,.02,frame,ALUMINUM)
  e.face(d.a,d.end,foot,.03,-.012,slab,EXPOSED)
  gatewayPane(e,f,d.a+.03,d.first-.03,lo,transom-.03,-.03,2,false)
  gatewayPane(e,f,d.b+.03,d.end-.03,lo,transom-.03,-.03,2,false)
  const step=(d.b-d.first)/d.leaves
  for(let i=0;i<d.leaves;i++)leaf(pair,d.first+i*step+.01,d.first+(i+1)*step-.01,i%2?-1:1,i)
  if(detail)for(const t of [d.a+.03,d.first,d.b,d.end-.03])e.stud(t,.06,.03,top-.02,-.09,.04,frame,ALUMINUM)
  curtain(e,f,[],foot,top,d.end,lobbyPanes[0][0]-.35,1)
  flush(e,17.42,18.4,-1,'#b9bcbc')
  flush(e,20.2,21.15,1,'#b9bcbc')
  tall(pair,lobbyPanes,lobbyPanes[0][0]-.35,w,11)
  if(detail){
    rooms(e,d.a-.6,w-.1,0,4.6,[17.6,21.7],8,-.12)
    // Rows of drum lamps over the doors and tables further in.
    for(let t=10.6;t<17;t+=1.55)for(const v of [-1.7,-3.5])gatewayDrum(e.station(t,v),0,0,3.62,.24)
    for(const t of [11.4,13.6,15.7]){
      const k=e.station(t,-2.7)
      k.box(0,.74,0,1.05,.04,.75,'#9b6c43',WOOD)
      k.post(0,.03,0,.045,.7,'#6e7172',8)
      for(const u of [-.75,.75]){
        k.box(u,.45,0,.44,.05,.44,'#2c5d7d')
        k.box(u*1.25,.68,0,.04,.46,.42,'#2c5d7d')
      }
    }
  }
}

// The passage turns through two faces. Boards of the school wrap round the
// corner; the double doors stand just before the plaza.
function passageNorth(s:Section,film:Section|undefined,detail:boolean){
  const pair=face(s,film,lobbySide,detail),[e,f]=pair,w=e.line.length,c=e.line.s[1],q=passageDoors
  castWall(e,0,c+q.side[0],[.7,c+3.5])
  const a=c+q.side[0],b=w
  e.face(a,b,foot,.03,-.012,slab,EXPOSED)
  // Side light, leaves and corner light with fixed panes above.
  for(const [l,r] of [[q.side[0]+.05,q.side[1]],[q.light[0],q.light[1]]] as [number,number][])gatewayPane(e,f,c+l,c+r,lo,2.42,-.03,3,false)
  for(const [l,r] of [[q.side[0]+.05,q.side[1]],[4.28,6.02],[q.light[0],q.light[1]]])gatewayPane(e,f,c+l,c+r,2.54,top-.03,-.03,4,false)
  leaf(pair,c+q.leaves[0][0],c+q.leaves[0][1],1,1,2.41)
  leaf(pair,c+q.leaves[1][0],c+q.leaves[1][1],-1,1,2.41)
  e.face(a,b,2.42,2.54,.02,'#8d9496',ALUMINUM)
  for(const [l,r] of [[q.side[1],4.29],[6.01,q.light[0]],[q.light[1],w-c]])e.chord(c+l,c+r,.03,top,.01,'#8d9496',ALUMINUM)
  if(!detail)return
  for(const [l,r] of [[q.side[1],4.29],[6.01,q.light[0]]])for(const [t,k] of [[c+l,-1],[c+r,1]])e.cheek(t,-.1,.01,.03,top,k,'#8d9496',ALUMINUM)
  e.stud(c+q.plate,.29,1.36,1.52,0,.018,'#c9cbc7',ALUMINUM)
  const d=directory
  for(const [l,r] of [...d.first,...d.second.map(([x,y])=>[x+c,y+c])]){
    e.bar(l,r,d.head-.06,d.head,0,.09,'#8f908c',ALUMINUM)
    e.bar(l+.02,r-.02,d.low+.06,d.head-.06,0,.045,'#3f403d',ALUMINUM)
    e.bar(l,r,d.low-.03,d.low+.06,0,.11,'#8f908c',ALUMINUM)
    // Wire rack with its folded leaflets.
    e.bar(l+.02,r-.02,d.rack-.03,d.rack+.18,0,.05,'#57564f',ALUMINUM)
    const n=Math.round((r-l)/.105)
    for(let i=0;i<n;i++){
      const t=l+.05+(r-l-.1)*(i+.5)/n
      e.chord(t-.035,t+.035,d.rack-.01+(i%2)*.02,d.rack+.15,.054+(i%2)*.008,i%3?'#d9d3c2':'#7fa6bd')
    }
    e.bar(l,r,d.foot,d.foot+.08,0,.12,'#8f908c',ALUMINUM)
  }
}

// Glazed study lounge behind the brick piers, facing the plaza.
function lounge(s:Section,film:Section|undefined,detail:boolean){
  const pair=face(s,film,loungeFace,detail),[e]=pair,w=e.line.length
  tall(pair,loungePanes,0,w,21)
  if(!detail)return
  rooms(e,0,w-.1,0,3.45,[5.9],14,-.12,2)
  // Blue oval transfers on two of the panes; their words are illegible.
  for(const t of [.45,4.95]){
    const k=e.station(t,.004),at=(i:number,r:number,v:number)=>k.at(.25*r*Math.cos(i*Math.PI/12),1.62+.14*r*Math.sin(i*Math.PI/12),v)
    for(let i=0;i<24;i++){
      k.g.tri(k.at(0,1.62,.002),at(i,1,.002),at(i+1,1,.002),'#d9dfe2')
      k.g.tri(k.at(0,1.62,.005),at(i,.88,.005),at(i+1,.88,.005),'#24578f')
    }
  }
  // Long table with blue chairs, as in the interior photograph.
  const k=e.station(3,-1.75)
  k.box(0,.74,0,3,.05,.85,'#a87b50',WOOD)
  for(const u of [-1.3,1.3])k.box(u,.37,0,.07,.7,.7,'#77797a',ALUMINUM)
  for(let u=-1.2;u<1.3;u+=.6)for(const v of [-.72,.72]){
    k.box(u,.45,v,.43,.05,.42,'#2f6590')
    k.box(u,.7,v*1.28,.42,.42,.04,'#2f6590')
    k.post(u,.03,v,.02,.42,'#83878a',6)
  }
}

// South side of the passage with the smaller loggia on the plaza.
function core(s:Section,film:Section|undefined,detail:boolean){
  const pair=face(s,film,coreFace,detail),[e,f]=pair,[,c1,c2]=e.line.s,w=e.line.length
  e.chord(0,c1,foot,belt.lo+.01,0,brick,BOND)
  tall(pair,loggiaPanes,c1,c2,31)
  castWall(e,c2,13.5,[c2+2.4,11.71])
  tall(pair,[],15.35,w,33)
  const [a,b]=[13.5,15.35]
  gatewayPane(e,f,a+.08,b-.08,transom+.05,top-.03,-.03,2,false)
  e.face(a,b,foot,.03,-.012,slab,EXPOSED)
  e.chord(a,b,2.41,transom+.05,.01,frame,ALUMINUM)
  leaf(pair,a+.06,a+.98,1,1,2.41)
  gatewayPane(e,f,a+1.06,b-.08,lo,2.41,-.03,1,false)
  // Brick return between the glazed loggia and the last window bay.
  const [r]=face(s,undefined,[plazaStation(9.15),[24.75,-8.95]],detail)
  r.chord(0,r.line.length,foot,belt.lo+.01,0,brick,BOND)
  if(!detail)return
  for(const t of [a+.03,a+1.02,b-.03])e.stud(t,.06,.03,top-.02,-.09,.035,frame,ALUMINUM)
  rooms(e,c1+.1,c2-.1,0,2.9,[],17,-.12)
  rooms(e,a-.4,b+.4,0,2.4,[],19,-.12)
}

function court(s:Section,film:Section|undefined,detail:boolean){
  const pair=face(s,film,courtFace,detail),[e]=pair,w=e.line.length,[g,h]=courtPanes
  tall(pair,[g],0,g[2],41)
  castWall(e,g[2],h[0],[5.45,7.6])
  tall(pair,[h],h[0],w,43)
  if(!detail)return
  rooms(e,1.25,3.6,0,2.4,[],23,-.12)
  rooms(e,h[0]-.2,w-.15,0,2.6,[],24,-.12)
}

// Covered walk below the south bay with its row of office doors, and the
// glazed end room under the bay itself.
function terrace(s:Section,film:Section|undefined,detail:boolean){
  const pair=face(s,film,terraceFace,detail),[e]=pair,w=e.line.length,[,c1]=e.line.s,c2=e.line.s[e.line.s.length-2]
  tall(pair,terracePanes,0,w,51)
  for(const [i,t] of terraceDoors.entries())flush(e,t,t+.95,i%2?1:-1,'#cfd1d0',2.4,true)
  if(detail)rooms(e,c1+.2,c2-3.1,0,3.1,[7,9.5,13.1,17.2],27,-.12)
  const line=new GatewayLine(secondSouth),start=line.s.findIndex((_,i)=>line.path[i][0]>13&&line.path[i][1]>25.75)
  const bay:Pair=[new GatewayShell(s,line,detail),film&&new GatewayShell(film,line,detail)]
  tall(bay,[...bayPanes,...bayPanesInferred].filter(g=>g[0]>line.s[start]),line.s[start],line.length,61)
  const inside:P[]=[[14.05,25.8],...line.path.slice(start).map(([u,v]):P=>[u,v]),[22.08,30.95],[22.08,24.8]]
  gatewayPlate(s,inside,[],.03,'#5a5853',SANDED)
  if(!detail)return
  // Seminar room: one inner wall, tables and lights.
  const k=s.turn(21.9,28,Math.PI/2)
  k.face(-3.1,2.9,.03,top,0,'#cdc0a6')
  s.turn(21.96,28,-Math.PI/2).face(-2.9,3.1,.03,top,0,'#cdc0a6')
  k.box(0,1.55,.03,2.6,1.15,.04,'#e9ece9')
  for(const [u,v] of [[17.2,27.6],[19.6,27.6],[18.6,30.2]]){
    s.box(u,.75,v,1.5,.04,.7,'#a27a52',WOOD)
    for(const d of [-.65,.65])s.box(u+d,.39,v,.05,.7,.55,'#74787a',ALUMINUM)
    s.box(u,.47,v+.62,.45,.05,.42,'#2f6590')
    s.box(u,.72,v+.82,.45,.42,.04,'#2f6590')
    s.box(u,top-.12,v,1.2,.05,.16,'#fff3da',LIGHT)
  }
}

// Single-storey lecture hall with its brick colonnade towards the lawn.
function lecture(s:Section,film:Section|undefined,detail:boolean){
  const curve:P[]=[[-39.4,10.85],[-37.6,11.55],[-35.8,12.05],[-34.1,12.55],[-32.3,12.9],[-30.2,13.17],[-28.2,13.35],[-26.3,13.5],[-24.5,13.6]]
  const [e]=face(s,undefined,[[hallFace,hallNorth],[west,hallNorth],[west,7.4],[-37.8,7.4],[-37.8,8.1],...curve,[hallFace,13.6]],detail),w=e.line.length
  e.face(0,w,-1.1,belt.lo+.01,0,brick,BOND)
  const [i,g]=face(s,film,[[hallFace,13.6],[hallFace,hallNorth]],detail)
  brickStorey(i,g,0,i.line.length,[],4,hallDoors.map(v=>({at:13.6-v,w:1.88,head:2.52})))
  const [b]=face(s,undefined,[[arcade,hallNorth],[west,hallNorth],[west,7.4],[-37.8,7.4],[-37.8,8.1],...curve,[-19.36,13.62],[-19.36,1.25]],detail),n=b.line.length
  gatewayBelt(b,0,n)
  const parapet=b.line.s[2]-3.3
  upstand(b,parapet-13,n,roofs.hall,belt.hi,-.02)
  // Low ceiling, dark reveal, white fascia panels and five brick piers.
  const [n0,s0]=[hallPiers[0]-.31,13.27],y=hallCeiling
  gatewayPlate(s,[[hallFace,1.1],[-19.36,1.1],[-19.36,13.62],[hallFace,13.6]],[],4.099,under,SANDED,false)
  gatewayPlate(s,[[hallFace,n0],[-19.42,n0],[-19.42,s0],[hallFace,s0]],[],y,'#5b4a3e',SANDED,false)
  const [p]=face(s,undefined,[[hallFace,s0],[-19.42,s0],[-19.42,n0],[hallFace,n0]],detail)
  p.face(0,p.line.length,y,4.1,0,'#54555a',ALUMINUM)
  const panel=(a:number,b:number)=>p.bar(a,b,y,y+1,.005,.15,white,ALUMINUM)
  panel(.02,hallFace*-1-19.96)
  if(detail)p.face(.02,hallFace*-1-19.96,y+.19,y+.2,.153,joint)
  for(const [i,v] of hallPiers.entries()){
    s.box(-19.52,1.78,v,.84,4.66,.62,brick,BOND)
    if(i)panel(p.line.s[1]+s0-v+.31+.17,p.line.s[1]+s0-hallPiers[i-1]-.33)
  }
  if(detail){
    for(const v of [1.8,5.2,8.6,12])gatewayDrum(s,-20.7,v,y,.38,.1)
    // Room plates and switches beside the doors, too small to read.
    for(const [v,h,w,k] of [[2.79,1.72,.3,.12],[2.6,1.3,.06,.12],[10.6,1.6,.3,.12],[10.32,1.12,.12,.12],[10.1,1.12,.12,.12]])
      s.box(hallFace+.015,h,v,.03,k,w,'#a9a59b',ALUMINUM)
  }
  gatewayPlate(s,hallCourt,[],courtFloor,'#6b5a45',MULCH)
}

// Arcade along the west side, open at both ends.
function westArcade(s:Section,detail:boolean){
  const [e]=face(s,undefined,[[notch,north],[notch,-2.99],lobbyFace[0]],detail)
  e.face(0,e.line.length,foot,4.1,0,brick,BOND)
  face(s,undefined,[[notch,-10.9],[arcade,-10.9]],detail)[0].face(0,notch-arcade,soffits[0],4.1,0,cast,EXPOSED)
  if(detail){
    e.bar(0,e.line.length,foot,.2,0,.05,cast,EXPOSED)
    inside(e,0,e.line.length,0,top,-.12)
  }
  const [b]=face(s,undefined,[[notch,north],[arcade,north],[arcade,hallNorth]],detail),w=b.line.length
  gatewayBelt(b,0,w)
  upstand(b,.02,w,roofs.dock,belt.hi,-.02)
  gatewayPlate(s,[[arcade,north],[notch,north],[notch,-10.9],[arcade,-10.9]],[],4.099,under,SANDED,false)
  for(const v of arcadePiers){
    s.box(arcade+.3,1.79,v,.6,4.66,.84,brick,BOND)
    if(detail)gatewayDrum(s,-21.5,v+1.6,4.099,.2)
  }
}

export function gatewayGround(s:Section,film:Section|undefined,detail:boolean){
  lobby(s,film,detail)
  passageNorth(s,film,detail)
  lounge(s,film,detail)
  core(s,film,detail)
  court(s,film,detail)
  terrace(s,film,detail)
  lecture(s,film,detail)
  westArcade(s,detail)
}
