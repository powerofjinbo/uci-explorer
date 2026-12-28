import { Section } from './construction'
import { EXPOSED, MULCH, SANDED, TILES, type Batch } from './mesh'
import { kriegerGrid } from './surveySites'
import { grades, type Finish, type HeightPoint } from './kriegerGrades'
import { kriegerSteps } from './kriegerSteps'
import { score } from './kriegerJoints'
import { plazaFurniture } from './kriegerFurniture'

const finishes:Record<Finish,[string,number]>={
  mall:['#b8aa96',EXPOSED],path:['#c5b7a7',SANDED],soil:['#69513b',MULCH],
  clay:['#ad7160',TILES],stair:['#c2b39b',EXPOSED],apron:['#afa799',EXPOSED],
}

function paving(s:Section){
  const g=s.g
  const p=([x,v,y]:HeightPoint,d=0)=>s.at(x,y-d,v)
  const edges=new Map<string,[HeightPoint,HeightPoint]>()
  const key=(a:HeightPoint)=>a.map(t=>Math.round(t*10000)).join(',')
  const edge=(a:HeightPoint,b:HeightPoint)=>{
    const x=key(a),z=key(b)
    if(!edges.delete(z+' '+x))edges.set(x+' '+z,[a,b])
  }
  for(const panel of grades){
    const {a,b,c,finish}=panel
    const [base,mat]=finishes[finish]
    const tint=finish==='clay'&&a[0]>1.08&&a[1]>16?'#bb9c8c':base
    if(finish==='mall'||finish==='path'||finish==='apron'){
      score(panel,base,(a,b,c,t)=>g.tri(p(a),p(c),p(b),t,mat))
    }else{
      g.tri(p(a),p(c),p(b),tint,mat)
      g.mapUV(a[0],a[1],c[0],c[1],b[0],b[1])
    }
    edge(a,b)
    edge(b,c)
    edge(c,a)
  }
  // Fold down the open edges at the risers and the boundary with the
  // surveyed terrain. The two walls at the ends of the flights retain
  // over two metres of soil.
  for(const [a,b] of edges.values()){
    const drop=a[2]>.35&&a[0]>-34?3.195:1.711
    g.quad(p(a,drop),p(a),p(b),p(b,drop),'#988a77',EXPOSED)
  }
}

export function kriegerCourt(g:Batch){
  const s=new Section(g,kriegerGrid)
  paving(s)
  // A continuous foundation behind the exposed columns closes the
  // gap under the low gallery where the park slopes away.
  s.block(-32.711,32.711,-4.043,-1.641,-7.328,7.328,'#8e816e',EXPOSED)
  kriegerSteps(s)
  plazaFurniture(s)
}
