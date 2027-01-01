import {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,SANDED,type Batch,type XYZ} from './mesh'
import {courtPaving} from './highBayPaving'
import {crawfordHallGrid} from './surveySites'
import {floorY,fenceV,hedgeU,driveU,standU,returnV} from './aquaticsPlan'
import {lowerRuns,poolSteps,cuts,onRun,type CrawfordRun} from './crawfordRuns'
import {bends,grounds,west,walkNorth,walkSouth} from './crawfordGrade'
import {passage,stair} from './crawfordHallPlan'

const cast='#b7aa9b',lip='#d7cfc0',clay='#c4af99',dark='#71787d',aluminum='#acb2bb'
// A two-sided upstand with a sloping cap. The profile description is
// shared by the concrete, its coping and the steel tubes above it.
function wall(s:Section,a:XYZ,b:XYZ,low:number,w=.186,c=cast){
  const [x,y,v]=a,[u,h,d]=b,l=Math.hypot(u-x,d-v)
  const t=s.turn(x,v,Math.atan2(d-v,u-x)),p=t.at
  for(const [from,to] of [[.5,-.5],[-.5,.5]]){
    const f=from*w
    const sheet=(a:XYZ,b:XYZ,c0:XYZ,e:XYZ,color:string)=>{
      if(from>to)s.g.quad(a,b,c0,e,color,EXPOSED)
      else s.g.quad(e,c0,b,a,color,EXPOSED)
    }
    sheet(p(l,low,f),p(l,h-.067,f),p(0,y-.067,f),p(0,low,f),c)
    sheet(p(l,h-.067,f),p(l,h,f),p(0,y,f),p(0,y-.067,f),lip)
  }
  s.g.quad(p(0,y,-w/2),p(0,y,w/2),p(l,h,w/2),p(l,h,-w/2),lip,SANDED)
  for(const [i,j,r] of [[0,y,-1],[l,h,1]])
    t.turn(i,0,-Math.PI*r/2).face(-w/2,w/2,low,j,0,c,EXPOSED)
}
function tube(s:Section,a:XYZ,b:XYZ,high=.927){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/1.671)
  const pos=(t:number,y:number):XYZ=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+y,a[2]*(1-t)+b[2]*t]
  s.pipe(pos(0,high),pos(1,high),.023,aluminum,7)
  for(let i=0;i<=n;i++){
    const [u,y,v]=pos(i/n,0)
    s.post(u,y-.097,v,.022,high+.107,dark,6,.022,ALUMINUM)
    s.post(u,y,v,.053,.026,aluminum,7,.053,ALUMINUM)
  }
}

