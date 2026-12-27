import type {Section} from './construction'
import {ALUMINUM,LOUVER} from './mesh'
import {crystal} from './studentMainPlan'
import {cream,graphite,ink} from './studentDetails'

export const crystalX=[-22.289,-17.747,-13.211,-8.676]
export const crystalV=[-16.207,-11.721,-7.213,-2.721]
// From the three rows of diagonal returns. A falling diagonal has
// decreasing v at increasing x in the survey grid.
export const crystalSlope=[[-1,-1,1],[1,1,-1],[-1,-1,1]]
export const frameTop=6.419
const steel='#a49f94',lid='#dfd7bd',plate='#777774'

function crossFrame(t:Section,detail:boolean){
  const y=frameTop,x=crystalX,z=crystalV
  const beam=(x:number,v:number,u:number,d:number,w:number)=>{
    const s=t.turn(x,v,Math.atan2(d-v,u-x))
    const L=Math.hypot(u-x,d-v)
    s.box(.5*L,y-.018,0,L,.072,w,lid,ALUMINUM)
    s.box(.5*L,y-.193,0,L,.298,detail?.083:w*.719,steel,ALUMINUM)
    if(detail)s.box(.5*L,y-.351,0,L,.048,w*.898,plate,ALUMINUM)
  }
  for(const u of x)beam(u,z[0],u,z[3],.522)
  for(const v of z)beam(x[0],v,x[3],v,.487)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const a=crystalSlope[j][i]>0?0:1
    const d=.166,k=1-2*a
    beam(x[i]+d,z[j+a]+d*k,x[i+1]-d,z[j+1-a]-d*k,.297)
  }
  for(const u of x)for(const v of z){
    t.box(u,y+.064,v,.557,.077,.579,'#beb9a7',ALUMINUM)
    if(u===x[0]||u===x[3]||v===z[0]||v===z[3])
      t.box(u,4.864,v,.257,2.643,.257,steel,ALUMINUM)
  }
}

function duct(t:Section,x:number,z:number,w:number,d:number,h:number,n:number,detail:boolean){
  const unit=t.turn(x,z)
  unit.block(.097,w-.096,3.548,h-.21,.126,d-.126,plate,LOUVER)
  unit.block(0,w,h-.21,h,0,d,steel,ALUMINUM)
  if(!detail)return
  const length=d>w?d:w
  for(let i=0;i<n;i++){
    const f=length*(i+.5)/n
    if(d>w)unit.box(w/2,h+.016,f,w-.066,.039,length/n-.044,cream)
    else unit.box(f,h+.016,d/2,length/n-.044,.039,d-.085,cream)
  }
  for(const a of [.113,w-.128])for(const v of [.183,d-.136])
    unit.box(a,4.364,v,.142,1.656,.157,graphite)
}

export function crystalTruss(t:Section,detail:boolean){
  t.edges(crystal,(e,i,w)=>{
    e.box(w*.5,6.887,-.161,w+.073,.163,.451,lid,ALUMINUM)
    e.box(w*.5,6.394,-.126,w,.843,.271,steel,LOUVER)
    e.box(w*.5,4.916,-.133,w,2.216,.226,'#938f84',LOUVER)
    if(!detail)return
    for(let j=0;j<=6;j++)e.box(j*w/6,5.252,-.061,.156,3.305,.211,plate,ALUMINUM)
    if(i===0)e.box(w/2,6.838,-.441,w,.177,.219,cream,ALUMINUM)
  })
  crossFrame(t,detail)
  duct(t,-22.037,-10.488,3.309,6.409,5.224,3,detail)
  duct(t,-20.419,-15.165,6.042,3.197,5.311,3,detail)
  duct(t,-17.464,-7.561,5.931,2.184,5.219,3,detail)
  if(!detail)return
  for(const [x,v,r] of [[-13.283,-12.383,.487],[-10.337,-9.227,.413],[-16.555,-9.026,.519]]){
    t.post(x,3.609,v,r,1.203,steel,12,r*.932,ALUMINUM)
    t.post(x,4.814,v,r*.746,.041,ink,12)
  }
  const pipe='#b49459'
  t.pipe([-10.041,5.346,-16.722],[-9.891,5.346,-11.391],.223,pipe,10)
  t.pipe([-9.891,5.346,-11.391],[-9.521,5.346,-10.829],.226,pipe,10)
  t.pipe([-9.521,5.346,-10.829],[-7.69,5.346,-10.837],.223,pipe,10)
  t.pipe([-10.041,3.671,-16.713],[-10.041,5.354,-16.713],.231,pipe,10)
  for(let j=0;j<4;j++)t.box(-9.986,4.394,-16.571+j*1.667,.297,1.482,.143,steel)
}
