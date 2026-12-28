import type {CourtGrade} from './highBayGrade'
import type {XYZ} from './mesh'

// Build risers from the discontinuities between the finished surfaces.
// Long edges can meet several shorter ones, particularly where a ramp
// abuts the ends of individual treads. Split them at every such joint.
// Equal-height neighbours have no visible side. At an open perimeter a
// shallow skirt returns into the campus terrain or a building foundation.
export function beallEdges(field:CourtGrade){
  type Edge={a:XYZ,b:XYZ}
  const lines=new Map<string,Edge[]>()
  function record(a:XYZ,b:XYZ){
    const key=a[0]===b[0]?'u'+a[0].toFixed(6):a[2]===b[2]?'v'+a[2].toFixed(6):
      'd'+[a[0],a[2],b[0],b[2]].map(x=>x.toFixed(6)).join(':')
    const group=lines.get(key)
    if(group)group.push({a,b})
    else lines.set(key,[{a,b}])
  }
  function edge(a:XYZ,b:XYZ){
    if(a[0]<b[0]||a[0]===b[0]&&a[2]<b[2])record(a,b)
    else record(b,a)
  }
  for(const {a,b,c} of field.faces){edge(a,b);edge(b,c);edge(c,a)}
  for(const [key,group] of lines){
    const k=key[0]==='u'?2:0
    const corners=Array.from(new Set(group.flatMap(e=>[e.a[k],e.b[k]]))).sort((a,b)=>a-b)
    const point=({a,b}:Edge,x:number):XYZ=>{
      const t=(x-a[k])/(b[k]-a[k])
      return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
    }
    for(let i=1;i<corners.length;i++){
      const x=corners[i-1],z=corners[i],mid=(x+z)/2
      if(z-x<.00001)continue
      const sides=group.filter(e=>e.a[k]<mid&&e.b[k]>mid)
      if(!sides.length)continue
      const a=point(sides[0],x),b=point(sides[0],z)
      if(sides.length===1){field.side(a,b,.572);continue}
      const c=point(sides[1],x),d=point(sides[1],z)
      const delta=Math.max(Math.abs(a[1]-c[1]),Math.abs(b[1]-d[1]))
      if(delta<.0001)continue
      a[1]=Math.max(a[1],c[1])
      b[1]=Math.max(b[1],d[1])
      field.side(a,b,delta+.027)
    }
  }
}
