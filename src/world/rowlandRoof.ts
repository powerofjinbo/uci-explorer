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
  t.block(-d,d,35.86,low-.166,-run,run,'#6a6156',LOUVER)
  t.block(-d-.385,d+.385,low-.384,low-.291,-run-.314,run+.314,edge,ALUMINUM)
  for(const k of [-1,1]){
    const q=t.turn(0,0,k>0?0:Math.PI).at
    g.quad(q(-d,low,run),q(-d-.385,low-.291,run+.314),
      q(d+.385,low-.291,run+.314),q(d,low,run),edge,ALUMINUM)
    g.quad(q(d,low,run),q(d+.385,low-.291,run+.314),
      q(d+.385,low-.291,-run-.314),q(d,low,-run),edge,ALUMINUM)
  }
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

// Each section is [u, top elevation, v, outside radius]. Use one ring at
// each change of direction. The shared mitres keep the elbows closed
// without extra cylinders and let the mains neck down between fans.
type Duct=[number,number,number,number]
function pipe(s:Section,path:Duct[],detail:boolean){
  const n=detail?12:8
  const tangent=(i:number)=>{
    const a=path[i],b=path[i+1]
    const x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z)
    return [x/d,z/d]
  }
  const rows=path.map(([x,top,z,r],i)=>{
    const [a,b]=tangent(Math.max(0,i-1))
    const [l,m]=tangent(Math.min(path.length-2,i))
    const h=Math.hypot(a+l,b+m),u=(b+m)/h,v=-(a+l)/h
    const scale=2/h
    const nx=u*s.grid.c-v*s.grid.s,nz=u*s.grid.s+v*s.grid.c
    return Array.from({length:n},(_,j)=>{
      const theta=j*Math.PI*2/n,c=Math.cos(theta),k=Math.sin(theta)
      const p=s.at(x+u*r*c*scale,top+r*(k-1),z+v*r*c*scale)
      const normal:XYZ=[nx*c,k,nz*c]
      return {p,n:normal,k:.94+.06*k}
    })
  })
  s.g.rings(rows,silver,ALUMINUM)
}

