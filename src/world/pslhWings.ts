import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {beam,edge,front,grade,landing,leftEnd,parapet,plinth,recess,rightEnd,stairEnd,
  underside,wingStart} from './pslhPlan'
import {bay,bone,bronze,cast,sand,shadow,stone} from './pslhCast'

// The exposed stair on each tangent rises towards the open gallery.
// Distances d are measured away from the tangent towards the outer pier.
function flight(t:Section,k:number,detail:boolean){
  const a=wingStart,b=stairEnd,r=recess,R=front,e=R-.201
  const slab=(l:number,u:number,y:number,Y:number,v:number,V:number,c:string,f=SANDED)=>{
    t.box(k*(l+u)/2,(y+Y)/2,(v+V)/2,u-l,Y-y,V-v,c,f)
  }
  const p=(d:number,y:number,v:number)=>t.at(k*d,y,v)
  slab(a,b,grade-.409,plinth,r-.03,R,stone,EXPOSED)
  // Two sides and coping of the triangular cheek wall.
  const l=k>0?a:b,u=k>0?b:a
  const y=(d:number)=>plinth+(parapet-plinth)*(b-d)/(b-a)
  const face=(v:number,inset:number)=>{
    const A=p(a,plinth+inset,v),B=p(b,plinth+inset,v),C=p(a,parapet+inset,v)
    if((k>0)===(v===R))t.g.tri(A,B,C,bone,SANDED)
    else t.g.tri(A,C,B,bone,SANDED)
  }
  face(R,0)
  face(e,0)
  t.g.quad(p(l,y(l),e),p(l,y(l),R),p(u,y(u),R),p(u,y(u),e),bone,SANDED)
  // Landing, the wall below it, and actual individual stair risers.
  slab(a-.327,a,grade-.258,beam,r-.75,R,bone)
  slab(a-.329,a,grade-.258,plinth,r-.75,R+.002,stone,EXPOSED)
  const count=22,tread=(b-a)/count,rise=(landing-grade)/count
  for(let i=0;i<count;i++){
    const d=b-tread*(i+1),h=grade+rise*(i+1)
    slab(d,d+tread,grade-.042,h,r,e,'#ae9f8c',EXPOSED)
    if(detail)t.box(k*(d+tread-.019),h+.001,(r+e)/2,.039,.006,e-r-.065,shadow)
  }
  // The wall and slab under the landing return just inside the first post.
  slab(a-.327,a,beam,landing,r-.787,e,cast)
  if(!detail)return
  const v=r+.12
  t.pipe([k*(a-.203),landing+.912,v],[k*b,grade+.871,v],.023,bronze,8)
  t.pipe([k*b,grade+.871,v],[k*(b+.319),grade+.871,v],.025,bronze,8)
  for(let i=0;i<=5;i++){
    const x=b-(b-a)*i/5
    const h=grade+(landing-grade)*i/5+.856
    t.pipe([k*x,h,v],[k*x,h-.088,v],.019,bronze)
    t.pipe([k*x,h-.088,v],[k*x,h-.088,r-.04],.02,bronze)
  }
  for(const d of [a+.33,a+3.46]){
    const h=y(d)
    t.box(k*d,(h+plinth)/2,R+.002,.013,h-plinth,.011,'#b3a48e')
  }
  const mid=landing-.041,d=a+(b-a)*(parapet-mid)/(parapet-plinth)
  t.box(k*(d+a)/2,mid,R+.003,d-a,.015,.01,'#bcaf9e')
  t.box(k*(a+b)/2,plinth+.012,R+.005,b-a,.018,.008,'#b6a38e')
  if(k<0){
    for(const d of [a+1.11,a+1.47]){
      t.pipe([k*d,15.528,R-.01],[k*d,15.528,R+.13],.052,'#784332',10)
      t.pipe([k*d,15.528,R+.09],[k*d,15.528,R+.157],.069,'#9c4b38',10)
    }
    t.box(-4.16,15.29,R+.475,1.932,.127,.522,'#bdb19c',EXPOSED)
    for(const d of [3.494,4.826])t.box(-d,15.026,R+.478,.178,.411,.376,sand,SANDED)
  }
}

function portal(t:Section,k:number,detail:boolean){
  const end=k===1?leftEnd:rightEnd,start=11.095
  const w=end-start,mid=k*(start+end)/2,b=stairEnd
  // Three risers below the name, with the upper landing continuing
  // under both end piers. Both sets of nosings appear in the low returns.
  const flightTop=15.215,at=(d:number)=>k*d,far=edge+.049,base=far-.979
  const lift=(flightTop-grade)/3
  t.box(at((start+end)/2),14.767,(recess+edge)/2,w,.896,edge-recess,'#b3ab98',EXPOSED)
  for(let i=0;i<3;i++){
    const h=flightTop-lift*i
    const r1=i?base+i*.326:recess,r2=base+(i+1)*.326
    t.box(at((start+b)/2),(h+14.211)/2,(r1+r2)/2,start-b,h-14.211,r2-r1,'#b6ad99',EXPOSED)
    if(detail){
      t.box(at((start+b)/2),h-.027,r2+.009,start-b,.053,.03,'#d0c8b6',SANDED)
      t.box(at((start+b)/2),h+.001,r2-.039,start-b-.025,.003,.052,'#786457')
    }
  }
  if(k<0&&detail){
    const z=edge-.25,hi=flightTop+.899
    const x=at(start+.694),X=at(end-.694)
    t.pipe([x,hi,z],[X,hi,z],.026,bronze,8)
    for(const u of [x,X]){
      t.pipe([u,flightTop,z],[u,hi,z],.024,bronze,8)
      t.post(u,flightTop+.018,z,.055,.036,bronze,9)
    }
  }
  t.box(mid,(landing+underside)/2,(edge+recess)/2,w,underside-landing,edge-recess,sand,SANDED)
  t.box(mid,(beam+landing)/2,(edge+recess)/2,w,landing-beam,edge-recess,bone,SANDED)
  for(const d of [start+.335,end-.335]){
    t.box(k*d,(beam+plinth)/2,edge-.338,.67,beam-plinth,.67,bone,SANDED)
    t.box(k*d,(plinth+grade-.4)/2,edge-.338,.67,plinth-grade+.4,.67,stone,EXPOSED)
  }
  if(!detail)return
  t.box(mid,landing+.004,edge-.008,w,.012,.019,'#948776')
  t.box(k*(end-.432),18.169,edge+.068,.196,.152,.164,'#57483a',ALUMINUM)
  const label=t.turn(k*(k===1?8.608:8.676),recess)
  for(const [name,w,h] of [['PHYSICAL SCIENCES',2.365,19.169],['LECTURE HALL',1.824,18.861]] as const)
    channelLetters(label,name,w,h,.167,.005,'#543d30','#38291e','#28201a',.026,.0016)
  for(const y of [plinth,16.823,17.723,18.386,19.441,20.296])
    t.box(k*(start+.001)/2,y,recess+.004,start,.014,.012,'#8f806f')
  for(const d of [1.822,5.582,9.431])
    t.box(k*d,(underside+grade)/2,recess+.002,.009,underside-grade,.005,'#a29986')
}

export function lectureWings(s:Section,detail:boolean){
  for(const k of [1,-1]){
    const t=bay(s,k>0?0:90,0)
    flight(t,k,detail)
    portal(t,k,detail)
  }
}
