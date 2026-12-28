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
  under(s,c.u,c.back,c.v,c.end,soffit,'#cfc8bc',SANDED)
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
export const shelter={u:-14.5,end:-1,v:2.4,d:7.7,top:20.14}
function roofCourt(s:Section,detail:boolean){
  const {u,end,v,d,top}=shelter
  s.lid(tower.u,tower.wall,tower.v,8.15,tower.roof,membrane,MEMBRANE)
  s.block(u,end,top-.16,top-.03,v,d,'#a89d87',ALUMINUM)
  s.lid(u,end,v,d,top,'#c6b894',STANDING_SEAM)
  for(const q of [v-.05,d+.02])s.block(u,end,top-.2,top+.02,q-.05,q+.05,'#a79b82',ALUMINUM)
  // Screens hide the units from the plaza and leave a gap for service.
  const screen=(a:number,b:number)=>{
    new Elevation(s,'walk',tower.v).face(a,b,roof,20.4,brick,BOND)
    new Elevation(s,'garden',tower.v+.3).face(a,b,roof,20.4,'#b9b2a5',SANDED)
    s.block(a,b,20.38,20.42,tower.v-.02,tower.v+.32,silver,ALUMINUM)
  }
  screen(tower.wall,-11.4);screen(-3.2,tower.end)
  new Elevation(s,'south',tower.end).face(tower.v,tower.d,roof,20.42,brick,BOND)
  new Elevation(s,'entry',tower.end-.55).face(tower.v+.3,8.15,roof,20.4,'#b9b2a5',SANDED)
  s.lid(tower.end-.55,tower.end,tower.v+.3,8.15,20.4,silver,ALUMINUM)
  for(const q of [-11.4,-3.2]){
    const e=new Elevation(s,q<-5?'south':'entry',q)
    e.face(tower.v,tower.v+.3,roof,20.4,brick,BOND)
  }
  if(!detail)return
  for(const q of [u+.3,-10,-5.6,end-.8])for(const w of [v+.1,d-.1])s.box(q,(roof+top-.2)/2,w,.13,top-.2-roof,.13,steel,ALUMINUM)
  // Air handlers seen in the open bays below the sheet roof.
  s.block(-17.4,-15.2,roof+.15,19,3,6.4,plant,LOUVER)
  s.block(-13.4,-8.6,roof+.15,19.3,3.4,6.6,plant,ALUMINUM)
  s.block(-7.8,-3,roof+.15,19.1,3.4,6.6,plant,ALUMINUM)
  for(let q=-13;q<-3.4;q+=1.6)s.block(q-.012,q+.012,roof+.2,19.05,3.38,3.4,'#8e8d86')
}

type Unit=[u:number,end:number,v:number,d:number,low:number,top:number]
export const units:Record<string,Unit>={
  exhaust:[-16.95,-14.9,-1.3,.5,roof+.16,18.8],
  run:[-14.7,-12,-1.2,.9,17.72,18.25],
  condenser:[-.8,1.2,2.1,6.4,roof+.18,19.15],
  long:[9.1,12.3,-1.1,9.6,14,15.15],
  elbow:[9.1,12.3,-1.85,.85,14,15.35],
  handler:[7,8.2,6,8.8,well.floor+.12,16.3],
  riser:[7.1,8.2,9.2,13.3,13.95,15.05],
  cross:[12,14.7,12,13.75,13.95,15.24],
}
function equipment(s:Section,detail:boolean){
  for(const [name,[u,end,v,d,low,top]] of Object.entries(units)){
    const sheet=['long','elbow','cross','riser','run'].includes(name)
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
  s.post(-16.4,18.8,-.4,.42,.66,plant,detail?16:8,.36)
  s.post(-15.4,18.8,-.4,.3,.3,plant,detail?16:8)
  for(const v of [2.85,4.25,5.65])s.post(.2,19.15,v,.52,.12,'#6f716d',detail?18:8,.5)
  // Vertical pipework beside the middle row of rooflights.
  for(const [u,v,h] of [[-4.45,-2.1,18.5],[-3.9,-.9,18.9],[-3.5,.6,18.7],[-4.1,1.9,18.6]])
    s.post(u,roof,v,.17,h-roof,duct,detail?12:6)
  s.pipe([-4.45,18.32,-2.1],[-4.1,18.32,1.9],.15,duct,detail?10:5)
  if(!detail)return
  s.pipe([-3.5,17.72,.6],[-3.5,17.72,2.1],.09,duct,8)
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
