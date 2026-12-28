import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LOUVER,MEMBRANE,SANDED,STANDING_SEAM,shade,type Batch,type XYZ} from './mesh'
import {arcCentre,arcR,barEast,barRoof,barValley,barWest,columnLines,coping,court,eastBlock,eastDeck,glassEnd,
  mullion,north,notchBack,notchWest,pergola,plant,roof,southWall,wingCourt,wingValley,wingWest,
  type MeragePoint as P} from './merageOnePlan'
import {facadeRun,mergePalette as c,metalDoor,plate} from './merageOneKit'
import {eaveInner} from './merageOneWall'
import {glassGuard} from './merageOneCourt'

// Drainage falls are measured from several thousand roof returns.
const valley=28.5
function quadUp(s:Section,a:P,b:P,d:P,e:P,ya:number,yb:number,tint:string,far=ya){
  // a-b is the high side and d-e the low side, in the same direction.
  const p=s.at,turn=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
  const q=[p(a[0],ya,a[1]),p(b[0],far,b[1]),p(e[0],yb,e[1]),p(d[0],yb,d[1])] as [XYZ,XYZ,XYZ,XYZ]
  if(turn>0)q.reverse()
  s.g.quad(...q,tint,MEMBRANE,Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(d[0]-a[0],d[1]-a[1]))
}

function membranes(s:Section,detail:boolean){
  const m=c.membrane,x0=wingCourt,k=barValley
  const edgeN=barRoof(north+.4),edgeB=barRoof(notchBack+.05),edgeS=barRoof(court-.3),mid=barRoof(k)
  quadUp(s,[barWest,north+.4],[barEast-.3,north+.4],[barWest,k],[barEast-.3,k],edgeN,mid,m)
  quadUp(s,[wingWest-.6,notchBack+.05],[barWest,notchBack+.05],[wingWest+2,k],[barWest,k],edgeB,mid,m)
  quadUp(s,[x0,court-.25],[barEast-.3,court-.25],[x0,k],[barEast-.3,k],edgeS,mid,m)
  // Wing, in narrow rows between the inside of the eave and the court.
  const rows=detail?26:8,v0=k,v1=29.35
  const left=(v:number)=>eaveInner([arcCentre[0]-Math.sqrt(arcR**2-(v-arcCentre[1])**2),v])[0]
  const right=(v:number)=>Math.min(wingCourt-(v>court-.3?.25:-.01),(16.55-v)/.5011)
  for(let i=0;i<rows;i++){
    const a=v0+(v1-v0)*i/rows,b=v0+(v1-v0)*(i+1)/rows
    const la=left(a),lb=left(b),ra=Math.max(la+.01,right(a)),rb=Math.max(lb+.01,right(b))
    const va=Math.min(ra,Math.max(la,wingValley)),vb=Math.min(rb,Math.max(lb,wingValley))
    quadUp(s,[la-.05,a],[lb-.05,b],[va,a],[vb,b],roof+.015,valley,m)
    // North of the inside corner the slopes of both wings share one edge.
    const y=(v:number)=>v<court?Math.min(roof+.05,barRoof(v)):roof+.05
    if(ra-va>.05)quadUp(s,[ra,a],[rb,b],[va,a],[Math.min(rb,vb),b],y(a),valley,m,y(b))
  }
  quadUp(s,[wingWest+2,k],[wingWest-.4,notchBack+.05],[wingWest+1.6,k],[left(k),k],mid,edgeB,m)
  if(!detail)return
  // Weathered walkway mats trace both valleys and the plant enclosures.
  const mat='#a5a49d',strip=(a:number,b:number,v:number,d:number,y:number)=>s.lid(a,b,v,d,y,mat,MEMBRANE)
  strip(-21.6,14.3,-4.45,-3.55,28.545)
  strip(14.3,18.3,-4.45,-3.55,28.545)
  strip(-22.85,-21.95,13.1,19.9,28.525)
  strip(-29.7,-25.1,2.5,3.35,28.615)
  strip(-24.4,-19.9,19.9,24.1,28.62)
}

