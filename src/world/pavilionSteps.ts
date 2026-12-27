import type {Section} from './construction'
import {ALUMINUM,ALLOY_SCREEN,CONCRETE,FORMED,LIGHT,type XYZ} from './mesh'
import {first,second,third,framePosts,front,ledge,steel,ink,iron,wall,light,silver,ash} from './pavilionPlan'

const concrete='#b5ac9b', plate='#756d62', rail='#a9a598'
const depth=2.233, runZ=2.986, returnZ=.616
const outer=4.173

function guard(s:Section,x:number,u:number,y:number,h:number,v:number,detail:boolean){
  const l=Math.abs(u-x),n=Math.ceil(l/1.041)
  for(let j=0;j<=n;j++){
    const k=j/n
    s.box(x+(u-x)*k,y+(h-y)*k+.536,v,.051,1.067,.063,rail,ALUMINUM)
  }
  if(detail){
    const steps=Math.round(l/.119)
    for(let j=1;j<steps;j++){
      const k=j/steps,d=x+(u-x)*k,base=y+(h-y)*k
      s.pipe([d,base+.141,v],[d,base+1.048,v],.0125,rail,4)
    }
  }
  for(const off of [.132,1.063])s.pipe([x,y+off,v],[u,h+off,v],off>1?.035:.021,rail,6)
  if(h!==y)s.pipe([x,y+.918,v-.072],[u,h+.918,v-.072],.025,steel,6)
}
function landing(s:Section,a:number,b:number,y:number,lo:number,hi:number,detail:boolean){
  s.block(a,b,y-.289,y,lo,hi,ash,FORMED)
  s.box((a+b)*.5,y-.169,hi,(b-a)+.004,.251,.099,plate,ALUMINUM)
  if(detail){
    s.box((a+b)*.5,y-.016,hi,b-a,.038,.156,silver,ALUMINUM)
    s.box((a+b)*.5,y-.294,(lo+hi)*.5,.137,.071,1.392,light,LIGHT)
  }
}
function flight(s:Section,a:number,b:number,z:number,y:number,top:number,detail:boolean){
  const steps=Math.round((top-y)/.169),rise=(top-y)/steps
  const run=(b-a)/steps,length=Math.abs(run),sign=Math.sign(run)
  if(detail)for(let i=0;i<steps;i++){
    const x=a+(i+.5)*run,h=y+(i+1)*rise
    s.box(x,h-.5*rise,z,length+.012,rise,depth,concrete,CONCRETE)
    s.box(x-sign*(length*.5-.033),h-.007,z,.067,.024,depth+.011,'#7f7970')
  }
  const p=(u:number,h:number,k:number)=>s.at(u,h,z+k*depth*.5)
  const side=(v:number)=>{
    const t=sign*v
    const l=detail?-.071:.118
    if(v>0)s.g.quad(p(a,y-.32,t),p(b,top-.32,t),p(b,top+l,t),p(a,y+l,t),plate,ALUMINUM)
    else s.g.quad(p(b,top-.32,t),p(a,y-.32,t),p(a,y+l,t),p(b,top+l,t),plate,ALUMINUM)
    if(!detail)return
    const u=z+v*(depth*.5-.046)
    s.pipe([a,y-.094,u],[b,top-.094,u],.067,steel,4)
  }
  side(1)
  side(-1)
  s.g.quad(p(a,y-.294,sign),p(a,y-.294,-sign),p(b,top-.294,-sign),p(b,top-.294,sign),ash,FORMED)
  if(!detail)s.g.quad(p(a,y,-sign),p(a,y,sign),p(b,top,sign),p(b,top,-sign),concrete)
  for(const v of [-1,1])guard(s,a,b,y,top,z+v*(depth*.5-.047),detail)
}
function turnRail(s:Section,x:number,y:number,detail:boolean){
  const q=s.turn(x,0,Math.PI/2)
  guard(q,-.481,4.076,y,y,0,detail)
}

function west(s:Section,detail:boolean){
  const a=-29.32,b=-21.613,low=-27.646,high=-23.382
  for(const [y,top] of [[first,second],[second,third]]){
    const mid=.5*(y+top)
    flight(s,high,low,returnZ,y,mid,detail)
    landing(s,a,low,mid,-.567,outer,detail)
    flight(s,low,high,runZ,mid,top,detail)
    landing(s,high,b,top,-.567,outer,detail)
    guard(s,a,low,mid,mid,outer,detail)
    guard(s,high,b,top,top,outer,detail)
    turnRail(s,a+.063,mid,detail)
  }
}

