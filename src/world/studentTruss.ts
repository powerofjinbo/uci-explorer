import type {Section} from './construction'
import {ALUMINUM,LOUVER} from './mesh'
import {crystal} from './studentMainPlan'
import {cream,graphite,ink} from './studentDetails'

export const crystalX=[-22.204,-17.708,-13.156,-8.681]
export const crystalV=[-16.193,-11.763,-7.238,-2.744]
// From the three rows of diagonal returns. A falling diagonal has
// decreasing v at increasing x in the survey grid.
export const crystalSlope=[[-1,-1,1],[1,1,-1],[-1,-1,1]]
export const frameTop=6.397
const steel='#a49f94',lid='#dfd7bd',plate='#777774'

function crossFrame(t:Section,detail:boolean){
  const y=frameTop,x=crystalX,z=crystalV
  const beam=(x:number,v:number,u:number,d:number,w:number)=>{
    const s=t.turn(x,v,Math.atan2(d-v,u-x))
    const L=Math.hypot(u-x,d-v)
    s.box(.5*L,y-.026,0,L,.054,w,lid,ALUMINUM)
    s.box(.5*L,y-.193,0,L,.298,detail?.083:w*.719,steel,ALUMINUM)
    if(!detail)return
    s.box(.5*L,y-.351,0,L,.048,w*.898,plate,ALUMINUM)
    for(const d of [-1,1]){
      // Return flanges cast a thin, continuous shadow over the web.
      s.box(.5*L,y-.049,d*(w*.5-.011),L,.098,.027,steel,ALUMINUM)
      if(L>10)continue
      const z=d*.07
      for(const x of [.124,L-.123]){
        s.box(x,y-.197,z,.063,.261,.169,plate,ALUMINUM)
        s.pipe([x,y-.223,z],[x,y-.223,d*.201],.026,steel,6)
      }
    }
  }
  for(const u of x)beam(u,z[0],u,z[3],.578)
  for(const v of z)beam(x[0],v,x[3],v,.568)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const a=crystalSlope[j][i]>0?0:1
    const d=.219,k=1-2*a
    beam(x[i]+d,z[j+a]+d*k,x[i+1]-d,z[j+1-a]-d*k,.458)
  }
  for(const u of x)for(const v of z){
    t.box(u,y+.014,v,.623,.047,.631,'#b5ac95',ALUMINUM)
    if(detail)for(const x of [-.187,.187])for(const z of [-.179,.179])
      t.post(u+x,y+.038,v+z,.026,.026,plate,6)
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
    e.box(w*.5,6.882,-.23,w+.065,.16,.557,lid,ALUMINUM)
    e.box(w*.5,6.394,-.178,w,.843,.363,steel,LOUVER)
    e.box(w*.5,4.916,-.172,w,2.662,.317,'#938f84',LOUVER)
    if(!detail)return
    for(let j=0;j<=6;j++)e.box(j*w/6,5.252,-.061,.156,3.305,.211,plate,ALUMINUM)
    if(i===0)e.box(w/2,6.838,-.488,w,.177,.221,cream,ALUMINUM)
    for(const y of [4.824,5.951]){
      e.box(w/2,y,.012,w,.071,.139,plate,ALUMINUM)
      e.box(w/2,y-.046,-.344,w,.055,.081,ink,ALUMINUM)
    }
  })
  crossFrame(t,detail)
  duct(t,-22.091,-10.459,3.471,6.401,5.214,5,detail)
  duct(t,-20.393,-14.932,5.94,3.321,5.23,5,detail)
  duct(t,-17.698,-7.631,6.208,2.161,5.181,5,detail)
  if(!detail)return
  for(const [x,v,r] of [[-13.283,-12.383,.487],[-10.337,-9.227,.413],[-16.555,-9.026,.519]]){
    t.post(x,3.609,v,r,1.203,steel,12,r*.932,ALUMINUM)
    t.post(x,4.814,v,r*.746,.041,ink,12)
  }
  // Raised bridge between the two air handling banks. A short access
  // platform and the pressure pipe sit below the diagonal truss.
  t.block(-17.658,-16.77,5.111,5.58,-14.877,-10.465,steel,LOUVER)
  t.block(-17.728,-16.711,5.558,5.626,-14.893,-10.398,lid,ALUMINUM)
  for(const x of [-17.661,-16.754])for(const z of [-10.856,-11.799])
    t.box(x,4.492,z,.126,1.922,.129,graphite)
  const pipe='#b49459'
  t.pipe([-10.041,5.346,-16.722],[-9.891,5.346,-11.391],.223,pipe,10)
  t.pipe([-9.891,5.346,-11.391],[-9.521,5.346,-10.829],.226,pipe,10)
  t.pipe([-9.521,5.346,-10.829],[-7.69,5.346,-10.837],.223,pipe,10)
  t.pipe([-10.041,3.671,-16.713],[-10.041,5.354,-16.713],.231,pipe,10)
  for(let j=0;j<4;j++)t.box(-9.986,4.394,-16.571+j*1.667,.297,1.482,.143,steel)
}
