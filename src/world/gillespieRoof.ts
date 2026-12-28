import type {Section} from './construction'
import {ALUMINUM,CONCRETE,MEMBRANE,WALL,shade} from './mesh'
import {copingFace,copingHigh,copingLip,copingLow,copingWidth,crossWalls,east,highRoof,lowRoof,north,northShades,platform,shadeDepth,
  south,southShades,step,west} from './gillespiePlan'
import {kneeDepth,steel} from './gillespieWall'

export const coping='#8c9ac2'
const membrane='#6a4a4c',upturn='#5c4346',path='#a4484a',galvanised='#c9cac5',pale='#dcd9cd'

type Panel={a:number,b:number,high:boolean}
export const roofPanels:Panel[]=(()=>{
  const [one,two,four]=crossWalls,inner=copingWidth-copingLip
  return [
    {a:west+inner,b:one.u-one.w/2,high:true},{a:one.u+one.w/2,b:two.u-two.w/2,high:true},
    {a:two.u+two.w/2,b:step-inner,high:true},{a:step,b:four.u-four.w/2,high:false},
    {a:four.u+four.w/2,b:east-inner,high:false},
  ]
})()
const field=(high:boolean)=>high?highRoof:lowRoof

function deck(s:Section,a:number,b:number,v0:number,v1:number,high:boolean,lift=0,tint=membrane){
  const y=field(high),p=s.at
  s.g.quad(p(a,y(v0)+lift,v0),p(a,y(v1)+lift,v1),p(b,y(v1)+lift,v1),p(b,y(v0)+lift,v0),tint,MEMBRANE)
  s.g.mapUV(a,v0,a,v1,b,v1,b,v0)
}

// Inner faces of the upstands follow the falling membrane.
function upstands(s:Section,q:Panel,inner:[number,number]){
  const y=field(q.high),p=s.at,[n,f]=inner,rim=(q.high?copingHigh:copingLow)-copingFace
  const top=(u:number)=>{
    const w=crossWalls.find(w=>Math.abs(Math.abs(w.u-u)-w.w/2)<.01)
    return w?w.top-.06:Math.abs(u-step)<.01?copingHigh-copingFace:rim
  }
  s.g.quad(p(q.b,y(n),n),p(q.b,rim,n),p(q.a,rim,n),p(q.a,y(n),n),upturn,MEMBRANE,q.b-q.a,.7)
  s.g.quad(p(q.a,y(f),f),p(q.a,rim,f),p(q.b,rim,f),p(q.b,y(f),f),upturn,MEMBRANE,q.b-q.a,.4)
  if(Math.abs(q.a-step)>.01)s.g.quad(p(q.a,y(n),n),p(q.a,top(q.a),n),p(q.a,top(q.a),f),p(q.a,y(f),f),upturn,MEMBRANE,f-n,.6)
  s.g.quad(p(q.b,y(f),f),p(q.b,top(q.b),f),p(q.b,top(q.b),n),p(q.b,y(n),n),upturn,MEMBRANE,f-n,.6)
}

function copings(s:Section,detail:boolean){
  const l=copingLip,w=copingWidth-l,f=copingFace
  const cap=(a:number,b:number,v0:number,v1:number,top:number,h=f)=>s.block(a,b,top-h,top,v0,v1,coping,ALUMINUM)
  // West block: two long runs, both ends between them.
  for(const [v0,v1] of [[north-l,north+w],[south-w,south+l]]){
    cap(west-l,step+l,v0,v1,copingHigh)
    cap(step,east+l,v0,v1,copingLow)
  }
  cap(west-l,west+w,north+w,south-w,copingHigh)
  cap(step-w,step+l,north+w,south-w,copingHigh)
  cap(east-w,east+l,north+w,south-w,copingLow)
  for(const c of crossWalls)cap(c.u-c.w/2-.012,c.u+c.w/2+.012,north+w,south-w,c.top,.06)
  if(!detail)return
  // Standing joints of the metal, one on each ten foot length.
  const joint=(u:number,v:number,wide:number,deep:number,top:number)=>s.box(u,top-.049,v,wide,.108,deep,shade(coping,.88),ALUMINUM)
  for(let u=west+3.048;u<east-.6;u+=3.048){
    if(Math.abs(u-step)<.3)continue
    const top=u<step?copingHigh:copingLow
    joint(u,north-l+copingWidth/2,.045,copingWidth+.008,top)
    joint(u,south+l-copingWidth/2,.045,copingWidth+.008,top)
  }
  for(let v=north+3.2;v<south-1;v+=3.048){
    joint(west-l+copingWidth/2,v,copingWidth+.008,.045,copingHigh)
    joint(step+l-copingWidth/2,v,copingWidth+.008,.045,copingHigh)
    joint(east+l-copingWidth/2,v,copingWidth+.008,.045,copingLow)
  }
}

