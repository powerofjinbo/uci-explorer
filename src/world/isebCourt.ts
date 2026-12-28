import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {apron,driveEdge,driveY,northLimit,northRisers,northNose,northTread} from './isebApron'
import {study,studyField,studySoil,studyX,studyZ} from './isebStudy'
import {isebGrid} from './surveySites'
import {type Batch,type XYZ,ALUMINUM,AGGREGATE,CONCRETE,MULCH,SANDSTONE,LIGHT,WOOD} from './mesh'
import {cement,steel,dark,zinc,stone,eastExit,officeBase} from './isebPlan'
import {forecourt,westSteps,southGrade,westGrade,mallJoint,westLink,stepEdge,southLink,porchEdge,westSlope,lotEdge,lotLevel} from './isebSite'
import {bikeBank,bins,bench} from './fixtures'
import type {Seat} from './streets'
import {lounge} from './terraceFurniture'

const pavement='#c7bdad',edge='#b6ab9c',wood='#826243'
const low=-18.221,high=-5.77
function steps(a:Section,v0:number,v1:number,grade:number[],rail:number[]){
  const {box}=a
  const [x,b,y,t,n]=grade,run=(b-x)/n,rise=(t-y)/n
  const forward=rise>0
  const z=(v0+v1)/2
  for(let j=0;j<n;j++){
    const h=y+rise*(j+(forward?1:0)),u=x+(j+.5)*run
    box(u,(h+13.833)/2,z,run+.001,h-13.833,v1-v0,pavement,AGGREGATE)
    const lip=u+(forward?-1:1)*(run*.5-.044)
    box(lip,h+.004,z,.023,.009,v1-v0,'#767269')
    if(j===0||j===n-1)box(lip+.028,h+.005,z,.024,.009,v1-v0,'#e9dfcd')
  }
  for(const v of rail){
    const posts=Math.ceil((b-x)/1.551)
    for(let k=0;k<=posts;k++){
      const frac=.055+.89*k/posts
      const u=x+(b-x)*frac,h=y+(t-y)*frac
      a.post(u,h-.14,v,.027,1.061,steel,7)
      const floor=y+rise*Math.floor(frac*n+(forward?1:0))
      a.post(u,floor,v,.088,.028,dark,9)
    }
    for(const add of [.481,.922])a.pipe([x,y+add,v],[b,t+add,v],.032,steel,7)
    for(const [u,h,sgn]of [[x,y,-1],[b,t,1]]){
      const p=u+sgn*.359
      a.pipe([u,h+.922,v],[p,h+.922,v],.031,zinc,7)
      a.pipe([p,h+.922,v],[p,h+.623,v],.031,zinc,7)
    }
  }
}

// Site slabs are ruled between survey lines. Map all panels into the
// local building grid, including the diagonal walk around the south wing.
type Point=[number,number,number]
function graded(s:Section,a:Point,b:Point,c:Point,d:Point,tint:string,mode=CONCRETE,drop=.43){
  const p=(q:Point,h=0):XYZ=>s.at(q[0],q[2]+h,q[1])
  s.g.quad(p(a),p(b),p(c),p(d),tint,mode)
  s.g.mapUV(a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1])
  if(!drop)return
  for(const [u,v]of [[a,b],[b,c],[c,d],[d,a]]){
    s.g.quad(p(u),p(u,-drop),p(v,-drop),p(v),edge,AGGREGATE)
  }
}