function walls(s:Section,detail:boolean){
  // Inner faces of the parapets. Outer faces belong to each elevation.
  const [wing,w]=facadeRun(s,[wingCourt-.02,court],[wingCourt-.02,southWall(wingCourt)-.05])
  wing.block(0,w,28.4,coping,-.0,.26,c.white,SANDED)
  const t=s.turn(barWest,court-.28)
  t.block(-(barWest-wingCourt),barEast-barWest-.3,28.4,coping,0,.26,c.white,SANDED)
  // A pale metal upstand closes the glazed link. A precast beam continues
  // it above the terrace doors.
  const back=s.turn(barWest,notchBack,Math.PI),n=barWest-wingWest-.05,k=barWest-notchWest
  s.block(barWest+.005,barWest+.32,28.3,coping,north+.5,notchBack+.3,c.white,SANDED)
  back.block(0,k,28.18,28.78,-.3,.02,'#b9c1c5',ALUMINUM)
  back.block(k,n,28,28.5,-.3,.04,c.frame,SANDED)
  back.block(k,n,28.5,coping,-.3,-.02,c.frame,SANDED)
  if(detail)back.box(k/2,28.8,-.14,k,.045,.38,'#cdd3d5',ALUMINUM)
}

// Slender louvre roof above the north terrace.
function northTerrace(s:Section,film:Batch|undefined,detail:boolean){
  const [low,top]=pergola.beam,a=wingWest,b=notchWest
  // Terrace floor and glass wall set back from the pergola.
  plate(s,[[a,north+.1],[b,north+.1],[b,notchBack],[a,notchBack]],24.54,'#b0a898',EXPOSED)
  s.block(a,b,low,top,north-.03,north+.5,c.frame,SANDED)
  for(const u of [a,b-.42])s.block(u,u+.42,low,top,north+.5,notchBack+.1,c.frame,SANDED)
  const y=pergola.top
  for(let i=0;i<pergola.slats;i++){
    const u=-29.36+pergola.pitch*i
    if(!detail){s.block(u-.28,u+.28,y-.04,y+.03,north-.32,notchBack,c.louver,ALUMINUM);continue}
    // Shallow wing-shaped blade: three pitched plates rather than a slab.
    const p=s.at,g=s.g,f=north-.36,r=notchBack+.02
    const line=[[-.29,-.045],[-.08,.035],[.12,.04],[.29,-.02]]
    for(let j=1;j<4;j++){
      const [x0,h0]=line[j-1],[x1,h1]=line[j]
      g.quad(p(u+x0,y+h0,f),p(u+x0,y+h0,r),p(u+x1,y+h1,r),p(u+x1,y+h1,f),c.louver,ALUMINUM)
      g.quad(p(u+x1,y+h1-.035,f),p(u+x1,y+h1-.035,r),p(u+x0,y+h0-.035,r),p(u+x0,y+h0-.035,f),shade(c.louver,.93),ALUMINUM)
    }
    for(const x of [-.285,.285])s.box(u+x,y-.05,(f+r)/2,.014,.072,r-f,c.louver,ALUMINUM)
    s.box(u,y-.02,f,.6,.12,.045,c.louver,ALUMINUM)
    for(const v of [north+.24,-9.6])s.box(u,top+.05,v,.07,.12,.16,'#8f9698',ALUMINUM)
  }
  if(detail)for(const v of [-10.6,-9.1])s.box((a+b)/2,low+.36,v,b-a-.8,.16,.1,'#8f9698',ALUMINUM)
  // Set-back glass wall with folding doors, also closing the high notch.
  const t=s.turn(barWest,notchBack,Math.PI),x=(u:number)=>barWest-u
  const lines:[number,number,number,number][]=[[x(b),x(a)-.45,24.52,28],[0,x(b),16.36,20.03],[0,x(b),20.52,23.89],[0,x(b),24.4,28.18]]
  for(const [l,r,lo,hi] of lines){
    const n=Math.round((r-l)/mullion),wide=l>0
    t.face(l,r,lo,hi,-.1,c.pane,GLASS,n)
    if(!detail)continue
    for(let i=0;i<=n;i++)t.box(Math.min(r-.03,Math.max(l+.03,l+(r-l)*i/n)),(lo+hi)/2,-.05,.065,hi-lo,.12,c.trim,ALUMINUM)
    for(const h of [lo+.03,wide?27.1:hi-.75,hi-.03])t.box((l+r)/2,h,-.05,r-l,.07,.12,c.trim,ALUMINUM)
    if(!wide)continue
    // Seven glazed leaves between the middle and west columns.
    for(let i=0;i<7;i++){
      const q=x(-19.95)+i*.965
      for(const d of [.06,.9])t.box(q+d,25.82,-.02,.1,2.44,.08,'#c1c6c6',ALUMINUM)
      for(const h of [24.72,27])t.box(q+.48,h,-.02,.94,.16,.08,'#c1c6c6',ALUMINUM)
    }
  }
  for(const [lo,hi] of [[20.03,20.52],[23.89,24.4]])t.block(0,x(b),lo,hi,-.3,-.04,'#b2babe',ALUMINUM)
  // Clear guards stand between the columns on both exposed sides.
  const g=s.turn(b,north+.34,Math.PI),n=columnLines.slice(0,3).map(u=>b-u).reverse()
  for(let i=1;i<n.length;i++)glassGuard(g,film,[n[i-1]+.42,24.6,0],[n[i]-.42,24.6,0],1.13,1.6)
  const [side,w]=facadeRun(s,[a+.36,north+.8],[a+.36,notchBack-.7])
  glassGuard(side,film,[.05,24.6,0],[w,24.6,0],1.13,1.6)
}

