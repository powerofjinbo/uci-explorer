import type {Section} from './construction'
import {ALUMINUM,LIGHT,MEMBRANE,SANDED,SOLAR,WALL,shade,type XYZ} from './mesh'
import {east,main,pit,screen,screenHall as louvres,hall,service,stairs,type P} from './bioThreePlan'
import {concrete,green,mint,panels,parapet,plaster} from './bioThreeWall'

const skin='#d6d2c7',duct='#a9adaa',steel='#b9bdbb'
type Knots=P[]
const at=(knots:Knots,v:number)=>{
  if(v<=knots[0][0])return knots[0][1]
  for(let i=1;i<knots.length;i++)if(v<=knots[i][0]){
    const [a,p]=knots[i-1],[b,q]=knots[i]
    return p+(q-p)*(v-a)/(b-a)
  }
  return knots.at(-1)![1]
}
// Drainage falls measured across each membrane, as height against v.
export const mainFall:Knots=[[-16.05,20.79],[-12.2,20.75],[4.3,21.06],[15.2,20.84],[21.5,20.87]]
export const eastFall:Knots=[[-22.85,20.84],[-17,20.78],[-13,20.83],[-3,21.06],[1,21],[13,20.74],[18.05,20.8]]
export const hallFall:Knots=[[-38.9,12.28],[-35,12.27],[-22.85,12.46]]
export const roofY=(v:number)=>at(mainFall,v)
export const eastY=(v:number)=>at(eastFall,v)
export const hallY=(v:number)=>at(hallFall,v)

// The sheets stop inside the parapets, whose faces stand slightly back.
const tuck=.03
function membrane(s:Section,v0:number,v1:number,left:(v:number)=>number,right:(v:number)=>number,fall:Knots){
  const stops=[v0,...fall.map(k=>k[0]).filter(v=>v>v0+.01&&v<v1-.01),v1],p=s.at
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],y=at(fall,a),h=at(fall,b)
    s.g.quad(p(left(a),y,a),p(left(b),h,b),p(right(b),h,b),p(right(a),y,a),skin,MEMBRANE,right(a)-left(a),b-a)
  }
}

// Tilted module rows, already present in the laser scan and unchanged
// between the 2024 and 2026 aerial photographs.
export const mainRows=[...[0,1,2].map(i=>-11.2+2.14*i),...Array.from({length:9},(_,i)=>-2.65+2.15*i)]
export const eastRows=Array.from({length:15},(_,i)=>-18.15+2.15*i)
export const longRow=(i:number)=>i<4||i===10||i===11
function solar(s:Section,a:number,b:number,v:number,base:number,detail:boolean){
  const d=1.07,hi=21.9,lo=21.53,p=s.at,t=.045,n=Math.round((b-a)/1.65)
  s.g.quad(p(a,hi,v),p(a,lo,v+d),p(b,lo,v+d),p(b,hi,v),'#1d2737',SOLAR,n,1)
  s.g.quad(p(b,hi-t,v),p(b,lo-t,v+d),p(a,lo-t,v+d),p(a,hi-t,v),'#5a5f61',ALUMINUM)
  s.g.quad(p(a,hi-t,v),p(a,lo-t,v+d),p(a,lo,v+d),p(a,hi,v),'#8c9294',ALUMINUM)
  s.g.quad(p(b,hi,v),p(b,lo,v+d),p(b,lo-t,v+d),p(b,hi-t,v),'#8c9294',ALUMINUM)
  s.box((a+b)/2,lo-t/2,v+d,b-a,t,.03,'#8c9294',ALUMINUM)
  s.turn(b,v,Math.PI).face(0,b-a,hi-.3,hi,0,'#6d7375',ALUMINUM)
  if(!detail)return
  for(let i=0;i<=n;i+=2){
    const u=a+(b-a)*i/n
    s.box(u,(base+hi)/2-.03,v+.05,.05,hi-base-.06,.05,'#83898a',ALUMINUM)
    s.box(u,(base+lo)/2-.03,v+d-.05,.05,lo-base-.06,.05,'#83898a',ALUMINUM)
  }
}

