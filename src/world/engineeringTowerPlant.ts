import type {Section} from './construction'
import {ALUMINUM,LOUVER,WALL,shade,type Tint,type XYZ} from './mesh'
import {duct,exhaust} from './roofWorks'
import {capTop,hip,longArm,roof,shortArm,trench} from './engineeringTowerPlan'

const pale='#dcdad0',grey='#a3a199',dark='#7f7d76',rail='#a2a19b',tan='#b3a284',rust='#94604c',pipe='#c3c0b6'

// Plan rectangles [u0, u1, v0, v1] and the measured top of each unit. The
// same list drives both levels of detail and the roof tests.
export type Unit={at:[number,number,number,number];top:number;base?:number;c:Tint;m?:number;far?:boolean}
export const units:Unit[]=[
  // Air handlers on the two long arms. Both sit towards the north, so one
  // is a mirror image of the other in u but not in v.
  {at:[-19.15,-15.45,-3.95,3.65],top:44.47,c:pale,m:LOUVER,far:true},
  {at:[-20.3,-19.15,-5.4,-2.1],top:44.43,c:grey,far:true},
  {at:[-20.55,-19.15,-2.1,3.6],top:43.68,c:dark,far:true},
  {at:[-19.15,-17.05,-5.35,-4.4],top:44.43,c:grey,far:true},
  {at:[-15.45,-14.65,-1.25,-.1],top:44.55,base:42.9,c:dark},
  {at:[15.45,19.25,-3.95,3.85],top:44.45,c:pale,m:LOUVER,far:true},
  {at:[19.25,20.25,-5.2,-2.2],top:44.4,c:grey,far:true},
  {at:[19.25,20.6,-2.2,3.85],top:43.68,c:dark,far:true},
  {at:[17.2,19.25,-5.2,-4.4],top:44.4,c:grey,far:true},
  {at:[14.65,15.45,-1.2,-.1],top:44.55,base:42.9,c:dark},
  // Low trunks along the inside of the end parapets.
  {at:[-22.03,-20.65,-8.5,-2.15],top:42.39,c:grey,far:true},
  {at:[-22.03,-20.72,2.1,8.45],top:42.34,c:grey,far:true},
  {at:[20.55,22.03,2.3,10],top:42.46,c:grey,far:true},
  {at:[20.82,22.03,-9.9,-2.3],top:42.39,c:grey,far:true},
  {at:[-21.9,-20.65,-9.7,-8.55],top:42.93,c:pale},
  {at:[-21.9,-20.65,8.5,9.7],top:42.95,c:pale},
  {at:[-16.75,-15.48,5.2,7.2],top:43.51,c:pale,m:LOUVER,far:true},
  {at:[-16.75,-15.48,7.5,9.68],top:43.51,c:pale,m:LOUVER,far:true},
  {at:[-14.85,-13.45,-7.85,-6.55],top:42.67,c:grey},
  {at:[-14.85,-13.45,-6.3,-5.2],top:42.67,c:grey},
  {at:[-14.85,-13.45,-4.95,-3.85],top:42.67,c:grey},
  {at:[-14.6,-12.7,-10.25,-9.2],top:41.32,c:dark},
  {at:[14.35,15.45,-6.7,-5.4],top:43.92,c:pale,m:LOUVER,far:true},
  {at:[15.75,17.05,-6.5,-5.4],top:43.88,c:pale,m:LOUVER,far:true},
  {at:[15.75,17.05,-7.72,-6.7],top:43.9,c:pale,m:LOUVER,far:true},
  {at:[13.1,15.15,-8.1,-6.95],top:43.06,c:grey},
  // Condensers and the ribbed unit on the south arm, one curb on the north.
  {at:[-2.15,4.65,13.35,16.1],top:44.33,base:41.55,c:'#d9d8c9',m:LOUVER,far:true},
  {at:[-7,-4.6,12.95,14.75],top:43.26,c:pale,m:LOUVER,far:true},
  {at:[-7,-5.1,15.1,16.6],top:43.12,c:pale,m:LOUVER,far:true},
  {at:[-7.8,-6.82,-13.55,-12.4],top:41.96,c:'#5e80a4'},
  // Equipment gallery. The two ends are at different levels.
  {at:[2.6,5.95,-.17,.83],top:47.42,base:trench.floor,c:grey,m:LOUVER,far:true},
  {at:[2.65,5.87,-1.72,-.45],top:46.61,base:trench.floor,c:tan,far:true},
  {at:[-7.55,-4.48,-1.72,-.1],top:46.59,base:trench.floor,c:tan,far:true},
  {at:[7.5,8.75,-.85,.2],top:46.6,base:trench.upper,c:pale},
  // Fans and boxes standing on the slopes of the central roof.
  {at:[-3.75,-2.75,-4.9,-3.1],top:46.58,base:45.4,c:grey},
  {at:[-5.2,-4.1,-3.65,-2.7],top:46.44,base:45.4,c:pale},
  {at:[3.1,4,-4.3,-2.65],top:46.66,base:45.4,c:grey},
  {at:[4.7,5.7,-3.75,-2.55],top:46.5,base:45.3,c:pale},
  {at:[3.2,4.7,2.35,3.75],top:46.42,base:45.4,c:pale},
  {at:[6.22,7.25,8.1,9.7],top:46.54,base:44.7,c:grey,far:true},
]

