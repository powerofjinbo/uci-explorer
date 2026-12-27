import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,SANDED} from './mesh'
import {slope} from './plazaRails'
import {west,east,eastHigh,westHigh,eastSteps,westSteps,slab,service,court,white,clay,zinc,gold,rail,shadow,ivory,navy,almond} from './behaviorPlan'

// Horizontal stainless tubes on square posts. Construct the panels in
// the inclined stringer's coordinates so both ends meet the level rails.
export function guard(s:Section,a:number,b:number,y:number,h:number,z:number,detail:boolean){
  const count=Math.max(1,Math.ceil((b-a)/1.385))
  for(let i=0;i<=count;i++){
    const w=i/count,d=y+w*(h-y)
    s.box(a+(b-a)*w,d+.497,z,.049,1.155,.047,rail,ALUMINUM)
  }
  slope(s,a,b,y+1.091,h+1.091,z,.074,.053,white)
  if(!detail)return
  for(let j=0;j<7;j++){
    const u=.131+j*.131
    slope(s,a,b,y+u,h+u,z,.029,.028,rail)
  }
}

export function walk(s:Section,a:number,b:number,y:number,h:number,v:number,w:number,count:number,detail:boolean){
  const d=(b-a)/count,rise=(h-y)/count
  slope(s,a,b,y+.011,h+.011,v,w-.087,.191,'#988875')
  for(const sign of [-1,1]){
    const z=v+sign*(w-.061)*.5
    slope(s,a,b,y+.196,h+.196,z,.094,.386,ivory)
    if(detail)guard(s,a,b,y+.097,h+.097,z,true)
    else slope(s,a,b,y+1.123,h+1.123,z,.089,.081,zinc)
  }
  if(!detail)return
  for(let i=0;i<count;i++){
    const x=a+(i+.5)*d,top=y+(i+(rise>0?1:0))*rise
    s.box(x,top-.089,v,d,.178,w-.128,'#d2bfa8',SANDED)
    s.box(x-Math.sign(rise)*(d*.5-.024),top+.003,v,.044,.009,w-.178,shadow)
  }
}
export function platform(s:Section,a:number,b:number,v:number,z:number,y:number,detail:boolean){
  s.block(a,b,y-.267,y,v,z,almond,SANDED)
  s.box(.5*(a+b),y-.027,.5*(v+z),b-a+.019,.061,z-v+.022,zinc,ALUMINUM)
  if(detail){
    s.post(.5*(a+b),y-.334,.5*(v+z),.311,.074,'#f1e2ce',12)
    s.post(.5*(a+b),y-.376,.5*(v+z),.236,.045,'#fff1c6',12,.236,LIGHT)
    const at=(theta:number,r:number)=>s.at(.5*(a+b)+Math.cos(theta)*r,y-.377,.5*(v+z)+Math.sin(theta)*r)
    for(let j=0;j<12;j++){
      const lo=j*Math.PI/6,hi=(j+1)*Math.PI/6
      s.g.quad(at(lo,.206),at(lo,.315),at(hi,.315),at(hi,.206),ivory,ALUMINUM)
      s.g.tri(at(0,0),at(lo,.206),at(hi,.206),'#efdfc7',LIGHT)
    }
  }
}

// The rooftop exits are recessed. Their caps stop short of the
// outer edge of the lower terrace, with a short threshold to the last
// flight. The east enclosure and the west one have distinct footprints.
function roofExit(t:Section,e:boolean,q:number,end:number,detail:boolean){
  const back=e?eastHigh-east:west-westHigh
  const x=e?-1.52:-1.979,cap=e?-1.163:-1.646
  const z=e?3.517:3.163,d=e?7.794:8.018
  const crown=e?27.606:27.557,y=23.233
  t.block(back-.039,x,y-.083,crown-.137,z,d,gold,SANDED)
  t.block(back-.106,cap,crown-.155,crown,z-.181,d+.238,almond,ALUMINUM)
  const c=(q+end)/2
  const {half}=e?eastSteps:westSteps
  t.block(x-.072,.068,slab[3]-.166,y+.012,c-half,c+half,almond)
  t.block(.067,.369,slab[3]-.021,(y+slab[3])*.5,c-half,c+half,almond)
  const s=t.turn(x,c,-Math.PI/2)
  s.box(0,y+1.224,.012,1.49,2.453,.083,shadow)
  s.face(-.633,.633,y+.035,y+2.352,.064,navy,GLASS)
  if(detail){
    s.box(0,y+2.484,.282,1.812,.087,.691,almond,ALUMINUM)
    s.box(.431,y+1.1,.113,.049,.496,.074,white,ALUMINUM)
    s.box(0,y+2.214,.075,1.313,.063,.096,zinc,ALUMINUM)
    for(const j of [-1,1])s.box(j*.677,y+1.201,.064,.064,2.369,.085,ivory,ALUMINUM)
    for(const h of [y+.97,y+2.927])s.face(c-d,c-z,h,h+.018,.003,clay)
  }
}

