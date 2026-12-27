import type {Section} from './construction'
import type {XY} from './surveySites'
import type {XYZ,Tint} from './mesh'
import {ALUMINUM,GLASS,FORMED,GRANITE,MEMBRANE,SANDSTONE,TERRACOTTA,LIGHT} from './mesh'
import {ellipse,upperOval,neck,stations,rump,turn,center,axisV,ovalRoof,balcony,shadeTop,clay,
  stone,plinth,wall,iron,steel,concrete,chalk,ink,silver,light,white} from './pavilionPlan'

type Level=(a:number)=>number
type Path=(a:number)=>XY
const level=(y:number)=>()=>y
const shift=(h:Level,by:number)=>(t:number)=>h(t)+by
const hall=(depth=0)=>(a:number)=>ellipse(a,depth)
const upper=(depth=0)=>(a:number)=>upperOval(a,depth)
const outer=(d=0)=>(a:number)=>ellipse(a,rump(a)+d)
const cap=(t:number)=>balcony(ellipse(t)[1])+1.143
const deck=(t:number)=>balcony(ellipse(t)[1])
const top=(t:number)=>ovalRoof(upperOval(t)[1])
const wallBottom=(t:number)=>t<1.123||t>3.302?2.286:1.027
const mouth=(t:number)=>Math.min(cap(t),t<1.91?16.794-5.978*t:15.409-5.258*t)
const undulate=(a:number)=>Math.min(1,Math.max(0,(a-.581)/.76))
const distance=(a:XY,b:XY)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const at=(s:Section,p:XY,y:number)=>s.at(p[0],y,p[1])
const local=(p:XY,y:number):XYZ=>[p[0],y,p[1]]
const stationWidth=(a:number,b:number)=>Math.max(1,Math.ceil((b-a)*15.81))
// Split surfaces at the columns. Height interpolation is independent of
// the angular interval. Keep arc length continuous across each group.
function skin(s:Section,path:Path,a:number,b:number,y:Level,h:Level,c:Tint,m=0,n=stationWidth(a,b),flip=false){
  let length=0
  for(let i=0;i<n;i++){
    const t=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
    const A=path(t),B=path(q)
    const width=distance(A,B)
    if(flip){
      s.g.quad(at(s,B,y(q)),at(s,B,h(q)),at(s,A,h(t)),at(s,A,y(t)),c,m)
    }else s.g.quad(at(s,A,y(t)),at(s,A,h(t)),at(s,B,h(q)),at(s,B,y(q)),c,m)
    if(m===TERRACOTTA){
      const u=length+.13
      s.g.mapUV(u,y(t),u,h(t),u+width,h(q),u+width,y(q))
    }
    length+=width
  }
}
function surface(s:Section,inside:Path,outside:Path,a:number,b:number,z:Level,c:Tint,m=0,n=stationWidth(a,b),under=false){
  for(let i=0;i<n;i++){
    const t=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
    const v=at(s,inside(t),z(t)),w=at(s,inside(q),z(q))
    const x=at(s,outside(q),z(q)),y=at(s,outside(t),z(t))
    if(under)s.g.quad(v,y,x,w,c,m)
    else s.g.quad(v,w,x,y,c,m)
  }
}

// The two buildings meet on the north side of the auditorium. The low
// tile band projects further out than the clerestory and its gravel roof.
function roof(s:Section,detail:boolean){
  const n=detail?112:56
  for(let i=0;i<n;i++){
    const t=i*turn/n,q=(i+1)*turn/n
    s.g.tri(s.at(center,ovalRoof(axisV),axisV),at(s,upperOval(q),top(q)),at(s,upperOval(t),top(t)),'#d1d0bc',MEMBRANE)
  }
  skin(s,upper(),0,turn,shift(top,-.065),shift(top,.48),wall,SANDSTONE,n)
  if(detail){
    skin(s,upper(-.188),0,turn,shift(top,-.03),shift(top,.524),concrete,SANDSTONE,n,true)
    surface(s,upper(-.254),upper(.062),0,turn,shift(top,.504),chalk,ALUMINUM,n)
    skin(s,upper(.052),0,turn,shift(top,.432),shift(top,.518),steel,ALUMINUM,n)
    skin(s,upper(.009),0,turn,shift(top,-.051),shift(top,.039),chalk,ALUMINUM,n)
  }
}

