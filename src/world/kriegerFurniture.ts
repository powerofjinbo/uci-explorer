import type { Section } from './construction'
import { ALUMINUM, EXPOSED, MULCH, PERFORATED_STEEL, SANDED, SOLAR, type XYZ } from './mesh'
import { kriegerTreeWell } from './kriegerGrades'
import { plazaHeight } from './kriegerSite'

const tau=2*Math.PI
const iron='#343335',graphite='#47454a',metal='#858583'

function arc(s:Section,a:number,b:number,r:number,R:number,y:number,h:number,
    n:number,tint:string,finish:number){
  const g=s.g
  const p=(i:number,d:number,z:number):XYZ=>{
    const q=a+(b-a)*i/n
    return s.at(Math.cos(q)*d,z,Math.sin(q)*d)
  }
  for(let i=0;i<n;i++){
    const l=p(i,r,h),k=p(i+1,r,h),m=p(i+1,R,h),w=p(i,R,h)
    const A=p(i,r,y),B=p(i+1,r,y),C=p(i+1,R,y),D=p(i,R,y)
    g.quad(l,k,m,w,tint,finish)
    g.quad(A,D,C,B,tint,finish)
    g.quad(D,w,m,C,tint,finish)
    g.quad(B,k,l,A,tint,finish)
    if(i===0)g.quad(A,l,w,D,tint,finish)
    if(i===n-1)g.quad(C,m,k,B,tint,finish)
  }
}

export function entryPlanter(s:Section){
  const {u,v,r,inside,soil,top}=kriegerTreeWell,t=s.turn(u,v)
  t.post(0,.109,0,r-.094,top-.247,'#ad956f',64,r-.094,EXPOSED)
  t.post(0,top-.148,0,r-.041,.037,'#78684e',64,r-.041,EXPOSED)
  t.post(0,top-.118,0,inside+.01,soil-top+.118,'#675036',64,inside+.01,MULCH)
  for(let i=0;i<16;i++){
    const a=tau*i/16,b=tau*(i+1)/16
    arc(t,a+.0014,b-.0014,inside,r,top-.119,top,4,i%3?'#d2b78c':'#d6bb90',SANDED)
  }
}

// Four short curved seats share a flared pedestal. The central aisle
// stays clear between the two rows on the Student Center plan.
function picnic(s:Section,u:number,v:number,yaw:number){
  const t=s.turn(u,v,yaw),y=plazaHeight(u,v)!
  t.post(0,y-.033,0,.211,.104,iron,8,.176)
  t.post(0,y+.058,0,.128,.228,iron,8,.076)
  t.post(0,y+.253,0,.069,.485,iron,8)
  t.post(0,y+.667,0,.091,.069,iron,8,.177)
  const plate=(i:number,h:number)=>t.at(.592*Math.cos(i*tau/24),h,.592*Math.sin(i*tau/24))
  const c=t.at(0,y+.764,0)
  for(let i=0;i<24;i++){
    const a=plate(i,y+.764),b=plate(i+1,y+.764)
    t.g.tri(c,b,a,graphite,PERFORATED_STEEL)
    t.g.quad(plate(i,y+.714),a,b,plate(i+1,y+.714),iron,ALUMINUM)
  }
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2,seat=t.turn(0,0,angle)
    arc(t,angle-.532,angle+.532,.745,1.051,y+.41,y+.457,5,graphite,PERFORATED_STEEL)
    seat.box(.402,y+.302,0,.73,.066,.081,iron,ALUMINUM)
    seat.pipe([.741,y+.299,0],[.901,y+.421,0],.048,iron,6)
    seat.box(.862,y+.404,0,.082,.041,.39,iron)
  }
}

function solar(s:Section,v:number){
  const u=43.928,y=plazaHeight(u,v)!,t=s.turn(u,v)
  t.box(0,y+.743,0,1.65,.056,.736,graphite,PERFORATED_STEEL)
  for(const k of [-1,1]){
    t.box(0,y+.435,k*.673,1.646,.05,.291,graphite,PERFORATED_STEEL)
    t.box(.586*k,y+.356,0,.072,.726,.126,iron,ALUMINUM)
    t.box(.586*k,y+.063,0,.076,.079,1.387,iron,ALUMINUM)
    for(const n of [-1,1])t.box(.586*k,y+.245,n*.656,.076,.351,.067,iron,ALUMINUM)
  }
  t.post(0,y+.76,0,.056,1.679,metal,8)
  t.box(0,y+.952,0,.132,.196,.142,iron,ALUMINUM)
  for(const sign of [-1,1])t.box(0,y+.952,sign*.072,.081,.053,.012,'#baa886')
  t.box(0,y+2.402,0,1.927,.065,.983,metal,ALUMINUM)
  t.box(0,y+2.438,0,1.886,.022,.945,'#25394c',SOLAR,4,2)
}

function bikeRail(s:Section,u:number,v:number){
  const y=plazaHeight(u,v)!,h=y+.792
  for(const sign of [-1,1]){
    const z=v+sign*.362
    s.post(u,y-.051,z,.026,.756,metal,6)
    s.pipe([u,h-.088,z],[u,h,v+sign*.284],.026,metal,6)
    s.box(u,y+.014,z,.128,.027,.112,iron,ALUMINUM)
  }
  s.pipe([u,h,v-.284],[u,h,v+.284],.026,metal,6)
}

export function plazaFurniture(s:Section){
  entryPlanter(s)
  for(const u of [5.856,10.51,15.324,19.911]){
    picnic(s,u,18.602,.084)
    picnic(s,u,25.079,-.091)
  }
  for(const v of [15.463,21.648,27.266])solar(s,v)
  for(let i=0;i<3;i++)bikeRail(s,23.367+i*.83,14.727)
  for(let i=0;i<9;i++)bikeRail(s,29.916+i*.816,14.727)
}
