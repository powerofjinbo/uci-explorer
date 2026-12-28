import type {Seat} from './streets'
import {Section} from './construction'
import {beallGrid} from './surveySites'
import {ASPHALT,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import type {Finish} from './studentGradeField'
import {beallField as field} from './beallSite'
import {gravel} from './beallTerraces'
import {lawns,rampEdge} from './beallGrade'
import {front,stairEnd,stairs,tread} from './beallEntry'
import {streetFurniture} from './beallLights'
import {beallRails} from './beallRails'
import {beallPatio} from './beallPatio'
import {drawingRoom} from './beallDrawing'
import {beallGarden} from './beallGarden'
export {beallLights} from './beallLights'

const surfaces:Record<Finish,[string,number]>={
  walk:['#cec5b8',CONCRETE],road:['#b3a994',EXPOSED],stone:['#cebeaa',EXPOSED],
  step:['#ccbeac',EXPOSED],curb:['#bfb6a6',SANDED],stall:['#5b5c5b',ASPHALT],
  earth:['#765b44',MULCH],red:['#829653',MOWN],gutter:['#a69274',EXPOSED],
}
function paving(s:Section){
  const p=([u,y,v]:XYZ,k=0)=>s.at(u,y-k,v)
  for(const {a,b,c,finish} of field.faces)s.g.tri(p(a),p(b),p(c),...surfaces[finish])
  for(const {a,b,drop,finish} of field.edges){
    s.g.quad(p(a,drop),p(a),p(b),p(b,drop),...surfaces[finish])
    s.g.quad(p(b,drop),p(b),p(a),p(a,drop),...surfaces[finish])
  }
  // Thin control joints in the wide pours follow the local grade.
  function joint(a:number,b:number,c:number,d:number,width=.014){
    const l=Math.hypot(c-a,d-b),n=Math.ceil(l/.73)
    const du=(b-d)*width/(2*l),dv=(c-a)*width/(2*l)
    const pt=(i:number,k:number)=>{
      const u=a+i*(c-a)/n,v=b+i*(d-b)/n
      return s.at(u+k*du,field.level(u,v)!+.005,v+k*dv)
    }
    for(let i=1;i<=n;i++)s.g.quad(pt(i-1,-1),pt(i-1,1),pt(i,1),pt(i,-1),'#8b8479')
  }
  const [a,b,c,d]=gravel
  for(const x of [a,b])joint(x,c,x,d,.031)
  for(const z of [c,d])joint(a,z,b,z,.037)
  for(let j=0;j<12;j++){
    const u=-59.872+j*2.414
    joint(u,-.636,u,u>a&&u<b?c:d)
  }
  for(let j=0;j<38;j++){
    const x=-59.872+j*2.414
    joint(x,x>-18?14.775:14.263,x,16.674)
    if(x<25.44)joint(x,lawns.some(([l,r])=>x>l&&x<r)?19.772:16.722,x,20.533)
  }
  for(const v of [16.672,19.751])joint(-59.99,v,25.407,v)
  for(let i=0;i<11;i++){
    const v=-11.9+i*2.327
    joint(-36.685,v,-28.992,v)
  }
  for(const x of [19.36,21.739,24.119,26.656,29.19,31.88]){
    joint(x,x>rampEdge?10.013:12.483,x,15.676)
  }
  // Recessed contrasting strips near the nosing of the flights.
  for(const flight of stairs){
    const x0=rampEdge+.039,x1=stairEnd-.039
    for(let i=0;i<flight.n;i++){
      const h=flight.top+(flight.base-flight.top)*i/flight.n
      const z=(x:number)=>tread(flight,x,i)-Math.sign(flight.step)*.045
      s.run(x0,z(x0),x1,z(x1),h+.003,.024,.005,'#938673',SANDED)
    }
  }
  for(const x of [28.594,30.578])joint(x,.715,x,front(x)-.146)
  // Two flush gratings drain the low point at the ramp and the walk.
  for(const [u,v] of [[28.906,12.186],[20.971,12.983]]){
    const y=field.level(u,v)!
    s.box(u,y+.002,v,.622,.027,.322,'#71675a')
    for(let i=0;i<9;i++)s.box(u-.26+i*.065,y+.017,v,.034,.006,.297,'#342e29')
  }
}

export function beallCourt(g:Batch,seats:Seat[]=[]){
  const s=new Section(g,beallGrid)
  paving(s)
  beallRails(s)
  beallPatio(s)
  drawingRoom(s,seats)
  streetFurniture(s)
  beallGarden(s)
}
