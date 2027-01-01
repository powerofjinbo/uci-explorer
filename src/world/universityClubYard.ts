import type {Section} from './construction'
import {ALUMINUM, CONCRETE, SANDED, STANDING_SEAM} from './mesh'
import {bronze,ivory,trim} from './universityClubPlan'
import {canopyPosts,yard,yardWalls,yardY} from './universityClubSite'

// The low lean-to and its surrounding screen are independent of the
// kitchen roof. The two returns leave a through opening for deliveries.
export function clubYard(s:Section,detail:boolean){
  const {g,at:p}=s,{west:l,east:r,back:v,front:z}=yard
  const strips=[v,13,15.565,z]
  const q=(x:number,z:number)=>p(x,yardY(x,z),z)
  for(let i=1;i<strips.length;i++){
    const a=strips[i-1],b=strips[i]
    for(const [x,u] of [[l,30.402],[30.402,r]]){
      g.quad(q(x,a),q(x,b),q(u,b),q(u,a),'#bcb3a1',CONCRETE,u-x,b-a)
    }
    g.quad(p(r,13.063,b),p(r,13.063,a),q(r,a),q(r,b),ivory,SANDED)
  }
  for(const [x,a,u,b,y] of yardWalls){
    s.block(x,u,12.827,y,a,b,ivory,SANDED)
    if(detail)s.block(x-.024,u+.024,y,y+.048,a-.022,b+.022,trim,SANDED)
  }
  const roof=(x:number,u:number)=>{
    s.block(x,u,15.56,15.713,4.773,8.356,'#93775b',STANDING_SEAM)
    if(!detail)return
    for(let j=1;j<7;j++){
      const a=x+(u-x)*j/7
      s.box(a,15.727,6.565,.028,.035,3.574,'#ac9075',ALUMINUM)
    }
    s.box((x+u)/2,15.547,8.239,u-x,.104,.083,bronze,ALUMINUM)
  }
  roof(30.831,34.74)
  roof(34.74,38.706)
  for(const x of canopyPosts)s.box(x,14.444,8.15,.118,2.271,.118,bronze,ALUMINUM)
  if(!detail)return
  for(const x of [32.127,34.138]){
    const h=yardY(x,11.782)
    // Flush cast iron covers follow the crossfall instead of floating
    // above the lower side of the slab.
    const rim=(k:number)=>{
      const a=k*Math.PI/6,u=x+.293*Math.cos(a),v=11.782+.293*Math.sin(a)
      return p(u,yardY(u,v)+.008,v)
    }
    for(let k=0;k<12;k++)g.tri(p(x,h+.008,11.782),rim(k+1),rim(k),'#726e63',ALUMINUM)
  }
}
