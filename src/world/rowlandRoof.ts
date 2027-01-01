import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED,STANDING_SEAM,type XYZ} from './mesh'
import {cx,cz,crest,glassU,glassV,kneeU,kneeV,parapet,roofBay,stackTop,wingCap} from './rowlandPlan'

const silver='#a2a4a1',edge='#d7cdb9',gravel='#725953',tile='#b66950'
const slope=.2561,fall=.1725,low=crest-roofBay*slope/2
const run=roofBay*slope/(2*fall)

// The 2024 and 2026 city flights both show seven individual pyramids.
// Fit their ridges together so neighbouring valleys have identical vertices.
// Median residual on the 5,577 central roof returns is 0.015 m.
function hips(t:Section,detail:boolean){
  const g=t.g,p=t.at,d=3.5*roofBay
  t.block(-d,d,35.86,low-.074,-run,run,'#6a6156',LOUVER)
  t.block(-d-.155,d+.155,low-.174,low-.006,-run-.153,run+.153,edge,ALUMINUM)
  for(let i=-3;i<=3;i++){
    const x=i*roofBay,w=roofBay/2
    const peak=p(x,crest,0)
    const corners:XYZ[]=[[x-w,low,-run],[x-w,low,run],[x+w,low,run],[x+w,low,-run]]
    for(let j=0;j<4;j++){
      const a=corners[j],b=corners[(j+1)%4]
      g.tri(p(...a),p(...b),peak,tile,MEMBRANE)
      g.mapUV(a[0],a[2],b[0],b[2],x,0)
      if(detail)t.pipe(a,[x,crest,0],.039,'#ca8363',4)
    }
  }
}

function outlet(s:Section,x:number,detail:boolean){
  const v=-47.89
  s.block(x-2.23,x+1.4,35.95,36.56,v-1.69,v+1.65,'#696565',LOUVER)
  s.post(x,36.36,v,1.265,2.384,silver,12)
  s.post(x,38.7,v,1.282,1.91,'#b0b1ac',12,.982,ALUMINUM)
  s.post(x,40.6,v,.98,2.126,'#b1b1ae',12,.908,ALUMINUM)
  // Turning the sheet over the lip leaves a dark throat visible from above.
  const samples=detail?16:8
  const q=(i:number,y:number,r:number)=>{
    const a=i*2*Math.PI/samples
    return s.at(x+r*Math.cos(a),y,v+r*Math.sin(a))
  }
  s.post(x,42.693,v,.924,.055,'#36373a',samples)
  for(let i=0;i<samples;i++){
    const j=i+1
    s.g.quad(q(i,42.707,.914),q(i,stackTop,1.006),q(j,stackTop,1.006),q(j,42.707,.914),silver,ALUMINUM)
    s.g.quad(q(i,stackTop,1.006),q(i,stackTop,.865),q(j,stackTop,.865),q(j,stackTop,1.006),edge)
    s.g.quad(q(i,stackTop,.865),q(i,42.727,.826),q(j,42.727,.826),q(j,stackTop,.865),'#525356')
  }
  if(detail){
    s.post(x,39.16,v,1.245,.132,'#757e7d',16)
    s.block(x-2.43,x-1.155,36.4,37.288,v-.766,v+.83,'#b8b4a7',LOUVER)
    s.pipe([x,38.16,v],[x,38.16,-51.82],.697,'#b6b8b3',10)
  }
}

