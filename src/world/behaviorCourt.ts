import {Section} from './construction'
import {ALUMINUM,BOND,EXPOSED,GATEWAY_PAVING,MOWN,MULCH,PLAZA_PAVING,type Batch} from './mesh'
import {behaviorGrid,plan,outlineAt,type XY} from './surveySites'
import {bench} from './fixtures'
import type {Seat} from './streets'
import {behaviorLevel,courts,fence,patio,fieldLights,foreland,mallGrade,meadowEdge,
  roundCorner,bedLevel,streetBed,treeEdge,streetTurn,walkEnd,rampSection,rampBack,rampInside,rampY,eastDining,mallRows,streetGrates,plantedEdge,type FieldPoint} from './behaviorSite'
import {towerT,white,zinc,gold} from './behaviorPlan'
import {courtyardTable,umbrella} from './terraceFurniture'
import {slope} from './plazaRails'
import {bell} from './plazaGarden'

const trim='#d7c9af',joint='#aa9d89',edge='#c1afa0',metal='#535654'
const fields={
  rose:[GATEWAY_PAVING,'#b48b71'],lawn:[MOWN,'#899757'],
  soil:[MULCH,'#806145'],walk:[PLAZA_PAVING,'#c0b3a4']
} as const

function paving(s:Section){
  const {g,at}=s
  const borders=new Map<string,[FieldPoint,FieldPoint]>()
  const xyz=([x,z,y]:FieldPoint)=>at(x,y,z)
  const key=(p:FieldPoint)=>p.map(v=>v.toFixed(3)).join(',')
  for(const f of courts){
    const [a,b,c]=f.p
    const [mode,colour]=fields[f.finish]
    const clockwise=(b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1])
    const path=clockwise?[a,b,c]:[a,c,b]
    g.tri(xyz(path[2]),xyz(path[1]),xyz(path[0]),colour,mode)
    for(let i=0;i<3;i++){
      const a=path[i],b=path[(i+1)%3]
      if(!borders.delete(key(b)+'/'+key(a)))borders.set(key(a)+'/'+key(b),[a,b])
    }
  }
  for(const [a,b] of borders.values()){
    const lo=Math.min(a[2],b[2])-1.852
    g.quad(at(a[0],lo,a[1]),xyz(a),xyz(b),at(b[0],lo,b[1]),edge,EXPOSED)
  }
}
function line(s:Section,a:XY,b:XY,y:number,h:number,w:number,t:number,colour:string){
  const start=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
  slope(start,0,Math.hypot(b[0]-a[0],b[1]-a[1]),y,h,0,w,t,colour)
}
function grade(x:number,z:number){
  return behaviorLevel(x,z)??behaviorLevel(x+.002,z)??foreland(x,z)
}
function border(s:Section,a:XY,b:XY,w:number,h=.013){
  line(s,a,b,grade(...a)+h,grade(...b)+h,w,h+.131,trim)
}
function curvedWalk(s:Section){
  // The same scoring continues through the curved ends of the lawn.
  const steps=23
  let p:XY=[roundCorner(8.793),8.793]
  for(let i=1;i<=steps;i++){
    const z=8.793+.68*i
    const q:XY=[roundCorner(z),z]
    border(s,p,q,.279)
    p=q
  }
  for(const [x,z] of [[14.679,16.212],[19.326,21.323]]){
    const r=x>16?2.035:2.739
    for(let j=0;j<9;j++){
      const v=.1463*j
      const pt=(v:number):XY=>[x+r*Math.cos(v),z+r*Math.sin(v)]
      border(s,pt(v),pt(v+.1463),.264)
    }
  }
  border(s,[21.628,14.153],[43.984,14.153],.179,.046)
  for(let i=0;i<6;i++){
    const a=22.019+i*3.756,b=a+3.756
    border(s,[a,meadowEdge(a)-.018],[b,meadowEdge(b)-.018],.171,.044)
  }
  border(s,[21.921,17.753],[19.323,16.294],.161,.038)
  border(s,[19.323,16.294],[21.628,14.154],.161,.038)
}

