import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED,shade,type Tint} from './mesh'
import {membrane} from './artTechnologySide'
import {bay,deckLevel,eastDeck,housings,lowRoof,mainDeck,planes,slot,tower} from './artTechnologyPlan'

const white='#dedfdb',grey='#a9adac',pad='#96494b'
type Box=[u:number,end:number,v:number,front:number]
const between=(list:number[],a:number,b:number)=>[...new Set([a,...list.filter(x=>x>a+.02&&x<b-.02),b])].sort((p,q)=>p-q)

// A drained membrane follows the levels fitted at the survey nodes. Cells
// outside the roof are skipped.
function deck(s:Section,us:number[],vs:number[],level:(u:number,v:number)=>number,keep:(u:number,v:number)=>boolean){
  for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
    const [a,b,c,d]=[us[i-1],us[i],vs[j-1],vs[j]]
    if(!keep((a+b)/2,(c+d)/2))continue
    const p=(u:number,v:number)=>s.at(u,level(u,v),v)
    s.g.quad(p(a,c),p(a,d),p(b,d),p(b,c),membrane,MEMBRANE)
  }
}
const inside=(q:{west:number,east:number,north:number,south:number},u:number,v:number)=>u>q.west&&u<q.east&&v>q.north&&v<q.south
// Finished height of the roof, for everything that stands on it.
export const mainLevel=(u:number,v:number)=>deckLevel(mainDeck,u,v)

function membranes(s:Section){
  const {a,b}=housings,m=mainDeck
  deck(s,between([...m.u,planes.stepWest,slot.west,slot.east,a.west,b.west,planes.southEast],planes.west,planes.east),
    between([...m.v,planes.step,slot.head,a.north,a.south,b.north,b.south,tower.north],planes.north,planes.south),mainLevel,(u,v)=>
      !(u>planes.stepWest&&v<planes.step)&&!(u<slot.east&&v>slot.head)&&!(u<slot.west&&v>tower.north)&&!(u>planes.southEast&&v>b.south)&&!inside(a,u,v)&&!inside(b,u,v))
  s.lid(tower.west,tower.east,tower.north,tower.south,16.16,membrane,MEMBRANE)
  s.lid(a.west,a.east,a.north,a.south,a.roof,membrane,MEMBRANE)
  s.lid(b.west,b.east,b.north,b.south,b.roof,membrane,MEMBRANE)
  s.lid(planes.stepWest,planes.east,planes.north,planes.step,lowRoof.strip,membrane,MEMBRANE)
  const e=eastDeck
  deck(s,between([...e.u,a.east],planes.east,planes.lowEast),between([...e.v,a.north],planes.north,planes.lowSouth),
    (u,v)=>deckLevel(e,u,v),(u,v)=>!(u<a.east&&v>a.north))
}

// Packaged unit on a curb: corner posts, panel joints and a louvred end.
function unit(s:Section,[u,end,v,front]:Box,base:number,top:number,detail:boolean,c:Tint=white,seams=0){
  const curb=base+.18
  s.block(u+.06,end-.06,base-.1,curb,v+.06,front-.06,'#8d8f8c',ALUMINUM)
  s.block(u,end,curb,top,v,front,c,ALUMINUM)
  if(!detail)return
  const n=seams||Math.max(1,Math.round((end-u)/1.15)),rib=shade(c,.86)
  for(let i=0;i<=n;i++){
    const x=Math.max(u+.02,Math.min(end-.02,u+(end-u)*i/n))
    for(const [z,k] of [[front,1],[v,-1]])s.box(x,(curb+top)/2,z+k*.008,.035,top-curb-.05,.018,rib,ALUMINUM)
    s.box(x,top+.01,(v+front)/2,.035,.02,front-v-.06,rib,ALUMINUM)
  }
  for(const y of [curb+.03,top-.03])for(const [z,k] of [[front,1],[v,-1]])s.box((u+end)/2,y,z+k*.008,end-u,.05,.018,rib,ALUMINUM)
  s.turn(end,(v+front)/2,-Math.PI/2).face((v-front)/2+.12,(front-v)/2-.12,curb+.15,top-.15,.012,grey,LOUVER)
}
function stack(s:Section,u:number,v:number,base:number,r:number,h:number,detail:boolean,cap=true){
  s.post(u,base-.05,v,r,h+.05,grey,detail?12:6,r,ALUMINUM)
  if(!detail)return
  s.post(u,base-.04,v,r+.07,.1,'#79797a',12,r+.01,ALUMINUM)
  if(cap)s.post(u,base+h+.03,v,r+.05,.05,'#b9bdbc',12,.02,ALUMINUM)
}