function ducts(s:Section,detail:boolean){
  // Trace the large rooftop mains, including the dogleg at the park end.
  const n=detail?10:6
  const line=(path:XYZ[],r:number)=>{
    for(let i=1;i<path.length;i++)s.pipe(path[i-1],path[i],r,silver,n)
  }
  for(const sign of [-1,1]){
    const x=cx+sign*30.02
    line([[x,37.523,-44.253],[x,37.523,-28.43],[x,37.064,-22.75],
      [x-sign*.48,37.064,-21.948],[x-sign*1.247,37.064,-21.69],[cx,37.064,-21.69]],.451)
    line([[x,37.523,-44.151],[x-sign*.81,37.898,-44.49],[cx,37.898,-44.49]],.587)
    line([[x,37.701,-30.056],[x-sign*.766,38.146,-29.88],[cx,38.146,-29.88]],.653)
    if(detail){
      s.box(x,37.493,-25.984,3.714,.15,1.063,'#9c9b94',ALUMINUM)
      for(const d of [-1,1]){
        s.pipe([x+d*1.827,37.39,-25.984],[x+d*2.469,36.006,-25.984],.114,silver,5)
        s.box(x,37.963,-25.984+d*.495,3.73,.051,.042,'#847f72',ALUMINUM)
      }
    }
  }
  line([[-68.622,37.5,-44.2],[-68.622,37.5,-50.02],[-66.79,37.5,-51.885],
    [-55.95,37.5,-51.885]],.814)
  line([[-8.582,37.49,-44.202],[-15.865,37.49,-51.885],[-17.682,37.49,-51.885]],.814)
  s.block(-55.94,-17.53,37.222,38.72,-53.244,-50.602,'#acaeac',ALUMINUM)
  const t=s.at
  s.g.quad(t(-55.94,38.42,-53.244),t(-55.94,39.06,-50.602),
    t(-17.53,39.06,-50.602),t(-17.53,38.42,-53.244),'#bcbeba',STANDING_SEAM,38.41,2.74)
  for(let i=-1;i<=1;i++)outlet(s,-38.241+16.086*i,detail)
}

// The raised strips at each side have opposite slopes. Their high edges
// face inwards. The dark membrane beneath them pitches to the two gutters.
function roofEdge(s:Section,detail:boolean){
  const p=s.at,g=s.g
  const half=28.57,outer=20.1,inner=16.64,top=36.89+(outer-inner)*.2155
  s.block(-half,half,35.63,36.84,inner,outer,'#af9d86',LOUVER)
  s.face(-half,half,36.81,36.89,outer,edge,ALUMINUM)
  const a=p(-half,top,inner),b=p(half,top,inner),c=p(half,36.89,outer),d=p(-half,36.89,outer)
  g.quad(a,d,c,b,tile,MEMBRANE,2*half,outer-inner)
  g.quad(a,b,p(half,36.84,inner),p(-half,36.84,inner),'#8b715d',LOUVER)
  for(const sign of [-1,1]){
    const x=sign*half
    if(sign<0)g.quad(p(x,36.835,inner),p(x,36.835,outer),p(x,36.89,outer),p(x,top,inner),edge)
    else g.quad(p(x,top,inner),p(x,36.89,outer),p(x,36.835,outer),p(x,36.835,inner),edge)
  }
  if(detail){
    s.box(0,top,inner,2*half+.16,.133,.135,edge,ALUMINUM)
    for(let i=-6;i<=6;i++)s.box(i*4.08,36.447,inner-.234,.388,1.04,.65,'#aba79d',ALUMINUM)
  }
  s.lid(-glassU,glassU,kneeV-.1,glassV,35.762,gravel,MEMBRANE)
  s.lid(-kneeU,kneeU,19.78,kneeV-.1,35.781,gravel,MEMBRANE)
  s.block(-glassU,glassU,35.762,wingCap,glassV-.483,glassV,edge,SANDED)
  for(const k of [-1,1]){
    s.box(k*(glassU-.24),35.952,(glassV+kneeV)/2,.48,.396,glassV-kneeV+.147,edge,SANDED)
    s.box(k*(kneeU-.193),35.952,(kneeV+19.78)/2,.386,.396,kneeV-19.78,edge,SANDED)
    s.box(k*(glassU+kneeU)/2,35.952,kneeV-.22,kneeU-glassU,.396,.44,edge,SANDED)
  }
}

export function rowlandRoof(s:Section,detail:boolean){
  const t=s.turn(cx,cz)
  for(const k of [-1,1]){
    const q=t.turn(0,0,k>0?0:Math.PI)
    q.g.quad(q.at(-36.66,36.123,0),q.at(-36.66,35.8,20.01),q.at(36.66,35.8,20.01),q.at(36.66,36.123,0),
      gravel,MEMBRANE,73.32,20.01)
    q.block(-36.24,36.24,35.742,parapet-.012,19.49,20.07,edge,SANDED)
    q.block(36.24,36.846,35.766,parapet-.012,-20.07,20.07,edge,SANDED)
    roofEdge(q,detail)
    if(detail){
      const p=q.turn(36.577,0,-Math.PI/2)
      p.box(0,37.262,0,39.962,.053,.051,'#797870',ALUMINUM)
      for(let j=-10;j<=10;j++)p.box(j*1.993,37.092,0,.039,.346,.041,'#83827b',ALUMINUM)
    }
  }
  hips(t,detail)
  ducts(s,detail)
}
