import {Section} from './construction'
import {ALUMINUM,ASPHALT,BRICK,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import type {Seat} from './streets'
import type {Finish} from './studentGradeField'
import {artStudioGrid,type XY} from './surveySites'
import {divider,lowerSteps,rampEnd,rampHeight,rampX,rampZ,stairZ,westSteps} from './artStudioGrade'
import {studioField as field} from './artStudioSite'
import {studioFurniture} from './artStudioFurniture'

const palette:Record<Finish,[string,number]>={
  walk:['#c4b8aa',CONCRETE],gutter:['#b9b2a8',CONCRETE],road:['#839355',MOWN],earth:['#76583f',MULCH],
  red:['#bb9781',BRICK],curb:['#cec6b4',SANDED],stone:['#c5b6a0',EXPOSED],step:['#c6bba7',EXPOSED],stall:['#716d65',ASPHALT],
}
const joint='#8e8276',pale='#c3b7a5',rail='#52575a'
const level=(x:number,z:number)=>field.level(x,z)!

function paving(s:Section){
  const p=([x,y,z]:XYZ,h=0)=>s.at(x,y-h,z)
  for(const {a,b,c,finish} of field.faces)s.g.tri(p(a),p(b),p(c),...palette[finish])
  for(const {a,b,drop,finish} of field.edges){
    s.g.quad(p(a,drop),p(a),p(b),p(b,drop),...palette[finish])
    s.g.quad(p(b,drop),p(b),p(a),p(a,drop),...palette[finish])
  }
}
function kerb(s:Section,line:XY[],width=.146,rise=.075,drop=.21,color=pale){
  for(let k=1;k<line.length;k++){
    const [x0,z0]=line[k-1],[x1,z1]=line[k]
    const count=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.21)
    const v=Math.atan2(z1-z0,x1-x0)
    const dx=-Math.sin(v)*width/2,dz=Math.cos(v)*width/2
    const point=(i:number,w:number,h:number)=>{
      const x=x0+(x1-x0)*i/count,z=z0+(z1-z0)*i/count
      return s.at(x+w*dx,level(x,z)+h,z+w*dz)
    }
    for(let i=0;i<count;i++){
      const a=point(i,-1,rise),b=point(i,1,rise),c=point(i+1,1,rise),d=point(i+1,-1,rise)
      s.g.quad(a,b,c,d,color,CONCRETE)
      if(drop<=0)continue
      const A=point(i,-1,-drop),B=point(i,1,-drop),C=point(i+1,1,-drop),D=point(i+1,-1,-drop)
      s.g.quad(B,C,c,b,color,CONCRETE)
      s.g.quad(D,A,a,d,color,CONCRETE)
      if(!i)s.g.quad(A,B,b,a,color,CONCRETE)
      if(i===count-1)s.g.quad(C,D,d,c,color,CONCRETE)
    }
  }
}

function stairs(s:Section){
  // The long western route falls at roughly 1:13. The short run
  // alongside it meets the same two landings through three risers.
  const {x,to,high,low,n}=westSteps
  const path=(a:number,b:number,z:number,from:number,end:number,posts:number)=>{
    const t=(i:number)=>a+(b-a)*i/posts
    const h=(i:number)=>from+(end-from)*i/posts
    s.pipe([a,from+.912,z],[b,end+.912,z],.029,rail)
    s.pipe([a,from+.563,z],[b,end+.563,z],.017,rail)
    for(let i=0;i<=posts;i++){
      s.post(t(i),h(i)-.163,z,.031,1.083,rail,6)
      s.post(t(i),h(i)+.009,z,.068,.032,rail,8)
    }
  }
  for(const z of [rampZ+.067,divider-.041])path(rampX,rampEnd,z,high,low,5)
  path(x-.176,to+.206,stairZ-.104,high,low,2)
  for(let i=0;i<n;i++){
    const u=x+i*(to-x)/n
    s.box(u+.017,high+(i+1)*(low-high)/n+.004,(divider+stairZ)*.5,.035,.008,stairZ-divider-.163,'#aaa38e')
  }
  // The concrete side beside the ramp retains the stair cut.
  const a=s.at(rampX,rampHeight(rampX)+.147,divider-.029)
  const b=s.at(rampEnd,rampHeight(rampEnd)+.147,divider-.029)
  const c=s.at(rampEnd,rampHeight(rampEnd)+.147,divider+.029)
  const d=s.at(rampX,rampHeight(rampX)+.147,divider+.029)
  s.g.quad(a,d,c,b,pale,CONCRETE)
  const bottom=(x:number,z:number)=>s.at(x,low-.096,z)
  s.g.quad(bottom(rampX,divider+.029),bottom(rampEnd,divider+.029),c,d,pale,CONCRETE)
  s.g.quad(bottom(rampEnd,divider-.029),bottom(rampX,divider-.029),a,b,pale,CONCRETE)
  kerb(s,[[rampX,stairZ+.057],[-21.291,stairZ+.057],[-19.51,stairZ+.057]],.171,.185,.429)
  // Eight risers join the lower brick court with the south path.
  const q=lowerSteps
  for(const x of [q.l-.071,q.r+.068]){
    const p=(u:number,h:number,z:number)=>s.at(x+u,h,z)
    const lo=q.low+.114,hi=q.high+.114
    s.g.quad(p(-.068,lo,q.v),p(-.068,hi,q.to),p(.068,hi,q.to),p(.068,lo,q.v),pale,CONCRETE)
    for(const [w,f,d,a,b] of [[-.068,q.v,q.to,lo,hi],[.068,q.to,q.v,hi,lo]]){
      s.g.quad(p(w,q.low-.21,f),p(w,q.low-.21,d),p(w,b,d),p(w,a,f),pale,CONCRETE)
    }
    s.pipe([x,q.low+.924,q.v],[x,q.high+.924,q.to],.029,rail)
    s.pipe([x,q.low+.658,q.v],[x,q.high+.658,q.to],.021,rail)
    for(const i of [0,.5,1])s.post(x,q.low+i*(q.high-q.low),q.v+i*(q.to-q.v),.029,.939,rail,6)
  }
}

