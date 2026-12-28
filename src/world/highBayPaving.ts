import type {Section} from './construction'
import type {Finish} from './studentGradeField'
import type {CourtGrade} from './highBayGrade'
import {ASPHALT,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,type XYZ} from './mesh'
import type {XY} from './surveySites'

const materials:Record<Finish,[string,number]>={
  walk:['#c6b9aa',CONCRETE],stone:['#c9bca9',EXPOSED],earth:['#70543d',MULCH],
  curb:['#beb2a1',SANDED],road:['#b3a899',EXPOSED],gutter:['#988f83',EXPOSED],
  stall:['#504f51',ASPHALT],red:['#af8a74',EXPOSED],step:['#cbbfad',EXPOSED],
}

export function courtPaving(s:Section,field:CourtGrade,turf?:(u:number,v:number)=>boolean){
  const p=([u,y,v]:XYZ,h=0)=>s.at(u,y-h,v)
  for(const {a,b,c,finish} of field.faces){
    if(finish==='step')continue
    // Shade turf directly on grade. Each triangle has a single surface.
    if(finish==='earth'&&turf?.((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3))
      s.g.tri(p(a),p(b),p(c),'#899551',MOWN)
    else s.g.tri(p(a),p(b),p(c),...materials[finish])
  }
  for(const {a,b,finish,drop} of field.edges){
    s.g.quad(p(a,drop),p(a),p(b),p(b,drop),...materials[finish])
    s.g.quad(p(b,drop),p(b),p(a),p(a,drop),...materials[finish])
  }

  // Keep narrow saw joints and paint on the local grade across falls.
  return (a:XY,b:XY,width=.016,tint='#847e75',lift=.005)=>{
    const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)
    const n=Math.ceil(l/.394),du=-z*width/(2*l),dv=x*width/(2*l)
    const point=(i:number,k:number):XYZ=>{
      const u=a[0]+x*i/n,v=a[1]+z*i/n
      const y=field.level(u,v)
      if(y===undefined)throw RangeError('Paving mark outside the court')
      return s.at(u+k*du,y+lift,v+k*dv)
    }
    for(let i=1;i<=n;i++)s.g.quad(point(i-1,-1),point(i-1,1),point(i,1),point(i,-1),tint)
  }
}