function box(s:Section,u0:number,u1:number,y:number,top:number,v0:number,v1:number,c=duct){
  s.block(u0,u1,y,top,v0,v1,c,ALUMINUM)
}
// Rectangular duct turning a quarter circle in plan.
function elbow(s:Section,x:number,z:number,r:number,R:number,from:number,to:number,y:number,top:number,n:number){
  const p=(a:number,q:number,h:number):XYZ=>s.at(x+q*Math.cos(a),h,z+q*Math.sin(a)),g=s.g
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,k=to>from
    const [m,q]=k?[a,b]:[b,a]
    g.quad(p(m,r,top),p(q,r,top),p(q,R,top),p(m,R,top),shade(duct,.96+.05*(i%2)),ALUMINUM)
    g.quad(p(m,R,y),p(m,R,top),p(q,R,top),p(q,R,y),duct,ALUMINUM)
    g.quad(p(q,r,y),p(q,r,top),p(m,r,top),p(m,r,y),shade(duct,.8),ALUMINUM)
  }
}

export const stacks:P[]=[-6.55,-4.3,-2.05,7.75,10,12.25].map(v=>[9.95,v])
function plant(s:Section,detail:boolean){
  const {w,e,n,s:d,top,t}=screen
  s.edges([[w,n],[e,n],[e,d],[w,d]],(q,_i,l)=>{
    panels(q,l,20.6,top-.06,[],detail,0,[22.4],plaster)
    q.turn(l,-t,Math.PI).face(t,l-t,20.6,top-.06,0,shade(plaster,.92),SANDED)
    q.box(l/2,top-.03,-t/2,l+.06,.06,t+.08,green,ALUMINUM)
  })
  // Two manifolds of three fume exhaust fans, joined by a trunk duct.
  for(const [a,b] of [[-7.7,-.9],[6.6,13.4]])box(s,8.3,11.6,20.9,22.95,a,b,'#9da29f')
  for(const [u,v] of stacks){
    s.post(u,22.9,v,1.06,1.3,steel,detail?20:9,1.02,ALUMINUM)
    s.post(u,24.2,v,1.02,1.35,'#c5c8c5',detail?20:9,.98,ALUMINUM)
    if(!detail)continue
    s.post(u,25.55,v,.9,.02,'#2e3436',20)
    for(const y of [24.15,25.5])s.post(u,y,v,1.1,.08,'#d3d5d1',20,1.1,ALUMINUM)
    for(let i=0;i<20;i++){
      // A raised cowl reaches the highest returns on the east side.
      const a=2*Math.PI*i/20,b=2*Math.PI*(i+1)/20,h=(q:number)=>25.6+.5*(1+Math.cos(q))
      s.g.quad(s.at(u+Math.cos(a),25.5,v+Math.sin(a)),s.at(u+Math.cos(a),h(a),v+Math.sin(a)),
        s.at(u+Math.cos(b),h(b),v+Math.sin(b)),s.at(u+Math.cos(b),25.5,v+Math.sin(b)),steel,ALUMINUM)
      const r=.96,x0=u+r*Math.cos(a),z0=v+r*Math.sin(a),x1=u+r*Math.cos(b),z1=v+r*Math.sin(b)
      s.g.quad(s.at(x1,25.5,z1),s.at(x1,h(b),z1),s.at(x0,h(a),z0),s.at(x0,25.5,z0),'#7e8482',ALUMINUM)
    }
  }
  box(s,13.2,15.25,21.7,23.55,-7.25,4.2)
  box(s,15.1,17.05,21.8,23.88,4.4,12.5)
  for(const [a,b,v,q] of [[11.5,13.3,-7.15,-4.95],[11.5,13.3,-4.2,-2.1],[11.5,15.2,7.6,9.42],[11.5,15.2,9.88,12.45]])
    box(s,a,b,21.9,23.05,v,q)
  box(s,17.1,20.7,20.95,22.72,7.3,11.6,'#999e9c')
  box(s,22.1,23.7,20.95,22.55,-4.4,1.02,'#9aa09d')
  for(const u of [22.2,23.55]){
    s.post(u,20.95,1.75,.68,4.3,steel,detail?16:8,.68,ALUMINUM)
    if(detail)s.post(u,25.25,1.75,.6,.03,'#2f3537',16)
  }
  // Round ducts between the trunk and the fans, along the scanned crowns.
  const sides=detail?12:6
  const run=(line:XYZ[],r:number,c=steel)=>{
    line.slice(1).forEach((q,i)=>s.pipe(line[i],q,r,c,sides))
    // A shallow cone closes each end of the run.
    for(const [q,m] of [[line[0],line[1]],[line.at(-1)!,line.at(-2)!]]){
      const l=Math.hypot(q[0]-m[0],q[1]-m[1],q[2]-m[2])
      s.pipe(q,q.map((x,i)=>x+(x-m[i])/l*r*.12) as XYZ,r,c,sides,.002)
    }
  }
  // The first of them has a flat crown and turns from the trunk to a fan.
  elbow(s,12.9,4.7,2.3,3.3,Math.PI,Math.PI*1.5,22.1,23.27,detail?10:4)
  box(s,12.9,13.25,22.1,23.27,1.4,2.4);box(s,9.6,10.6,22.1,23.27,4.7,6.7)
  run([[16.3,23.2,-2.2],[16.3,23.2,4.5]],.5)
  run([[16.2,22.9,-2.45],[18.5,22.9,-2.45]],.76,duct)
  // Cutting the corners of its centre line twice rounds this duct nearby.
  const soften=(line:XYZ[]):XYZ[]=>[line[0],...line.slice(1).flatMap((q,i)=>[.25,.75].map(f=>
    q.map((x,k)=>line[i][k]+(x-line[i][k])*f) as XYZ)),line.at(-1)!]
  const curve:XYZ[]=[[16.3,23.25,.5],[18.2,23.25,.5],[18.95,23.25,.95],[19.15,23.25,1.7],[19.05,23.2,2.9],[18.4,22.75,4],[17.9,22.65,5.2],[17.9,22.6,7.4]]
  run(detail?soften(curve):curve,.45)
  box(s,18.7,20.8,20.95,22.55,-7.75,-6.35,'#9aa09d')
  if(!detail)return
  // Low pipe racks and pads that the scan resolves beside the machines.
  box(s,5.3,6.5,20.95,21.65,-7.4,6.4,'#8b918f')
  box(s,18.7,20.3,20.95,21.45,-4.9,2,'#8b918f');box(s,20.9,22,20.95,21.45,7.5,11.8,'#8b918f')
  box(s,8.5,9.3,20.7,22.1,-11.6,-10.85,'#9aa09d')
  for(const [v,y] of [[-1.35,25.2],[3,25.15]])run([[14.4,y,v],[18.6,y,v]],.28)
  for(const [u,v] of [[14.6,-1.35],[18.4,-1.35],[14.6,3],[17.9,3]])s.pipe([u,21,v],[u,25.2,v],.24,steel,10)
  // Insulated chilled-water loop at the north-east corner.
  const water='#c9ccc8'
  for(const line of [
    [[17.2,21,-6.85],[17.2,22.4,-6.85],[23.25,22.4,-6.85],[23.25,22.45,-4.7]],
    [[19.4,21,-4.65],[19.4,22.5,-4.65],[22.3,22.5,-4.65]],
  ] as XYZ[][])run(line,.16,water)
  for(let v=8;v<11.5;v+=.62)run([[17.2,22.95,v],[20.9,22.55,v]],.12,water)
  for(let v=-6.8;v<4;v+=1.3)s.box(14.22,23.56,v,2.09,.03,.06,'#8d9290',ALUMINUM)
}