function courtDetails(s:Section){
  const mark=(a:XY,b:XY)=>kerb(s,[a,b],.016,.004,0,joint)
  for(const x of [-24.348,-22.72])mark([x,-26.095],[x,17.127])
  for(let i=0;i<14;i++){
    const z=-24.353+i*3.048
    mark([-26.444,z],[-22.718,z])
  }
  for(const z of [-9.59,-6.672,-3.754,-.836,2.083,5.002,7.921])mark([-1.900,z],[.745,z])
  for(const z of [-9.56,-6.351,-3.142,.067,3.276,6.485])mark([10.399,z],[14.608,z])
  for(const x of [1.702,4.672,7.641,10.608,13.577,16.546,19.515])mark([x,-12.216],[x,-11.293])
  for(const x of [-13.223,-10.014,-6.805,-3.596,-.387,2.822,6.031,9.24,12.449,15.658,18.867,22.076])
    mark([x,20.98],[x,23.638])
  kerb(s,[[5.19,-31.264],[5.19,-12.219],[18.919,-12.219],[18.919,-31.264]],.137,.021)
  kerb(s,[[.836,-31.154],[.836,-25.415],[4.101,-25.415],[4.101,-31.152]],.137,.042)
  kerb(s,[[3.547,14.208],[3.547,19.215],[13.573,19.215],[13.573,10.405]],.153,.095,.362)
  kerb(s,[[3.493,11.861],[3.494,10.178],[8.013,10.178],[11.684,10.178],[13.57,10.405]],.174,.121,.347)
  kerb(s,[[-22.499,1.812],[-22.499,6.262],[-19.476,6.262]],.149,.126)
  kerb(s,[[-22.504,-17.022],[-22.504,-1.921]],.152,.073)
  kerb(s,[[-22.501,10.624],[-22.501,20.356],[-7.641,20.356],[-7.641,17.343]],.157,.065)
  // Flush storm grate just off the curve of the turf.
  const x=7.471,z=-1.52,h=level(x,z)
  s.box(x,h-.032,z,.731,.081,.639,'#c9c1ac',CONCRETE)
  s.box(x,h+.011,z,.539,.013,.412,'#524f48')
  for(let i=-10;i<=10;i++)s.box(x+i*.025,h+.021,z,.012,.018,.403,'#ada699',ALUMINUM)
  s.box(x,h+.024,z,.538,.019,.023,'#9d9689',ALUMINUM)
  for(const [u,v] of [[-13.56,22.39],[-24.08,-28.53],[13.702,-10.755]]){
    const h=level(u,v)
    s.post(u,h-.018,v,.241,.027,'#837e71',16,.239,ALUMINUM)
    s.post(u,h+.007,v,.214,.004,'#656258',16)
  }
}
export function artStudioCourt(g:Batch,seats:Seat[]=[]){
  const s=new Section(g,artStudioGrid)
  paving(s)
  stairs(s)
  courtDetails(s)
  studioFurniture(s,seats)
}
