import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LIGHT} from './mesh'
import {beam,frame,louvres,north,putty,steel,stone,west,east} from './artStudioConcrete'
import {landing,stair,upperEnd} from './artStudioPlan'
import {leaf} from './artStudioOpenings'

// Two stairs arrive at different sides of the landing. Only the broad
// central flight is reached from the path directly in front of the sign.
export const rearFlight={left:-.855,right:.974,base:.114,foot:16.093,count:15,going:.315}
function flight(s:Section,run:typeof stair,detail:boolean,solid:boolean){
  const {left:l,right:r,base,foot,count,going}=run,rise=(landing-base)/count
  const p=s.at,end=foot-going*count
  for(let i=0;i<count;i++){
    const v=foot-i*going,y=base+(i+1)*rise
    s.face(l,r,y-rise,y,v,beam,CONCRETE)
    s.lid(l,r,v-going,v,y,'#c1b5a4',CONCRETE)
    if(detail)s.face(l,r,y-.027,y,v+.003,'#d9ccb2')
  }
  const a=base-.203,b=landing-.203
  s.face(l,r,a,base,foot,beam,CONCRETE)
  s.block(l,r,a-.364,a,foot-going,foot,beam,CONCRETE)
  s.g.quad(p(l,b,end),p(r,b,end),p(r,a,foot),p(l,a,foot),beam,CONCRETE)
  for(const [x,w] of [[l,-1],[r,1]]){
    const X=x+w*.184,low=base+1.116,high=landing+1.095
    const top=solid?high:landing+.364,bottom=solid?low:base+.377
    const sill=solid?base-.175:b
    const pa=p(x,sill,end),pb=p(x,a,foot),pc=p(x,bottom,foot),pd=p(x,top,end)
    const qa=p(X,sill,end),qb=p(X,a,foot),qc=p(X,bottom,foot),qd=p(X,top,end)
    const panel=(a:typeof pa,b:typeof pa,c:typeof pa,d:typeof pa,color=stone)=>{
      if(w>0)s.g.quad(a,b,c,d,color,CONCRETE)
      else s.g.quad(a,d,c,b,color,CONCRETE)
    }
    panel(pa,pb,pc,pd);panel(qa,qd,qc,qb);panel(pc,qc,qd,pd,putty)
    panel(pb,qb,qc,pc);panel(pa,pd,qd,qa);panel(pb,pa,qa,qb,beam)
    const rail=solid?steel:frame,u=x-w*.079
    s.pipe([u,base+.916,foot],[u,landing+.916,end],.033,rail)
    s.pipe([u,base+.916,foot],[u,base+.916,foot+.313],.033,rail)
    s.pipe([u,landing+.916,end],[u,landing+.916,end-.313],.033,rail)
    if(!detail)continue
    for(const v of [foot+.313,end-.313]){
      const y=v>foot?base:landing
      s.pipe([u,y+.916,v],[u,y+.719,v],.032,rail)
      s.pipe([u,y+.719,v],[x,y+.719,v],.032,rail)
    }
    const m=solid?4:6
    for(let i=0;i<=m;i++){
      const t=i/m,y=base+(landing-base)*t,v=foot-t*(foot-end)
      if(solid){
        s.pipe([u,y+.899,v],[u,y+.77,v],.018,rail)
        s.pipe([u,y+.77,v],[x,y+.77,v],.018,rail)
      }else s.pipe([u,y+.91,v],[x+w*.057,y+.25,v],.026,rail)
    }
    if(!solid)for(const d of [.508,.689])s.pipe([u,base+d,foot],[u,landing+d,end],.014,rail)
  }
}
export function studioStairs(s:Section,detail:boolean){
  flight(s,stair,detail,true)
  flight(s,rearFlight,detail,false)
  const z=rearFlight.foot-rearFlight.count*rearFlight.going
  // Cast slab on a T-shaped plan leaves the bypass below the upper
  // doors open. The two side upstands continue the stair cheeks.
  s.block(-11.308,-1.205,1.986,landing,9.432,upperEnd,stone,CONCRETE)
  s.block(-1.205,1.518,1.988,landing,4.107,z,stone,CONCRETE)
  s.block(-1.927,-1.205,1.989,landing,5.272,9.433,stone,CONCRETE)
  for(const [l,r] of [[-11.308,stair.left],[stair.right,-1.205]]){
    s.block(l,r,landing,3.617,upperEnd-.194,upperEnd,stone,FORMED,(r-l)/1.741,1)
    if(detail)s.block(l,r,3.617,3.653,upperEnd-.207,upperEnd+.011,putty)
  }
  s.block(-1.397,-1.205,landing,3.617,z,upperEnd-.195,stone,FORMED,2,1)
  s.block(.974,1.518,landing,3.593,z-.19,z,stone,FORMED)
  s.block(-1.202,-.855,landing,3.594,z-.183,z,stone,FORMED)
  s.block(.665,1.518,landing,3.587,4.107,4.307,stone,CONCRETE)
  s.block(1.326,1.518,landing,3.589,4.308,z-.185,stone,FORMED,1,4)
  if(detail){
    const t=s.turn(1.518,0,east)
    t.face(-z,-4.107,2.545,2.602,.005,'#8b857e')
    for(let k=0;k<5;k++){
      const a=4.107+(z-4.107)*k/5
      t.face(-a-.018,-a+.003,2.603,3.586,.003,'#928879')
      for(const y of [2.791,3.447])t.face(-a-.215,-a-.19,y,y+.023,.004,'#918777')
    }
    for(const x of [-8.3,-4.6])s.box(x,1.973,12.19,.63,.042,.129,'#f4e5c6',LIGHT)
  }
  // Enclosed riser beyond the outside stairs, with its overhanging
  // head, grille and the square wall recess seen from the brick court.
  s.block(1.139,3.49,-1.607,6.818,11.925,14.142,stone,CONCRETE)
  s.block(-.656,1.14,4.782,6.82,11.923,14.14,stone,CONCRETE)
  s.block(-.658,3.495,6.818,6.902,11.906,14.158,'#aaa497',ALUMINUM)
  louvres(s.turn(0,11.925,north),-2.564,.737,-1.104,2.094,detail)
  louvres(s.turn(3.49,0,east),-12.929,1.398,6.056,.447,detail)
  leaf(s.turn(1.139,0,west),13.21,.901,.109,2.115,detail,frame)
}
