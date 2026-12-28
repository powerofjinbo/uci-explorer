import type {Section} from './construction'
import {ALUMINUM,LOUVER,PERFORATED_STEEL,WALL,shade,type Tint,type XYZ} from './mesh'
import {exhaust} from './roofWorks'
import {capTop,hip,longArm,roof,shortArm,trench} from './engineeringTowerPlan'

const pale='#dcdad0',grey='#a3a199',dark='#7f7d76',rail='#a2a19b',tan='#b3a284',rust='#94604c',pipe='#c3c0b6'

// Plan rectangles [u0, u1, v0, v1] and the measured top of each unit. The
// same list drives both levels of detail and the roof tests.
export type Unit={at:[number,number,number,number];top:number;base?:number;c:Tint;m?:number;far?:boolean}
const f=trench.floor
export const units:Unit[]=[
  // Air handlers on the two long arms. Both sit towards the north, so one
  // is a mirror image of the other in u but not in v.
  {at:[-19.15,-15.45,-3.95,3.65],top:44.47,c:pale,m:LOUVER,far:true},
  {at:[-20.3,-19.15,-5.4,-2.1],top:44.43,c:grey,far:true},
  {at:[-20.55,-19.15,-2.1,1.85],top:43.68,c:dark,far:true},
  {at:[-20.45,-19.15,1.85,3.6],top:44.1,c:grey,far:true},
  {at:[-19.15,-16.1,-5.45,-3.95],top:44.41,c:grey,far:true},
  {at:[-15.45,-14.65,-1.25,-.1],top:44.42,base:42.9,c:dark},
  {at:[15.45,19.25,-3.95,3.85],top:44.45,c:pale,m:LOUVER,far:true},
  {at:[19.25,20.25,-5.2,-2.2],top:44.38,c:grey,far:true},
  {at:[19.25,20.6,-2.2,1.85],top:43.68,c:dark,far:true},
  {at:[19.25,20.5,1.85,3.85],top:44.1,c:grey,far:true},
  {at:[16.9,19.25,-5.3,-3.95],top:44.38,c:grey,far:true},
  {at:[14.6,15.45,-1.05,0],top:44.4,base:42.9,c:dark},
  // Low trunks along the inside of the end parapets.
  {at:[-22.03,-20.65,-10.3,-2.15],top:42.44,c:grey,far:true},
  {at:[-22.03,-20.72,2.1,10.3],top:42.42,c:grey,far:true},
  {at:[20.72,22.03,2.3,10.4],top:42.48,c:grey,far:true},
  {at:[21,22.03,-9.9,-2.3],top:42.39,c:grey,far:true},
  {at:[12.45,16.25,-10.5,-9.65],top:42.6,c:grey,far:true},
  {at:[11.95,15.65,9.7,10.5],top:42.5,c:grey,far:true},
  {at:[20.45,21.6,8.35,9.65],top:43.05,base:42.2,c:pale},
  {at:[-20.95,-20.4,-9.6,-8.6],top:42.9,c:pale},
  {at:[-20.95,-20.4,8.5,9.6],top:42.86,c:pale},
  // West arm: condensers on a curb, and a low run of cabinets.
  {at:[-16.75,-15.48,5.2,6.3],top:43.84,c:pale,m:LOUVER,far:true},
  {at:[-16.75,-15.48,6.34,7.95],top:43.5,c:pale,m:LOUVER,far:true},
  {at:[-16.75,-15.48,7.99,9.68],top:43.51,c:pale,m:LOUVER,far:true},
  {at:[-17.98,-16.95,4.95,6.1],top:43,c:grey,far:true},
  {at:[-17.2,-16.78,6.3,9.9],top:41.75,c:'#8a8880'},
  {at:[-14.6,-13.5,-7.85,-6.55],top:42.7,c:grey},
  {at:[-14.6,-13.5,-6.5,-5.2],top:42.72,c:grey},
  {at:[-14.6,-13.5,-5.15,-3.85],top:42.69,c:grey},
  {at:[-14.6,-12.7,-10.25,-9.2],top:41.32,c:dark},
  // East arm: three cubes and a cabinet on a raised grating.
  {at:[13.15,17.1,-8.15,-5.6],top:42.06,base:41.9,c:'#8c8b86',m:PERFORATED_STEEL,far:true},
  {at:[14.3,15.52,-6.68,-5.35],top:43.87,base:42.05,c:pale,m:LOUVER,far:true},
  {at:[15.62,17.05,-7.32,-5.5],top:43.96,base:42.05,c:pale,m:LOUVER,far:true},
  {at:[16.35,17.05,-8.02,-7.4],top:43.73,base:42.05,c:pale,m:LOUVER},
  {at:[13.2,15.2,-8.15,-7.38],top:43.1,base:42.05,c:grey,far:true},
  {at:[13.45,13.95,-6.95,-5.75],top:43.6,base:42.05,c:grey},
  {at:[13.8,14.42,-3.75,-3],top:41.85,c:grey},
  // Condensers and the ribbed unit on the south arm, one curb on the north.
  {at:[-2.15,4.65,13.45,16.2],top:44.33,base:41.55,c:'#d9d8c9',m:LOUVER,far:true},
  {at:[-7,-4.6,12.95,14.75],top:43.26,c:pale,m:LOUVER,far:true},
  {at:[-7,-5.1,15.1,16.6],top:43.12,c:pale,m:LOUVER,far:true},
  {at:[-7.8,-6.82,-13.55,-12.4],top:41.96,c:'#5e80a4'},
  {at:[4.75,6.65,-19.62,-19.2],top:42.56,c:grey},
  // Equipment gallery. The two ends are at different levels.
  {at:[-11.15,-10.75,trench.north+.2,trench.south-.2],top:46.77,base:f,c:'#b8b29f',far:true},
  {at:[-10.75,-10.15,-1.75,-.6],top:47.1,base:f,c:grey},
  {at:[2.6,5.95,-.17,.83],top:47.42,base:f,c:grey,m:LOUVER,far:true},
  {at:[2.65,5.87,-1.72,-.45],top:46.61,base:f,c:tan,far:true},
  {at:[1.15,2.56,-1.76,1.64],top:46.81,base:f,c:'#a9a79f',far:true},
  {at:[2.6,3.62,.87,1.64],top:46.84,base:f,c:'#a9a79f',far:true},
  {at:[3.66,5.6,.87,1.64],top:46.63,base:f,c:tan,far:true},
  {at:[-7.55,-4.48,-1.72,-.1],top:46.59,base:f,c:tan,far:true},
  {at:[-7,-3.05,.55,1.64],top:46.7,base:46.52,c:dark,far:true},
  {at:[7.5,8.75,-.85,.2],top:46.6,base:trench.upper,c:pale},
  // Fans and boxes standing on the slopes of the central roof.
  {at:[-3.68,-3.05,-4.5,-3.62],top:46.6,base:45.4,c:grey},
  {at:[-5.35,-4.45,-3.1,-2.32],top:46.44,base:45.4,c:pale},
  {at:[-3.05,-2.24,-8.42,-7.78],top:46.57,base:44.9,c:grey},
  {at:[3.22,3.82,-4.5,-3.68],top:46.69,base:45.4,c:grey},
  {at:[5.05,5.95,-3.3,-2.3],top:46.37,base:45.2,c:pale},
  {at:[3.88,4.8,2.68,3.65],top:46.39,base:45.4,c:pale},
  {at:[6.22,7.25,7.9,9.55],top:46.54,base:44.7,c:grey,far:true},
  {at:[-10.22,-9.62,2.2,3.05],top:46.62,base:44.6,c:grey},
]

