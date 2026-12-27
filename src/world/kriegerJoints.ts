import type { HeightPoint, Triangle } from './kriegerGrades'

type Joint={axis:0|1,pos:number}

// The expansion joints in the mall are paired bands, each on the
// side of a single dark saw cut. In the lower court only the narrow
// cuts continue across the slabs. Cutting the paving itself keeps
// these details flush with the measured falls, including at crossings.
function joints(x:number,z:number,pitch:number,mall=false){
  const marks:Joint[]=[]
  const offsets=mall?[-.235,-.145,-.009,.009,.145,.235]:[-.009,.009]
  for(const axis of [0,1] as const){
    const lo=axis===0?-50:-18,hi=axis===0?45:30,origin=axis===0?x:z
    for(let i=Math.floor((lo-origin)/pitch);origin+i*pitch<hi+.25;i++){
      for(const d of offsets)marks.push({axis,pos:origin+i*pitch+d})
    }
  }
  const distance=(p:number)=>Math.abs(p-pitch*Math.round(p/pitch))
  function tint(a:HeightPoint,b:HeightPoint,c:HeightPoint,base:string){
    const u=distance((a[0]+b[0]+c[0])/3-x),v=distance((a[1]+b[1]+c[1])/3-z)
    if(Math.min(u,v)<.009)return '#978c79'
    if(mall&&(Math.abs(u-.19)<.045||Math.abs(v-.19)<.045))return '#cbbda6'
    return base
  }
  return {marks,tint}
}

const mall=joints(-46.9392,2.062,3.6576,true)
const plaza=joints(-13.716,21.996,3.81)
function split(poly:HeightPoint[],{axis,pos}:Joint){
  const first:HeightPoint[]=[],last:HeightPoint[]=[]
  for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length],da=a[axis]-pos,db=b[axis]-pos
    if(da<=1e-7)first.push(a)
    if(da>=-1e-7)last.push(a)
    if(da*db<0&&Math.min(Math.abs(da),Math.abs(db))>1e-7){
      const t=da/(da-db)
      const p:HeightPoint=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
      first.push(p)
      last.push(p)
    }
  }
  return [first,last]
}

type Pave=(a:HeightPoint,b:HeightPoint,c:HeightPoint,tint:string)=>void
export function score({a,b,c,finish}:Triangle,base:string,pave:Pave){
  const rule=finish==='mall'?mall:plaza
  let pieces=[[a,b,c]]
  for(const m of rule.marks){
    const i=m.axis,lo=Math.min(a[i],b[i],c[i]),hi=Math.max(a[i],b[i],c[i])
    if(m.pos>lo+1e-7&&m.pos<hi-1e-7){
      pieces=pieces.flatMap(p=>split(p,m)).filter(p=>p.length>=3)
    }
  }
  for(const p of pieces){
    for(let i=2;i<p.length;i++){
      const a=p[0],b=p[i-1],c=p[i]
      if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>1e-8)
        pave(a,b,c,rule.tint(a,b,c,base))
    }
  }
}