function lowRoofs(s:Section,detail:boolean){
  // Over the second floor in the north recess.
  s.block(notchWest,barWest,16.1,16.38,north+.3,notchBack+.02,c.membrane,MEMBRANE)
  const [a,b,d,e]=eastBlock
  const up=(p:P,q:P):P=>[p[0]+(q[0]-p[0])*.02,p[1]+(q[1]-p[1])*.02]
  plate(s,[a,up(b,a),up(d,e),e,[barEast,court]],eastDeck,c.membrane,MEMBRANE)
  if(detail)for(const [p,q] of [[b,a],[d,b]] as [P,P][]){
    const [t,w]=facadeRun(s,p,q)
    t.face(.02,w-.02,eastDeck,eastDeck+.3,-.51,c.white,SANDED)
    t.turn(w-.02,-.52,Math.PI).face(0,w-.04,eastDeck-.02,eastDeck+.32,0,c.curb,SANDED)
  }
}

type Box={u:P,v:P,top:number}
function unit(s:Section,b:Box,detail:boolean,tint=c.plant){
  const {u:[l,r],v:[a,d],top}=b,base=28.45
  s.block(l,r,base,top-.05,a,d,tint,SANDED)
  s.block(l-.03,r+.03,top-.07,top,a-.03,d+.03,shade(tint,1.06).getStyle(),ALUMINUM)
  if(!detail)return
  s.edges([[l,a],[r,a],[r,d],[l,d]],(t,_i,w)=>{
    const n=Math.round(w/1.18)
    for(let i=1;i<n;i++)t.box(i*w/n,(base+top)/2,.013,.045,top-base-.2,.026,shade(tint,.9),ALUMINUM)
    t.block(.02,w-.02,base,base+.2,0,.04,shade(tint,.72).getStyle(),ALUMINUM)
  })
  const long=r-l>d-a,span=long?r-l:d-a,n=Math.round(span/.92)
  for(let i=1;i<n;i++){
    const q=(long?l:a)+span*i/n
    if(long)s.box(q,top+.025,(a+d)/2,.055,.05,d-a,shade(tint,.95),ALUMINUM)
    else s.box((l+r)/2,top+.025,q,r-l,.05,.055,shade(tint,.95),ALUMINUM)
  }
}

