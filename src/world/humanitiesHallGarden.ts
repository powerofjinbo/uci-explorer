import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,PRECAST,SANDED} from './mesh'
import type {XY} from './surveySites'
import {flatBeds,picnic,seats} from './humanitiesHallLandscape'
import {paving} from './humanitiesHallGrades'

const pale='#b7aa94',shade='#887967',frame='#483b33',rose='#ba7963'

function seatWall(s:Section,x:number,z:number){
  const t=s.turn(x,z),y=paving.level(x,z)!,top=y+.462
  for(let j=0;j<4;j++){
    const p=t.turn(0,0,j*Math.PI/2)
    p.block(-1.53,1.076,y-.096,y+.072,1.05,1.53,shade,PRECAST)
    p.block(-1.646,1.078,y+.072,top-.042,1.078,1.646,'#a99b84',PRECAST)
    p.block(-1.646,1.078,top-.042,top,1.078,1.646,pale,SANDED)
    p.face(-.274,-.262,y+.073,top,1.648,shade)
    p.lid(-.274,-.262,1.08,1.646,top+.002,shade)
  }
}
function roundBench(s:Section,y:number){
  const n=8,r=1.142,q=.875,h=y+.449,d=.063
  const p=(i:number,w:number,k:number)=>{
    const t=(i/n-.5)*1.181
    return s.at(w*Math.sin(t),k,w*Math.cos(t))
  }
  for(let i=0;i<n;i++){
    s.g.quad(p(i,q,h),p(i,r,h),p(i+1,r,h),p(i+1,q,h),rose,AGED_BRONZE)
    s.g.quad(p(i,r,h-d),p(i+1,r,h-d),p(i+1,r,h),p(i,r,h),rose,AGED_BRONZE)
    s.g.quad(p(i+1,q,h-d),p(i,q,h-d),p(i,q,h),p(i+1,q,h),frame,AGED_BRONZE)
    s.g.quad(p(i,q,h-d),p(i+1,q,h-d),p(i+1,r,h-d),p(i,r,h-d),frame)
  }
  for(const i of [0,n]){
    const [a,b]=i?[r,q]:[q,r]
    s.g.quad(p(i,a,h-d),p(i,b,h-d),p(i,b,h),p(i,a,h),rose,AGED_BRONZE)
  }
  for(const sign of [-1,1]){
    const x=sign*.371
    s.post(x,y-.037,.938,.028,.456,frame,6)
    s.pipe([x,.278+y,.938],[x,.106+y,.118],.037,frame)
    s.pipe([x,.11+y,.119],[x,.498+y,.288],.029,frame)
    s.pipe([x,.499+y,.288],[x,.701+y,.246],.029,frame)
  }
}

function campusTable(s:Section,y:number){
  s.post(0,y+.711,0,.676,.062,rose,24,.675,AGED_BRONZE)
  s.post(0,y+.683,0,.647,.029,frame,18,.666,ALUMINUM)
  s.post(0,y+.701,0,.024,.076,frame,8)
  for(let j=0;j<3;j++)roundBench(s.turn(0,0,Math.PI*2*j/3),y)
}
function drain(s:Section,x:number,z:number){
  const h=paving.level(x,z)!+.015
  const p=s.turn(x,z)
  p.box(0,h-.019,0,.507,.047,.568,'#787669',ALUMINUM)
  for(let j=-3;j<=3;j++)p.box(j*.062,h+.006,0,.031,.007,.451,'#504e43')
}
function joints(s:Section){
  const seam='#978c79',band='#cbbda6'
  for(let i=0;i<4;i++){
    const x=-46.9392+i*3.6576
    const p=s.turn(x,29.6),d=4.11
    const a=paving.level(x,29.6)!,b=paving.level(x,33.71)!
    const scoring=(r:number,w:number,color:string)=>{
      const h=a+.004,k=b+.004
      p.g.quad(p.at(r-w/2,h,0),p.at(r-w/2,k,d),p.at(r+w/2,k,d),p.at(r+w/2,h,0),color,SANDED)
    }
    scoring(0,.018,seam)
    for(const side of [-.19,.19])scoring(side,.09,band)
  }
  const c=2.062+3.6576*8
  for(const z of [c-.19,c,c+.19]){
    const width=z===c?.009:.045
    for(const [a,b] of [[-50,-42],[-42,-34.508],[-34.508,-34],[-34,-33.667]]){
      const h=paving.level(a,z)!+.006,k=paving.level(b,z)!+.006
      s.g.quad(s.at(a,h,z-width),s.at(a,h,z+width),s.at(b,k,z+width),s.at(b,k,z-width),
        z===c?seam:band,SANDED)
    }
  }
  // Narrow score marks divide the warm bridge grid from the coarser
  // square panels below the trees and in the shaded colonnade.
  const score=(a:XY,b:XY)=>{
    const [x,z]=a,[u,v]=b,y=paving.level(x,z)!+.006,h=paving.level(u,v)!+.006
    const r=z===v?0:.009,d=x===u?0:.009
    const P=s.at(x-r,y,z+d),Q=s.at(x+r,y,z-d),R=s.at(u+r,h,v-d),S=s.at(u-r,h,v+d)
    s.g.quad(P,S,R,Q,seam,SANDED)
  }
  for(const x of [-17.526,-13.716,-9.906,-6.096]){
    score([x,29.601],[x,32.954])
    score([x,32.954],[x,35.694])
  }
  for(let i=1;i<=12;i++){
    const x=-13.716+3.81*i
    score([x,33.009],[x,36.773])
  }
  for(const z of [45.331,52.845,60.357,67.869]){
    for(const [a,b] of [[-29.175,-26.54],[-26.54,-23.25],[-23.25,-13.688]])score([a,z],[b,z])
  }
}

export function humanitiesGarden(s:Section){
  for(const [x,z] of seats)seatWall(s,x,z)
  for(const [x,z] of flatBeds){
    const t=s.turn(x,z)
    for(let i=0;i<4;i++)
      t.turn(0,0,i*Math.PI/2).box(0,paving.level(x,z)!-.027,.926,1.895,.084,.042,pale,SANDED)
  }
  for(const [j,[x,z]] of picnic.entries())
    campusTable(s.turn(x,z,.158+j*.61),paving.level(x,z)!)
  for(const [x,z] of [[-5.517,31.58],[-24.416,52.616],[-24.395,60.138],[33.759,58.914]])
    drain(s,x,z)
  joints(s)
}
