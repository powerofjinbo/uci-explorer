import type {Section} from './construction'
import {CONCRETE,SANDED,shade} from './mesh'
import {coping,flashing,groupCentres,head1,head2,ledge,main as M,service as S,sill2,trio,yard,type Hole,type P} from './bioThreePlan'
import {concrete,eave,fill,panels,plinth,ribbon,roofEdge,trellis} from './bioThreeWall'
import {lowRim} from './bioThreeRoof'

const quarter=Math.PI/2
// Terrace grilles over the sunken service yard on the north side.
export const grille={w:-45.6,e:-15,n:-23.1,top:7.65,bridge:[-33.2,-31.3] as P}

// Five groups of three openings. The south front is measured from the
// photograph of the plaza corner. The north front repeats its rhythm.
function windows(at:(u:number)=>number,low:number):Hole[]{
  return groupCentres.flatMap(c=>trio.flatMap(([l,r]):Hole[]=>{
    const [a,b]=[at(c+l),at(c+r)].sort((p,q)=>p-q)
    return [{a,b,y:low,top:head1},{a,b,y:sill2,top:head2}]
  }))
}
function front(t:Section,w:number,holes:Hole[],posts:P[],foot:number,deep:number,detail:boolean){
  panels(t,w,9.6,ledge-.1,holes,detail)
  for(const h of holes)fill(t,h,detail)
  plinth(t,w,foot,holes,detail,deep)
  ribbon(t,w,posts,detail)
}

function laboratory(s:Section,detail:boolean){
  const w=M.e-M.sw,l=M.e-M.nw,lines=Array.from({length:14},(_,i)=>17.9-3.2*i)
  const posts=(at:(u:number)=>number,end:number):P[]=>[[.25,.5],...lines.map((u):P=>[at(u),.4]).filter(([u])=>u>.9&&u<end-.9),[end-.25,.5]]
  const south=s.turn(M.sw,M.s),north=s.turn(M.e,M.n,Math.PI)
  front(south,w,windows(u=>u-M.sw,8.45),posts(u=>u-M.sw,w),6.25,5,detail)
  front(north,l,windows(u=>M.e-u,8.45),posts(u=>M.e-u,l),4.25,yard-.3,detail)
  eave(s,[[M.sw,M.s],[M.e,M.s]],[[M.sw,M.s+M.out],[M.e,M.s+M.out]],detail,[true,true])
  eave(s,[[M.e,M.n],[M.nw,M.n]],[[M.e+.1,M.n-M.out],[M.nw,M.n-M.out]],detail,[true,true])
  roofEdge(south,w,detail);roofEdge(north,l,detail)
  for(const t of [south,north])t.face(0,t===south?w:l,flashing-.4,20.72,-.02,'#a87960',SANDED)
  // Short return at the porch, beside the plaza entrance.
  const end=s.turn(M.e,M.s,-quarter)
  panels(end,1.2,9.6,coping-.06,[],detail)
  plinth(end,1.2,7.1,[],detail,5.9)
  const slot=s.turn(M.e,M.niche+.3,-quarter)
  panels(slot,1.65,5,coping-.06,[],detail)
  roofEdge(end,1.2,detail);roofEdge(slot,1.65,detail)
}

// Recesses between the laboratory and the service block carry the stair
// windows. Neither recess appears in a photograph.
function recesses(s:Section,detail:boolean){
  const glass=(a:number):Hole=>({a,b:a+1.5,y:8.6,top:16.1,deep:.2,lights:1})
  const north=s.turn(M.nw,M.niche-.02,Math.PI),n=M.nw-S.e
  const south=s.turn(S.e,M.sniche),m=M.sw-S.e
  for(const [t,w,top] of [[north,n,16.4],[south,m,coping-.06]] as [Section,number,number][]){
    const h=glass(w/2-.75)
    panels(t,w,5.4,top,[h],detail)
    t.face(0,w,yard-.3,5.4,0,concrete,SANDED)
    fill(t,h,detail)
    if(detail)for(const y of [10.2,11.95,13.4])t.box(w/2,y,-.15,1.5,.09,.1,'#1f5550')
  }
  // The laboratory's west wall lies a little inside the service block.
  const lap=s.turn(M.w,M.sniche),k=S.e-M.w
  panels(lap,k,S.high-.1,coping-.06,[],detail)
  roofEdge(lap,k+m,detail)
  const side=(u:number,v:number,a:number,w:number,top:number)=>panels(s.turn(u,v,a),w,yard,top,[],detail)
  side(S.e,M.niche,-quarter,M.niche-S.n,S.highRim-.06);side(S.e,S.s,-quarter,S.s-M.sniche,S.highRim-.06)
  side(M.nw,M.n,quarter,M.niche-M.n,ledge-.1);side(M.sw,M.sniche,quarter,M.s-M.sniche,ledge-.1)
  for(const [v,w] of [[M.n,M.niche-M.n],[M.sniche,M.s-M.sniche]]){
    const t=s.turn(v===M.n?M.nw:M.sw,v,quarter)
    t.face(0,w,ledge-.1,coping-.06,0,'#a87960',SANDED)
    roofEdge(t,w,detail)
  }
  for(const [v,w] of [[M.niche,M.niche-S.n],[S.s,S.s-M.sniche]])lowRim(s.turn(S.e,v,-quarter),w,S.high,S.highRim,detail)
  // The laboratory rises one storey above the middle roof.
  const west=s.turn(M.w,M.niche,quarter),l=M.sniche-M.niche
  panels(west,l,S.high-.1,coping-.06,[],detail,0,[18.6])
  roofEdge(west,l,detail)
}