// White curb beside the second cross wall, 1.2 by 1.9 m, with a lid that
// falls to the east (laser returns 0.34 to 0.2 m above the membrane).
function hatch(s:Section){
  const a=2.02,b=3.22,v0=.7,v1=2.6,base=highRoof(v0)-.02,p=s.at,hi=highRoof(1.65)+.34,lo=highRoof(1.65)+.2
  const c=[p(a,base,v0),p(b,base,v0),p(b,base,v1),p(a,base,v1)],t=[p(a,hi,v0),p(b,lo,v0),p(b,lo,v1),p(a,hi,v1)]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(c[i],t[i],t[j],c[j],pale,WALL)
  }
  s.g.quad(t[0],t[3],t[2],t[1],'#efeee8',ALUMINUM)
}

function fittings(s:Section){
  // Walkway pads from the curb to the ladder on the step wall.
  deck(s,2.1,step-copingWidth-.02,2.58,3.54,true,.022,path)
  const v=3.08,x=step+.17,foot=lowRoof(v),head=copingHigh+.2
  s.block(step-copingWidth-.03,step+.22,copingHigh+.004,copingHigh+.034,v-.25,v+.25,galvanised,ALUMINUM)
  for(const side of [-.23,.23])s.pipe([x,foot,v+side],[x,head,v+side],.022,galvanised,6)
  for(let y=foot+.3;y<copingHigh;y+=.305)s.pipe([x,y,v-.23],[x,y,v+.23],.012,galvanised,5)
  // Small fittings that keep their places in the 2024 and 2026 aerials.
  const box=(u:number,z:number,w:number,d:number,h:number)=>{
    const y=highRoof(z)
    s.block(u-w/2,u+w/2,y-.02,y+h,z-d/2,z+d/2,galvanised,ALUMINUM)
  }
  box(-3.4,7.58,.72,.66,.2)
  box(-4.26,7.65,.5,.42,.1)
  s.post(-4.73,highRoof(6.96),6.96,.13,.06,galvanised,10)
  for(const u of [-12.34,-11.73,-2.63])s.post(u,highRoof(-6.3),-6.3,.055,.24,galvanised,8)
}

// Blades of the open shades over the heads of the openings.
function shades(s:Section,detail:boolean){
  const put=(t:Section,a:number,b:number,y:number)=>{
    const d=shadeDepth
    t.block(a,b,y-.09,y,d-.035,d,steel,ALUMINUM)
    if(!detail)return
    for(const v of [.09,.18,.27])t.block(a+.02,b-.02,y-.045,y-.02,v-.022,v+.022,steel,ALUMINUM)
    const n=Math.max(1,Math.round((b-a)/2.2352))
    for(let i=0;i<=n;i++){
      const u=a+.02+(b-a-.04)*i/n
      t.block(u-.018,u+.018,y-.09,y-.008,0,d-.035,steel,ALUMINUM)
    }
  }
  const lane=s.turn(west,south),walk=s.turn(east,north,Math.PI)
  for(const q of southShades)put(lane,q.a-west,q.b-west,q.y)
  for(const q of northShades)put(walk,east-q.b,east-q.a,q.y)
}

export function gillespieRoof(s:Section,detail:boolean){
  const inner:[number,number]=[north+copingWidth-copingLip,south-copingWidth+copingLip]
  for(const q of roofPanels){
    deck(s,q.a,q.b,...inner,q.high)
    upstands(s,q,inner)
  }
  copings(s,detail)
  hatch(s)
  shades(s,detail)
  // The platform also fills the foot of the recess behind it.
  s.block(platform.a,platform.b,-1.2,platform.top,south-kneeDepth,platform.front,'#aaa598',CONCRETE)
  if(detail)fittings(s)
}