function westPlant(s:Section,detail:boolean){
  const {w,n,s:d,top,t:thick}=pit,e=main.w,n0=detail?10:4
  const wall=(u:number,v:number,a:number,l:number)=>{
    const t=s.turn(u,v,a)
    t.block(0,l,service.high-.05,top-.06,-thick,0,plaster,SANDED)
    t.box(l/2,top-.03,-thick/2,l+.04,.06,thick+.08,green,ALUMINUM)
  }
  wall(w,n,Math.PI/2,d-n);wall(e,n,Math.PI,e-w);wall(w,d,0,e-w)
  // Corrugated air handler with two curved ducts into the building.
  box(s,-38.7,-35.4,16.5,19.2,-3.2,8.9,'#a5a9a4')
  elbow(s,-34.5,-3.2,1.25,4.15,Math.PI,Math.PI*1.5,16.7,18.7,n0)
  elbow(s,-34.3,8.9,1,4.2,Math.PI,Math.PI/2,16.7,18.66,n0)
  box(s,-34.5,e,16.7,18.62,-7.35,-4.75);box(s,-34.3,e,16.7,18.6,9.9,13.1)
  if(detail)for(let v=-3;v<8.8;v+=.32)s.box(-37.05,19.21,v,3.3,.035,.1,'#b6b9b4',ALUMINUM)
}