function east(s:Section,detail:boolean){
  const foot=33.735,mid=4.457
  // The lower stair makes a single long ascent parallel to the wall.
  // The upper flight doubles back above its bottom landing.
  flight(s,foot,29.136,runZ,first+.444,mid,detail)
  landing(s,26.968,29.136,mid,1.855,outer,detail)
  guard(s,26.968,29.136,mid,mid,outer,detail)
  flight(s,26.968,21.864,runZ,mid,second,detail)
  landing(s,19.033,21.864,second,1.693,outer,detail)
  guard(s,19.033,21.864,second,second,outer,detail)
  landing(s,foot,36.079,first+.444,-.608,outer,detail)
  for(let k=0;k<3;k++){
    const h=first+.444-(k+1)*.172
    s.box(34.891,h-.214,4.347+k*.329,2.401,.428,.339,concrete,CONCRETE)
  }
  guard(s,foot,36.023,first+.444,first+.444,-.491,detail)
  const bend=(second+third)/2
  landing(s,21.86,28.733,second,-.486,1.768,detail)
  guard(s,21.891,28.70,second,second,1.723,detail)
  flight(s,28.733,33.02,returnZ,second,bend,detail)
  landing(s,33.02,36.135,bend,-.586,outer,detail)
  turnRail(s,36.051,bend,detail)
  guard(s,33.02,36.04,bend,bend,outer,detail)
  flight(s,33.02,28.733,runZ,bend,third,detail)
  landing(s,27.51,28.733,third,1.615,outer,detail)
  guard(s,27.51,28.733,third,third,outer,detail)
}
function stripLight(s:Section,x:number,y:number,v:number){
  s.box(x,y-.049,v,.131,.084,1.584,iron)
  s.box(x,y-.092,v,.099,.039,1.538,light,LIGHT)
}

function meshScreen(s:Section,f:Section|undefined,a:number,b:number){
  const h=16.099,y=third+.069
  if(f){
    f.face(a,b,y,h,4.191,wall,ALLOY_SCREEN,b-a,h-y)
    f.g.mapUV(b,y,b,h,a,h,a,y)
    const n=Math.round((b-a)/1.478)
    for(let i=1;i<n;i++)s.box(a+i*(b-a)/n,(h+y)/2,4.192,.034,h-y,.056,silver,ALUMINUM)
  }
  for(const base of [y,h])s.box((a+b)/2,base,4.172,b-a,.083,.064,silver,ALUMINUM)
}

export function arcadeSteps(s:Section,f?:Section){
  const detail=!!f
  west(s,detail)
  east(s,detail)
  landing(s,-21.613,-16.976,second,front,outer,detail)
  landing(s,10.979,19.033,second,front,outer,detail)
  landing(s,-21.613,27.51,third,1.647,outer,detail)
  s.block(-29.398,36.4,16.152,16.359,front-.102,ledge+.102,wall,FORMED)
  for(const [a,b]of [[-21.58,-16.687],[10.912,19.033]])guard(s,a,b,second,second,outer,detail)
  guard(s,-21.613,27.51,third,third,outer,detail)
  for(const [i,x]of framePosts.entries()){
    s.box(x,8.779,ledge,.461,15.063,.432,'#bfc1ba',ALUMINUM)
    if(detail){
      for(const y of [first,second,third,16.184]){
        s.box(x,y+.031,ledge,.477,.046,.449,steel,ALUMINUM)
        s.box(x,y-.095,ledge,.48,.05,.451,ink)
      }
      s.box(x,8.935,ledge+.223,.322,14.619,.027,silver,ALUMINUM)
      const beam=(z:number,h:number,w:number)=>s.box(x,h-.176,z,.289,.294,w,concrete,FORMED)
      if(i>=1&&i<=6)beam(1.373,second,5.487)
      if(i>=1&&i<=7)beam(2.831,third,2.909)
      beam(1.622,16.127,5.721)
    }
    if(i===0)continue
    const a=framePosts[i-1]
    meshScreen(s,f,a+.193,x-.193)
    if(!detail)continue
    for(let j=1;j<4;j++){
      const u=a+(x-a)*j/4
      if(i!==1&&i!==8)stripLight(s,u,second-.295,1.624)
      if(i>1&&i<7)stripLight(s,u,third-.293,2.932)
      stripLight(s,u,16.128,2.793)
    }
  }
  for(const x of [-29.362,36.073]){
    const sign=x>0?-1:1
    const a=s.turn(x,1.817,sign*Math.PI/2)
    const film=f?.turn(x,1.817,sign*Math.PI/2)
    for(const z of [-2.346,2.346])a.box(z,13.705,0,.078,4.958,.097,steel)
    if(film){
      film.face(-2.32,2.32,third+.034,16.132,0,wall,ALLOY_SCREEN,4.64,4.744)
      const b:XYZ=[-2.388,11.379,.092],c:XYZ=[2.293,16.087,.092]
      a.pipe(b,c,.091,silver,4)
    }
  }
}