// Setbacks in the west stair and the enclosed service landing at the
// east end account for the two different lower footprints.
export function endStair(s:Section,e:boolean,detail:boolean){
  const {front,landing:q,end:d}=e?eastSteps:westSteps
  const t=s.turn(e?east:west,front,e?0:Math.PI)
  const turn=t.turn(0,0,Math.PI/2)
  const inner=e?1.213:.035,outer=e?4.549:3.589
  const w=(outer-inner)/2
  const p=e?1.316:1.695
  const f=e?[court,...slab]:[service,court,...slab]
  const min=e?4.469:service-.346
  t.block(-.132,.162,min,23.804,0,q,gold,SANDED)
  t.block(-.132,.162,min,slab[3],q,d,gold,SANDED)
  roofExit(t,e,q,d,detail)
  for(const z of [.154,d-.133]){
    t.box(inner+.15,(min+23.642)/2,z,.28,23.642-min,.285,clay,SANDED)
    t.box(outer-.073,(min+24.265)/2,z,.116,24.265-min,.111,white,ALUMINUM)
  }
  for(let i=0;i<f.length;i++){
    const y=f[i],next=f[i+1]
    platform(t,.018,outer,q,d,y,detail)
    guard(t,.132,outer-.125,y,y,d-.076,detail)
    guard(turn,q,d,y,y,-outer+.068,detail)
    if(!next)continue
    const j=t.turn(.183,0,-Math.PI/2)
    j.face(-d+.269,-q-.093,y,y+2.414,.014,navy,GLASS)
    if(detail){
      j.box(-q-.188,y+1.133,.079,.125,2.296,.157,zinc)
      j.box(-(q+d)*.5,y+1.036,.126,d-q-.273,.091,.129,white,ALUMINUM)
    }
    const mid=(y+next)*.5
    platform(t,inner,outer,.014,p,mid,detail)
    guard(t,inner,outer,mid,mid,.076,detail)
    guard(turn,.091,p,mid,mid,-outer+.055,detail)
    const n=Math.round((next-y)/.344)
    walk(turn,p,q,mid,y,-outer+w*.5,w,n,detail)
    walk(turn,p,q,mid,next,-inner-w*.5,w,n,detail)
  }
  // Slender screen and cast end wall, with an open slot beside it.
  if(e){
    t.block(.017,1.175,min,23.781,0,q,gold,SANDED)
    t.block(.139,2.392,min,23.776,d-.274,d,clay,SANDED)
    const a=t.turn(0,d)
    for(const u of [1.385,2.634,3.881])a.box(u,14.334,.063,.083,19.841,.076,white,ALUMINUM)
    for(const y of f){
      a.box(2.707,y-.047,.066,2.615,.094,.099,white,ALUMINUM)
      if(detail)a.face(1.521,1.864,y+.218,y+2.637,.055,'#454544',GLASS)
    }
    for(const z of [1.312,2.588,3.871,5.121]){
      t.box(outer+.093,14.406,z,.075,19.704,.073,white,ALUMINUM)
      if(detail)for(const y of f)t.box(outer-.061,y+.012,z,.311,.061,.056,zinc,ALUMINUM)
    }
    if(detail)for(let j=0;j<12;j++)t.box(outer+.157,4.641+j*1.706,d*.5,.066,.063,d,white,ALUMINUM)
  }else{
    t.block(0,1.931,min,23.112,d,10.497,gold,SANDED)
    for(const y of f)t.box(1.369,y+.033,8.798,2.857,.158,3.507,almond,SANDED)
    t.box(.973,23.464,8.763,1.914,.686,3.291,clay,SANDED)
    if(detail)t.box(1.042,23.821,8.797,2.113,.069,3.534,zinc,ALUMINUM)
  }
}
