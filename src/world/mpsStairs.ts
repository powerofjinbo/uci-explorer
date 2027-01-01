import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {CONCRETE,FORMED,type XYZ} from './mesh'
import {cast,concrete,metal,navy,trim,white} from './mpsFrame'
import {atStair,halfTurn,landing,radius,stairs,type Stair} from './mpsPlan'

function stair(s:Section,e:Stair,text?:Inscriptions){
  const m=e.width/2,d=e.length,l=e.run,g=s.g
  const at=(p:number,y:number,t:number):XYZ=>{
    const [x,z]=atStair(e,p,t)
    return [x,y,z]
  }
  const local=(p:number,y:number,t:number):XYZ=>{
    const [x,z]=atStair(e,p,t)
    return s.at(x,y,z)
  }
  const plate=(p:number,q:number,a:number,b:number,y:number,h:number)=>{
    const A=local(p,y,a),B=local(p,y,b),C=local(q,y,b),D=local(q,y,a)
    const E=local(p,h,a),F=local(p,h,b),G=local(q,h,b),H=local(q,h,a)
    g.quad(A,B,C,D,concrete,CONCRETE)
    g.quad(E,H,G,F,cast)
    g.quad(A,D,H,E,cast)
    g.quad(C,B,F,G,cast)
    g.quad(B,A,E,F,cast)
    g.quad(D,C,G,H,cast)
  }
  function flight(a:number,b:number,y:number,h:number){
    const p=local
    if(text){
      const dy=(h-y)/halfTurn,dz=l/halfTurn
      for(let k=0;k<halfTurn;k++){
        const v=dz*k,t=v+dz,f=y+dy*k,r=f+dy,u=Math.max(f,r)
        g.quad(p(a,u,v),p(a,u,t),p(b,u,t),p(b,u,v),concrete,CONCRETE)
        if(dy>0){
          g.quad(p(a,f,v),p(a,r,v),p(b,r,v),p(b,f,v),cast)
          g.tri(p(b,f,v),p(b,r,v),p(b,r,t),cast)
        }else{
          g.quad(p(a,r,t),p(b,r,t),p(b,f,t),p(a,f,t),cast)
          g.tri(p(a,f,v),p(a,r,t),p(a,f,t),cast)
        }
      }
    }else g.quad(p(a,y,0),p(a,h,l),p(b,h,l),p(b,y,0),concrete)
    g.quad(p(a,y-.177,0),p(b,y-.177,0),p(b,h-.177,l),p(a,h-.177,l),cast)
    const u=y<h?b:a
    const A=p(u,y,0),B=p(u,h,l),C=p(u,h-.177,l),D=p(u,y-.177,0)
    if(y<h)g.quad(A,B,C,D,cast)
    else g.quad(D,C,B,A,cast)
    for(const x of [a+.094,b-.094]){
      s.pipe(at(x,y+.922,0),at(x,h+.922,l),.038,metal,4)
      if(text)for(const t of [.078,l-.066]){
        const k=y+(h-y)*t/l
        s.pipe(at(x,k-.126,t),at(x,k+.926,t),.038,metal,4)
      }
    }
  }
  const low=landing(e,0)-.26,high=landing(e,4)+1.018
  for(const u of [0,e.width]){
    const a=u?u-.141:u,b=u?u:u+.141
    plate(a,b,-.111,d,high,low)
  }
  for(let i=0;i<4;i++){
    const y=landing(e,i),h=landing(e,i+1),half=(h+y)*.5
    flight(.126,m,y,half)
    flight(m,e.width-.126,h,half)
    plate(.097,e.width-.097,l,d,half,half-.193)
    if(!e.turn)continue
    plate(.124,e.width-.124,d-.19,d,half+1.037,half-.18)
  }
  plate(m,e.width-.111,-.096,.071,low+1.27,low)
  plate(.111,m,-.096,.071,high,high-1.192)
  if(!text)return
  const turn=e.turn?-e.u/radius-e.turn*Math.PI*.5:0
  const n=s.turn(...atStair(e,0,0),turn+Math.PI)
  for(let i=0;i<5;i++){
    const y=landing(e,i)
    n.face(-.207,.09,y+1.136,y+1.663,.128,navy,FORMED)
    text.put(n.at(-.058,y+1.392,.141),n.grid.angle,String(i+1),.192,.325,white)
    n.lid(-e.width+.177,-.175,.167,.208,y+.012,trim)
  }
}

export function mpsStairs(s:Section,text?:Inscriptions){
  for(const e of stairs)stair(s,e,text)
}
