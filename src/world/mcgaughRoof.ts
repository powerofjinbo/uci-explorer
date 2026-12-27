import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDSTONE,SOLAR,shade,type Tint,type XYZ} from './mesh'
import {barFace,beams,eastBar,fanBays,flues,gravel,nw,nwRoof,pale,plenums,se,seRoof,shadow,slotNorth,
  slotRoof,slotSouth,solar,solarHigh,solarLow,stadium,steel,stone,tan,well,westBar} from './mcgaughPlan'
import {outlineAt,type XY} from './surveySites'

const inside=.3
function membrane(s:Section,points:XY[],y:number,c:Tint){
  s.g.cap(outlineAt(s.grid,points),[],y,c,MEMBRANE)
}
// A rolled sheet-metal intake plenum, open only through its fan ducts.
function plenum(s:Section,p:typeof plenums[number],detail:boolean){
  const f=s.turn(p.u,p.v,p.angle),half=p.length/2,r=1.05,at=f.at
  const base=p.y+.12,spring=p.top-r,c='#c9cbd0'
  const parts=detail?6:1,n=detail?6:3
  for(let i=0;i<parts;i++){
    const a=-half+p.length*i/parts,b=-half+p.length*(i+1)/parts
    f.face(a,b,base,spring,0,shade(c,.98+.03*(i%2)),ALUMINUM,-1,-1)
    f.lid(a,b,-p.depth,-r,p.top,shade(c,.98+.03*(i%2)),ALUMINUM)
    for(let j=0;j<n;j++){
      const [u,v]=[j,j+1].map(k=>{
        const t=k*Math.PI/2/n
        return {d:-r+r*Math.cos(t),y:spring+r*Math.sin(t),
          n:[-f.grid.s*Math.cos(t),Math.sin(t),f.grid.c*Math.cos(t)] as XYZ}
      })
      f.g.smoothPanel([at(b,u.y,u.d),at(b,v.y,v.d),at(a,v.y,v.d),at(a,u.y,u.d)],
        [u.n,v.n,v.n,u.n],shade(c,.98+.03*(i%2)),ALUMINUM,0,0,1,1)
    }
  }
  const rear=f.turn(0,-p.depth,Math.PI)
  rear.face(-half,half,base,p.top,0,shade(c,.94),ALUMINUM)
  for(const side of [-1,1]){
    const e=f.turn(side*half,0,-side*Math.PI/2),x=(d:number)=>-side*d
    const steps=[0,.05,.14,.3,.55,r,p.depth]
    for(let i=0;i+1<steps.length;i++){
      const h=(d:number)=>d>=r?p.top:spring+Math.sqrt(r*r-(r-d)**2)
      const [a,b]=side>0?[steps[i],steps[i+1]]:[steps[i+1],steps[i]]
      e.g.quad(e.at(x(-b),base,0),e.at(x(-b),h(b),0),e.at(x(-a),h(a),0),e.at(x(-a),base,0),c,ALUMINUM)
    }
  }
  f.block(-half-.05,half+.05,p.y,base,-p.depth-.05,.05,'#8f918f')
}
// Scroll housings have flat cheeks with a round intake on one side.
function scroll(s:Section,u:number,v:number,y:number,r:number,w:number,c:Tint,detail:boolean){
  const p=s.at,n=detail?14:8
  const at=(i:number,side:number,k=1):XYZ=>{
    const a=i*Math.PI*2/n
    return p(u+k*r*Math.cos(a),y+k*r*Math.sin(a),v+side*w/2)
  }
  const middle=(side:number,o=0)=>p(u,y,v+side*(w/2+o))
  for(let i=0;i<n;i++){
    s.g.quad(at(i,1),at(i,-1),at(i+1,-1),at(i+1,1),c)
    s.g.tri(middle(1),at(i,1),at(i+1,1),c)
    s.g.tri(middle(-1),at(i+1,-1),at(i,-1),c)
    if(detail)s.g.tri(middle(1,.015),at(i,1.03,.52),at(i+1,1.03,.52),shadow)
  }
  s.block(u-r*.72,u+r*.72,y-r-.16,y-r*.55,v-w*.55,v+w*.55,'#6d6f6d')
}
function rooftopFans(s:Section,detail:boolean){
  // Coral-coated scroll fans on the south-east wing feed three flues.
  for(const [v,top] of [[7.35,34.35],[11.45,34.45],[15.55,34.4]]){
    const r=(top-se.roof-.16)/2
    scroll(s,44.55,v,se.roof+.16+r,r,1.35,'#bf8a78',detail)
    s.block(45.1,46.62,33.05,34.1,v-.62,v+.62,'#c6a599')
    s.post(45,top-.25,v-.95,.42,39.5-top+.25,'#c3c5c8',detail?12:8,.42,ALUMINUM)
    if(detail)s.box(43.15,se.roof+.42,v,.72,.72,.8,'#99a0a3')
  }
  for(const [v,top] of [[-24,29.72],[-16.7,29.66]]){
    const r=(top-nw.roof-.16)/2
    scroll(s,-36.75,v,nw.roof+.16+r,r,1.35,'#cfcfcb',detail)
    s.block(-39.12,-37.2,28.3,29.28,v-.6,v+.6,'#bcbfc1')
    s.block(-36.25,-35.18,28.35,30.02,v-.53,v+.53,'#a2705c')
    s.block(-36.29,-35.14,30.02,30.62,v-.57,v+.57,'#c2c4c4',ALUMINUM)
  }
}
function photovoltaics(s:Section,detail:boolean){
  const p=s.at
  for(const {v,d,spans} of solar)for(const [a,b] of spans){
    const n=Math.round((b-a)/1.02)
    s.g.quad(p(a,solarHigh,v),p(a,solarLow,v+d),p(b,solarLow,v+d),p(b,solarHigh,v),'#16253d',SOLAR,n,2)
    s.g.quad(p(b,solarHigh-.04,v),p(b,solarLow-.04,v+d),p(a,solarLow-.04,v+d),p(a,solarHigh-.04,v),'#77797a')
    if(!detail)continue
    s.pipe([a,solarHigh-.05,v+.03],[b,solarHigh-.05,v+.03],.032,'#a9adaf',4)
    s.pipe([a,solarLow-.05,v+d-.03],[b,solarLow-.05,v+d-.03],.032,'#a9adaf',4)
    const count=Math.max(2,Math.round((b-a)/3.2)+1)
    for(let i=0;i<count;i++){
      const u=a+.35+(b-a-.7)*i/(count-1)
      s.block(u-.07,u+.07,se.roof,solarHigh-.06,v+.02,v+.14,'#8d9192')
      s.block(u-.12,u+.12,se.roof,se.roof+.19,v-.1,v+d+.05,'#9b978f')
    }
  }
}
// The fan court lies well below the parapet of the east bar. Five banded
// flues rise out of it, and an antenna stands on the solid south end.
function plantWell(s:Section,detail:boolean){
  const {u,r}=eastBar,a=u-r+inside,b=u+r-inside
  const inner=stadium(eastBar,r-inside)
  const north:XY[]=[...inner.filter(q=>q[1]<-34.4),[a,well.step],[b,well.step]]
  membrane(s,north,well.low,'#8b8782')
  s.lid(a,b,well.step,well.south,well.floor,'#9b9891',MEMBRANE)
  const south:XY[]=[...inner.filter(q=>q[1]>21.9),[b,well.south],[a,well.south]]
  membrane(s,south,eastBar.roof,gravel)
  s.turn(b,well.step,Math.PI).face(0,b-a,well.low,well.floor,0,'#b6b0a8',SANDSTONE)
  s.turn(b,well.south,Math.PI).face(0,b-a,well.floor,eastBar.roof,0,'#b6b0a8',SANDSTONE)
  for(const v of beams)s.box(u,37.12,v,b-a+.1,.32,.26,shade(stone,.92),SANDSTONE)
  for(const [v,d] of fanBays){
    const mid=(v+d)/2,w=1.62
    s.block(u-.35,u-.35+w,well.floor,36.42,mid-(d-v)*.37,mid+(d-v)*.37,'#a9aba7',detail?LOUVER:0)
    if(detail)for(const e of [-1,1]){
      s.post(u+.46,36.42,mid+e*(d-v)*.18,.61,.32,'#92968f',12)
      s.post(u+.46,36.75,mid+e*(d-v)*.18,.54,.02,'#33393a',12)
    }
  }
  for(const [v,top] of flues){
    s.post(-8,well.floor,v,.47,top-well.floor,'#c3c5c9',detail?16:8,.47,ALUMINUM)
    if(!detail)continue
    s.post(-8,top-.06,v,.495,.08,'#8b8d90',16)
    s.post(-8,top+.025,v,.4,.012,'#23282a',12)
    for(const h of [37.7,39])s.post(-8,h,v,.482,.05,'#999ca0',16)
  }
  // A light triangulated mast carries the antenna above the solid roof.
  for(const [du,dv] of [[0,.14],[.12,-.07],[-.12,-.07]])
    s.pipe([u+.4+du,37.15,16.3+dv],[u+.4+du*.7,41.2,16.3+dv*.7],.02,'#a3a49f',4)
  s.pipe([u+.4,41.1,16.3],[u+.4,41.72,16.3],.022,'#d6d6cf',4)
  s.pipe([u-.7,37.12,7.7],[u-.7,39.4,7.7],.026,'#c8c9c4',4)
  if(!detail)return
  for(let i=0;i<8;i++){
    const y=37.4+i*.5,q=[[0,.14],[.12,-.07],[-.12,-.07]],h=q[i%3],k=q[(i+1)%3]
    s.pipe([u+.4+h[0],y,16.3+h[1]],[u+.4+k[0],y+.4,16.3+k[1]],.012,'#a3a49f',4)
  }
}
function fittings(s:Section){
  const west=barFace(westBar,-1),upper=barFace(eastBar,-1)
  // Service openings in the blank upper walls.
  const w=s.turn(west,westBar.n,Math.PI/2),x=(v:number)=>v-westBar.n
  w.block(x(-23.06),x(-22.04),nw.roof,30.32,-.03,.045,'#d8cfc4',ALUMINUM)
  w.face(x(-22.98),x(-22.12),nw.roof+.4,30.24,.055,'#a5683f')
  w.box(x(-24.55),30.7,.14,.34,.2,.28,'#d0d1cc')
  const e=s.turn(upper,eastBar.n,Math.PI/2),z=(v:number)=>v-eastBar.n
  e.block(z(16.5),z(17.4),33.9,34.85,-.02,.05,'#e6ded2',ALUMINUM)
  e.face(z(16.6),z(17.3),34,34.75,.06,'#cbaa8b')
  e.pipe([z(24.1),34.6,-.1],[z(24.25),34.45,.42],.075,shadow,8)
  e.pipe([z(24.25),34.45,.42],[z(24.38),33.95,.62],.075,shadow,8)
  // Narrow open movement joints, displaced from each other in plan.
  w.box(x(-3.65),(nw.roof+westBar.cap)/2,.006,.045,westBar.cap-nw.roof,.012,shadow)
  e.box(z(-3.7),(slotRoof+eastBar.cap)/2,.006,.045,eastBar.cap-slotRoof,.012,shadow)
  // Four green domes light the north and south lobbies.
  const mid=(barFace(westBar,1)+upper)/2
  for(const v of [-28.3,-26.3,19,21]){
    s.post(mid,slotRoof,v,.74,.2,'#c8c9c3',16)
    s.post(mid,slotRoof+.2,v,.7,.17,'#6ba58d',16,.42,ALUMINUM)
  }
  for(const v of [-21.8,-19])s.box(mid,slotRoof+.36,v,.8,.72,.9,'#e2e1da')
  for(const v of [-6,-2])s.post(mid-.1,slotRoof,v,.33,.42,'#e9e8e1',10,.19)
  for(const v of [-23.5,-18])s.box(-16.15,westBar.roof+.22,v,.86,.44,.98,'#c79c8d')
  s.box(westBar.u,westBar.roof+.13,-4.1,2*westBar.r-.7,.26,.3,shade(stone,.95),SANDSTONE)
  // Window-washing davits reach diagonally over the curbs.
  const rail=(a:number,b:number,c:number,d:number,y:number)=>{
    s.run(a,b,c,d,y+.62,.15,.19,'#9a9ea2',ALUMINUM)
    for(const t of [.06,.5,.94])s.post(a+(c-a)*t,y,b+(d-b)*t,.07,.55,'#84898c',6)
  }
  for(const [a,b,c,d] of [[-41.1,-28.6,-31.7,-31],[-41.2,-14.4,-34,-12.2],[-18.7,-34.7,-19.3,-32.7],[-22,-9.4,-21.3,-7]])
    rail(a,b,c,d,nw.roof)
  for(const [a,b,c,d] of [[48.8,4.7,41.2,2.3],[48.8,18.6,40.4,20.9],[-6.6,25.1,-4.1,23.4],[15.9,-2.2,16,.2]])
    rail(a,b,c,d,se.roof)
  // Inverters, access hatches and vents on their own surveyed curbs.
  for(const [a,b,c,d,h,tint] of [[12.4,.2,14.5,.9,1.4,'#d8dad6'],[-.3,14.9,1.7,15.6,1.35,'#d8dad6'],
    [-5.4,7.6,-4.4,8.6,1.55,pale],[-5.4,9.7,-4.4,10.4,1.55,pale],[23.9,11.5,25.1,12.6,.42,tan],
    [23.9,13.5,25.1,14.6,.42,tan]] as const){
    s.block(a,c,se.roof,se.roof+h,b,d,tint)
    if(h>1)s.box((a+c)/2,se.roof+h*.55,d+.012,(c-a)*.8,h*.55,.024,'#8f9698',LOUVER)
  }
  s.post(39.8,se.roof,12.7,.21,.7,steel,10,.26)
  s.post(-2.3,se.roof,2.4,.07,.8,steel,6)
  s.post(-2.3,se.roof+.8,2.4,.12,.22,'#e5e5df',12,.46)
  s.box(-28,nw.roof+.31,-19,.7,.62,.8,pale)
  s.post(-37.4,nw.roof,-21.5,.38,.44,'#e5e4dd',12,.2)
}
export function roofs(s:Section,detail:boolean){
  membrane(s,nwRoof,nw.roof,gravel)
  membrane(s,seRoof,se.roof,gravel)
  membrane(s,stadium(westBar,westBar.r-.3),westBar.roof,gravel)
  s.lid(barFace(westBar,1)-.05,barFace(eastBar,-1)+.05,slotNorth,slotSouth,slotRoof,'#a9a39c',MEMBRANE)
  plantWell(s,detail)
  for(const p of plenums)plenum(s,p,detail)
  rooftopFans(s,detail)
  photovoltaics(s,detail)
  if(detail)fittings(s)
}