function lightSlot(s:Section,path:Path,a:number,b:number,bottom:Level,ceiling:Level,detail:boolean,upper:boolean){
  const A=path(a),B=path(b),w=distance(A,B)
  const q=s.turn(...B,Math.atan2(A[1]-B[1],A[0]-B[0]))
  const low=Math.min(bottom(a),bottom(b)),head=Math.max(ceiling(a),ceiling(b))
  const stop=upper?head:Math.min(low+2.532,head)
  if(!detail){
    q.face(0,w,low,head,0,iron,GLASS)
    return
  }
  q.face(0,w,low,stop,-.183,upper?'#45606b':'#2b3b43',GLASS)
  q.box(.5*w,low+.233,-.143,w,.493,.088,'#728783',GLASS)
  if(stop<head)q.box(.5*w,(stop+head)*.5,-.126,w,head-stop,.103,'#a89e91',ALUMINUM)
  for(const x of [.023,w-.023]){
    q.box(x,(low+head)*.5,-.093,.069,head-low,.249,iron,ALUMINUM)
    q.box(x,(low+head)*.5,.036,.043,head-low,.019,steel,ALUMINUM)
  }
  for(const y of [low+.042,low+.489,stop-.034])q.box(w*.5,y,-.111,w,.071,.172,ink)
  q.box(.5*w,low+.029,.017,w+.108,.072,.298,silver,ALUMINUM)
}

function panel(s:Section,a:number,b:number,i:number,detail:boolean){
  const outside=hall(-.056)
  const capStart=shift(cap,-.227)
  const h=level(wallBottom((a+b)*.5)),bottom=level(-.19)
  const d=distance(ellipse(a),ellipse(b))
  const split=a+(b-a)*(i%2===0?.199:.811)
  const da=(b-a)*.393/d
  const window=i<5||i>10
  skin(s,hall(-.104),a,b,bottom,h,plinth,GRANITE)
  if(detail){
    skin(s,hall(.021),a,b,shift(h,-.099),h,iron,ALUMINUM)
    surface(s,hall(-.211),hall(.021),a,b,h,steel,ALUMINUM)
  }
  if(window){
    skin(s,outside,a,split-da,h,capStart,clay,TERRACOTTA)
    lightSlot(s,outside,split-da,split+da,h,capStart,detail,false)
    skin(s,outside,split+da,b,h,capStart,clay,TERRACOTTA)
  }else skin(s,outside,a,b,h,capStart,clay,TERRACOTTA)
  const clerestory=upper(-.027)
  const high=shift(top,.008),edge=shift(cap,-.067)
  const lo=a+.309*(b-a),hi=lo+(b-a)*.175
  skin(s,clerestory,a,lo,edge,high,wall,SANDSTONE)
  lightSlot(s,clerestory,lo,hi,edge,high,detail,true)
  skin(s,clerestory,hi,b,edge,high,wall,SANDSTONE)
  // The light grey cap is on the inside of a slightly proud flashing.
  skin(s,hall(.031),a,b,capStart,cap,steel,ALUMINUM)
  surface(s,upper(-.066),hall(-.073),a,b,deck,concrete,FORMED)
  skin(s,hall(-.266),a,b,deck,cap,concrete,FORMED,stationWidth(a,b),true)
  surface(s,hall(-.283),hall(.066),a,b,cap,chalk,ALUMINUM)
  if(detail){
    skin(s,hall(.044),a,b,shift(cap,-.201),shift(cap,-.012),silver,ALUMINUM)
    const x=upperOval(a+.826*(b-a)),y=cap(a)+1.838
    const q=s.turn(...x,a+.803*(b-a)-Math.PI/2)
    q.box(0,y,.091,.238,.169,.219,ink)
    q.box(0,y-.077,.126,.182,.026,.147,light,LIGHT)
    const v=upperOval(a+.618*(b-a))
    s.post(v[0],cap(a),v[1],.017,top(a)-cap(a),concrete,5)
  }
}

