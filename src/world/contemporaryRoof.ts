import type {Section} from './construction'
import {outlineAt} from './surveySites'
import {ALUMINUM,BOND,LIGHT,LOUVER,MEMBRANE,POLISHED,SANDED,STANDING_SEAM,WALL} from './mesh'
import {block,canopyRoof as c,eave,roof,soffit,tower,well,type P} from './contemporaryPlan'
import {black,brick,cream,Elevation,silver,steel,under} from './contemporaryWall'

// The white upper roof tapers to a thin metal edge on its open sides.
const zinc='#c8ced4',membrane='#e9e8e4',plant='#b9b8b1',duct='#c5c4bd'
export const rim:P[]=[[c.u,c.v],[c.back,c.v],[c.back,block.v],[c.step,block.v],[c.step,c.garden],[-1,c.garden],[-1,tower.d]]
const flat:P[]=[[c.u+1.2,c.v+1.2],[c.back-1.2,c.v+1.2],[c.back-1.2,block.v],[c.step-1.2,block.v],[c.step-1.2,c.garden-1.2],
  [.2,c.garden-1.2],[.2,tower.d]]

function mainRoof(s:Section,detail:boolean){
  const p=s.at,g=s.g
  const back:P[]=[[tower.end,tower.d],[tower.end,8.15],[tower.wall,8.15],[tower.wall,tower.v],[tower.u,tower.v],[tower.u,c.end]]
  g.cap(outlineAt(s.grid,[...flat,...back,[c.u+1.2,c.end]]),[],roof,membrane,MEMBRANE)
  const edge=(a:P,b:P,x:P,y:P)=>{
    g.quad(p(x[0],roof,x[1]),p(a[0],eave,a[1]),p(b[0],eave,b[1]),p(y[0],roof,y[1]),membrane,MEMBRANE)
    // Metal fascia with a drip below and a slightly proud top bead.
    g.quad(p(b[0],soffit,b[1]),p(b[0],eave,b[1]),p(a[0],eave,a[1]),p(a[0],soffit,a[1]),zinc,ALUMINUM)
  }
  // Plan order runs anticlockwise when it is seen from above.
  for(let i=1;i<rim.length;i++)edge(rim[i],rim[i-1],flat[i],flat[i-1])
  edge(rim[0],[c.u,c.end],flat[0],[c.u+1.2,c.end])
  g.quad(p(tower.u,soffit,c.end),p(tower.u,roof,c.end),p(c.u+1.2,roof,c.end),p(c.u+1.2,soffit,c.end),zinc,ALUMINUM)
  g.quad(p(c.u+1.2,soffit,c.end),p(c.u+1.2,roof,c.end),p(c.u,eave,c.end),p(c.u,soffit,c.end),zinc,ALUMINUM)
  // The soffit closes the open terrace and all of the overhangs.
  under(s,c.u,c.back,c.v,block.v,soffit,'#cfc8bc',SANDED)
  under(s,c.u,c.step,block.v,c.end,soffit,'#cfc8bc',SANDED)
  under(s,-1,c.step,c.end,c.garden,soffit,'#cfc8bc',SANDED)
  if(!detail)return
  const seam='#8d877c'
  for(let k=-1;k<7;k++){
    const v=-1.21-2.57*k
    if(v<c.v+.2||v>c.end-.1)continue
    s.block(c.u+.05,-19.35,soffit-.006,soffit-.001,v-.008,v+.008,seam)
    for(const u of [-22.7,-20.4])s.box(u,soffit-.012,v-1.285,.17,.02,.17,'#fff1d6',LIGHT)
  }
  s.block(-21.36,-21.344,soffit-.006,soffit-.001,c.v+.05,c.end-.05,seam)
  for(let u=-17;u<c.back;u+=2.86)s.block(u-.008,u+.008,soffit-.006,soffit-.001,c.v+.03,-17.53,seam)
}

