import {GRANITE,shade,type Tint} from './mesh'
import {TAU,random} from './campus'
import type {Section} from './construction'

// Bedding stones have a buried foot, a broad split face and offset cap.
// Use a fixed seed so their outlines also agree with the daylight bake.
export function boulder(s:Section,x:number,y:number,z:number,w:number,d:number,h:number,tint:Tint,seed:number){
  const rng=random(seed)
  const p=s.turn(x,z,rng()*TAU)
  const profile=[[-.233,.422],[.124,.521],[.619,.466],[.901,.261],[.999,.057]]
  const n=10
  const offset=Array.from({length:n},()=>rng()*.254+.873)
  const ring=profile.map(([height,r],j)=>offset.map((m,i)=>{
    const t=i*TAU/n+j*.036
    const x=Math.cos(t)*r*m+.112*height
    const z=Math.sin(t)*r*m-.081*height
    return p.at(w*x,y+h*(height+.137*x+(j===4?.0:(rng()-.5)*.126)),z*d)
  }))
  for(let j=1;j<ring.length;j++){
    for(let i=0;i<n;i++){
      const k=(i+1)%n
      const colour=shade(tint,(.641+.355*j/4)*(.876+.18*rng()))
      s.g.quad(ring[j-1][i],ring[j][i],ring[j][k],ring[j-1][k],colour,GRANITE)
      if(j===ring.length-1)s.g.tri(ring[j][i],p.at(.112*w,y+h*1.008,-.081*d),ring[j][k],tint,GRANITE)
    }
  }
}