function lowerStair(s:Section,r:CrawfordRun){
  const d=Math.sign(r.to-r.from)
  const pt=(x:number,y:number,z:number):XYZ=>{
    const [u,v]=onRun(r,x,z)
    return [u,y,v]
  }
  const w=r.b-r.a
  const run=(r.to-r.from)/(r.n-1)
  // Expose the nosing and the entire last riser instead of drawing
  // another sloped patch under the camera at the head of the stairs.
  const t=r.along==='u'?s.turn(0,r.b,-Math.PI/2):s.turn(r.a)
  const front=d>0?t.turn(0,0,Math.PI):t
  const first=d>0?-w:0
  for(const {from,to,y} of cuts(r)){
    t.lid(0,w,Math.min(from,to),Math.max(from,to),y,'#b5aea2',CONCRETE)
    const l=from+d*.046
    t.lid(0,w,Math.min(l,from),Math.max(l,from),y+.002,'#6c6962',SANDED)
  }
  for(let i=0;i<r.n;i++){
    const h=r.low+(r.top-r.low)*i/r.n
    front.face(first,first+w,h-.01,h+(r.top-r.low)/r.n,-d*(r.from+i*run),cast,CONCRETE)
  }
  for(const [edge,k] of [[r.a,1],[r.b,-1]]){
    // The pool-side run abuts a higher wall on the ramp side. Mount
    // the rail on brackets over the treads, clear of the concrete.
    const inset=r===poolSteps&&k<0,x=edge+(inset?-.192:0)
    if(inset){
      const lo=r.low+1.067,hi=r.top+.952
      s.pipe(pt(x,lo,r.from),pt(x,hi,r.to),.023,aluminum,8)
      for(const q of [.049,.481,.86]){
        const v=r.from+(r.to-r.from)*q,y=lo+(hi-lo)*q
        s.pipe(pt(x,y,v),pt(x,y-.112,v),.019,dark)
        const top=Math.min(y-.112,-2.461)
        s.pipe(pt(x,y-.112,v),pt(edge-.076,top,v),.019,aluminum)
      }
    }else{
      wall(s,pt(x,r.low+.241,r.from),pt(x,r.top+.126,r.to),r.low-.548,.182)
      tube(s,pt(x,r.low+.241,r.from),pt(x,r.top+.126,r.to),.826)
    }
    for(const [v,y,dir] of [[r.from,r.low+.241,-1],[r.to,r.top+.126,1]]){
      const z=v+dir*d*.269
      s.pipe(pt(x,y+.826,v),pt(x,y+.826,z),.023,aluminum,7)
      s.pipe(pt(x,y+.826,z),pt(x,y+.708,z),.023,aluminum,7)
      s.pipe(pt(x,y+.708,z),pt(x+k*.01,y+.564,v),.022,aluminum,7)
    }
  }
}

// The side of the downhill walk supports a brick-topped sitting ledge
// below the pointed window of the academic centre.
function academic(s:Section){
  const a=[-41.389,-37.079,-35.86,-34.279,-32.563,-29.824]
  for(let i=1;i<a.length;i++){
    const x=a[i-1],u=a[i],y=grounds.level(x,14.389)!,h=grounds.level(u,14.389)!
    wall(s,[x,y+.042,14.506],[u,h+.042,14.506],-3.119,.247,'#aea79c')
    wall(s,[x,y+.278,11.29],[u,h+.278,11.29],-2.88,.203,cast)
  }
  const top=(u:number)=>grounds.level(u,14.38)!
  tube(s,[-36.697,top(-36.697)+.045,14.47],[-32.373,top(-32.373)+.045,14.47],.212)
  wall(s,[-37.05,west(-37.05)+.3,walkSouth],[-29.824,passage.floor+.482,walkSouth],-3.027,.297)
  const track=[[-.36,-.017],[4.55,.061],[8.8,.076],[12.947,.085],[17.48,.066],[22.762,-.057]]
  for(let i=1;i<track.length;i++){
    const [v,y]=track[i-1],[z,h]=track[i]
    wall(s,[-51.125,y,v],[-51.125,h,z],-2.185,.245)
  }
  // The steel handrail follows the concrete ramp down to the passage.
  for(const [x,u] of [[-49.187,-41.39],[-41.39,-37.05]]){
    tube(s,[x,west(x),17.086],[u,west(u),17.086],.911)
  }
}
function ramps(s:Section){
  const [a,b,d]=bends
  for(const [u,v,z,y,h] of [[a,-17.84,-5.68,-1.704,-1.788],[b,-15.653,-4.162,-2.423,-1.671],
    [b,-4.162,.788,-1.671,-1.65],[d,-18.12,-15.82,-2.47,-2.47],[d,-15.82,-6.042,-2.47,-3.071]]){
    wall(s,[u,y,v],[u,h,z],-4.912,.192,clay)
  }
  wall(s,[36.445,-1.65,.804],[36.445,-1.65,2.83],-4.876,.21,clay)
  wall(s,[36.441,-1.65,2.836],[50.18,-3.351,2.836],-5.611,.227,clay)
  for(const [u,y] of [[a+.206,-2.763],[b-.201,-2.763],[b+.2,-4.116],[d-.211,-4.116]])
    tube(s,[u,-3.445,-15.55],[u,y,-5.212])
  // Splayed side walls of the two upper stair cheeks end on a lower
  // grade than the porch. Seat both against the flanking garden.
  for(const sign of [-1,1])for(const k of [-1,1]){
    const x=sign>0?35.78:-37.09,v=stair.v+k*2.962
    wall(s,[sign*31.223,sign>0?.264:-.23,v],[x,sign>0?.264:-.23,v],-2.102,.312,cast)
  }
}