function tables(s:Section){
  for(const [x,z,r,angle] of eastDining){
    const y=patio(x,z)
    courtyardTable(s,x,y,z,angle,patio)
    umbrella(s,x,y,z,r,angle+.092,'#92725a',0,false,2.421)
  }
  // Pickets rise from a low wall around the perimeter of the dining area.
  for(let i=1;i<fence.length;i++){
    const a=fence[i-1],b=fence[i]
    const d=Math.hypot(a[0]-b[0],a[1]-b[1])
    const y=patio(...a),h=patio(...b)
    const t=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
    slope(t,0,d,y+.541,h+.541,0,.228,2.08,'#9f7252')
    slope(t,0,d,y+.59,h+.59,0,.291,.083,trim)
    const n=Math.ceil(d/.139)
    for(let j=0;j<n;j++){
      const x=(j+.5)*d/n
      const strong=j%10===0
      const r=strong?.063:.029
      t.box(x,y+(h-y)*x/d+1.153,0,r,1.196,r,white,ALUMINUM)
    }
    for(const e of [.738,1.667])slope(t,0,d,y+e,h+e,0,.085,.065,zinc)
  }
}
function handrail(s:Section,a:number,b:number,z:number,close:boolean){
  const y=rampY(a),h=rampY(b)
  for(const j of [.175,.747,.973])s.pipe([a,y+j,z],[b,h+j,z],j>.9?.025:.021,metal,7)
  const n=Math.ceil((b-a)/1.51)
  for(let i=0;i<n+Number(close);i++){
    const x=a+(b-a)*i/n,k=rampY(x)
    s.post(x,k-.063,z,.024,1.038,metal,7)
    s.post(x,k,z,.077,.03,metal,8)
  }
}
function northRamp(s:Section){
  for(let i=1;i<rampSection.length;i++){
    const [u,y]=rampSection[i-1],[v,h]=rampSection[i]
    const a=s.turn(u,rampBack)
    slope(a,0,v-u,y+.115,h+.115,.024,.21,1.93,edge)
    slope(a,0,v-u,y+.133,h+.133,.019,.222,.044,trim)
    handrail(s,u,v,rampBack+.105,i===rampSection.length-1)
    if(i>1){
      const r=Math.min(43.954,v)
      if(u>=r)continue
      s.block(u,r,h-.333,5.918,rampInside-.138,rampInside+.155,joint,BOND)
      s.box((r+u)*.5,5.964,rampInside,r-u,.115,.316,trim,EXPOSED)
      handrail(s,u,r,rampInside-.107,r>=43.954)
    }
  }
  for(const x of [-6.049,streetTurn]){
    const t=s.turn(x,treeEdge,Math.PI/2)
    slope(t,0,rampBack-treeEdge,bedLevel(x,treeEdge)+.045,bedLevel(x,rampBack)+.045,0,.142,1.298,edge)
  }
  for(const [a,b] of [[-22.672,streetTurn],[streetTurn,walkEnd]]){
    const y=grade(a+.006,-19.4),h=grade(b-.006,-19.4)
    slope(s,a,b,y+.034,h+.034,-19.411,.179,.214,trim)
    if(a< -6.049)slope(s,a,-6.049,y+.025,mallGrade(-6.049)+.025,-16.834,.226,.326,trim)
  }
  for(let i=1;i<streetBed.length;i++){
    const a=streetBed[i-1],b=streetBed[i]
    const y=bedLevel(a,treeEdge),h=bedLevel(b,treeEdge)
    slope(s,a,b,y+.026,h+.026,treeEdge+.023,.128,.41,edge)
    slope(s,a,b,y+.048,h+.048,treeEdge+.023,.172,.061,trim)
  }
  for(const x of [25,32,39])s.post(x,mallGrade(x)-.023,-18.383,.186,.035,'#6a6760',16,.186,ALUMINUM)
}
// Slotted cast rings sit on the crossfall, just above the soil. The
// radial pieces leave the root flare open against the earth.
function crossing(s:Section){
  const {g,at}=s
  for(const [x,z] of streetGrates){
    const soil='#523b29',graphite='#625f56'
    const p=(a:number,r:number,h:number)=>{
      const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      return at(u,grade(u,v)+h,v)
    }
    const band=(a:number,b:number,u:number,v:number,h:number,c:string)=>{
      g.quad(p(a,u,h),p(b,u,h),p(b,v,h),p(a,v,h),c,ALUMINUM)
    }
    const center=at(x,grade(x,z)+.017,z)
    const step=Math.PI/24
    for(let j=0;j<48;j++){
      const a=j*step,b=a+step
      g.tri(center,p(b,.847,.017),p(a,.847,.017),soil,MULCH)
      band(a,b,.356,.428,.039,graphite)
      band(a,b,.793,.851,.038,graphite)
      band(a,b,.851,.917,.033,joint)
      g.quad(p(a,.917,.033),p(b,.917,.033),p(b,.951,-.006),p(a,.951,-.006),joint,EXPOSED)
      band(a,a+step*.62,.428,.793,.037,graphite)
      band(a,b,.604,.636,.044,metal)
    }
  }
  for(let i=1;i<mallRows.length;i++){
    const [v]=mallRows[i-1],[z]=mallRows[i]
    if(v<rampInside||z>14.154)continue
    const [x,,y]=plantedEdge(v),[u,,h]=plantedEdge(z)
    line(s,[x,v],[u,z],y+.092,h+.092,.169,.243,trim)
  }
  for(const x of [56.95,60.918]){
    let last:XY=[x,mallRows[0][0]]
    for(const [v] of mallRows.slice(1)){
      const next:XY=[x+(v+20.55)*.017,v]
      const [k,l]=last
      line(s,last,next,grade(k,l+.001)+.006,grade(next[0],v-.001)+.006,.048,.106,'#987e6a')
      last=next
    }
  }
  // Shoes of the stair cage bear on small pads on both sides of the bank.
  for(const x of [45.236,48.349]){
    for(const v of [-12.428,-6.068]){
      const y=grade(x,v)
      s.box(x,y-.126,v,.457,.346,.461,joint,EXPOSED)
      s.box(x,y+.044,v,.348,.047,.346,metal,ALUMINUM)
    }
  }
}