function casing(s:Section,{at:[a,b,c,d],top,base=roof,c:tint,m=WALL}:Unit,detail:boolean){
  const h=top-base
  if(!detail){s.block(a,b,base,top,c,d,tint,m);return}
  const lid=Math.min(.09,h*.4)
  if(h>.8){
    s.block(a+.08,b-.08,base-.02,base+.16,c+.08,d-.08,'#666662')
    s.block(a,b,base+.16,top-lid,c,d,shade(tint,.94),m)
  }else s.block(a,b,base-.02,top-lid,c,d,shade(tint,.94),m)
  s.block(a-.02,b+.02,top-lid,top,c-.02,d+.02,tint)
}

// Round ducts turn from the trunks behind the parapet towards the fans at
// the foot of the four stacks. Their centre lines follow the returns.
export const ducts:{path:[number,number][];y:number;fan:[number,number,number,number];top:number}[]=[
  {path:[[-20.5,-9.12],[-19.1,-8.8],[-18.35,-7.95],[-17.95,-7.3]],y:42.55,fan:[-18.7,-17.6,-7.6,-6.6],top:42.8},
  {path:[[-20.5,9.05],[-19.1,8.85],[-18.6,8.05],[-18.9,6.6]],y:42.5,fan:[-17.78,-17.14,6.7,8.02],top:42.65},
  {path:[[21.1,-9.1],[19.1,-9],[18.45,-8.45],[18.45,-7.4]],y:42.55,fan:[18.62,19.45,-8.02,-6.6],top:42.8},
  {path:[[20.5,8.95],[19.05,8.95],[18.55,8.15],[18.85,7.5]],y:42.6,fan:[18.78,19.7,6.4,7.78],top:43.15},
]
function elbows(s:Section){
  for(const {path,y,fan:[a,b,c,d],top} of ducts){
    const run=path.map(([u,v]):XYZ=>[u,y,v])
    for(let i=1;i<run.length;i++){
      s.pipe(run[i-1],run[i],.3,'#cfcdc3',9)
      // A short collar covers the open wedge at every bend and the end.
      s.post(run[i][0],y-.305,run[i][2],.3,.61,'#c4c2b8',9)
    }
    s.block(a,b,roof+.1,top-.06,c,d,grey)
    s.block(a-.03,b+.03,top-.06,top,c-.03,d+.03,pale)
    s.block(a+.08,b-.08,roof,roof+.1,c+.08,d-.08,'#666662')
  }
}