function serviceBlock(s:Section,detail:boolean){
  const low=5.32,deep=2.7,W=S.step-S.w,L=S.e-S.step
  const west=s.turn(S.w,S.n,quarter),d=S.s-S.n
  const levels=[7.45,9.6,11.82,14.2]
  const wall=(t:Section,w:number,top:number,holes:Hole[]=[],base=true,start=0)=>{
    panels(t,w,base?low-.2:S.low-.1,top-.06,holes,detail,start,levels)
    if(base)plinth(t,w,4,holes,detail,deep,[start?-.08:.08,.08],low,start)
    for(const h of holes)fill(t,h,detail)
  }
  // Truck court to the south. The dock door is inferred from the paving.
  const dock:Hole={a:W+2.4,b:W+6.2,y:7.45,top:10.6,kind:'louver',deep:.35}
  const south=s.turn(S.w,S.s),north=s.turn(S.e,S.n,Math.PI)
  wall(west,d,S.lowRim);lowRim(west,d,S.low,S.lowRim,detail)
  wall(south,W,S.lowRim);lowRim(south,W,S.low,S.lowRim,detail)
  wall(south,W+L,S.highRim,[dock],true,W);lowRim(south.turn(W),L,S.high,S.highRim,detail)
  wall(north,L,S.highRim);lowRim(north,L,S.high,S.highRim,detail)
  wall(north,L+W,S.lowRim,[],true,L);lowRim(north.turn(L),W,S.low,S.lowRim,detail)
  const [a,b]=S.notch,in0=S.notchU-S.step
  for(const [u,v,l] of [[S.step,S.n,a-S.n],[S.notchU,a,b-a],[S.step,b,S.s-b]]){
    const t=s.turn(u,v,quarter)
    wall(t,l,S.highRim,[],false)
    lowRim(t,l,S.high,S.highRim,detail)
  }
  for(const t of [s.turn(S.step,a),s.turn(S.notchU,b,Math.PI)]){
    wall(t,in0,S.highRim,[],false)
    lowRim(t,in0,S.high,S.highRim,detail)
  }
}

function serviceYard(s:Section,detail:boolean){
  const G=grille,[b0,b1]=G.bridge
  const wall=(u:number,v:number,a:number,w:number)=>{
    const t=s.turn(u,v,a)
    panels(t,w,yard-.2,G.top-.22,[],detail,0,[5.3])
    t.turn(w,-.25,Math.PI).face(0,w,yard-.2,G.top-.22,0,shade(concrete,.8),SANDED)
    t.box(w/2,G.top-.17,-.125,w+.04,.1,.33,concrete,SANDED)
  }
  wall(G.w,G.n,quarter,M.n-G.n);wall(G.e,G.n,Math.PI,G.e-G.w);wall(G.e,M.n,-quarter,M.n-G.n)
  s.lid(G.w+.2,G.e-.2,G.n+.2,M.n,yard+.03,'#b8b1a4',CONCRETE)
  // Slatted steel over the yard, on both sides of a solid crossing.
  const slats=(a:number,b:number)=>{
    trellis(s,a,b,M.n-.05,G.n+.28,G.top,false,.6)
    for(const v of [-18.4,-20.7])s.box((a+b)/2,G.top-.3,v,b-a,.24,.12,'#5d9c8b')
    // Close the view from above as the aerial does, with narrow gaps.
    const n=Math.round((b-a)/(detail?.42:.84)),pitch=(b-a)/n
    for(let i=0;i<n;i++)s.box(a+(i+.5)*pitch,G.top-.02,(M.n+G.n)/2+.1,pitch*.62,.05,M.n-G.n-.4,'#8b9992')
  }
  slats(G.w+.15,b0);slats(b1,G.e-.15)
  s.block(b0,b1,G.top-.35,G.top,G.n-2.9,M.n,concrete,SANDED)
  s.block(b0,b0+.3,yard,G.top-.35,G.n-2.9,G.n,concrete,SANDED)
  trellis(s,b1,-27.2,-23.3,-25.9,G.top+.35,detail,.45)
  for(const v of [-23.5,-25.7])s.box(-27.4,5.9,v,.18,3.6,.18,'#5d9c8b')
}

export function bioThreeMain(s:Section,detail:boolean){
  laboratory(s,detail)
  recesses(s,detail)
  serviceBlock(s,detail)
  serviceYard(s,detail)
}