// The ends of the seating rest on a high wall, not the asphalt below.
// Turn the corner around the short stair down to the service drive.
function retaining(s:Section,mark:ReturnType<typeof courtPaving>){
  const rim:XYZ[]=[
    [hedgeU,floorY+.166,-29.934],[hedgeU,floorY+.166,fenceV],[standU,floorY+.166,fenceV],
    [standU,floorY+.166,returnV],[driveU,floorY+.166,returnV],
    [driveU,poolSteps.top+.188,poolSteps.a],[poolSteps.to,poolSteps.top+.125,poolSteps.a],
  ]
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i]
    wall(s,a,b,i===1?-3.486:-6.283,.207,'#ad9d8f')
    if(i===1||i===6)continue
    const dx=b[0]-a[0],dv=b[2]-a[2],l=Math.hypot(dx,dv)
    // Posts set in concrete sockets. The top rail continues across
    // both ends, in front of the scorer's canopy.
    const section=s.turn(a[0],a[2],Math.atan2(dv,dx))
    const n=Math.ceil(l/2.286)
    const posts=i===5?n+1:n
    for(let k=0;k<posts;k++){
      const q=k/n,h=a[1]+(b[1]-a[1])*q
      section.post(q*l,h-.045,0,.044,1.316,dark,6,.04,ALUMINUM)
      section.post(q*l,h-.018,0,.077,.063,aluminum,7,.072,ALUMINUM)
    }
    for(const h of [.15,.651,1.238])
      section.pipe([0,a[1]+h,0],[l,b[1]+h,0],h===1.238?.031:.019,aluminum)
  }
  wall(s,[driveU,-2.37,poolSteps.b],[38.66,-2.344,poolSteps.b],-4.711,.173)
  wall(s,[driveU,-2.371,poolSteps.b],[driveU,-1.704,-17.84],-3.962,.173,clay)
  // Two short paint bars and a hatched access aisle on the lower drive.
  for(const v of [-27.481,-24.805,-22.87])
    mark([42.391,v],[48.072,v],.098,'#ebe8da')
  for(let i=0;i<5;i++){
    const x=42.43+i*1.231
    mark([x,-24.803],[Math.min(x+1.81,48.082),-24.803+Math.min(1.81,48.082-x)],.084,'#e1dfd4')
  }
}

export function crawfordPavement(g:Batch){
  const s=new Section(g,crawfordHallGrid)
  const mark=courtPaving(s,grounds)
  for(const r of lowerRuns)lowerStair(s,r)
  academic(s)
  ramps(s)
  retaining(s,mark)
  for(const x of [-48,-45.505,-42.925,-40.295,-37.709,-35.074,-32.51])mark([x,walkNorth+.077],[x,17.08])
  for(let i=0;i<6;i++){
    const u=-50.739+i*2.493
    mark([u,25.842],[u,46.205])
  }
  for(let i=0;i<12;i++){
    const v=27.402+i*2.501
    mark([-50.996,v],[v<31.3?-36.74:-36.886,v])
  }
  for(const x of [36.734,39.613,42.408,45.217])mark([x,25.804],[x,33.494])
  for(const v of [26.951,29.729,32.541])mark([35.439,v],[46.27,v])
  for(const v of [-13.622,-11,-8.393,-5.812,-3.166,-.56]){
    mark([29.859,v],[33.719,v])
    mark([34.218,v],[36.164,v])
    mark([36.589,v],[38.496,v])
  }
  for(const u of [10.43,13.891,17.532,21.05,24.73])mark([u,62.64],[u,64.117])
}