export function mainRoof(s:Section,e:Section,detail:boolean){
  const M=main,S=service
  const left=(v:number)=>v<M.niche+.001?M.nw:v<M.sniche-.001?M.w:M.sw
  for(const [a,b] of [[M.n+tuck,M.niche+tuck],[M.niche+tuck,M.sniche-tuck],[M.sniche-tuck,M.s-tuck]])
    membrane(s,a,b,()=>left((a+b)/2)+tuck,()=>M.e,mainFall)
  // The two fields meet along the end of the laboratory wing.
  const seamU=(v:number)=>22.918+.25641*v,E=east,edge=()=>E.e-tuck
  membrane(e,E.n+tuck,E.slot+tuck,()=>E.w+tuck,edge,eastFall)
  membrane(e,E.slot+tuck,E.back-tuck,seamU,edge,eastFall)
  membrane(e,E.back-tuck,E.s-tuck,()=>E.flank+tuck,edge,eastFall)
  for(const v of mainRows)solar(s,-16.6,-2.55,v,roofY(v),detail)
  for(const [i,v] of eastRows.entries())solar(e,longRow(i)?31.15:34.95,41.9,v,eastY(v),detail)
  plant(s,detail)
  // Stair and elevator overruns.
  for(const k of stairs){
    const loop:P[]=[[k.a,k.v],[k.b,k.v],[k.b,k.d],[k.a,k.d]]
    s.edges(loop,(q,_i,l)=>{
      panels(q,l,S.high-.1,k.rim-.06,[],detail,0,[18.6,21.1],concrete)
      q.turn(l,-.26,Math.PI).face(.26,l-.26,k.roof-.05,k.rim-.06,0,shade(concrete,.9),SANDED)
      q.box(l/2,k.rim-.03,-.13,l+.05,.06,.34,green,ALUMINUM)
    })
    s.lid(k.a+.2,k.b-.2,k.v+.2,k.d-.2,k.roof,skin,MEMBRANE)
  }
  // Low service roofs with their concrete upstands.
  const n=S.n+tuck,d=S.s-tuck
  s.lid(S.w+tuck,S.step+.02,n,d,S.low,skin,MEMBRANE)
  s.lid(S.notchU+tuck,S.e-tuck,n,d,S.high,skin,MEMBRANE)
  s.lid(S.step+tuck,S.notchU+tuck,n,S.notch[0]-tuck,S.high,skin,MEMBRANE)
  s.lid(S.step+tuck,S.notchU+tuck,S.notch[1]+tuck,d,S.high,skin,MEMBRANE)
  s.lid(S.step,S.notchU,S.notch[0],S.notch[1],S.low+.02,skin,MEMBRANE)
  westPlant(s,detail)
  if(!detail)return
  box(s,-24.5,-23.4,20.95,21.6,.3,1.9,'#9aa09d');box(s,-24.3,-23.6,20.95,21.75,2.4,4.6,'#a5aaa6')
  s.box(-26.9,21.1,8.7,.9,.3,1.1,'#c6c7bf')
  for(const [u,v,w,d] of [[-49.2,-12.6,1.3,.9],[-48.9,-7.4,.8,.8],[-46.6,8.1,1.5,1.4],[-43.6,8,.8,.9],[-46.2,12.6,.8,.8]])
    s.box(u,S.low+.25,v,w,.5,d,'#aeb1ab',ALUMINUM)
  for(let v=-14;v<21;v+=4.4)for(const u of [-30.4,-20.2,.4,27.8])s.post(u,roofY(v),v*.94+1.1,.06,.42,'#8d8f8a',7)
}