export const rooflights={u:[-13.25,-6.35,.83],v:[-15.7,-9.25,-2.9],w:1.05,d:2.1,top:17.99}
function skylights(s:Section,detail:boolean){
  const {u:us,v:vs,w,d,top}=rooflights
  for(const u of us)for(const v of vs){
    s.block(u-w/2,u+w/2,roof-.02,top-.1,v-d/2,v+d/2,'#d5d4ce',ALUMINUM)
    // Each curb carries a shallow glazed cap falling to one end.
    const p=s.at,a=u-w/2-.03,b=u+w/2+.03,l=v-d/2-.03,r=v+d/2+.03
    s.g.quad(p(a,top+.02,l),p(a,top-.05,r),p(b,top-.05,r),p(b,top+.02,l),'#93a7ac',POLISHED)
    s.block(a,b,top-.12,top-.05,l,r,silver,ALUMINUM)
    if(detail)for(const q of [a+.02,b-.02])s.pipe([q,top+.03,l],[q,top-.04,r],.025,silver,4)
  }
}

// Mechanical court between the brick tower and its open sheet-metal roof.
export const shelter={u:-14.4,end:-1.28,v:2.4,d:7.7,top:20.14}
// Broad ledges surround the court just below its brick rim.
export const court={u:-17.55,v:2.35,d:8.15,ledge:20.12,rim:20.45,gap:[-11.4,-3.9]}
function roofCourt(s:Section,detail:boolean){
  const {u,end,v,d,top}=shelter,{ledge,rim:high,gap}=court,lining='#b9b2a5',cap='#d8d7d1'
  s.block(u,end,top-.16,top-.03,v,d,'#a89d87',ALUMINUM)
  s.lid(u,end,v,d,top,'#c6b894',STANDING_SEAM)
  for(const q of [v-.05,d+.02])s.block(u,end,top-.2,top+.02,q-.05,q+.05,'#a79b82',ALUMINUM)
  s.lid(tower.wall,court.u,court.v,court.d,ledge,cap,MEMBRANE)
  new Elevation(s,'south',court.u).face(court.v,court.d,roof,ledge,lining,SANDED)
  // The side towards the entrance opens between two brick screens.
  for(const [a,b] of [[tower.wall,gap[0]],[gap[1],tower.end]]){
    const out=new Elevation(s,'walk',tower.v),r=tower.v+.3
    out.face(a,b,roof,high,brick,BOND)
    s.lid(a,b,tower.v,r,high,cap)
    new Elevation(s,'garden',r).face(a,b,ledge,high,cap)
    s.lid(a,b,r,court.v,ledge,cap,MEMBRANE)
    new Elevation(s,'garden',court.v).face(a,b,roof,ledge,lining,SANDED)
  }
  for(const q of gap){
    const e=new Elevation(s,q<-5?'south':'entry',q)
    e.face(tower.v,tower.v+.3,roof,high,brick,BOND)
    e.face(tower.v+.3,court.v,roof,ledge,brick,BOND)
  }
  new Elevation(s,'south',tower.end).face(tower.v,tower.d,roof,high,brick,BOND)
  new Elevation(s,'entry',tower.end-.3).face(tower.v+.3,court.d,roof,high,lining,SANDED)
  s.lid(tower.end-.3,tower.end,tower.v+.3,court.d,high,cap)
  if(!detail)return
  for(const q of [u+.3,-10,-5.6,end-.3])for(const w of [v+.1,d-.1])s.box(q,(roof+top-.2)/2,w,.13,top-.2-roof,.13,steel,ALUMINUM)
  // More air handlers stand in the open bays below the sheet roof.
  s.block(-13.4,-8.6,roof+.15,19.3,3.4,6.6,plant,ALUMINUM)
  s.block(-7.8,-3,roof+.15,19.1,3.4,6.6,plant,ALUMINUM)
  for(let q=-13;q<-3.4;q+=1.6)s.block(q-.012,q+.012,roof+.2,19.05,3.38,3.4,'#8e8d86')
}