// Four tall discharge stacks. They are too slim for the returns, and the
// height follows two photographs and the shadows of both aerials.
export const stacks:[u:number,v:number][]=[[-18.65,-7.1],[-18.65,6.8],[18.9,-6.95],[18.9,6.85]]
export const stackTop=47.85
function flues(s:Section,detail:boolean){
  for(const [u,v] of stacks){
    s.post(u,41.6,v,.18,stackTop-41.6,'#b4b6b3',detail?12:5,.18,ALUMINUM)
    if(!detail)continue
    s.post(u,stackTop+.001,v,.15,.01,'#33383a',12)
    s.post(u+.36,41.6,v+.05,.06,stackTop-42.1,'#8d8f8c',6)
    for(const y of [43.4,45.6,47.2])s.box(u+.18,y,v+.03,.44,.05,.05,rail)
    for(const [a,b] of [[1.5,1.1],[-1.5,1.1],[0,-1.7]])s.pipe([u,45.7,v],[u+a,roof+.03,v+b],.012,dark,3)
  }
}

// Pipes follow the slopes. Their plan was traced on both aerials. The
// north-east bundle is resolved in the returns 0.15 to 0.2 m above the
// membrane, and the others lie lower.
const runs:{p:[number,number][];r:number;c:Tint;n?:number;lift?:number}[]=[
  {p:[[-11,-10.75],[-2.65,-5.3],[-2.5,-2.4]],r:.045,c:pipe,n:2},
  {p:[[-10,-10],[-7.85,-5.2],[-8.1,-2.6],[-4.6,-2.6]],r:.045,c:rust},
  {p:[[10.3,-11],[3.1,-5]],r:.06,c:pipe,lift:.07},
  {p:[[10.85,-10.6],[4.55,-4.4]],r:.06,c:rust,lift:.07},
  {p:[[11.05,-10.2],[5,-4.2]],r:.055,c:pipe,n:2,lift:.07},
  {p:[[11.1,-9.2],[7.05,-5.9],[7,-2.4]],r:.045,c:pipe},
  {p:[[8.65,-7.6],[8.65,-2.4]],r:.04,c:rail},
  {p:[[9.25,-7.6],[9.25,-2.4]],r:.04,c:rail},
  {p:[[-2.6,2.3],[-8,2.55],[-10.2,3.4],[-10.35,9.9],[-11.05,10.6]],r:.045,c:pipe,n:2},
  {p:[[-7.75,2.3],[-6,7.3],[-5.9,11.1]],r:.045,c:rust},
  {p:[[-2.45,2.6],[-2.45,11.1]],r:.06,c:pipe},
  {p:[[3.2,5.2],[6.9,6.4],[11.1,10.4]],r:.05,c:pipe},
]
function pipework(s:Section){
  const y=(u:number,v:number)=>hip(Math.max(Math.abs(u),Math.abs(v)))
  for(const {p,r,c,n=1,lift=.03} of runs)for(let j=0;j<n;j++){
    const o=(j-(n-1)/2)*(3*r)
    for(let i=1;i<p.length;i++){
      const [a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
      const du=-(b[1]-a[1])/l*o,dv=(b[0]-a[0])/l*o
      // Two straight lengths meet wherever a run crosses a hip.
      const half:[number,number]=[(a[0]+b[0])/2,(a[1]+b[1])/2]
      for(const [q,w] of [[a,half],[half,b]])
        s.pipe([q[0]+du,y(...q)+lift+r,q[1]+dv],[w[0]+du,y(...w)+lift+r,w[1]+dv],r,c,6)
      for(let k=0;k<=Math.floor(l/2.1);k++){
        const t=(k+.3)/(Math.floor(l/2.1)+1),u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
        s.box(u+du,y(u,v)+lift/2,v+dv,.14,lift+.02,.14,'#6d6b64')
      }
    }
  }
}

function gallery(s:Section){
  // Four pipes lie on a tray along the south wall.
  for(let i=0;i<4;i++)s.pipe([-7,46.78,.68+i*.27],[-3.05,46.78,.68+i*.27],.08,i%2?rail:'#c2bfb4',7)
  for(const u of [-6.6,-5,-3.4])s.box(u,(f+46.52)/2,1.1,.09,46.52-f,1.05,dark)
  s.pipe([6.2,47.72,-1.75],[6.2,47.72,.1],.13,'#bdbbb2',9)
  for(const v of [-1.55,-.05])s.pipe([6.2,f,v],[6.2,47.7,v],.09,'#bdbbb2',7)
  s.post(-.3,f,-1.4,.24,1.24,'#5f5b54',9)
  for(let i=0;i<=8;i++)s.box(2.75+3.05*i/8,47.44,.33,.05,.04,.96,'#7e7c74')
  exhaust(s,3,4.04,45.5,.22,1.77)
  // Swan necks at the south-west corner of the gallery.
  for(const [u,v] of [[-9.45,2.68],[-8.75,2.68],[-7.12,2.4]])s.post(u,44.85,v,.09,2.5,rail,7)
  s.pipe([-9.45,47.38,2.68],[-8.75,47.4,2.68],.09,rail,7)
  s.pipe([-8.75,47.36,2.68],[-7.12,47.24,2.4],.06,rail,6)
}

// Pipe rack from the central roof to the units on the south arm.
function southRack(s:Section,detail:boolean){
  s.block(-6.68,-5.72,44.6,44.72,11.2,12.35,detail?rail:pipe)
  if(!detail){s.block(-2.95,-2.1,44.6,44.8,11.3,14.45,pipe);return}
  s.block(-2.98,-2.02,44.6,44.66,11.2,14.45,'#8f8d86')
  for(const u of [-2.84,-2.5,-2.16])s.pipe([u,44.74,11.2],[u,44.74,14.45],.09,pipe,7)
  for(const v of [11.75,13.2,14.4])s.box(-2.5,(roof+44.6)/2,v,.08,44.6-roof,.08,rail)
  for(const u of [-6.55,-6.2,-5.85])s.pipe([u,44.52,11.2],[u,44.52,12.4],.075,u===-6.2?rust:pipe,6)
  for(const u of [-6.55,-5.85])s.pipe([u,44.56,12.35],[u,43.2,13.1],.075,pipe,6)
  s.pipe([-5.6,41.45,16.6],[-5.6,41.45,19.5],.09,rail,6)
  for(const v of [17.4,18.7])s.box(-5.6,41.33,v,1.5,.13,.5,dark)
  for(let i=0;i<=11;i++)s.box(-2.05+6.6*i/11,44.35,14.82,.06,.05,2.7,'#bebdb0')
  // Conduits on the inner side of the east air handler.
  for(const u of [14.02,14.27])s.pipe([u,42.88,-1.05],[u,42.88,.7],.06,pipe,6)
  s.pipe([13.5,44.2,-.62],[14.7,44.52,-.72],.07,pipe,6)
  for(const v of [-.9,.55])s.box(14.15,42.05,v,.5,1.6,.07,rail)
}

// Phone antennas fixed outside the copings: arm, position along the wall,
// face of the wall and number of panels, as found in the returns and on
// the 2026 aerial. Side walls are listed by the arm they belong to.
export const antennas:{k:number;wall:number;at:number[]}[]=[
  {k:1,wall:longArm,at:[-9.1,-7.9,-6.5,-5.2,3.35,4.4,6,7.45]},
  {k:0,wall:shortArm,at:[-9.45,-8,-6.3,-5.1,-3.6,-2.25,3.6,7.6,10.35]},
  {k:3,wall:longArm,at:[9.2,7.8,6.4,4.75]},
]
export const sideAntennas:{k:number;sign:number;at:number[]}[]=[
  {k:1,sign:1,at:[19.75,19,17.55]},{k:3,sign:-1,at:[15.2,16.5,17.2]},{k:3,sign:1,at:[14,15.3,16.8]},
  {k:2,sign:-1,at:[19.6,18.8,17.8]},{k:2,sign:1,at:[19.8,16.9,16.1]},
]
function antenna(s:Section,u:number,wide:boolean){
  s.box(u,41.92,.52,wide?.33:.2,1.95,.14,'#d3d6d6')
  s.box(u,41.92,.4,.09,1.6,.09,'#8b8f90')
  for(const y of [42.5,41.75])s.pipe([u,y,.38],[u,y,-.3],.028,rail,5)
  s.pipe([u,42.5,-.3],[u,41.35,-1.15],.03,rail,5)
  s.post(u,41.3,-.98,.045,1.3,rail,6)
}
function masts(s:Section){
  for(const {k,wall,at} of antennas){
    const t=s.turn(0,0,k*Math.PI/2)
    at.forEach((u,i)=>antenna(t.turn(u,wall),0,i%3!==1))
    const lo=Math.min(...at),hi=Math.max(...at)
    // A pipe rail behind the coping links the brackets of each cluster.
    for(const [a,b] of lo<0&&hi>0?[[lo,Math.max(...at.filter(x=>x<0))],[Math.min(...at.filter(x=>x>0)),hi]]:[[lo,hi]])
      t.pipe([a-.4,capTop+.17,wall-1],[b+.4,capTop+.17,wall-1],.035,rail,5)
  }
  for(const {k,sign,at} of sideAntennas){
    const t=s.turn(0,0,k*Math.PI/2)
    for(const r of at)antenna(t.turn(sign*11.25,r,-sign*Math.PI/2),0,true)
  }
}

export function towerPlant(s:Section,detail:boolean){
  for(const unit of units)if(detail||unit.far)casing(s,unit,detail)
  flues(s,detail)
  southRack(s,detail)
  if(!detail)return
  gallery(s)
  elbows(s)
  pipework(s)
  masts(s)
}