// Sizes and heights from the laser returns, the kind of each fixture from
// the two aerials.
export const plant={
  west:{at:[-29.3,-23.77,1.66,3.18] as Box,top:17.26},
  handler:{at:[2.1,6,.3,3.85] as Box,top:18.48},
  duct:{at:[5.95,10.4,1,2.9] as Box,top:18.12},
  elbow:{at:[10.65,12.55,1.05,4.4] as Box,top:18.12},
  tower:{at:[-29.15,-27.5,4.3,5.68] as Box,top:18.2},
  towerTall:{at:[-28.9,-27.42,5.7,8.3] as Box,top:18.43},
  cabinet:{at:[-30.2,-29.25,6.3,7.2] as Box,top:17.3},
  hatch:{at:[-8.35,-7.75,4.8,5.8] as Box,top:16.52},
  housing:{at:[27.2,28.1,1.5,2.4] as Box,top:17.1},
}
function fixtures(s:Section,detail:boolean){
  const q=plant
  unit(s,q.west.at,16,q.west.top,detail,white,5)
  unit(s,q.handler.at,15.95,q.handler.top,detail,white,6)
  unit(s,q.tower.at,16.16,q.tower.top,detail,white,2)
  unit(s,q.towerTall.at,16.16,q.towerTall.top,detail,white,2)
  s.post(-28.44,q.towerTall.top,6.9,.36,.44,grey,detail?16:8,.3,ALUMINUM)
  unit(s,q.cabinet.at,16.16,q.cabinet.top,detail,'#8f9596',1)
  unit(s,q.housing.at,housings.a.roof,q.housing.top,detail,'#b5703f',1)
  // Ducts clear the roof on short frames.
  for(const {at:[u,end,v,front],top} of [q.duct,q.elbow]){
    s.block(u,end,top-1.32,top,v,front,'#d2d4d0',ALUMINUM)
    const n=Math.max(2,Math.round((end-u)/1.2)),m=Math.max(2,Math.round((front-v)/1.2))
    const legs=n>m?Array.from({length:n},(_,i)=>[u+(end-u)*(i+.5)/n,(v+front)/2,.07,front-v]):Array.from({length:m},(_,i)=>[(u+end)/2,v+(front-v)*(i+.5)/m,end-u,.07])
    for(const [x,z,w,d] of legs){
      if(detail)s.box(x,top-.66,z,w+(w<.1?0:.06),1.38,d+(d<.1?0:.06),'#bfc2be',ALUMINUM)
      for(const k of [-1,1])s.box(w<.1?x:x+k*(w/2-.1),(top-1.32+15.85)/2,w<.1?z+k*(d/2-.1):z,.08,top-1.32-15.85,.08,'#8c9090',ALUMINUM)
    }
  }
  s.block(q.duct.at[1]-.02,q.elbow.at[0]+.02,q.duct.top-1.2,q.duct.top-.12,1.15,2.75,'#b9bcb8',ALUMINUM)
  const [u,end,v,front]=q.hatch.at
  s.block(u,end,15.95,q.hatch.top-.06,v,front,'#8a8583',ALUMINUM)
  s.block(u-.05,end+.05,q.hatch.top-.06,q.hatch.top,v-.05,front+.05,'#a8393a',ALUMINUM)
  // Chilled water pipes beside the large unit.
  for(const [x,h] of [[3.17,2.3],[3.48,1.9],[3.8,2.3]])s.pipe([x,16.05+h,3.8],[x,16.05+h,5.05],.09,'#c5c8c5',detail?8:4)
  for(const x of [3.17,3.8])s.pipe([x,16,5.05],[x,18.44,5.05],.09,'#c5c8c5',detail?8:4)
  s.pipe([3.48,16,5.05],[3.48,18.04,5.05],.09,'#c5c8c5',detail?8:4)

  // Red walkway pads across the membrane.
  const mat=([u,end,v,front]:Box)=>{
    const stops=between(mainDeck.u,u,end),rows=between(mainDeck.v,v,front)
    for(let i=1;i<stops.length;i++)for(let j=1;j<rows.length;j++){
      const p=(x:number,z:number)=>s.at(x,mainLevel(x,z)+.022,z),[a,b,c,d]=[stops[i-1],stops[i],rows[j-1],rows[j]]
      s.g.quad(p(a,c),p(a,d),p(b,d),p(b,c),pad,MEMBRANE)
    }
  }
  mat([-29.4,24.4,.28,1.38])
  mat([.9,7.7,-1.1,.28])
  mat([20.7,24.4,1.38,3.7])
  if(!detail)return
  // Exhaust stacks on the structural bays and drains in the three valleys.
  for(let k=0;k<11;k++)stack(s,-21.7+bay*k,-.62,mainLevel(-21.7+bay*k,-.62),.11,.42,true)
  for(let k=0;k<5;k++)stack(s,-19.4+2*bay*k,-3.05,mainLevel(-19.4+2*bay*k,-3.05),.08,.35,true)
  for(let k=0;k<4;k++)stack(s,-17.2+2*bay*k,3.5,mainLevel(-17.2+2*bay*k,3.5),.08,.35,true)
  for(const u of [-28.2,-12.5,6.5,21.6]){
    s.post(u,mainLevel(u,-1.6),-1.6,.17,.03,'#4d4d4e',12,.17,ALUMINUM)
    s.post(u,mainLevel(u,-1.6)+.03,-1.6,.12,.09,'#5e5f60',10,.05,ALUMINUM)
  }
  for(const [u,v] of [[28,-3.6],[31.2,-2.4]])stack(s,u,v,deckLevel(eastDeck,u,v),.09,.4,true)
  // Scupper boxes on the inner face of the parapet.
  for(const u of [-12.5,6.5])s.box(u,16.42,planes.south-.43,.4,.26,.06,shade('#7f88b6',.8),SANDED)
}

export function artTechnologyRoof(s:Section,detail:boolean){
  membranes(s)
  fixtures(s,detail)
}