type Unit=[u:number,end:number,v:number,d:number,low:number,top:number]
export const units:Record<string,Unit>={
  exhaust:[-17.2,-15,-1.2,.05,roof+.16,19.2],
  vent:[-15.3,-14.25,-1.85,-1.25,roof+.12,18.55],
  plenum:[-15.5,-14.65,4.4,4.95,roof+.15,19],
  intake:[-17.2,-15.1,.1,.7,roof+.1,17.86],
  run:[-14.75,-11.9,-1.2,1.2,17.72,18.25],
  handler:[-17.1,-14.65,2.45,4.35,roof+.15,19.2],
  spine:[-4.7,-3.5,-2.3,2.25,17.8,18.5],
  chiller:[-.75,.5,2,4.25,roof+.18,19.3],
  condenser:[-.75,1.25,4.3,6.55,roof+.18,18.98],
  long:[9,12.3,1.4,10.4,14,15.15],
  neck:[9.7,12,10.45,11.9,14,15.12],
  low:[9.4,12.3,-1.15,1.3,13.95,14.8],
  elbow:[9.9,12.2,-1.68,-1.18,14,15.4],
  branch:[7.6,9.35,-1.1,.05,14.1,15.25],
  tank:[7,8.2,6,8.8,well.floor+.12,16.32],
  riser:[7.05,8.3,9.2,13.2,13.95,15.05],
  cross:[11.4,14.9,12.05,13.75,13.95,15.3],
  box:[12.4,13.7,10.45,11.95,well.floor+.1,14.9],
}
const ducts=['run','spine','long','neck','low','elbow','branch','riser','cross']
function equipment(s:Section,detail:boolean){
  for(const [name,[u,end,v,d,low,top]] of Object.entries(units)){
    const sheet=ducts.includes(name)
    s.block(u,end,low,top,v,d,sheet?duct:plant,sheet?ALUMINUM:detail?LOUVER:WALL)
    if(!detail)continue
    const deck=u>6?well.floor:roof
    // Sleepers and pipe stands keep every unit clear of the membrane.
    for(const a of [u+.18,end-.18])for(const b of [v+.2,d-.2])s.block(a-.06,a+.06,deck,low,b-.06,b+.06,steel,ALUMINUM)
    if(sheet){
      const along=d-v>end-u,n=Math.max(1,Math.round((along?d-v:end-u)/1.22))
      for(let i=0;i<=n;i++){
        const q=(along?v:u)+(along?d-v:end-u)*i/n
        if(along)s.block(u-.03,end+.03,low-.03,top+.03,q-.018,q+.018,'#aaa9a2',ALUMINUM)
        else s.block(q-.018,q+.018,low-.03,top+.03,v-.03,d+.03,'#aaa9a2',ALUMINUM)
      }
    }
  }
  // Two fan cowls above the exhaust set, and the condenser fans.
  for(const [u,r] of [[-16.6,.42],[-15.6,.34]])s.post(u,19.2,-.58,r,.16,plant,detail?16:8,r*.85)
  s.post(-15.9,roof,.95,.12,2.1,duct,detail?10:6)
  for(const [u,v,y] of [[-.1,2.65,19.3],[-.1,3.65,19.3],[.25,4.95,18.98],[.25,5.95,18.98]])s.post(u,y,v,.43,.1,'#6f716d',detail?18:8,.41)
  // Risers stand on the duct beside the middle row of rooflights.
  for(const [u,v,h] of [[-4.2,-1.5,.12],[-4.25,-.45,.36],[-5.1,.9,.6]])
    s.post(u,h>.5?roof:18.5,v,.3,h>.5?1.8:h,duct,detail?12:6)
  if(!detail)return
  s.pipe([-12,17.95,-.15],[-4.1,17.62,1.1],.07,duct,6)
  for(const [u,v] of [[-18.6,-12.8],[-10,-13],[-2.9,-13],[4,-13],[-19,-3.4],[-10.4,-3.6],[4.4,4.9]] as P[]){
    s.post(u,roof,v,.09,.42,duct,10)
    s.post(u,roof,v,.17,.05,black,10)
  }
}

// Exposed framing crosses the open plant well of the south block.
function wellFrame(s:Section,detail:boolean){
  const c='#d9d7d0',r=detail?.09:.11
  s.block(15.4,15.6,15.42,15.66,well.v,14.35,c,ALUMINUM)
  s.pipe([7,15.6,3.4],[13.3,15.6,8.6],r,c,detail?8:4)
  s.pipe([7,15.6,13.7],[13.3,15.6,8.6],r,c,detail?8:4)
  if(!detail)return
  s.post(13.3,well.floor,8.75,.11,2.2,c,10)
  s.box(13.3,15.6,8.75,.42,.3,.42,cream,ALUMINUM)
  for(const [u,v] of [[16,-1.2],[21.5,-1],[20.6,6.6]] as P[])s.post(u,15.9,v,.09,.75,duct,10)
}

export function contemporaryRoof(s:Section,detail:boolean){
  mainRoof(s,detail)
  skylights(s,detail)
  roofCourt(s,detail)
  equipment(s,detail)
  wellFrame(s,detail)
}
