import { Section } from './construction'
import { GLASS, ALUMINUM, MEMBRANE, TERRAZZO, LOUVER, FORMED } from './mesh'
import { outlineAt, rect, type XY } from './surveySites'
import { cafe } from './terraceFurniture'
import { eave } from './brenHallEaves'
import { copingY, courtFace, stairEast, stairNorth, stairTop, stairwell, terraceY, wingFace } from './brenHallPlan'

const main=36.546,plant=40.537,ribbonHead=36
const cream='#e2dbce',light='#d6d2c7',frame='#545e5f',metal='#a8ada7',glass='#5a7b81',tan='#ad8065'
// The glazed stair rises through this roof and stops below the plant floor.
const upper:XY[]=[[-24.108,-17.268],[wingFace,-17.268],[wingFace,courtFace],
  [37.916,courtFace],[37.916,19.35],[26.632,24.125],[-20.994,24.125],
  [-20.994,2.689],[-24.108,2.689]]
const enclosure:XY[]=[[-13.18,-4.806],[10.437,-4.806],[10.437,5.127],[18.494,5.127],
  [18.494,19.123],[-13.18,19.123]]

// Half-angle tangents of the splayed corner at the end of the court wing.
const splay=Math.atan2(4.775,11.284)
const shallow=Math.tan(splay/2),steep=Math.tan((Math.PI/2-splay)/2)

type Run={a:XY;b:XY;start:number;end:number;ribs:number[];trim?:[number,number]}
// Each run goes from a to b with the outside of the building on +v.
const runs:Run[]=[
  {a:[wingFace,stairNorth],b:[wingFace,-17.268],start:0,end:0,ribs:[.3,6.3],trim:[0,12.8]},
  {a:[37.916,courtFace],b:[stairEast,courtFace],start:1,end:0,ribs:[4.1,10.9,17.1,23.1]},
  {a:[37.916,19.35],b:[37.916,courtFace],start:steep,end:1,ribs:[3.45,9.2,15.05]},
  {a:[26.632,24.125],b:[37.916,19.35],start:shallow,end:steep,ribs:[6.13]},
  {a:[-20.994,24.125],b:[26.632,24.125],start:1,end:shallow,ribs:[2.98,8.93,14.88,20.84,26.79,32.74,38.7,44.65]},
  {a:[-20.994,2.689],b:[-20.994,24.125],start:-1,end:1,ribs:[6.31,13.21,19]},
  {a:[-24.108,2.689],b:[-20.994,2.689],start:1,end:-1,ribs:[]},
  {a:[-24.108,-17.268],b:[-24.108,2.689],start:0,end:1,ribs:[6.27,13.07,18.6],trim:[.42,19.957]},
]
const plantRuns:Run[]=[
  {a:[10.437,-4.806],b:[-13.18,-4.806],start:1,end:1,ribs:[2.7,7.7,12.9,20.3]},
  {a:[10.437,5.127],b:[10.437,-4.806],start:-1,end:1,ribs:[6.7]},
  {a:[18.494,5.127],b:[10.437,5.127],start:1,end:-1,ribs:[4.6]},
  {a:[18.494,19.123],b:[18.494,5.127],start:1,end:1,ribs:[6,12]},
  {a:[-13.18,19.123],b:[18.494,19.123],start:1,end:1,ribs:[5.3,10.6,15.9,21.2,26.4]},
  {a:[-13.18,-4.806],b:[-13.18,19.123],start:1,end:1,ribs:[6,12,18]},
]
const side=(s:Section,{a,b}:Run)=>s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
const span=({a,b}:Run)=>Math.hypot(b[0]-a[0],b[1]-a[1])

// Top-storey windows start on the coping, a metre above the terrace.
function ribbon(s:Section,length:number,{start,end}:Run,detail:boolean){
  const n=Math.max(2,Math.round(length/1.524))
  s.face(.1*start,length-.1*end,copingY-.03,ribbonHead,-.1,glass,GLASS,n)
  s.block(0,length,ribbonHead,main+.01,-.3,.05,'#858c90',ALUMINUM)
  if(!detail)return
  for(let j=0;j<=n;j++)s.box(j*length/n,(copingY+ribbonHead)/2,-.075,j%2?.05:.1,ribbonHead-copingY,.11,frame,ALUMINUM)
  s.box(length/2,35.27,-.07,length,.07,.09,frame,ALUMINUM)
}

