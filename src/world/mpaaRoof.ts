import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,STANDING_SEAM} from './mesh'
import {back,bar,east,elbow,end,entrance,first,firstFront,last,lastFront,lowRim,middle,
  rearRim,rim,roofY,west,crown} from './mpaaPlan'

const chalk='#ded8cb',steel='#878784',plant='#d7d1bd',membrane='#694740'

// The tall parapet carries on behind the lower, projecting bays. Cap the
// inside of each turn as well. The outermost face belongs to the brickwork.
function parapet(t:Section,a:number,b:number,h:number,hidden=false){
  const d=h===lowRim?.22:.31
  t.face(b,a,23.18,h-.044,-d,'#a39382')
  if(hidden)t.face(a,b,23.19,h-.044,0,'#ad9482')
  t.block(a,b,h-.05,h,-d-.018,.025,chalk,ALUMINUM)
}

function deck(s:Section,l:number,r:number,v:number,w:number){
  const p=(x:number,z:number)=>s.at(x,roofY(x,z),z)
  s.g.quad(p(l,v),p(l,w),p(r,w),p(r,v),membrane,MEMBRANE,r-l,w-v)
}

function screens(t:Section,length:number,n:number,detail:boolean){
  const plinth=23.94
  t.block(0,length,23.19,plinth,-.159,.121,'#837466')
  for(const y of [plinth,crown-.072])
    t.box(length/2,y+.036,0,length,.072,.123,chalk,ALUMINUM)
  if(!detail){
    t.block(0,length,plinth+.072,crown-.072,-.031,.031,steel,LOUVER,1,15)
    return
  }
  for(let i=0;i<=n;i++){
    const u=length*i/n
    t.box(u,(plinth+crown)/2,-.084,.092,crown-plinth,.132,chalk,ALUMINUM)
    if(i&&i<n)t.pipe([u,plinth,-.707],[u,plinth+1.92,-.098],.037,steel,4)
  }
  // The gaps are open on both sides so the screen casts its ladder shadow.
  for(let i=0;i<14;i++)t.box(length/2,plinth+.207+i*.216,.023,length,.15,.074,steel,ALUMINUM)
}

function fan(s:Section,u:number,v:number){
  s.post(u,27.079,v,.717,.065,'#b6b2a1',12,.703,ALUMINUM)
  s.post(u,27.142,v,.641,.01,'#3d3e39',12)
  for(let i=0;i<5;i++){
    const blade=s.turn(u,v,i*2*Math.PI/5)
    blade.lid(.105,.576,-.078,.082,27.159,'#858377',ALUMINUM)
  }
  s.post(u,27.157,v,.149,.02,'#c0bdb0',8)
}

// City of Irvine 2024 and 2026 orthophotos resolve five exhaust fans,
// the return duct elbow and the service pads west of the enclosure.
function equipment(s:Section,detail:boolean){
  const l=-4.03,r=10.46
  s.block(l+.1,r-.1,23.245,24.2,-6.92,-2.1,'#8b8679')
  s.block(l,r,24.19,27.086,-7.09,-1.96,plant,ALUMINUM)
  s.lid(l+3.36,r-.01,-7.08,-1.97,27.097,'#e5ddc4',STANDING_SEAM)
  s.block(-.21,1.71,23.5,26.485,-1.965,.571,chalk,ALUMINUM)
  s.block(1.71,3.42,24.85,25.81,-1.965,.571,'#b6b1a2',LOUVER)
  s.block(3.42,7.17,24.85,26.225,-1.965,.571,chalk,ALUMINUM)
  const elbow=s.turn(7.17,-1.96)
  const sweep=(angle:number,h:number)=>elbow.at(2.531*Math.sin(angle),h,2.531*Math.cos(angle))
  for(let i=0;i<6;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12
    elbow.g.quad(sweep(b,24.85),sweep(b,26.515),sweep(a,26.515),sweep(a,24.85),plant,ALUMINUM)
    elbow.g.tri(elbow.at(0,26.515,0),sweep(a,26.515),sweep(b,26.515),chalk,ALUMINUM)
  }
  s.block(-11.42,-8.7,23.27,23.825,-6.81,-2.38,'#b8b09b')
  s.block(-11.34,-10.08,23.8,25.515,-6.09,-4.68,steel,LOUVER)
  s.post(-9.84,23.79,-3.79,.438,2.35,'#b6b2a4',10,.395,ALUMINUM)
  s.block(-29.67,-28.13,23.32,24.002,-7.65,-6.12,chalk,ALUMINUM)
  if(!detail)return
  for(const [u,v] of [[-2.91,-3.115],[-2.91,-4.53],[-2.91,-5.955],[-1.51,-3.825],[-1.51,-5.235]])fan(s,u,v)
  for(const x of [-.08,1.75,3.39,4.38,5.38,6.35,7.175])
    s.box(x,x<1?26.499:x<3?25.82:26.24,-.694,.047,.034,2.547,steel,ALUMINUM)
  for(let i=1;i<=5;i++)s.g.rod(elbow.at(0,26.53,0),sweep(i*Math.PI/12,26.53),.016,steel,4)
  for(const [x,z,w] of [[-.132,-5.93,1.086],[1.92,-2.525,.925],[5.96,-2.525,.925]])
    s.box(x,27.139,z,w,.083,.65,'#c1bcad',ALUMINUM)
  for(const h of [24.64,25.05]){
    s.pipe([-11.33,h,-5.81],[-11.33,h,-3.8],.08,steel)
    s.pipe([-11.33,h,-3.8],[-9.84,h,-3.8],.08,steel)
  }
  for(let i=0;i<11;i++){
    const x=-27.52+i*1.26
    s.box(x,roofY(x,-6.77)+.064,-6.77,1.202,.13,.944,'#ad9f8c')
  }
  for(const [x,z] of [[19.5,9.08],[21.59,11.67],[16.91,-3.93],[25.54,14.99]]){
    s.post(x,roofY(x,z)-.06,z,.213,.435,steel,8)
    s.post(x,roofY(x,z)+.368,z,.301,.103,chalk,8,.238)
  }
}

export function mpaaRoof(s:Section,detail:boolean){
  const runs=[west,-19.55,-17.4,first,middle,last,elbow,east]
  for(let i=1;i<runs.length;i++){
    const a=runs[i-1],b=runs[i]
    deck(s,a,b,back,2)
    deck(s,a,b,2,[0,bar,bar,bar,firstFront,entrance,lastFront,end][i])
  }
  const side=Math.PI/2
  parapet(s.turn(0,bar),west,first,rim)
  parapet(s.turn(0,bar),first,elbow,rim,true)
  parapet(s.turn(elbow,0,side),bar,lastFront,rim,true)
  parapet(s.turn(elbow,0,side),lastFront,end,rim)
  parapet(s.turn(0,end),elbow,east,rim)
  parapet(s.turn(east,0,-side),-end,-back,rim)
  parapet(s.turn(west,0,side),back,bar,rim)
  parapet(s.turn(0,back,Math.PI),-east,-west,rearRim)
  for(const [x,b,v,z] of [[first,middle,bar,firstFront],[middle,last,firstFront,entrance],
    [last,elbow,entrance,lastFront]]){
    parapet(s.turn(x,0,side),v,z,lowRim)
    parapet(s.turn(0,z),x,b,lowRim)
  }
  screens(s.turn(-13.11,1.35),27.88,14,detail)
  screens(s.turn(-13.11,-7.06,side),8.41,4,detail)
  screens(s.turn(14.77,1.35,-side),8.41,4,detail)
  equipment(s,detail)
}
