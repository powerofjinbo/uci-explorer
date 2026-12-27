import { type Section } from './construction'
import { ALUMINUM, CONCRETE, EXPOSED, FORMED, GLASS, LOUVER, SANDED, type Tint } from './mesh'
import type { XY } from './surveySites'
import { bay, core, deck, exhibit, grade, shafts, terrace } from './steinhausPlan'

const rail='#fffaf1',concrete='#aba08d',frame='#4a5551'

// Extrude a clockwise (depth, height) section along a facade. Used for the
// original canted balustrades and for the raking shoulders of the attic.
export function profile(s:Section,a:number,b:number,p:XY[],color:Tint,finish=0){
  const l=p.map(([v,y])=>s.at(a,y,v)),r=p.map(([v,y])=>s.at(b,y,v))
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length
    s.g.quad(l[i],l[j],r[j],r[i],color,finish)
    if(i>=2){
      s.g.tri(l[0],l[i],l[i-1],color,finish)
      s.g.tri(r[0],r[i-1],r[i],color,finish)
    }
  }
}

// Both concrete ribbons have open slots above the splayed toe. At the
// plaza stairs the whole parapet stops, leaving the deck edge unobstructed.
function guard(s:Section,a:number,b:number,h:number,detail:boolean){
  const count=Math.round((b-a)/1.524)
  profile(s,a,b,[[-.316,h],[-.475,h+.64],[-.165,h+.64],[-.008,h]],rail)
  s.block(a,b,h+.984,h+1.113,-.561,-.015,rail)
  for(let i=0;i<=count;i++){
    const u=a+.105+(b-a-.21)*i/count
    profile(s,u-.081,u+.081,[[-.281,h+.406],[-.397,h+.984],[-.016,h+.984],
      [-.105,h+.406]],rail)
    if(i!==0&&detail){
      const mark=u-(b-a-.21)/(2*count)
      profile(s,mark-.007,mark+.007,[[-.019,h],[-.176,h+.641],[-.161,h+.641],[-.004,h]],'#cac1b2')
    }
  }
}
export function parapet(s:Section,x:number,z:number,h:number,detail:boolean,entrance=false){
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,i*Math.PI/2),edge=i%2?x:z,half=i%2?z:x
    const wall=t.turn(0,edge)
    // A recessed grey joint runs along the nose of the slab.
    wall.block(-half,half,h-.344,h-.041,-.148,.006,rail)
    wall.block(-half,half,h-.041,h,-.123,-.008,'#8b8378')
    if(i===0&&entrance){
      guard(wall,-half,terrace.start,h,detail)
      guard(wall,terrace.end,half,h,detail)
    }else guard(wall,-half,half,h,detail)
  }
}

function flaredPier(s:Section,y:number){
  s.block(-.452,.452,y,7.916,-.452,.452,concrete,EXPOSED)
  const neck=[[7.916,.452],[8.14,.492],[8.266,.573],[8.347,.692],[8.393,.91],[8.546,1.845]]
  for(let i=1;i<neck.length;i++){
    const [a,r]=neck[i-1],[b,t]=neck[i]
    for(let k=0;k<4;k++){
      const p=s.turn(0,0,k*Math.PI/2).at
      s.g.quad(p(r,a,r),p(t,b,t),p(-t,b,t),p(-r,a,r),concrete,EXPOSED)
    }
  }
  s.block(-1.845,1.845,8.546,8.698,-1.845,1.845,concrete,EXPOSED)
}

function doorway(s:Section,y:number,detail:boolean){
  s.block(-1.17,1.17,y,y+2.529,0,.065,'#222725')
  s.face(-1.07,1.07,y+.132,y+2.399,.071,'#405354',GLASS,2)
  for(const x of [-1.092,0,1.092])s.box(x,y+1.241,.102,.094,2.482,.121,frame,ALUMINUM)
  for(const h of [.086,2.147,2.444])s.box(0,y+h,.108,2.27,.111,.12,frame,ALUMINUM)
  if(!detail)return
  for(const side of [-1,1]){
    s.box(.545*side,y+.19,.125,.974,.229,.092,'#9e9d90',ALUMINUM)
    s.pipe([.149*side,y+.825,.209],[.149*side,y+1.217,.209],.021,'#daccac')
    for(const k of [.825,1.217])s.box(.149*side,y+k,.164,.039,.038,.091,'#9f9b8c',ALUMINUM)
  }
}
function display(s:Section,detail:boolean){
  s.block(-1.288,1.288,6.615,7.953,0,.162,'#635645',ALUMINUM)
  s.face(-1.222,1.222,6.692,7.874,.168,'#cdbb9c',SANDED)
  if(!detail)return
  for(const x of [-1.217,0,1.217])s.box(x,7.279,.191,.044,1.212,.055,'#d2c8b5',ALUMINUM)
  for(const y of [6.671,7.891])s.box(0,y,.191,2.482,.046,.06,'#ddd3c1',ALUMINUM)
}

export function undercroft(s:Section,detail:boolean){
  const {x,z}=terrace
  s.block(-x+.112,x-.112,9.195,deck,-z+.112,z-.112,'#c6b79d',CONCRETE)
  parapet(s,x,z,deck,detail,true)
  for(const [u,v] of shafts)flaredPier(s.turn(u,v),v<0?.59:4.3)
  for(let k=-3;k<=3;k++)s.box(2*bay*k,8.88,0,.8,.642,42.45,concrete,EXPOSED)
  for(let k=-2;k<=2;k++)s.box(0,8.88,2*bay*k,60.71,.647,.8,concrete,EXPOSED)
  // The undercroft changes by a full storey between the plaza and
  // the service road. Set the two sets of doors on their own datums.
  s.block(-core.x,core.x,.6,9.196,-core.z,core.z,'#a99a85',FORMED)
  const e=exhibit
  s.block(e.left,e.right,4.31,8.659,core.z,e.front,'#ad9b88',EXPOSED)
  s.block(-21.332,e.left,4.31,9.199,core.z,e.back,'#968675',EXPOSED)
  for(const u of [-16.213,-13.554,-10.895,-6.657])display(s.turn(u,e.front),detail)
  doorway(s.turn(e.door,e.back),grade,detail)
  const dock=s.turn(0,-core.z,Math.PI)
  for(const u of [-18.27,-12.184,-6.096]){
    dock.block(u-2.18,u+2.18,2.219,5.374,0,.11,'#595c58')
    dock.face(u-2.024,u+2.024,2.278,5.24,.126,'#a7a398',LOUVER,1,20)
    if(detail)for(const d of [-2.26,2.26])dock.post(u+d,2.201,.674,.103,1.048,'#e3bc59')
  }
  doorway(dock,2.245,detail)
  for(const side of [-1,1]){
    const end=s.turn(side*core.x,0,-side*Math.PI/2)
    for(let j=-1;j<=1;j++){
      const u=8.31*j
      if(detail)end.ribbon(u-3.675,u+3.675,6.682,8.203,.024,5,'#475859',frame)
      else end.face(u-3.675,u+3.675,6.682,8.203,.024,'#475859',GLASS,5)
    }
  }
}
