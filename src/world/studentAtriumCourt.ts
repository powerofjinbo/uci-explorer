import {atrium} from './studentMainPlan'
import {maLeaves} from './studentAtriumGarden'
import {maTables} from './studentAtriumTeak'
import {random} from './campus'
import type {Section} from './construction'
import {SANDED,ALUMINUM,EXPOSED,WET_STONE,POLISHED,shade} from './mesh'

const {left,right,back,end,y}=atrium
const white='#dddcd7',warm='#d3ccc4',alum='#938d90',charcoal='#443c38',violet='#29283a'
const teak='#704528',stem='#805635'
const trellisZ=[26.667,39.334]

function paving(t:Section,detail:boolean){
  const tone='#ab7f71'
  t.block(left-.017,right+.017,y-.188,y-(detail?.007:0),back-.025,end+.025,detail?'#604236':tone,SANDED)
  if(!detail)return
  const s=.6096,d=.003
  const rng=random(327)
  for(let x=left-.299;x<right;x+=s)for(let z=back-.129;z<end;z+=s){
    const a=Math.max(x,left),b=Math.max(z,back)
    t.lid(a+d,Math.min(x+s,right)-d,b+d,Math.min(z+s,end)-d,y,shade(tone,.935+.104*rng()),SANDED)
  }
  for(const z of [28.085,37.219]){
    const x=40.532
    t.box(x,y+.001,z,.195,.004,.195,alum,ALUMINUM)
    t.lid(x-.086,x+.086,z-.086,z+.086,y+.004,charcoal)
    for(let i=-5;i<=5;i++)t.box(x+i*.0148,y+.006,z,.006,.003,.169,alum,ALUMINUM)
  }
}

function trellis(t:Section,z:number,far:boolean){
  const e=t.turn(left+(far?.326:.685),z,-Math.PI/2),w=far?1.412:.851,top=y+(far?1.996:1.824)
  for(let j=-2;j<=2;j++){
    e.box(j*w*.453,(top+y)*.5,0,.061,top-y,.048,warm)
    for(const sign of [-1,1])
      e.box(j*w*.453+sign*.094,(top+y+.19)*.5,.008,.019,top-y-.19,.049,white)
  }
  for(let j=0;j<6;j++){
    const h=y+.327+j*(far?.283:.251)
    e.box(0,h,.042,w*2,.061,.026,white)
    for(const sign of [-1,1])e.box(0,h+sign*.09,.046,w*2,.022,.028,white)
  }
  e.box(0,top,.023,2*w+.107,.165,.227,warm)
  e.box(0,top+.051,.024,2*w+.157,.069,.269,white)
  e.box(0,top+.091,.024,2*w+.054,.022,.198,charcoal)
  if(far){
    for(let j=-2;j<=2;j++)for(const a of [.107,.508])
      e.box(j*.673,y+.184,a,.053,.363,.053,white)
    e.box(0,y+.418,.307,2*w+.127,.206,.593,warm)
    e.box(0,y+.516,.307,2*w+.152,.052,.624,white)
    e.lid(-w,w,.021,.589,y+.546,'#3d332b')
    // Stacked boxes on the pilaster opposite the doors.
    for(let j=0;j<3;j++){
      const h=y+2.409+j*.451
      e.box(-.353,h,.067,1.864,.149,.247,warm)
      e.box(-.353,h+.079,.067,1.892,.021,.273,white)
    }
  }else{
    const q=t.turn(37.07,26.467,-1.456)
    q.box(0,y+.634,0,1.698,.041,.747,white,SANDED)
    q.box(0,y+.414,.245,1.419,.363,.037,'#ad9f94')
    for(const side of [-1,1]){
      q.box(.702*side,y+.319,.029,.041,.598,.064,alum,ALUMINUM)
      q.box(.702*side,y+.029,0,.053,.042,.679,alum,ALUMINUM)
      for(const d of [-1,1])q.box(.702*side,y+.013,.286*d,.046,.022,.06,charcoal)
    }
  }
}

function urn(t:Section){
  const f=t.turn(40.604,31.932,-.009)
  const w=.659,Y=y+.29
  f.box(0,y+.141,0,w*2,.278,w*2,'#696056',EXPOSED)
  f.lid(-w+.056,w-.056,-w+.056,w-.056,Y-.008,'#796c64',WET_STONE)
  const rnd=random(228)
  for(let i=0;i<102;i++){
    const a=(rnd()-.5)*1.156,b=(rnd()-.5)*1.156
    if(Math.hypot(a,b)<.224)continue
    f.post(a,Y-.017,b,.021+.028*rnd(),.016+rnd()*.022,
      shade('#c3b9a8',.621+.513*rnd()),6,.017)
  }
  // The dark glazed water jar has a narrow foot, broad shoulder and
  // a returned lip above a square bed of washed stone.
  for(const [h,v,r,u] of [
    [0,.083,.213,.227],[.083,.777,.22,.359],[.777,.906,.359,.39],
    [.906,.998,.39,.369],[.998,1.046,.369,.242],[1.046,1.104,.242,.264],
    [1.104,1.135,.274,.286],
  ])f.post(0,Y+h,0,r,v-h,violet,28,u,POLISHED)
  f.post(0,Y+1.136,0,.238,.003,'#23212c',28,.234,WET_STONE)
}

function reeds(t:Section){
  const e=t.turn(35.832,33.54)
  e.block(-.286,.287,y,y+.3,-.364,.359,'#877465',EXPOSED)
  e.lid(-.258,.256,-.331,.33,y+.302,charcoal)
  const rnd=random(454)
  for(let j=0;j<17;j++){
    const v=(rnd()-.5)*.484,u=(rnd()-.5)*.234
    const c=shade(j%2?teak:stem,.797+.617*rnd())
    const x=u*1.442,z=v*1.145
    e.pipe([u,y+.297,v],[x,y+1.803,z],.016,c,5,.014)
    e.pipe([x,y+1.803,z],[u*2.674,y+2.514+.764*rnd(),v*2.197],.015,c,5,.011)
  }
  for(let i=0;i<4;i++)e.post(0,y+1.342+.318*i,0,.201+.038*i,.023,teak,14)
}

export function maCourt(t:Section,detail:boolean){
  paving(t,detail)
  if(!detail)return
  maTables(t)
  urn(t)
  reeds(t)
  maLeaves(t)
  for(const [j,z] of trellisZ.entries())trellis(t,z,j>0)
}