function equipment(s:Section,film:Batch|undefined,detail:boolean){
  const {west,east,annex,westScreen,eastScreen,box}=plant
  unit(s,west,detail)
  unit(s,east,detail)
  unit(s,annex,detail,'#b9bab4')
  // Low insulated roof hatch enclosure.
  s.block(box.u[0],box.u[1],28.4,box.top,box.v[0],box.v[1],'#edece6',SANDED)
  s.block(-23.2,-21.2,28.5,28.86,21.2,22.7,'#dcdbd4',ALUMINUM)
  for(const [x,v] of [[7.7,1.13],[9.66,1.03]])s.block(x-.45,x+.45,28.5,29.12,v-.38,v+.38,'#a9adac',LOUVER)
  // Three-sided corrugated screens around the exposed ductwork.
  const [l,r]=eastScreen.u,[a,d]=eastScreen.v,h=eastScreen.top
  const panel=(p:P,q:P,y:number,top:number,tint:string)=>{
    const [t,w]=facadeRun(s,p,q)
    t.block(0,w,y,top,-.05,0,tint,STANDING_SEAM)
    if(detail){
      for(let x=.23;x<w;x+=.46){
        t.box(x,(y+top)/2,.022,.075,top-y,.045,shade(tint,.97),ALUMINUM)
        t.box(x,(y+top)/2,-.072,.05,top-y,.045,shade(tint,.86),ALUMINUM)
      }
      t.box(w/2,top,-.025,w+.04,.06,.13,shade(tint,1.05),ALUMINUM)
    }
  }
  panel([r,a],[l,a],28.86,h,c.plant)
  panel([l,a],[l,d],28.86,h,c.plant)
  panel([r,d],[r,a],28.86,h,'#dcdbd5')
  const [m,n]=westScreen.u,[v,w]=westScreen.v
  panel([n,w],[n,v],28.9,westScreen.top,c.plant)
  panel([n,v],[m-.2,v],28.9,westScreen.top,c.plant)
  panel([m-.2,w],[n,w],28.9,westScreen.top,c.plant)
  if(!detail)return
  // Supply ducts and pipe racks are visible inside the open tops.
  s.block(1,7.6,29.35,30.12,-8.95,-8.05,'#a7abaa',ALUMINUM)
  for(const x of [2.1,4.4,6.7])s.block(x-.33,x+.33,28.5,30.2,-8.05,-6.95,'#b1b5b3',ALUMINUM)
  for(let i=0;i<4;i++)s.pipe([.2,29+.19*i,-9.25+.1*i],[7.9,29+.19*i,-9.25+.1*i],.045,'#c0c1bb',7)
  s.block(-23.3,-21.2,29.4,30.1,8.9,9.8,'#a7abaa',ALUMINUM)
  for(let i=0;i<4;i++)s.pipe([-21.3-.16*i,29.1+.12*i,8.6],[-21.3-.16*i,29.1+.12*i,12.5],.045,'#c0c1bb',7)
  // Service doors, intakes and controls on the wing's packaged unit.
  const face=s.turn(west.u[0],west.v[0],Math.PI/2)
  for(const x of [2.35,4.65,7.5]){
    // Doors read from the west plaza photograph.
    metalDoor(face,x-.42,x+.42,28.72,30.92,.02,shade(c.plant,.96).getStyle())
    face.box(x+.62,30.2,.09,.22,.34,.16,'#c6b48e',ALUMINUM)
  }
  const cap=s.turn(west.u[1],west.v[0],Math.PI),wide=west.u[1]-west.u[0]
  cap.block(.35,wide-.35,28.9,31.5,.01,.1,'#99814f',LOUVER)
  for(let y=29.05;y<31.4;y+=.24)cap.box(wide/2,y,.14,wide-.75,.045,.12,shade(c.plant,.92),ALUMINUM)
  const intake=s.turn(east.u[1],east.v[0],Math.PI)
  for(const x of [1.4,4.2,7])for(let y=29.2;y<31.6;y+=.3)intake.box(x,y,.06,1.9,.05,.1,shade(c.plant,.88),ALUMINUM)
  // Small vents confirmed in the 2024 and 2026 aerials.
  for(const [u,q] of [[-27,-5.8],[-14.6,-5.7],[-4.3,.7],[13.8,1.9],[21.6,-1.3],[27.4,-7.2],[33.1,-2.6],[36.8,1.4],[-19.6,2.1],[-26.1,16.9]]){
    s.post(u,28.45,q,.055,.52,'#b9bab5',9,.055,ALUMINUM)
    s.post(u,28.94,q,.095,.07,'#cfd0cb',10,.07,ALUMINUM)
  }
  if(film)for(let i=0;i<3;i++)s.box(glassEnd-7-8*i,28.63,-3.98,.36,.035,.36,'#6d6f6b',ALUMINUM)
}

export function merageOneRoof(s:Section,film:Batch|undefined,detail:boolean){
  membranes(s,detail)
  walls(s,detail)
  northTerrace(s,film,detail)
  lowRoofs(s,detail)
  equipment(s,film,detail)
}