function casing(s:Section,{at:[a,b,c,d],top,base=roof,c:tint,m=WALL}:Unit,detail:boolean){
  const h=top-base
  if(!detail){s.block(a,b,base,top,c,d,tint,m);return}
  const lid=Math.min(.09,h*.4)
  if(h>.8){
    s.block(a+.08,b-.08,base-.02,base+.16,c+.08,d-.08,'#666662')
    s.block(a,b,base+.16,top-lid,c,d,shade(tint,.94),m)
  }else s.block(a,b,base-.02,top-lid,c,d,shade(tint,.94),m)
  s.block(a-.035,b+.035,top-lid,top,c-.035,d+.035,tint)
}

// Tapered elbows between the fans and the trunks at the parapet.
function elbows(s:Section){
  const y=42.5,r=.32
  const runs:XYZ[][]=[
    [[-20.65,y,-9.1],[-19.1,y,-9.15],[-18.05,y,-8.55],[-17.85,y,-7.45]],
    [[-20.65,y,9.1],[-19.1,y,9.2],[-18.0,y,8.6],[-17.75,y,7.2]],
    [[21.35,y,-8.9],[19.9,y,-9.05],[18.95,y,-8.4],[18.8,y,-7.1]],
    [[21.45,y,9.3],[20,y,9.1],[19.05,y,8.3],[18.9,y,6.95]],
  ]
  for(const run of runs){
    for(let i=1;i<run.length;i++)s.pipe(run[i-1],run[i],r,'#cfcdc3',9)
    const [u,,v]=run[3]
    s.box(u,41.72,v,1.05,.96,1.05,grey)
    s.box(u-.75*Math.sign(u),41.74,v+.1,.7,.8,.8,pale)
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

// Pipes follow the slopes, so only their plan was traced. Clearances and
// diameters are inferred from their shadows.
const runs:{p:[number,number][];r:number;c:Tint;n?:number}[]=[
  {p:[[-11,-10.75],[-2.65,-5.3],[-2.5,-2.4]],r:.07,c:pipe,n:2},
  {p:[[-10,-10],[-7.85,-5.2],[-8.1,-2.6],[-4.6,-2.6]],r:.065,c:rust},
  {p:[[10.6,-10.9],[3.1,-5]],r:.09,c:pipe},
  {p:[[10.85,-10.6],[4.55,-4.4]],r:.11,c:rust},
  {p:[[11.05,-10.2],[5,-4.2]],r:.11,c:pipe,n:2},
  {p:[[11.1,-9.2],[7.05,-5.9],[7,-2.4]],r:.07,c:pipe},
  {p:[[8.65,-7.6],[8.65,-2.4]],r:.06,c:rail},
  {p:[[9.25,-7.6],[9.25,-2.4]],r:.06,c:rail},
  {p:[[-2.6,2.3],[-8,2.55],[-10.2,3.2],[-10.35,9.9],[-11.05,10.6]],r:.075,c:pipe,n:2},
  {p:[[-7.75,2.3],[-6,7.3],[-5.9,11.1]],r:.085,c:rust},
  {p:[[-2.45,2.6],[-2.45,11.1]],r:.09,c:pipe},
  {p:[[3.2,5.2],[6.9,6.4],[11.1,10.4]],r:.1,c:pipe},
]
function pipework(s:Section){
  const y=(u:number,v:number)=>hip(Math.max(Math.abs(u),Math.abs(v)))
  for(const {p,r,c,n=1} of runs)for(let j=0;j<n;j++){
    const o=(j-(n-1)/2)*(2.6*r)
    for(let i=1;i<p.length;i++){
      const [a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
      const du=-(b[1]-a[1])/l*o,dv=(b[0]-a[0])/l*o
      // Two straight lengths meet wherever a run crosses a hip.
      const half:[number,number]=[(a[0]+b[0])/2,(a[1]+b[1])/2]
      for(const [q,w] of [[a,half],[half,b]])
        s.pipe([q[0]+du,y(...q)+.13+r,q[1]+dv],[w[0]+du,y(...w)+.13+r,w[1]+dv],r,c,6)
      for(let k=0;k<=Math.floor(l/2.1);k++){
        const t=(k+.3)/(Math.floor(l/2.1)+1),u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
        s.box(u+du,y(u,v)+.06,v+dv,.16,.13,.16,'#6d6b64')
      }
    }
  }
}

function gallery(s:Section,detail:boolean){
  const f=trench.floor
  // Pipe bank along the south wall and the bridge across the raised end.
  if(!detail){s.block(-7.8,-3.3,46.5,46.85,.45,1.62,rail);return}
  for(let i=0;i<4;i++)s.pipe([-7.8,46.76,.55+i*.3],[-3.3,46.76,.55+i*.3],.085,i%2?rail:'#c2bfb4',7)
  for(const u of [-7.2,-5.5,-3.8])s.box(u,(f+46.62)/2,1.02,.09,46.62-f,1.1,dark)
  s.pipe([6.2,47.72,-1.75],[6.2,47.72,.1],.18,'#bdbbb2',9)
  for(const v of [-1.55,-.05])s.pipe([6.2,f,v],[6.2,47.7,v],.1,'#bdbbb2',7)
  duct(s,-3.2,-.95,2.3,.35,f+.32,.62,.6,'#a79a83')
  for(const [u,v] of [[-1.55,-1.35],[.55,-1.35],[-1.55,1.2],[.6,1.2]])s.post(u,f,v,.27,1.1,'#5f5b54',9)
  for(let i=0;i<=8;i++)s.box(2.75+3.05*i/8,47.44,.33,.05,.04,.96,'#7e7c74')
  exhaust(s,3,4.15,45.45,.26,1.8)
  for(const [u,v] of [[-9.45,2.65],[-8.75,2.65],[-7.15,2.4]])s.post(u,45.4,v,.11,2.02,rail,7)
  s.pipe([-9.45,47.36,2.65],[-7.15,47.3,2.4],.07,rail,6)
}

// Pipe rack from the central roof to the units on the south arm.
function southRack(s:Section,detail:boolean){
  if(!detail){s.block(-2.85,-2.05,44.55,44.84,11.3,14.45,pipe);return}
  for(const u of [-2.72,-2.42,-2.14])s.pipe([u,44.74,11.2],[u-.22,44.7,14.45],.1,pipe,7)
  for(const v of [11.75,13.2,14.4])s.box(-2.5,(roof+44.6)/2,v,.08,44.6-roof,.08,rail)
  for(const u of [-6.55,-6.2,-5.85])s.pipe([u,44.6,11.2],[u,44.6,12.85],.075,u===-6.2?rust:pipe,6)
  for(const u of [-6.55,-5.85])s.pipe([u,44.58,12.8],[u,43.2,13.1],.075,pipe,6)
  s.pipe([-5.6,41.45,16.6],[-5.6,41.45,19.5],.09,rail,6)
  for(const v of [17.4,18.7])s.box(-5.6,41.33,v,1.5,.13,.5,dark)
  for(let i=0;i<=11;i++)s.box(-2.05+6.6*i/11,44.35,14.72,.06,.05,2.7,'#bebdb0')
  // Conduits on the inner side of the east air handler.
  for(const u of [13.75,14.15,14.55])s.pipe([u,42.55,-4.7],[u,42.55,.2],.07,pipe,6)
  for(const v of [-4.4,-2.2,0])s.box(14.15,42,v,1.1,1.05,.07,rail)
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
      s.turn(0,0,k*Math.PI/2).pipe([a-.4,capTop+.17,wall-1],[b+.4,capTop+.17,wall-1],.035,rail,5)
  }
  for(const {k,sign,at} of sideAntennas){
    const t=s.turn(0,0,k*Math.PI/2)
    for(const r of at)antenna(t.turn(sign*11.25,r,-sign*Math.PI/2),0,true)
  }
}

export function towerPlant(s:Section,detail:boolean){
  for(const unit of units)if(detail||unit.far)casing(s,unit,detail)
  flues(s,detail)
  gallery(s,detail)
  southRack(s,detail)
  if(!detail)return
  elbows(s)
  pipework(s)
  masts(s)
}