function shade(s:Section,a:number,b:number,i:number,detail:boolean){
  const right=i<9,deep=i>=4&&i<9
  const level=right?(t:number)=>11.5-.5285*t:shadeTop
  const edge=(t:number)=>ellipse(t,.676+(deep?rump(t):0))
  const line=upper(-.043)
  const fascia=shift(level,-.232)
  skin(s,edge,a,b,fascia,level,'#b7b9b1',ALUMINUM)
  if(!detail){
    surface(s,line,edge,a,b,level,steel,ALUMINUM)
    surface(s,line,edge,a,b,fascia,iron,ALUMINUM,3,true)
  }else{
    skin(s,edge,a,b,shift(level,-.254),shift(level,-.217),ink)
    const post=(t:number)=>ellipse(t,.085)
    for(const path of [line,post]){
      skin(s,path,a,b,shift(level,-.189),level,silver,ALUMINUM)
      skin(s,path,a,b,shift(level,-.189),level,iron,ALUMINUM,stationWidth(a,b),true)
    }
    const e=ellipse(a),clr='#afaaa1'
    const beam=(t:number,w:number)=>s.run(...line(t),...edge(t),level(t)-.142,w,.232,clr,ALUMINUM)
    beam(a,.166)
    beam((a+b)*.5,.101)
    const steps=Math.round(distance(edge(a),edge(b))/.136)
    // The radial louvres admit direct sunlight. A real gap between
    // adjacent blades projects across the upper drum and onto the posts.
    for(let j=0;j<steps;j++){
      const t=a+(b-a)*(j+.5)/steps
      const z=level(t)-.057
      s.run(...line(t),...edge(t),z,.077,.056,'#c7c6be',ALUMINUM)
    }
    if(i===8){
      beam(b,.173)
      const [x,z]=outer(.04)(b)
      s.post(x,.211,z,.189,level(b)-.264,stone,14,.189,SANDSTONE)
    }
    if(deep){
      const outerPost=outer()(a),ratio=undulate(a)
      if(ratio>.16){
        s.post(outerPost[0],-.104,outerPost[1],.182,level(a)-.029,stone,14,.182,SANDSTONE)
        s.post(outerPost[0],level(a)-.254,outerPost[1],.212,.122,silver,12)
      }
    }
    const p=at(s,e,level(a)-.325)
    const u=at(s,upperOval(a),level(a)-.182)
    s.g.rod(p,u,.067,iron,6)
  }
}