export function hallRoof(s:Section,detail:boolean){
  const H=hall,L=louvres
  membrane(s,H.front+tuck,H.n+tuck,()=>H.a+tuck,()=>H.b-tuck,hallFall)
  membrane(s,H.n+tuck,H.jogV-tuck,()=>H.w+tuck,()=>H.e-tuck,hallFall)
  membrane(s,H.jogV-tuck,east.n,()=>H.jog+tuck,()=>H.e-tuck,hallFall)
  // A louvred storey hides the equipment well on three sides.
  const p=s.at,g=s.g,floor=12.2
  const sides:[P,P,P,P][]=[
    [[L.w,L.s],[L.w,L.n],[L.w-L.out,L.s],[L.w-L.out,L.n-.95]],
    [[L.w,L.n],[L.e,L.n],[L.w-L.out,L.n-.95],[L.e+L.out+.2,L.n-.95]],
    [[L.e,L.n],[L.e,L.s],[L.e+L.out+.2,L.n-.95],[L.e+L.out+.2,L.s]],
  ]
  for(const [b,a,d,c] of sides){
    const w=Math.hypot(b[0]-a[0],b[1]-a[1]),t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
    g.quad(p(a[0],L.eave,a[1]),p(c[0],L.edge,c[1]),p(d[0],L.edge,d[1]),p(b[0],L.eave,b[1]),green,ALUMINUM)
    g.quad(p(b[0],14.95,b[1]),p(d[0],L.edge-.2,d[1]),p(c[0],L.edge-.2,c[1]),p(a[0],14.95,a[1]),'#22493f',ALUMINUM)
    s.turn(c[0],c[1],Math.atan2(d[1]-c[1],d[0]-c[0])).face(0,Math.hypot(d[0]-c[0],d[1]-c[1]),L.edge-.2,L.edge,0,green,ALUMINUM)
    t.block(0,w,14.94,L.top-.06,-.2,0,plaster,SANDED)
    t.box(w/2,L.top-.03,-.1,w+.04,.06,.28,green,ALUMINUM)
    const bays=Math.max(2,Math.round(w/1.9))
    for(let i=0;i<=bays;i++)t.box(Math.min(w-.07,Math.max(.07,w*i/bays)),(floor+14.95)/2,-.1,.14,14.95-floor,.16,green,ALUMINUM)
    const n=detail?15:5
    for(let i=0;i<n;i++)t.box(w/2,12.62+(i+.5)*2.3/n,-.06,w-.1,detail?.055:.2,.12,'#b98a60',SANDED)
  }
  // Large air handler and its ducts inside the well.
  box(s,26.9,36.9,12.4,15.7,-34.4,-30.7,'#a5a9a4')
  box(s,26.7,28.5,12.9,15.2,-30.7,-28.2)
  elbow(s,30.6,-28.2,2.1,3.9,Math.PI,Math.PI/2,12.9,15.2,detail?8:3)
  box(s,30.6,35.3,12.9,14.15,-26.4,-24.95)
  box(s,36,37.4,12.9,14.4,-30.7,-26.8)
  if(detail)for(let u=27.1;u<36.8;u+=.34)s.box(u,15.715,-32.55,.1,.035,3.7,'#b6b9b4',ALUMINUM)
  for(const [u,v] of [[25.4,-33.3],[25.4,-31.9]])box(s,u-.4,u+.7,12.3,14.15,v-.4,v+.3,'#999e9b')
}

// Coping over the concrete perimeter of the low roofs.
export function lowRim(s:Section,w:number,roof:number,top:number,detail:boolean){
  parapet(s,w,roof-.06,top,detail,concrete,.26)
}
export function lamp(s:Section,u:number,y:number,v:number){
  // Four-sided shade with its square base parallel to the wall.
  const r=.26,h=.36,p=s.at,peak=p(u,y+h,v)
  const base:XYZ[]=[[-r,0,-r],[r,0,-r],[r,0,r],[-r,0,r]].map(([a,,b])=>p(u+a,y,v+b))
  for(let i=0;i<4;i++)s.g.tri(peak,base[(i+1)%4],base[i],mint,ALUMINUM)
  s.box(u,y-.012,v,2*r,.024,2*r,'#ffeccc',LIGHT)
  s.box(u,y+.17,v-.16,.1,.2,.1,green,WALL)
}
