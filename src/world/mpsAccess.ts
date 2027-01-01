import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FORMED,GLASS,LIGHT,PRECAST,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {courtPaving} from './highBayPaving'
import {
  athletics,athleticsGrid,booth,brenApproach,brenFar,brenGrade,brenGrid,brenNear,crossingX,
  driveway,edge,mainRoad,mainWalk,mesaEntry,outerX,pavement,
} from './mpsAccessSite'
import {cast,concrete,gold,metal,navy,trim,white} from './mpsFrame'
import {arc,brenDoor,levels,radius,split} from './mpsPlan'

const barrier='#66726c',wall='#b2a697',yellow='#dba43c'
type Grade=(u:number,v:number)=>number

// All markings follow the grade of their own lane. Keep the directional
// arrows legible looking in from Athletics Road as well as looking out.
function paint(s:Section,y:Grade){
  const p=(u:number,v:number)=>s.at(u,y(u,v)+.018,v)
  return (x:number,z:number,u:number,v:number,w:number,tint=white)=>{
    const l=Math.hypot(u-x,v-z),a=(v-z)*w/(2*l),b=(x-u)*w/(2*l)
    s.g.quad(p(x-a,z-b),p(u-a,v-b),p(u+a,v+b),p(x+a,z+b),tint)
  }
}
function arrow(s:Section,y:Grade,u:number,v:number,theta:number){
  const c=Math.cos(theta),d=Math.sin(theta)
  const pt=(x:number,z:number):XYZ=>{
    const a=u+c*x-d*z,b=v+d*x+c*z
    return s.at(a,y(a,b)+.019,b)
  }
  s.g.quad(pt(-1.79,-.093),pt(-1.79,.093),pt(.527,.093),pt(.527,-.093),white)
  s.g.tri(pt(.472,-.609),pt(.472,.609),pt(1.557,0),white)
}
function guard(s:Section,line:XY[],grade:Grade,near:boolean){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],h=grade(x,z),y=grade(u,v)
    for(const a of near?[.244,.611,1.093]:[1.093])
      s.pipe([x,h+a,z],[u,y+a,v],a>1?.051:.028,barrier,4)
    if(!near)continue
    const n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/1.596))
    for(let j=0;j<n||j===n&&i===line.length-1;j++){
      const t=j/n
      s.box(x+(u-x)*t,h+(y-h)*t+.554,z+(v-z)*t,.074,1.144,.077,barrier)
    }
  }
}

function brenRamp(s:Section,text?:Inscriptions){
  const n=new Section(s.g,brenGrid)
  courtPaving(n,brenApproach)
  for(const line of [brenNear,brenFar]){
    const points:XY[]=[-9.454,-7.57,-5.446,-2.65,-.62,.08].map(x=>[x,line(x)])
    guard(n,points,brenGrade,!!text)
  }
  for(const u of [-6.68,-.3])n.block(u-.166,u+.166,-7.49,brenGrade(u)-.126,brenNear(u),brenFar(u),cast,FORMED)
  const t=n.turn(0,0,Math.PI/2)
  const mid=(brenDoor[0]+brenDoor[1])/2
  t.box(mid,levels[2]+.287,.037,3.959,.621,.097,navy)
  text?.put(t.at(mid,levels[2]+.297,.108),t.grid.angle,'MESA PARKING STRUCTURE',3.57,.271,white)
}

