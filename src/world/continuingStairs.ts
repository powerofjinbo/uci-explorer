import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,SANDED} from './mesh'
import {aluminium,cast,curtain,guard,side,steel} from './continuingGlass'
import {fourth,nWing,shaft,sWing,terrace,third} from './continuingPlan'
import {lower,rails,stair,upper} from './continuingSite'
import {courtPaving} from './highBayPaving'
import type {Flight} from './studentHealthSite'

const tread='#c1b5a3'
export function ceFlight(s:Section,f:Flight,lines:number[],detail:boolean,filled=false){
  const t=s.turn(f.x,f.z,f.angle),{low,high,run,steps,half}=f,p=t.at
  const rise=(high-low)/steps,step=run/steps
  for(let j=0;j<steps;j++){
    const x=j*step,y=low+rise*(j+1)
    t.lid(x,x+step,-half,half,y,tread,SANDED)
    t.turn(x,0,side).face(-half,half,y-rise,y,0,tread,SANDED)
    // Close the two triangular cheeks above the sloping stringer.
    for(const v of [half,-half]){
      const a=p(x,y-rise,v),b=p(x+step,y,v),c=p(x,y,v)
      if(v>0)t.g.tri(a,b,c,tread,SANDED)
      else t.g.tri(b,a,c,tread,SANDED)
    }
    if(detail)t.lid(x+.019,x+.05,.061-half,half-.061,y+.003,'#70665d')
  }
  const h=filled?low-.656:high-.275
  for(const v of [-half,half]){
    const a=p(0,low-.275,v),b=p(run,h,v),c=p(run,high,v),d=p(0,low,v)
    if(v>0)t.g.quad(a,b,c,d,tread,SANDED)
    else t.g.quad(b,a,d,c,tread,SANDED)
  }
  if(!filled)t.g.quad(p(0,low-.275,half),p(0,low-.275,-half),
    p(run,high-.275,-half),p(run,high-.275,half),aluminium,ALUMINUM)
  for(const v of lines){
    const count=Math.ceil(run/1.611)
    for(let j=0;j<=count;j++){
      const x=.072+(run-.144)*j/count,y=low+(high-low)*(x/run)
      t.box(x,y+.476,v,.054,1.117,.054,steel,ALUMINUM)
    }
    for(const y of detail?[.487,1.021]:[1.021]){
      t.pipe([0,low+y,v],[run,high+y,v],.029,aluminium,5)
      if(y>1&&detail){
        t.pipe([-.184,low+y,v],[0,low+y,v],.03,aluminium,5)
        t.pipe([run,high+y,v],[run+.184,high+y,v],.03,aluminium,5)
      }
    }
  }
}

function switches(s:Section,f:Section|undefined){
  // Return flights are visible under both corner screens. The south
  // one descends to the terrace, the north one to the open gallery.
  for(const [a,lo,hi,v] of [[sWing,terrace,third,15.285],[nWing-3.8,third,fourth,7.772]]){
    const y=(lo+hi)/2,d=4.87
    s.block(a,a+3.8,y-.319,y,v+d,v+d+1.927,cast,SANDED)
    s.block(a,a+3.8,hi-.418,hi,v-1.281,v,cast,SANDED)
    if(f)for(const x of [a+.963,a+2.837]){
      s.lid(x+.114,x-.114,v+d+.743,v+d+.971,y-.321,'#ffefbc',LIGHT)
      s.lid(x+.114,x-.114,v-.762,v-.534,hi-.422,'#ffefbc',LIGHT)
    }
    for(const [x,z,l,h,k] of [[a+.932,v,lo,y,1],[a+2.837,v+d,y,hi,-1]]){
      const f1:Flight={x,z,low:l,high:h,angle:k*side,half:.933,run:d,steps:14}
      ceFlight(s,f1,[-.851,.851],!!f)
    }
    guard(s,a,a+3.8,v+d+1.861,y,!!f)
    guard(s.turn(a,0,side),v+d,v+d+1.861,0,y,!!f)
    if(a>0){
      s.block(a,16.559,third-.53,third,13.45,15.285,cast,SANDED)
      s.turn(a,0,side).face(13.443,15.293,third-.72,third,0,cast,SANDED)
    }
  }
}

export function continuingStairs(s:Section,f:Section|undefined){
  courtPaving(s,stair)
  for(const q of [lower,upper])ceFlight(s,q,[.099-q.half,q.half-.099],!!f)
  const [a,b,z,w]=shaft
  s.lid(a,b,z,w,terrace+.026,'#9b9791')
  s.lid(b,a,z+upper.run,w,third-.532,'#b7b9b6')
  s.block(a+.267,b-.267,terrace,third-.544,10.83,w-1.967,'#688c84',ALUMINUM)
  for(let j=0;j<5;j++){
    const v=z+j*1.204,top=lower.high-.442+(third-lower.high)*(v-z)/upper.run
    s.block(a+.276,b-.276,terrace,top,v,v+1.214,'#698981',ALUMINUM)
  }
  curtain(s.turn(0,w),f?.turn(0,w),a,b,terrace,third-.541,4,
    {inset:.037,splits:[17.471],doors:[1],hue:'#578578'})
  for(const [x,angle] of [[a,side],[b,-side]]){
    const t=s.turn(x,0,angle),film=f?.turn(x,0,angle)
    const point=(v:number)=>angle>0?v:-v
    const n=7
    for(let j=0;j<n;j++){
      const l=z+(w-z)*j/n,r=z+(w-z)*(j+1)/n
      const y=(v:number)=>Math.min(third-.539,lower.high-.25+(third-lower.high)*(v-z)/upper.run)
      const u=point(l),end=point(r)
      const panel=film??t
      const post=(u:number,v:number)=>panel.at(point(u),v,-.036)
      const [i,k]=angle>0?[l,r]:[r,l]
      panel.g.quad(post(i,terrace),post(k,terrace),post(k,y(k)),post(i,y(i)),'#537b76',film?COATED_GLASS:GLASS)
      t.box(u,.5*(y(l)+terrace),0,.075,y(l)-terrace,.153,steel,ALUMINUM)
      t.face(Math.min(u,end),Math.max(u,end),terrace,terrace+.119,.025,steel,ALUMINUM)
    }
  }
  for(const line of rails.slice(0,-1))for(let j=1;j<line.length;j++){
    const [x,v]=line[j-1],[u,z]=line[j]
    const t=s.turn(x,v,Math.atan2(z-v,u-x))
    guard(t,0,Math.hypot(z-v,u-x),0,v<6?lower.high:third,!!f)
  }
  guard(s.turn(nWing,0,-side),-10.51,-.214,0,third,!!f)
  guard(s.turn(sWing,0,side),-.214,14.965,0,third,!!f)
  switches(s,f)
}