function exitStair(s:Section,detail:boolean){
  const begin=.643,end=2.339
  const endWall=outer(-.055)
  const tread=(t:number)=>t<1.457?6.924+.367*Math.max(0,1.101-t)
    :t<1.69?Math.max(3.927,25.938-13.056*t)
    :t<1.973?3.927:Math.max(.379,27.501-11.954*t)
  const landing=level(3.254),foot=level(1.519)
  const base=level(-.183)
  const cop=shift(mouth,-.244)
  // Three external openings lead below the wrapping exit stair.
  const cut=[begin,.921,1.184,1.442,1.7,1.958,end]
  const jambTop=(t:number)=>Math.min(3.254,cop(t)-.086)
  const pier=(a:number,b:number)=>{
    skin(s,endWall,a,b,base,foot,plinth,GRANITE)
    skin(s,endWall,a,b,foot,jambTop,clay,TERRACOTTA)
    if(!detail)return
    skin(s,outer(.033),a,b,level(1.432),level(1.536),steel,ALUMINUM)
    surface(s,outer(-.113),outer(.052),a,b,level(1.536),silver,ALUMINUM)
  }
  for(let i=0;i<cut.length-1;i++){
    const a=cut[i],b=cut[i+1],open=i>=2&&i<=4
    if(open){
      const l=a+.034,r=b-.029
      pier(a,l)
      pier(r,b)
      skin(s,hall(.224),l,r,base,foot,plinth,GRANITE)
      skin(s,hall(.224),l,r,foot,landing,clay,TERRACOTTA)
      skin(s,hall(.273),l,r,level(1.435),level(1.539),iron,ALUMINUM)
      surface(s,hall(.114),outer(-.011),l,r,landing,'#e0decf',FORMED,8,true)
      surface(s,hall(-.154),outer(.063),l,r,level(.296),concrete,FORMED,8)
      for(const t of [l,r]){
        const A=ellipse(t,.123),B=endWall(t)
        const [p,q]=t===l?[B,A]:[A,B]
        s.g.quad(at(s,p,.055),at(s,p,3.259),at(s,q,3.259),at(s,q,.055),stone,SANDSTONE)
      }
      const e=outer(.045)
      skin(s,e,l,r,level(3.183),level(3.366),iron,ALUMINUM)
      skin(s,outer(.064),l,r,level(3.173),level(3.215),silver,ALUMINUM)
      if(detail){
        const A=ellipse(l,.221),B=ellipse(r,.221),w=distance(A,B)
        const q=s.turn(...B,Math.atan2(A[1]-B[1],A[0]-B[0]))
        q.box(.5*w,3.213,1.21,.723,.101,.283,iron)
        q.box(.5*w,3.15,1.21,.59,.027,.237,light,LIGHT)
        if(i===2){
          q.box(w-.931,1.547,.172,1.643,2.572,.199,iron)
          for(const side of [-1,1]){
            q.box(w-.931+side*.365,1.532,.287,.709,2.467,.074,'#988369',ALUMINUM)
            q.box(w-.931+side*.103,1.373,.383,.031,.64,.067,steel)
          }
        }
        const q0=s.turn(...e(r),Math.atan2(e(l)[1]-e(r)[1],e(l)[0]-e(r)[0]))
        q0.box(-.207,1.188,.042,.189,.137,.082,silver)
        if(i!==4)for(const x of [-.309,-.112]){
          q0.pipe([x,.681,-.062],[x,.681,.231],.074,steel,9)
          q0.pipe([x,.681,.223],[x,.681,.286],.088,silver,10)
        }
      }
    }else pier(a,b)
    skin(s,endWall,a,b,jambTop,cop,clay,TERRACOTTA)
    skin(s,outer(.022),a,b,cop,mouth,silver,ALUMINUM)
    skin(s,outer(-.302),a,b,tread,mouth,concrete,SANDSTONE,stationWidth(a,b),true)
    surface(s,outer(-.347),outer(.023),a,b,mouth,chalk,ALUMINUM)
  }
  // Two surveyed flights meet a long landing at 3.93 m. The parapet
  // falls continuously above both, independently of the stair profile.
  for(const [a0,b0,n,y,d]of [[begin,1.457,16,6.924,6.924],[1.457,1.69,18,6.924,3.927],
    [1.69,1.973,10,3.927,3.927],[1.973,2.268,22,3.927,.379],[2.268,end,3,.379,.379]]){
    for(let i=0;i<n;i++){
      const a=a0+(b0-a0)*i/n,b=a0+(b0-a0)*(i+1)/n
      const h=y+(d-y)*i/n,l=y+(d-y)*(i+1)/n
      if(a>begin+.054)surface(s,hall(),outer(-.164),a,b,level(h),concrete,FORMED,1)
      if(h-l>.011){
        const x=ellipse(b),z=outer(-.163)(b)
        s.g.quad(at(s,x,l),at(s,x,h),at(s,z,h),at(s,z,l),plinth)
      }
      if(detail&&a>1.172){
        const p=outer(-.383)(a),q=outer(-.383)(b)
        s.pipe(local(p,h+.909),local(q,l+.909),.031,iron)
        if(i%5===0)s.post(p[0],h,p[1],.022,.913,steel,6)
      }
    }
  }
  const f=ellipse(end),b=outer()(end)
  s.g.quad(at(s,b,-.191),at(s,b,mouth(end)),at(s,f,mouth(end)),at(s,f,-.191),stone,SANDSTONE)
}

// The rising parapet and the two elliptic arcs are independent of the
// main classroom grid. Keep the larger projection only on the stair side.
export function pavilionOval(s:Section,detail:boolean){
  roof(s,detail)
  for(let i=0;i<stations.length-1;i++){
    const a=stations[i],b=stations[i+1]
    panel(s,a,b,i,detail)
    shade(s,a,b,i,detail)
  }
  for(const t of stations){
    const [u,v]=ellipse(t,.109)
    const h=shadeTop(t)
    s.post(u,-.221,v,.224,h+.111,stone,detail?16:8,.224,SANDSTONE)
    if(detail){
      s.post(u,h-.384,v,.226,.086,iron,16)
      s.post(u,h-.326,v,.256,.192,silver,16)
      s.post(u,h-.146,v,.295,.099,iron,16)
      for(const y of [3.266,6.871,9.182])s.post(u,y,v,.226,.019,'#918065',12)
    }
  }
  const a=stations.at(-1)!,b=stations[0]+turn
  const lip=Math.PI-neck
  skin(s,hall(),a,lip,level(-.19),level(7.184),clay,TERRACOTTA)
  skin(s,hall(),neck,stations[0],level(-.19),level(7.184),clay,TERRACOTTA)
  skin(s,upper(),a,b,level(7.143),shift(top,.227),white,SANDSTONE)
  skin(s,hall(),lip,neck+turn,level(-.19),level(7.184),plinth,GRANITE)
  exitStair(s,detail)
}