function kiosk(n:Section,text?:Inscriptions){
  const {u,v,w,d}=booth,top=-5.662,h=driveway(u,v)
  const p=n.turn(u,v)
  p.box(0,h+.084,0,w+1.856,.194,d+.514,yellow)
  p.box(0,h+.61,0,w,1.034,d,trim,PRECAST)
  p.block(-w/2,w/2,h+1.08,top-.308,-d/2,d/2,'#455b62',GLASS,3)
  p.box(0,top-.169,0,w+.367,.348,d+.403,trim)
  p.box(0,top+.021,0,w+.373,.054,d+.433,white)
  if(!text)return
  for(const k of [-1,1]){
    const side=p.turn(0,0,k>0?0:Math.PI)
    for(const x of [-w/2,-.451,.451,w/2])side.box(x,h+1.921,d/2,.063,1.615,.059,metal)
    side.box(0,h+1.167,d/2+.057,3.284,.093,.254,metal)
    side.box(0,top-.166,d/2+.196,3.227,.314,.051,navy)
    text.put(side.at(0,top-.171,d/2+.239),side.grid.angle,'UCI  PARKING',1.952,.196,white)
    for(const a of [-.687,.687]){
      p.post(k*(w/2+.56),h+.133,a,.068,.962,gold,6)
      p.post(k*(w/2+.56),h+1.046,a,.069,.071,white,6)
    }
  }
  p.box(0,top+.127,0,.684,.176,.57,metal)
}
function athleticsRoad(s:Section,text?:Inscriptions){
  const n=new Section(s.g,athleticsGrid)
  courtPaving(n,athletics)
  kiosk(n,text)
  const face=n.turn(0,0,-Math.PI/2)
  const y=levels[1]-split+.302
  face.box(20.817,y,.055,6.805,.704,.11,navy)
  if(!text)return
  text.put(face.at(20.817,y,.13),face.grid.angle,'MESA PARKING STRUCTURE',5.941,.399,white)
  const stroke=paint(n,driveway)
  for(const z of [-19.474,-18.936])stroke(7.623,z,30.77,z,.119,yellow)
  for(let i=0;i<20;i++)stroke(8.231+i*1.11,-19.418,8.791+i*1.11,-18.99,.096,yellow)
  // Two tapering hatched islands protect the booth and the roadside tree.
  for(const z of [-24.215,-22.21]){
    stroke(7.772,-22.215,15.761,z,.11)
    stroke(19.172,z,z< -23?27.344:29.652,z,.109)
  }
  stroke(27.344,-24.215,29.652,-22.21,.11)
  for(let i=0;i<5;i++){
    const a=9.878+i*1.109
    stroke(a,-22.216,a+.743,-22.215-.248*(a+.743-7.772),.159)
  }
  for(let i=0;i<7;i++)stroke(19.811+i*1.123,-22.231,20.941+i*1.123,-24.172,.112)
  arrow(n,driveway,17.191,-20.791,Math.PI)
  arrow(n,driveway,17.875,-17.494,0)
  for(const k of [-26.332,-16.199])n.box(.643,levels[0]-split+.588,k,.181,1.224,.182,gold)
}

function frontage(s:Section,text?:Inscriptions){
  courtPaving(s,mesaEntry)
  const guardLine=(l:number[])=>guard(s,l.map(x=>[x,edge(x)]),pavement,!!text)
  guardLine([-46,-41,-35,-31.904])
  guardLine([-27.259,-24,-20,-16,-12,-8,-4,1,4.784,7.459])
  guard(s,[31.462,34.164,38.081,42.178,46.56,51.435,54.611].map(z=>[7.459,z]),mainWalk,!!text)
  // The retaining wall encloses the narrow garden well next to the lift.
  s.block(6.12,7.467,-7.798,-3.627,31.189,37.489,wall,FORMED)
  s.block(6.149,7.457,-3.639,-3.479,31.185,37.486,trim)
  s.turn(14.375,31.295,-.035).box(0,.202,0,7.804,.745,.143,navy)
  s.box(1.415,6.895,37.415,6.777,.869,.147,navy)
  if(!text)return
  text.put(s.at(14.375,.223,31.388),s.grid.angle-.035,'MESA PARKING STRUCTURE',6.164,.433,white)
  text.put(s.at(1.415,6.891,37.507),s.grid.angle,'MESA PARKING STRUCTURE',6.148,.426,white)
  for(const x of [12.601,17.169]){
    s.box(x,-.421,30.572,1.249,.065,.214,metal)
    s.box(x,-.459,30.572,1.147,.03,.148,white,LIGHT)
  }
  const mark=paint(s,mainRoad),divide=(z:number)=>15.436+.097*(z-35)
  const yellowLine=(x:number)=>55.386-.103*(x-11.6)
  for(const v of [31.317,36.731,42.115,47.45])mark(divide(v),v,divide(v+5.34),v+5.34,.123,gold)
  mark(11.472,53.044,17.139,52.47,.267)
  for(const z of [46.561,49.018,51.398])mark(13.794,z,13.804,z+.835,.117)
  arrow(s,mainRoad,18.432,46.518,-1.752)
  arrow(s,mainRoad,12.613,43.639,1.522)
  arrow(s,mainRoad,15.124,43.525,1.522)
  for(const x of [12.683,15.509])
    text.put(s.at(x,mainRoad(x,50.934)+.043,50.934),s.grid.angle+Math.PI-.09,'STOP',2.016,1.958,white,Math.PI/2-.029)
  for(const dz of [0,3.235])mark(crossingX(56),55.367+dz,outerX(54+dz),54.286+dz,.199,yellow)
  for(let i=0;i<7;i++){
    const x=12.226+i*1.624,z=yellowLine(x)
    mark(x,z,x+.328,z+3.23,.41,yellow)
  }
  // Exposed edges of each lane opening at the street front.
  for(const u of [3.32,15.18]){
    const t=s.turn(...arc(u,0),-u/radius)
    t.block(-.113,.113,-3.569,-.216,28.033,28.703,concrete,PRECAST)
    t.box(0,-2.994,28.815,.109,.71,.083,yellow,ALUMINUM)
  }
}

export function mpsAccess(s:Section,text?:Inscriptions){
  brenRamp(s,text)
  athleticsRoad(s,text)
  frontage(s,text)
}
