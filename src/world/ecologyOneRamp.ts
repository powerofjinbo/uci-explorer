import type {Section} from './construction'
import {ALUMINUM,EXPOSED,PLAZA_PAVING} from './mesh'
import {slope} from './plazaRails'
import {quarter} from './ecologyOnePlan'
import {switchback,decks,roadSlab} from './ecologyOneSite'

const rim='#cfbaa0',metal='#585754',cheek='#aa9580',run='#bcad97'
function deck(s:Section,x:number,r:number,z:number,b:number,y:number,h:number){
  const {at,g}=s,w=Math.min(y,h)-2.662
  const a=at(x,y,z),c=at(x,y,b),d=at(r,h,b),e=at(r,h,z)
  const i=at(x,w,z),j=at(x,w,b),l=at(r,w,b),n=at(r,w,z)
  g.quad(a,c,d,e,run,PLAZA_PAVING)
  g.quad(j,c,a,i,cheek,EXPOSED)
  g.quad(l,d,c,j,cheek,EXPOSED)
  g.quad(n,e,d,l,cheek,EXPOSED)
  g.quad(i,a,e,n,cheek,EXPOSED)
}
function grip(s:Section,x:number,r:number,y:number,h:number,z:number,base=.893){
  s.pipe([x,y+base,z],[r,h+base,z],.022,metal,8)
  const n=Math.ceil((r-x)/1.671)
  for(let j=0;j<=n;j++){
    const u=x+(r-x)*j/n,k=y+(h-y)*j/n
    s.post(u,k-.038,z,.024,base+.049,metal,7)
    s.post(u,k-.013,z,.062,.037,metal,7,.052,ALUMINUM)
  }
}
function ramps(s:Section){
  const {lo,mid,hi,x,end,r,z,divider,b,w}=switchback
  deck(s,2.361,x,z,divider,lo,lo)
  deck(s,2.361,x,divider,b,hi,hi)
  deck(s,x,end,z,divider,lo,mid)
  deck(s,x,end,divider,b,hi,mid)
  deck(s,end,r,z,b,mid,mid)
  deck(s,2.361,4.182,b,71.849,hi,hi)
  deck(s,4.182,r,b,71.849,hi,roadSlab(r))
  // The wall dividing the switchback retains the higher of the two
  // floors, while two independent handrails follow the opposite falls.
  for(const [a,d,h,k,y] of [
    [2.361,end,lo,mid,z],[2.361,end,hi,mid,divider],
    [2.361,r,hi,roadSlab(r),b],
  ]){
    slope(s,a,d,h+.086,k+.086,y,w,2.475,cheek)
    slope(s,a,d,h+.14,k+.14,y,w+.048,.064,rim)
  }
  const t=s.turn(r,z,quarter)
  slope(t,0,b-z,mid+.246,mid+.246,0,w,1.918,cheek)
  slope(t,0,b-z,mid+.268,mid+.268,0,w+.048,.067,rim)
  for(const [v,incline] of [[z+.149,lo],[divider-.165,lo],[divider+.165,hi],[b-.155,hi]]){
    grip(s,x,end,incline,mid,v)
    s.pipe([x-.339,incline+.893,v],[x,incline+.893,v],.022,metal,8)
    s.pipe([x-.339,incline+.893,v],[x-.339,incline+.731,v],.022,metal,8)
  }
  // A half-round return at the far end of the divider.
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,b=(i+1)*Math.PI/10
    s.pipe([end+.165*Math.sin(a),mid+.893,divider-.165*Math.cos(a)],
      [end+.165*Math.sin(b),mid+.893,divider-.165*Math.cos(b)],.022,metal,6)
  }
  for(const v of [z+.149,b-.155])grip(s,end,r-.191,mid,mid,v)
  grip(t,.149,b-z-.155,mid,mid,.191)
  // Fine expansion joints stop at the concrete curbs.
  for(let i=1;i<7;i++){
    const u=x+(end-x)*i/7
    for(const [v,h] of [[z,lo],[divider,hi]]){
      const k=h+(mid-h)*i/7
      s.lid(u-.006,u+.006,v+.112,v+1.515,k+.003,'#79695b')
    }
  }
}

export function oneRamp(s:Section){
  ramps(s)
  for(const {u,r,a,b,lo,hi,n} of decks){
    const step=(hi-lo)/n,run=(b-a)/(n-1)
    if(u<10)deck(s,u,r,66.468,a,lo,lo)
    else deck(s,u,r,63.214,a,lo,lo)
    deck(s,u,r,b,71.849,hi,hi)
    for(let i=0;i<n;i++){
      const y=lo+step*(i+1),z=a+run*i
      if(i<n-1){
        s.lid(u,r,z,z+run,y,'#b6a18c',EXPOSED)
        s.turn(0,z,Math.PI).face(-r,-u,y-step-.011,y,0,cheek,EXPOSED)
      }
      s.lid(u,r,z+.043,z+.093,y+.005,'#625649')
      s.box((r+u)*.5,y-.011,z+.007,r-u,.022,.037,rim)
    }
    for(const x of [u+.034,r-.034]){
      const t=s.turn(x,0,quarter)
      slope(t,a,b,lo+.16,hi+.16,0,.144,2.626,cheek)
      slope(t,a,b,lo+.187,hi+.187,0,.176,.048,rim)
      const f=x>u+.2?.117:-.117
      grip(t,a,b,lo+step,hi,f)
      t.pipe([a-.31,lo+step+.894,f],[a,lo+step+.894,f],.022,metal,8)
      t.pipe([b,hi+.894,f],[b+.3,hi+.894,f],.022,metal,8)
    }
  }
}