function boulevard(s:Section){
  // The crosswalks terminate on the single continuous Ring Road slab.
  const [start,end,a,b]=westLink
  const grade=(x:number,v:number):Point=>[x,v,westGrade(x)]
  graded(s,grade(start,a),grade(start,b),mallJoint(b),mallJoint(a),pavement)
  graded(s,mallJoint(a,true),mallJoint(b,true),grade(end,stepEdge[1]),grade(end,stepEdge[0]),pavement)
  const lot=(v:number):Point=>[lotEdge,v,lotLevel(lotEdge,v)]
  for(const [v,last]of [[3.59,6.63],[21.79,29.411]]){
    graded(s,lot(v),lot(last),mallJoint(last),mallJoint(v),pavement)
  }
  const cuts=[southLink,-31.291,-8.902,17.062,39.193]
  for(let i=0;i<cuts.length;i++){
    const q=(j:number,v:number,h:number):Point=>{
      if(j<0){
        const [u,,y]=mallJoint(v,true)
        return [u,v,y+h]
      }
      return [cuts[j],v,southGrade(cuts[j])+h]
    }
    const base=(v:number,d:number,tint:string,h:number)=>
      graded(s,q(i-1,v,h),q(i-1,d,h),q(i,d,h),q(i,v,h),tint,CONCRETE,h?0:.49)
    base(21.79,29.411,'#cbbfac',0)
    base(27.198,27.426,'#a89681',.011)
  }
}

function westTerrace(s:Section){
  const {box}=s
  const f=forecourt
  // The diagonal grade meets the lower paved terrace at the corner.
  for(const [z,end] of [[-10.164,-3.14],[-3.14,3.979],[3.979,12.37],[12.37,22.168]]){
    const p=(v:number,w:number,h=0):Point=>[porchEdge(v)+w,v,westSlope(v)+h]
    graded(s,p(z,-2.018),p(end,-2.018),p(end,0),p(z,0),pavement,CONCRETE,.68)
    graded(s,p(z,-2.192,.109),p(end,-2.192,.109),p(end,-1.978,.109),p(z,-1.978,.109),stone,AGGREGATE,.796)
    if(end<=3.979){
      graded(s,[porchEdge(z),z,f],[porchEdge(end),end,f],[-41.076,end,f],[-41.076,z,f],pavement,CONCRETE)
      graded(s,p(z,.006,.079),p(end,.006,.079),p(end,.195,.079),p(z,.195,.079),cement,AGGREGATE,.833)
    }
  }
  s.block(-49.309,-41.056,13.941,f,3.979,14.432,pavement,CONCRETE)
  for(const [x,v]of [[-46.721,6.195],[-46.849,10.393]]){
    outTable(s,x,f,v,.22,'#738677')
  }
  for(let i=0;i<4;i++){
    const z=4.485+i*2.43
    box(-49.376,14.514+i*.051,z,.18,.674+i*.108,2.437,cement,AGGREGATE)
  }
  s.box(-46.601,14.921,14.586,6.019,1.481,.434,cement,AGGREGATE)
  const p=(u:number,v:number):Point=>[u,v,southGrade(u)+.004]
  graded(s,p(-49.72,19.843),p(-49.72,21.795),p(-41.272,21.795),p(-41.272,19.843),pavement)
  bikeBank(s.g,s.at(-45.914,southGrade(-45.914)+.007,20.956),s.grid.angle,8,-.0217)
  for(let i=0;i<2;i++){
    box(-39.508,15.546+i*.496,21.724,3.259,.066,.079,steel,ALUMINUM)
    box(-41.098+i*3.188,14.74,21.721,.074,1.643,.075,steel,ALUMINUM)
  }
  // Small fire service east of the bike racks.
  const hydrant=s.turn(-34.61,22.319)
  const r='#a22d24',top=southGrade(-34.61)
  hydrant.post(0,top,0,.183,.991,r,12,.145)
  hydrant.post(0,top+.827,0,.22,.081,r,12)
  hydrant.post(0,top+.956,0,.169,.147,r,12,.084)
  hydrant.pipe([-.298,top+.613,0],[.294,top+.613,0],.086,r,10)
  hydrant.pipe([0,top+.597,0],[0,top+.597,.214],.117,r,10)
}

function outTable(s:Section,u:number,y:number,v:number,yaw:number,c:string){
  const b=s.turn(u,v,yaw)
  b.box(0,y+.731,0,1.183,.069,1.079,'#b8b5a9',ALUMINUM)
  for(const sign of [-1,1]){
    b.box(sign*.419,y+.371,0,.06,.728,.081,steel)
    b.box(sign*.419,y+.044,0,.087,.063,.812,steel)
  }
  for(let j=0;j<4;j++){
    const t=j*Math.PI*.5
    const d=j===2?.985:.904
    const a=b.turn(-d*Math.sin(t),d*Math.cos(t),t)
    for(let k=0;k<4;k++){
      a.box(0,y+.453,-.157+k*.102,.493,.061,.093,c)
      a.box(0,y+.584+k*.074,.202+k*.022,.496,.061,.037,c)
    }
    for(const sign of [-1,1]){
      a.box(sign*.227,y+.431,.226,.031,.857,.042,zinc)
      a.box(sign*.227,y+.327,-.173,.03,.664,.036,zinc)
      a.box(sign*.227,y+.656,0,.074,.033,.478,steel)
    }
  }
}

