import type { Section } from './construction'
import { ALUMINUM, LOUVER, MEMBRANE, WALL, type Tint } from './mesh'
import { band } from './crawfordHallBand'
import { eaveAt, gymRoof, gymU, gymV, hallAt, hallRoof, hallV, red, type HipRoof } from './crawfordHallPlan'

// Both roofs fall at about ten degrees. The two orthophotos resolve eight
// centimetres on the ground and show a granular red cap sheet with patches,
// without the courses of a clay tile roof.
function hip(s:Section,at:number,width:number,depth:number,r:HipRoof,detail:boolean){
  const U=width+eaveAt,V=depth+eaveAt,{ridge,half,eave}=r,p=s.at
  const rise=ridge-eave,side=Math.hypot(V,rise),end=Math.hypot(U-half,rise)
  for(const k of [-1,1]){
    s.g.quad(p(-U*k,eave,at+V*k),p(U*k,eave,at+V*k),p(half*k,ridge,at),p(-half*k,ridge,at),red,MEMBRANE)
    s.g.mapUV(side,0,side,2*U,0,U+half,0,U-half)
    s.g.tri(p(U*k,eave,at+V*k),p(U*k,eave,at-V*k),p(half*k,ridge,at),k>0?'#924639':red,MEMBRANE)
    s.g.mapUV(end,0,end,2*V,0,V)
  }
  // Flat laps cover the ridge and the four hips.
  const cap:Tint='#87423a'
  s.pipe([-half,ridge-.012,at],[half,ridge-.012,at],.034,cap,detail?6:4)
  for(const a of [-1,1])for(const b of [-1,1])
    s.pipe([a*half,ridge-.014,at],[a*U,eave-.014,at+b*V],.03,cap,detail?6:3)
}

// A pale curb closes the membrane behind the cast stubs.
function coping(s:Section,at:number,width:number,depth:number,ledge:number,eave:number){
  const U=width+eaveAt,V=depth+eaveAt
  band(s,[[-U,at+V],[U,at+V],[U,at-V],[-U,at-V]],[[0,ledge],[0,eave+.05],[-.2,eave+.05],[-.2,eave-.06]],
    '#e2d7be',true,WALL,true)
}

export function crawfordHallRoof(s:Section,detail:boolean){
  hip(s,0,gymU,gymV,gymRoof,detail)
  coping(s,0,gymU,gymV,9.24,gymRoof.eave)
  // The larger ventilator on the east slope carries a shallow gabled lid.
  const u=25.21,v=.02,p=s.at
  s.block(u-1.5,u+1.5,10.36,11.05,v-1.04,v+1.04,'#a9a69e',LOUVER)
  for(const k of [-1,1])
    s.g.quad(p(u-1.62*k,11.1,v+1.17*k),p(u+1.62*k,11.1,v+1.17*k),p(u+1.62*k,11.45,v),p(u-1.62*k,11.45,v),'#cfccc3',ALUMINUM)
  for(const k of [-1,1])
    s.g.tri(p(u+1.62*k,11.1,v+1.17*k),p(u+1.62*k,11.1,v-1.17*k),p(u+1.62*k,11.45,v),'#bdb9af',ALUMINUM)
  s.block(u-1.62,u+1.62,11.03,11.1,v-1.17,v+1.17,'#d6d3ca',ALUMINUM)
  // South-west unit, with a smaller cap beside it.
  s.block(-20.0,-18.4,10.24,11.16,13.05,14.66,'#b8b5ac',LOUVER)
  s.block(-20.07,-18.33,11.16,11.22,12.98,14.73,'#d6d3ca',ALUMINUM)
  s.block(-19.6,-18.95,10.72,11.08,11.38,12.03,'#c2beb4',ALUMINUM)
  if(!detail)return
  s.block(-29.0,-28.0,9.93,10.28,13.1,14.1,'#8e4a41')
  // Conduit laid along the west slope, first seen in the 2026 survey.
  const roof=(a:number,b:number)=>Math.min(gymRoof.ridge-(gymRoof.ridge-gymRoof.eave)*Math.abs(b)/(gymV+eaveAt),
    gymRoof.ridge-(gymRoof.ridge-gymRoof.eave)*Math.max(0,Math.abs(a)-gymRoof.half)/(gymU+eaveAt-gymRoof.half))+.055
  const run:[number,number][]=[[-29.3,-17.4],[-26.0,-13.4],[-26.0,0],[-26.0,13.4]]
  for(let i=1;i<run.length;i++){
    const [a,b]=run[i-1],[c,d]=run[i]
    s.pipe([a,roof(a,b),b],[c,roof(c,d),d],.028,'#c9b9ae',6)
  }
  s.pipe([-26,roof(-26,0),0],[-29.4,roof(-29.4,0),0],.024,'#c9b9ae',6)
}

export function crawfordSantoraRoof(s:Section,detail:boolean){
  hip(s,hallAt,gymU,hallV,hallRoof,detail)
  coping(s,hallAt,gymU,hallV,6.12,hallRoof.eave)
  // One small vent on the courtyard slope. Its height is estimated.
  s.post(6.85,7.28,44.7,.19,.3,'#b9b4aa',detail?10:6)
  if(detail)s.post(6.85,7.58,44.7,.27,.05,'#d0ccc2',10)
}