function ducts(s:Section,detail:boolean){
  const line=(path:Duct[])=>pipe(s,path,detail)
  // The two flanks of the raised lab roof carry different diameters.
  // Both 3DEP and the city images show the reduced central sections.
  line([[-68.59,38.139,-29.72,.56],[-67.85,38.812,-29.71,.586],
    [-59.3,38.827,-29.71,.586],[-58.19,38.738,-29.65,.463],
    [-50.51,38.737,-29.64,.44],[-49.868,38.835,-29.649,.358],
    [-37.51,38.868,-29.648,.358],[-36.72,38.858,-29.602,.437],
    [-29.67,38.89,-29.601,.445],[-28.86,39.04,-29.602,.625],
    [-10.27,39.042,-29.602,.625],[-8.526,38.302,-29.741,.587]])
  line([[-68.602,38.434,-44.37,.616],[-67.99,38.827,-44.415,.508],
    [-55.353,38.853,-44.427,.501],[-54.69,38.665,-44.448,.336],
    [-33.219,38.668,-44.451,.336],[-32.714,39.071,-44.669,.644],
    [-18.174,39.065,-44.672,.645],[-17.416,38.713,-44.34,.365],
    [-8.531,38.354,-44.333,.369]])
  // The silver return bends at the park end. The crossing catwalk at
  // each end sits above the lower, smaller pipe along the court side.
  line([[-55.52,38.465,-51.921,.785],[-66.394,38.455,-51.921,.785],
    [-67.27,38.453,-51.665,.785],[-68.31,38.453,-50.563,.785],
    [-68.588,38.444,-49.823,.785],[-68.588,38.42,-43.188,.785],
    [-68.588,38.162,-42.579,.573],[-68.588,38.119,-28.783,.573],
    [-68.588,37.498,-27.18,.458],[-68.588,37.487,-22.801,.458],
    [-68.252,37.482,-21.961,.458],[-67.43,37.482,-21.645,.458],
    [-50.13,37.475,-21.645,.458],[-49.27,37.402,-21.645,.329],
    [-28.826,37.409,-21.645,.329],[-27.887,37.503,-21.645,.458],
    [-9.891,37.503,-21.645,.458],[-8.923,37.48,-21.989,.458],
    [-8.527,37.49,-22.87,.458],[-8.527,37.51,-27.184,.458],
    [-8.527,38.31,-28.788,.648],[-8.527,38.319,-43.996,.648],
    [-8.736,38.308,-44.83,.648],[-15.339,38.31,-51.573,.648],
    [-16.08,38.323,-51.873,.648],[-18.07,38.319,-51.873,.648]])
  line([[-17.286,38.843,-44.605,.62],[-17.286,38.971,-49.901,.62],
    [-17.906,38.974,-50.661,.62],[-18.253,38.767,-51.841,.62]])
  const p=s.at,l=-55.984,r=-17.494,a=-53.154,b=-50.738
  const h=38.386,y=39.007
  s.block(l,r,37.147,h,a,b,'#9b9f9b',ALUMINUM)
  s.g.quad(p(l,h,a),p(l,y,b),p(r,y,b),p(r,h,a),'#bcbeba',STANDING_SEAM,r-l,b-a)
  s.face(l,r,h,y,b,'#aeafac',STANDING_SEAM,r-l,y-h)
  s.g.tri(p(l,h,a),p(l,h,b),p(l,y,b),silver,ALUMINUM)
  s.g.tri(p(r,h,a),p(r,y,b),p(r,h,b),silver,ALUMINUM)
  for(let i=-1;i<=1;i++)outlet(s,-38.241+16.086*i,detail)
  if(!detail)return
  // Smaller low fan on the Ring Mall end, separate from the three tall
  // flared stacks. Its pipe drops to the west side of the main return.
  s.block(-64.292,-60.622,35.902,36.736,-49.86,-45.911,'#786e63',LOUVER)
  s.post(-62.584,36.586,-47.693,1.069,.976,'#adaba5',10,.741,ALUMINUM)
  s.block(-64.222,-63.664,36.875,38.28,-44.744,-44.141,silver,ALUMINUM)
  line([[-63.945,37.444,-44.427,.231],[-63.945,37.327,-48.127,.235],
    [-63.652,37.422,-48.753,.238],[-63.06,37.442,-49.118,.238],[-61.262,37.463,-49.118,.238]])
  s.block(-61.532,-60.217,36.481,37.682,-49.697,-48.526,silver,LOUVER)
  line([[-68.612,37.223,-46.139,.184],[-70.113,37.226,-46.139,.184],
    [-70.607,37.234,-46.879,.184],[-70.607,37.249,-55.157,.184],
    [-70.103,37.211,-55.768,.184],[-66.356,37.211,-55.768,.184]])
  s.post(-70.605,35.865,-48.238,1.14,1.45,'#9e9990',8,1.009,ALUMINUM)
  for(const x of [-68.588,-8.527]){
    s.box(x,37.674,-25.984,3.714,.15,1.063,'#9c9b94',ALUMINUM)
    for(const d of [-1,1]){
      s.pipe([x+d*1.827,37.656,-25.984],[x+d*2.469,36.006,-25.984],.114,silver,5)
      s.box(x,38.377,-25.984+d*.495,3.73,.051,.042,'#847f72',ALUMINUM)
      for(const sign of [-1,1])s.box(x+sign*1.74,38.043,-25.984+d*.495,.041,.696,.043,silver,ALUMINUM)
    }
  }
}

// The raised strips at each side have opposite slopes. Their high edges
// face inwards. The dark membrane beneath them pitches to the two gutters.
function roofEdge(s:Section,detail:boolean){
  const p=s.at,g=s.g
  const half=28.57,outer=20.1,inner=16.438,top=36.89+(outer-inner)*.2155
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
    const top=glassV-.483
    s.box(k*(glassU-.24),35.952,(top+kneeV-.44)/2,.48,.396,top-kneeV+.44,edge,SANDED)
    s.box(k*(kneeU-.193),35.952,(kneeV-.44+19.78)/2,.386,.396,kneeV-.44-19.78,edge,SANDED)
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
