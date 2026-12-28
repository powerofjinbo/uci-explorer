import type {Section} from './construction'
import {ALUMINUM,MEMBRANE,SANDED} from './mesh'
import {highCap,lower,middle,rear,upper,wings} from './parkviewPlan'

// The long slope from the west meets a narrow counterfall. Both planes
// share the same seam even though it runs at a slight angle to the wall.
export const parkviewRoofY=(u:number,v:number)=>Math.max(
  12.15985-.020874*u+.000392*v,11.64148+.014993*u+.002398*v)
const fold=(v:number)=>(.51837-.002006*v)/.035867

const shell='#988885',inside='#a4968c',flashing='#b0a59e',edge='#d0c8ba'
function roof(s:Section){
  const p=(x:number,z:number)=>s.at(x,parkviewRoofY(x,z),z)
  const panel=(u:number,x:number,a:number,b:number,z:number)=>{
    s.g.quad(p(u,z),p(x,rear),p(b,rear),p(a,z),shell,MEMBRANE)
    s.g.mapUV(u,z,x,rear,b,rear,a,z)
  }
  for(const {a,b,v} of [upper,middle])panel(a,a,b,b,v)
  const {a,b,v}=lower
  panel(a,a,fold(v),fold(rear),v)
  panel(fold(v),fold(rear),b,b,v)
}

// Inner face, low flashing and the narrow top with a projecting drip.
// Return the raised rim to the lower cap on the two east corners.
function parapets(s:Section,detail:boolean){
  const curb=(t:Section,a:number,b:number,top:number,depth:number,turn=false)=>{
    const u=(a+b)/2,w=b-a,k=turn?.005:0
    t.block(a,b,11.49,top-.046,-depth,-.012,inside,SANDED)
    t.box(u,top-.027+k,-depth/2,w+.057,.063,depth+.069,edge,ALUMINUM)
    if(!detail)return
    t.box(u,top-.106,-depth-.004,w,.088,.023,flashing,ALUMINUM)
    const n=Math.ceil(w/3.5)
    for(let i=1;i<n;i++)t.box(a+w*i/n,top+.009+k,-depth/2,.018,.019,depth+.075,flashing,ALUMINUM)
  }
  // The caps on the tall red faces are narrower than those on the
  // uphill block walls. Depths follow the break to the roof returns.
  for(const w of wings)curb(s.turn(0,w.v,Math.PI),-w.b,-w.a,w.rim,w===lower?.265:.403)
  for(const [w,d,depth] of [[lower,middle.v,.32],[middle,upper.v,.38],[upper,rear,.52]] as const)
    curb(s.turn(w.a,0,Math.PI/2),w.v,d,w.rim,depth,true)
  const east=s.turn(lower.b,0,-Math.PI/2),back=s.turn(0,rear)
  curb(east,-middle.v,-lower.v,lower.rim,.32,true)
  curb(east,-rear,-middle.v,highCap,.41,true)
  curb(back,upper.a,lower.a,upper.rim,.47)
  curb(back,lower.a,lower.b,highCap,.57)
}

export const roofLights=[
  [9.34,-4.62,1.525,12.616],[9.34,5.18,1.525,12.619],
  [-3.78,-3.51,.946,12.692],[-14.49,6.446,.942,12.914],
]

// The four white square caps read as shallow domes in the returns. The
// profile flattens at the crown and tightens at the perimeter flange.
function roofLight(s:Section,u:number,v:number,w:number,top:number,detail:boolean){
  const y=parkviewRoofY(u,v),rim=y+(top-y)*.55
  s.box(u,y+.04,v,w+.176,.123,w+.176,'#796d68',MEMBRANE)
  s.box(u,(y+rim)/2,v,w,rim-y,w,'#979792',ALUMINUM)
  s.box(u,rim-.017,v,w+.056,.062,w+.056,flashing,ALUMINUM)
  const n=detail?6:2
  const p=(i:number,j:number)=>{
    const x=2*i/n-1,z=2*j/n-1
    const bulge=Math.sqrt(Math.max(0,(1-x*x)*(1-z*z)))
    return s.at(u+w*x*.48,rim+.005+(top-rim-.005)*bulge,v+w*z*.48)
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const a=p(i,j),b=p(i,j+1),c=p(i+1,j+1),d=p(i+1,j)
    const milk='#d1d6d5'
    if((i<n/2)===(j<n/2)){
      s.g.tri(a,b,c,milk,ALUMINUM)
      s.g.tri(a,c,d,milk,ALUMINUM)
    }else{
      s.g.tri(a,b,d,milk,ALUMINUM)
      s.g.tri(d,b,c,milk,ALUMINUM)
    }
  }
}

export function parkviewRoof(s:Section,detail:boolean){
  roof(s)
  parapets(s,detail)
  for(const [u,v,w,top] of roofLights)roofLight(s,u,v,w,top,detail)
  if(!detail)return
  for(const z of [-.37,1.246]){
    const u=16.43,y=parkviewRoofY(u,z)
    s.post(u,y-.011,z,.117,.041,'#706660',9)
    s.post(u,y+.027,z,.053,.219,'#857b71',8,.053,ALUMINUM)
  }
}