function commons(s:Section,seats:Seat[]){
  steps(s,-14.626,-10.143,westSteps,[-14.486,-10.278])
  const {box}=s
  const y=forecourt
  s.block(-41.269,10.064,13.641,y,low,high,pavement,CONCRETE)
  s.block(10.064,28.146,13.612,y,-9.784,high,pavement,CONCRETE)
  studyCourt(s)
  // Recessed brass lighting at the west end, under a low planter wall.
  for(const [x,v,n] of [[-37.301,-18.187,5],[-27.671,-18.187,3],[-17.367,-18.187,4]]){
    const top=y+.443
    box(x,y+.046,v,n+.29,.793,.603,stone,AGGREGATE)
    box(x,top,v,n+.33,.071,.642,boneTop,SANDSTONE)
    for(const sign of [-1,1]){
      box(x+sign*(n*.5-.354),y+.196,v+.313,.274,.113,.037,dark)
      box(x+sign*(n*.5-.354),y+.196,v+.333,.219,.073,.022,'#f6e3bf',LIGHT)
    }
  }
  for(const v of [-15.258,-12.277,-8.516]){
    box(-23.584,y+.004,v,35.311,.009,.112,'#a7a294',AGGREGATE)
  }
  for(const [x,n] of [[-34.482,1],[-29.629,2],[-24.708,3],[-18.045,4],[-13.468,5]]){
    const v=-16.141+.171*Math.sin(n*4.71)
    outTable(s,x,y+.002,v,n*.073-.171,n%2?'#858985':'#a1a5a0')
  }
  for(const x of [-32.982,-20.947,-10.262]){
    lounge(s,x,y,-8.736,.053,true)
    const a=s.turn(x+1.252,-8.698)
    a.box(0,y+.454,0,.877,.096,.659,'#8b9c59')
    a.box(0,y+.786,.31,.877,.623,.071,'#a2b160')
    for(const u of [-.348,.348])a.box(u,y+.219,0,.036,.447,.603,steel)
  }
  const [x,z]=[s.at(-22.594,y,-17.961),s.at(-11.143,y,-18.566)]
  bench(s.g,seats,x[0],x[1],x[2],s.grid.angle)
  bins(s.g,z,s.grid.angle+1.571)
  for(let j=0;j<3;j++){
    const v=-24.027-j*4.871
    box(-10.016,14.647,v,.4,.949,3.697,stone,SANDSTONE)
    box(-9.601,14.801,v,.513,.126,3.462,wood,WOOD)
  }
  s.block(-40.065,-13.586,13.353,14.526,-22.14,-18.323,'#7c6649',MULCH)
  // Low raised edge keeps the planting bed clear of the chairs.
  s.block(-40.183,-13.514,13.579,14.614,-18.471,-18.275,stone,AGGREGATE)
  s.block(-40.227,-40.058,13.701,14.615,-22.091,-18.439,stone,AGGREGATE)
  // Fill the raised flank of the short stairs on the north side.
  const ramp=(u:number,v:number,o=0):Point=>[u,v,westGrade(u)+o]
  graded(s,ramp(-46.162,-18.229),ramp(-46.162,-14.625),ramp(-41.254,-14.625),ramp(-41.254,-18.229),'#7e6047',MULCH,1.013)
  graded(s,ramp(-46.162,-14.77,.044),ramp(-46.162,-14.611,.044),ramp(-41.254,-14.611,.044),ramp(-41.254,-14.77,.044),cement,AGGREGATE,.819)
  s.block(-41.401,-41.226,13.718,14.984,-18.241,-14.619,cement,AGGREGATE)
}

