import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FORMED,GLASS,LIGHT,SANDED,type XYZ} from './mesh'
import {
  edge,landing,levels,lift,south,spine,stairBack,stairFront,steps,turn,
} from './scpsPlan'
import {cast,navy,peach,rail,sand,white} from './scpsFrame'

const [left,right,back,front]=lift
const metal='#818a91'
const hand='#e4e6e1'

// The elevator faces the bridge. The west windows seen from the entrance
// lane sit behind the peach reveals. A narrow raised curb surrounds the
// actual roof surface inside the parapet.
function shaft(s:Section,near:boolean){
  const top=9.792,roof=9.175,a=32.26,b=34.97
  const w=s.turn(0,0,Math.PI/2),e=s.turn(0,0,-Math.PI/2)
  s.block(left+.169,right,-5.91,roof,back,front,peach,SANDED)
  for(const [c,d] of [[back,a],[b,front]])s.block(left,left+.174,-5.91,roof,c,d,peach,SANDED)
  for(const u of [left,right-.121])s.block(u,u+.121,roof,top,back,front,peach,SANDED)
  for(const v of [back,front-.107])s.block(left+.121,right-.121,roof,top,v,v+.107,peach,SANDED)
  let sill=-5.88
  for(let i=1;i<=4;i++){
    const h=levels[i],l=h+.413,r=l+2.284
    w.block(a,b,sill,l,-left-.171,-left,peach,SANDED)
    w.face(a,b,l,r,-left-.152,'#394751',GLASS)
    sill=r
    if(near){
      for(const u of [a+.028,a+.445,b-.457,b-.029])w.box(u,(l+r)/2,-left-.101,.052,r-l,.089,metal,ALUMINUM)
      for(const y of [l+.03,l+.363,r-.389,r-.03])w.box((a+b)/2,y,-left-.093,b-a,.055,.095,metal,ALUMINUM)
    }
    for(const u of [-34.93,-32.89]){
      e.face(u-.527,u+.527,h,h+2.148,right+.016,'#e7e7df',ALUMINUM)
      if(!near)continue
      for(const x of [u-.556,u+.556])e.box(x,h+1.095,right+.054,.082,2.19,.126,white)
      e.box(u,h+2.165,right+.047,1.188,.084,.148,white)
      e.face(u-.014,u+.014,h,h+2.105,right+.024,metal)
      e.box(u+.705,h+1.396,right+.045,.122,.286,.093,metal,ALUMINUM)
    }
    if(near)e.box(-31.78,h+2.354,right+.056,.105,.156,.072,'#ae643e',LIGHT)
  }
  w.block(a,b,sill,roof,-left-.171,-left,peach,SANDED)
}

// A curved beam links the projecting centre wall of the stair to the
// elevator tower. Keep the archway open above the shared upper landing.
function arch(s:Section,near:boolean){
  const a=right,b=turn,c=spine-.264,d=spine+.264
  const p=s.at,g=s.g
  s.block(landing,b,-5.81,5.813,c,d,peach,SANDED)
  s.block(35.09,b,5.813,6.873,c,d,peach,SANDED)
  s.block(a,a+.343,levels[4],7.947,c,d,peach,SANDED)
  const n=near?12:6
  const h=(x:number)=>8.107-.0358*(x-a)**2
  for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
    const y=h(u),t=h(v),l=y-.89,r=t-.89
    g.quad(p(u,y,c),p(u,y,d),p(v,t,d),p(v,t,c),peach,SANDED)
    g.quad(p(u,l,c),p(v,r,c),p(v,r,d),p(u,l,d),sand,SANDED)
    g.quad(p(u,l,d),p(v,r,d),p(v,t,d),p(u,y,d),peach,SANDED)
    g.quad(p(u,y,c),p(v,t,c),p(v,r,c),p(u,l,c),peach,SANDED)
  }
  s.turn(0,0,-Math.PI/2).face(-d,-c,6.844,h(b),b,peach)
  if(near)s.box(a+.448,7.528,spine,.112,.236,.138,'#ece1c6',LIGHT)
}