function plazaTreads(s:Section){
  const g=s.turn(-5.72,21.81,towerT)
  // Raised planter under the oblique first flight. It steps away
  // from the bottom landing where it meets the line of the rail.
  const shape:XY[]=[[3.674,-.464],[8.117,-.464],[8.117,.953],[6.135,1.447],[3.674,.578]]
  g.g.cap(outlineAt(g.grid,shape),[],6.382,'#715037',MULCH)
  g.edges(shape,(t,_i,d)=>{
    t.face(0,d,5.218,6.451,0,'#b59981',EXPOSED)
    t.box(d/2,6.452,-.068,d+.045,.076,.179,trim,EXPOSED)
  })
  const x=9.383
  g.box(x,5.792,.079,2.045,.193,.783,edge,EXPOSED)
  g.box(x,5.91,-.275,2.144,.062,.221,trim,EXPOSED)
}
function shadeSeat(s:Section,seats:Seat[],x:number,z:number,theta:number){
  const y=grade(x,z)
  const [a,b]=plan(s.grid,x,z)
  bench(s.g,seats,a,y,b,s.grid.angle+theta)
}
export function behaviorCourt(g:Batch,seats:Seat[]){
  const s=new Section(g,behaviorGrid)
  paving(s)
  curvedWalk(s)
  tables(s)
  northRamp(s)
  crossing(s)
  plazaTreads(s)
  for(const [i,[x,z]] of fieldLights.entries()){
    const t=s.turn(x,z,i===1?Math.PI:0)
    bell(t,grade(x,z))
    t.box(0,grade(x,z)+.221,0,.163,.267,.162,gold)
  }
  for(const [x,z,theta] of [[42.9,19.09,1.494],[43.34,16.14,1.324],[22.066,13.573,0],
    [12.72,19.817,0],[15.886,9.719,Math.PI],[33.597,9.718,Math.PI]])shadeSeat(s,seats,x,z,theta)
}