function studyCourt(s:Section) {
  const {centres,rows,half,depth,bed,tables}=study
  const mark=courtPaving(s,studyField)
  for(let i=1;i<studyX.length;i++)for(let k=1;k<studyZ.length;k++){
    const x=studyX[i-1],right=studyX[i],z=studyZ[k-1],end=studyZ[k]
    const a=(x+right)*.5,b=(z+end)*.5
    if(studySoil(a,b)!==undefined)continue
    if(i>1&&studySoil(x-.026,b)===undefined)mark([x,z+.018],[x,end-.018],.014,'#a19c90')
    if(k>1&&studySoil(a,z-.026)===undefined)mark([x+.018,z],[right-.018,z],.014,'#a19c90')
  }
  for(const row of rows)for(const u of centres){
    for(const v of [row-depth,row+depth]){
      s.box(u,14.32,v,2*half+.056,.164,.056,'#9a9385',AGGREGATE)
    }
    for(const x of [u-half,u+half]){
      s.box(x,14.32,row,.056,.164,2*depth-.056,'#9a9385',AGGREGATE)
    }
  }
  const y=14.03
  const {left,right,rear,front,lip:top}=bed
  for(const [a,b] of [[left,left+.134],[right-.134,right]]){
    s.block(a,b,y,top,rear,front,stone,SANDSTONE)
    s.box((a+b)/2,top+.015,(rear+front)/2,.155,.03,front-rear,boneTop,SANDSTONE)
  }
  for(const v of [rear+.067,front-.067]){
    s.box((left+right)/2,(top+y)/2,v,right-left-.268,top-y,.134,stone,SANDSTONE)
    s.box((left+right)/2,top+.015,v,right-left-.289,.03,.155,boneTop,SANDSTONE)
  }
  for(const [a,b,t] of tables)outTable(s,a,studyField.level(a,b)!,b,t,'#889598')
}
function serviceCourt(s:Section){
  // A shallow crossfall runs across the accessible parking spaces to
  // the west. Keep the painted hatching and curbs on the same plane.
  const deck=(u:number,v:number,h:number):Point=>[u,v,lotLevel(u,v)+h]
  const panel=(u:number,end:number,v:number,last:number,c:string,h=.015,mode=0,depth=0)=>
    graded(s,deck(u,v,h),deck(u,last,h),deck(end,last,h),deck(end,v,h),c,mode,depth)
  const lot='#555860',stripe='#d6d4c8',blue='#407ac0',curb='#bfb4a6'
  panel(-100.044,lotEdge,-3.648,36.158,lot,0,AGGREGATE,.549)
  panel(-100.044,-84.413,-6.041,-3.648,lot,0,AGGREGATE,.549)
  for(const [a,b]of [[-3.648,3.59],[6.631,21.789],[29.418,36.158]]){
    panel(lotEdge-.196,lotEdge+.019,a,b,curb,.132,AGGREGATE,.277)
  }
  panel(-84.616,-84.42,-6.041,-3.646,curb,.137,AGGREGATE,.278)
  panel(-84.42,lotEdge,-3.719,-3.531,curb,.133,AGGREGATE,.293)
  for(let j=0;j<=7;j++){
    const u=-99.614+j*3.144
    const out=u< -84.396?-6.039:-3.471
    panel(u-.052,u+.052,out,.997,stripe)
    if(j===7)continue
    const x=u+1.572
    if(j===5||j===4){
      const width=2.991,begin=j===5?-3.446:-5.96,finish=.913
      const run=finish-begin
      for(let k=.061;k<run+width-.15;k+=.576){
        const a=Math.max(0,k-run),b=Math.min(k,width)
        const p=(i:number,o=0)=>deck(u+.086+i,begin+k-i+o,.023)
        graded(s,p(a),p(a,.097),p(b,.097),p(b),stripe,0,0)
      }
    }else{
      panel(x-.587,x+.587,-.779,.404,blue,.008)
      for(const sign of [-1,1])panel(x+sign*.49-.042,x+sign*.49+.042,-.699,.341,stripe,.017)
      panel(x-.823,x+.823,out+.382,out+.581,curb,.128,AGGREGATE,.184)
    }
  }
  for(let j=0;j<9;j++){
    const v=9.372+j*2.817
    panel(-100.012,-84.827,v-.072,v+.036,stripe)
    if(j===8)continue
    for(const u of [-93.082,-91.742]){
      panel(u,u+.149,v+.612,v+2.158,curb,.124,AGGREGATE,.186)
    }
  }
  panel(-92.476,-92.317,9.308,31.927,'#bbb59b',.014)
  panel(-84.903,-84.809,9.308,31.927,stripe,.019)
}