function flight(s:Section,a:number,b:number,c:number,d:number,y:number,h:number,n:number){
  const p=s.at,g=s.g
  g.quad(p(a,y-.201,c),p(b,h-.201,c),p(b,h-.201,d),p(a,y-.201,d),sand)
  for(let j=0;j<n;j++){
    const l=a+(b-a)*j/n,r=a+(b-a)*(j+1)/n
    const low=y+(h-y)*j/n,top=y+(h-y)*(j+1)/n
    const k=low-.201,f=top-.201
    s.lid(l,r,c,d,top,cast)
    g.quad(p(l,low,c),p(l,low,d),p(l,top,d),p(l,top,c),peach)
    g.quad(p(l,k,d),p(r,f,d),p(r,top,d),p(l,top,d),peach)
    g.quad(p(l,top,c),p(r,top,c),p(r,f,c),p(l,k,c),peach)
  }
}

function guard(s:Section,x:number,z:number,y:number,u:number,v:number,h:number,near:boolean){
  const count=near?Math.ceil(Math.hypot(u-x,v-z)/1.671):1
  const pt=(t:number,a:number):XYZ=>[x+(u-x)*t,y+(h-y)*t+a,z+(v-z)*t]
  s.pipe(pt(0,1.072),pt(1,1.072),near?.047:.071,hand,5)
  for(let i=0;i<=count;i++)s.pipe(pt(i/count,-.033),pt(i/count,1.061),.041,rail,4)
  for(const r of near?[.159,.312,.463,.615,.767,.919]:[.342,.7])
    s.pipe(pt(0,r),pt(1,r),near?.017:.03,hand,3)
}

export function scpsTower(s:Section,text?:Inscriptions){
  const near=!!text
  shaft(s,near)
  arch(s,near)
  for(let i=1;i<=4;i++){
    const h=levels[i]
    s.block(right,landing,h-.178,h,south,stairFront,peach,FORMED)
    if(i>1){
      guard(s,right+.042,south,h,right+.042,back,h,near)
      guard(s,landing-.064,south,h,landing-.064,stairBack,h,near)
      guard(s,right+.042,front,h,right+.042,stairFront-.045,h,near)
      guard(s,right+.042,stairFront-.045,h,landing,stairFront-.045,h,near)
      const l=right+.411,r=landing-.139
      s.face(l,r,h+.168,h+.947,stairFront+.014,navy)
      s.turn(0,0,Math.PI).face(-r,-l,h+.168,h+.947,-stairFront-.002,white)
      text?.put(s.at((l+r)/2,h+.558,stairFront+.028),s.grid.angle,'UC Irvine',1.786,.334,white)
    }
    if(i===4){
      guard(s,landing-.064,stairBack,h,landing-.064,spine-.206,h,near)
      break
    }
    const y=levels[i+1],m=(h+y)/2
    const a=stairBack+.043,b=stairFront-.045
    s.block(turn,edge,m-.18,m,stairBack,stairFront,peach,FORMED)
    flight(s,landing,turn,stairBack,spine-.241,h,m,steps(i))
    flight(s.turn(0,0,Math.PI),-turn,-landing,-stairFront,-spine-.241,m,y,steps(i))
    guard(s,landing,a,h,turn,a,m,near)
    guard(s,turn,a,m,edge-.047,a,m,near)
    guard(s,edge-.047,a,m,edge-.047,b,m,near)
    guard(s,turn,b,m,edge-.047,b,m,near)
    guard(s,landing,b,y,turn,b,m,near)
  }
  s.block(turn,edge-.251,levels[1]-.158,(levels[1]+levels[2])/2-.141,stairBack+.121,stairFront-.118,sand,SANDED)
  guard(s,landing,spine+.24,levels[1],landing,stairFront,levels[1],near)
}
