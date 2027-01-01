import type {Section} from './construction'
import {ALUMINUM,SAIL,shade,type XYZ} from './mesh'
import {bins,phoenixGrade,shadeCorners,tables} from './phoenixSite'
import {umbrella} from './terraceFurniture'

const graphite='#3c4240',rim='#54534e',stainless='#b9bdb3'

// The seats curve around a single pedestal, leaving open gaps for
// access. Each has a shallow channel and a pair of cantilever arms.
function picnic(s:Section,y:number){
  s.post(0,y-.059,0,.127,.116,graphite,7)
  s.post(0,y+.055,0,.058,.684,graphite,7)
  s.post(0,y+.725,0,.573,.052,rim,14,.568,ALUMINUM)
  for(let i=0;i<3;i++){
    const e=s.turn(0,0,i*2*Math.PI/3)
    for(const d of [-1,1]){
      e.pipe([0,y+.184,0],[d*.271,y+.184,.786],.03,graphite,4)
      e.pipe([d*.271,y+.173,.786],[d*.271,y+.424,.786],.03,graphite,4)
    }
    const arc=(j:number,r:number,h:number)=>{
      const angle=(j-1.5)*.434
      return e.at(Math.sin(angle)*r,y+h,Math.cos(angle)*r)
    }
    const end=(j:number)=>[arc(j,.702,.402),arc(j,.702,.455),arc(j,1.006,.455),arc(j,1.006,.402)]
    let edge=end(0)
    e.g.quad(edge[3],edge[2],edge[1],edge[0],graphite)
    for(let j=1;j<=3;j++){
      const next=end(j)
      for(let k=0;k<3;k++)e.g.quad(edge[k+1],next[k+1],next[k],edge[k],k===1?'#dad4bf':graphite,ALUMINUM)
      edge=next
    }
    e.g.quad(edge[0],edge[1],edge[2],edge[3],graphite)
  }
}

// Four high points on the hem tension the fabric between posts. The
// crown is a separate high return over the west group of tables.
function pavilion(s:Section){
  const center:XYZ=[-34.63,9.134,-4.501]
  const tip=s.at(...center),{g}=s
  for(let i=0;i<4;i++){
    const [x,z]=shadeCorners[i],[u,v]=shadeCorners[(i+1)%4]
    const y=phoenixGrade.level(x,z)!
    s.post(x,y-.032,z,.092,7.454-y,stainless,8,.086,ALUMINUM)
    s.post(x,y-.061,z,.149,.217,'#908c80',8)
    s.pipe([x,7.302,z],[center[0],9.066,center[2]],.064,stainless)
    s.pipe([x,7.319,z],[u,7.319,v],.058,stainless)
    const run=(t:number,d:number)=>{
      const bend=Math.sin(Math.PI*t)
      const f=d*(1-.072*bend*d)
      const a=x+(u-x)*t,b=z+(v-z)*t
      const h=center[1]+d*(7.401-center[1]+.261*bend)-.163*Math.sin(Math.PI*d)*bend
      return s.at(center[0]+f*(a-center[0]),h,center[2]+f*(b-center[2]))
    }
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8
      const c=shade('#c36b62',j%2?.947:1),under=shade(c,.78)
      const l=run(a,.529),r=run(b,.529),p=run(a,1),q=run(b,1)
      g.tri(tip,r,l,c,SAIL)
      g.tri(tip,l,r,under,SAIL)
      g.quad(l,r,q,p,c,SAIL)
      g.quad(r,l,p,q,under,SAIL)
      g.rod(p,q,.018,'#95564c',4)
    }
  }
  s.post(center[0],9.021,center[2],.181,.166,stainless,8,.147,ALUMINUM)
}

export function phoenixFurniture(s:Section){
  pavilion(s)
  for(const [x,z,a,open] of tables){
    const y=phoenixGrade.level(x,z)!
    picnic(s.turn(x,z,a),y)
    if(open)umbrella(s,x,y,z,1.025,a,'#316caf',0,false,2.64)
  }
  const lids=['#406d96','#658157','#5d6264','#3d7292']
  for(const [i,[x,z]] of bins.entries()){
    const y=phoenixGrade.level(x,z)!
    s.post(x,y-.031,z,.249,.912,'#59594f',9,.283)
    s.post(x,y+.88,z,.304,.121,lids[i%4],9,.256,ALUMINUM)
    s.post(x,y+1,z,.158,.009,'#232a2b',9)
  }
}