const boneTop='#d3c6b3'
export function isebCourt(g:Batch,seats:Seat[]){
  const s=new Section(g,isebGrid)
  boulevard(s)
  serviceCourt(s)
  commons(s,seats)
  westTerrace(s)
  officeWalk(s)
}

// This is the continuation of the four north risers behind the arcade
// columns. The drive beyond the trees remains on its own descending grade.
function officeWalk(s:Section) {
  const mark=courtPaving(s,apron)
  const end=officeBase.backZ
  for(let i=0;i<northRisers;i++) {
    const a=northNose(i),b=northNose(i+1),y=northTread(i+1)
    s.block(a,b,y-.58,y,northLimit,end,'#c2b6a8',AGGREGATE)
    s.box(a+.036,y+.002,(end+northLimit)/2,.044,.005,end-northLimit-.092,'#928574')
  }
  for(const v of [northLimit+.116,end-.152]){
    const a=northNose(0),b=northNose(northRisers)
    const y=northTread(0),h=northTread(northRisers)
    for(const [x,t] of [[a-.127,y],[b+.127,h]]){
      s.post(x,t-.024,v,.025,.924,steel,8)
      s.post(x,t,v,.072,.022,zinc,8)
    }
    for(const t of [.484,.92]){
      s.pipe([a-.237,y+t,v],[a,y+t,v],.024,steel)
      s.pipe([a,y+t,v],[b,h+t,v],.024,steel)
      s.pipe([b,h+t,v],[b+.237,h+t,v],.024,steel)
    }
  }
  for(const [x] of officeBase.back.slice(1,-1)){
    if(x>9)mark([x,northLimit+.042],[x,end-.034],.017,'#8d867c')
  }
  for(const z of [-39.882,-37.561]){
    mark([3.103,z],[northNose(0)-.055,z])
    mark([northNose(northRisers)+.055,z],[30.816,z])
  }
  const kerb=(v:number,dx:number,dy:number)=>s.at(driveEdge(v)-dx,driveY(v)+dy,v)
  const corners=[-32.479,-30.841,-29.346,-27.174,-25.637,-23.478,-21.373,-19.8,officeBase.east]
  for(let i=1;i<corners.length;i++){
    const v=corners[i-1],z=corners[i]
    s.g.quad(kerb(v,.142,.128),kerb(z,.142,.128),kerb(z,0,.128),kerb(v,0,.128),stone,AGGREGATE)
    s.g.quad(kerb(v,0,.128),kerb(z,0,.128),kerb(z,0,0),kerb(v,0,0),cement,AGGREGATE)
    s.g.quad(kerb(v,.142,-.102),kerb(z,.142,-.102),kerb(z,.142,.128),kerb(v,.142,.128),cement,AGGREGATE)
  }
  const top=corners[0],bottom=officeBase.east
  s.g.quad(kerb(top,.142,.128),kerb(top,0,.128),kerb(top,0,-.102),kerb(top,.142,-.102),stone,AGGREGATE)
  s.g.quad(kerb(bottom,0,.128),kerb(bottom,.142,.128),kerb(bottom,.142,-.102),kerb(bottom,0,-.102),stone,AGGREGATE)
  const e=eastExit
  for(const v of [e.north,e.outer,e.south,-11.086]){
    mark([e.end+.026,v],[driveEdge(v)-.06,v],.015,'#8c847b')
  }
  for(const x of [30.235,32.715,35.195]){
    mark([x,e.south+.044],[x,-9.728],.014,'#8d867c')
  }
}