function terrace(s:Section,detail:boolean){
  const {west,east,north,south}=stairwell
  // The deck is open above the last flight of the escape stair.
  for(const [a,b,c,d] of [[-24.082,west,-29.043,-17.201],[west,5.86,-29.043,north],
    [west,5.86,south,-17.201],[east,5.86,north,south]]){
    s.block(a,b,31.936,terraceY-.018,c,d,'#bfb5a5')
    s.lid(a,b,c,d,terraceY,'#c9b696',TERRAZZO)
  }
  s.box(-9.112,terraceY+.41,-28.843,30.036,.82,.415,'#c39679')
  for(const u of [-23.904,5.657])s.box(u,terraceY+.41,-23.165,.403,.82,11.564,'#be9277')
  s.block(west-.14,west,terraceY,copingY-.03,north,south,'#c39679')
  const across=s.turn(0,0,Math.PI)
  across.face(-wingFace,24.108,copingY-.03,ribbonHead,17.268,glass,GLASS,20)
  across.block(-wingFace,24.108,terraceY,copingY,17.1,17.3,'#c39679')
  across.block(-wingFace,24.108,ribbonHead,main+.01,17,17.32,'#858c90',ALUMINUM)
  // Three wings of blades shade the seats along the parapet.
  const y=36.06,reach=5.424,posts={at:2.66,foot:copingY}
  eave(s.turn(2.918,-26.183,Math.PI),{from:0,to:24.102,reach,start:1,end:1,y,
    ribs:[2.918,8.418,14.518,20.618],posts},detail)
  eave(s.turn(2.918,-17.6,-Math.PI/2),{from:0,to:8.583,reach,start:0,end:1,y,ribs:[2.25,6.85],posts},detail)
  eave(s.turn(-21.184,-26.183,Math.PI/2),{from:0,to:8.583,reach,start:1,end:0,y,ribs:[1.733,6.333],posts},detail)
  if(!detail)return
  for(let j=0;j<=20;j++)across.box(-wingFace+j*29.979/20,(copingY+ribbonHead)/2,17.29,.07,ribbonHead-copingY,.1,frame,ALUMINUM)
  for(const v of [-26.563,-17.958])s.box(-10.1,terraceY+.005,v,27.4,.012,.181,'#a2947d')
  const door=s.turn(0,-17.32,Math.PI)
  door.block(14.4,19.56,terraceY,copingY+.02,-.02,.05,'#454f52')
  door.ribbon(14.457,19.507,terraceY,35.172,.087,5,glass,frame,.081,34.741)
  for(const [u,v,r]of [[-14.551,-22.03,.236],[-10.864,-24.968,.651],[-6.228,-21.398,1.28],[-2.762,-24.015,.696]])cafe(s,u,terraceY,v,r)
}

export function brenRoof(s:Section,detail:boolean){
  terrace(s,detail)
  s.g.cap(outlineAt(s.grid,upper),[],main,light,MEMBRANE)
  for(const r of runs){
    const w=side(s,r),length=span(r),[from,to]=r.trim??[0,length]
    ribbon(w,length,r,detail)
    eave(w,{from,to,reach:2.5,start:r.start,end:r.end,y:36.08,ribs:r.ribs},detail)
  }
  // The plant room steps around the stair. A lower service well stays open.
  const shaft=rect(-1.047,1.599,4.126,7.632).reverse()
  s.g.cap(outlineAt(s.grid,enclosure),[outlineAt(s.grid,shaft)],plant,'#dbd9d1',MEMBRANE)
  for(const r of plantRuns){
    const w=side(s,r),length=span(r)
    // Above the stair the plant wall begins at the top of the glass.
    const [a,b]=r.a[0]===10.437&&r.b[0]===10.437?[5.127-courtFace,length]:r.a[0]===10.437?[0,10.437-wingFace]:[0,0]
    for(const [lo,hi,y] of [[0,a,main],[a,b,stairTop+.1],[b,length,main]]){
      if(hi>lo)w.face(lo,hi,y,plant,0,tan,FORMED)
    }
    w.box(length/2,plant-.02,-.05,length,.2,.26,cream)
    eave(w,{from:0,to:length,reach:2.5,start:r.start,end:r.end,y:40.08,ribs:r.ribs},detail)
  }
  // Underside of the plant room, where it passes over the glazed stair.
  s.block(wingFace,stairEast,stairTop,stairTop+.1,-4.806,courtFace,'#8d6a55')
  s.turn(wingFace,stairNorth,-Math.PI/2).face(0,4.806+stairNorth,main,stairTop,0,tan,FORMED)
  for(let j=0;j<shaft.length;j++){
    const [x,z]=shaft[j],[a,b]=shaft[(j+1)%shaft.length]
    s.turn(x,z,Math.atan2(z-b,x-a)).face(-Math.hypot(a-x,b-z),0,main,plant,0,'#7e807b',LOUVER)
  }
  s.block(4.07,7.88,plant-.05,41.44,3.9,6.69,light)
  s.block(1.1,4.06,main-.02,37.52,3.6,7.1,metal,LOUVER)
  if(!detail)return
  s.block(4,7.95,41.36,41.47,3.83,6.76,cream)
  for(const [x,z,y] of [[-9.25,-15.35,main],[-22.3,-7.9,main],[3.9,-10,main],[-19.25,11.3,main],
    [-10.7,22.2,main],[8.65,22.3,main],[25.95,22.3,main],[26,2.2,main],[36.1,10.25,main],
    [-1.6,-3,plant],[-5,17.3,plant],[10.4,17.3,plant]]){
    s.post(x,y,z,.17,.09,'#646765',8)
    s.box(x+.46,y+.035,z,.3,.07,.3,'#8a897f')
  }
}
