import {markFace} from './chillerTankPlan'

// The interlocking U, C and I painted on the north side. Strokes were traced
// from the photograph after unrolling it on the measured cylinder. x runs to
// the right for an observer outside, y is absolute. The three letters are
// symmetric to within the 3 cm repeatability of the edges.
export type Point=[x:number,y:number]
export type Paint='gold'|'navy'|'key'
export const band=.205,keyline=.045

// Quarter turns of a superellipse, from angle a to b.
function arc(cx:number,cy:number,rx:number,ry:number,power:number,a:number,b:number,n:number):Point[] {
  return Array.from({length:n+1},(_,i):Point=>{
    const t=a+(b-a)*i/n,c=Math.cos(t),s=Math.sin(t)
    return [cx+rx*Math.sign(c)*Math.abs(c)**(2/power),cy+ry*Math.sign(s)*Math.abs(s)**(2/power)]
  })
}
const mirror=(points:Point[]):Point[]=>points.map(([x,y]):Point=>[-x,y]).reverse()

function letters(n:number):Point[][] {
  const half:Point[]=[[1.06,24.04],[1.06,23.07],[.58,23.07],[.58,17.99],[1.06,17.99],[1.06,17.03]]
  const i=[...half.slice().reverse(),...half.map(([x,y]):Point=>[-x,y])]
  const serif:Point[]=[[-1.055,25.29],[-3.105,25.29],[-3.105,24.3],[-2.645,24.3]]
  const u=[...serif,...arc(0,17.9,2.655,2.2,2.2,Math.PI,2*Math.PI,2*n),...mirror(serif),[1.565,24.3] as Point,
    ...arc(0,17.9,1.57,1.105,2.4,0,-Math.PI,2*n),[-1.565,24.3] as Point,[-1.055,24.3] as Point]
  // The mirrored serif ends at its inner top corner. Return to the stem.
  u.splice(serif.length+2*n+1+serif.length,0,[1.055,24.3])
  // Both arms of the C are flatter than its back.
  const outer:Point[]=[[1.4,2.27],[2,2.2],[2.4,2.13],[3,1.985],[3.4,1.86],[3.8,1.705],[4.3,1.445]]
  const inner:Point[]=[[1.4,1.16],[2,1.06],[2.4,.98],[2.8,.885],[3.2,.745],[3.68,.545]]
  const y=20.545
  const c=[...outer.map(([x,h]):Point=>[x,y+h]).reverse(),
    ...arc(0,y,4.375,2.3,2.2,Math.PI/2,1.5*Math.PI,2*n),
    ...outer.map(([x,h]):Point=>[x,y-h]),...inner.map(([x,h]):Point=>[x,y-h]).reverse(),
    ...arc(0,y,3.285,1.19,2,1.5*Math.PI,Math.PI/2,2*n),...inner.map(([x,h]):Point=>[x,y+h])]
  return [i,c,u]
}

// Mitred parallel of a closed anticlockwise outline, positive to the inside.
export function inset(points:Point[],d:number):Point[] {
  const p=points.filter(([x,y],i)=>{
    const [a,b]=points[(i+points.length-1)%points.length]
    return Math.hypot(x-a,y-b)>1e-6
  })
  return p.map(([x,y],i):Point=>{
    const [a,b]=p[(i+p.length-1)%p.length],[c,e]=p[(i+1)%p.length]
    const l=Math.hypot(x-a,y-b),m=Math.hypot(c-x,e-y)
    const n0=[-(y-b)/l,(x-a)/l],n1=[-(e-y)/m,(c-x)/m]
    const k=d/Math.max(.2,1+n0[0]*n1[0]+n0[1]*n1[1])
    return [x+k*(n0[0]+n1[0]),y+k*(n0[1]+n1[1])]
  })
}

export type Layer={paint:Paint,points:Point[]}
// Front to back: I over C over U, then one dark keyline round all three.
export function markLayers(detail:boolean):Layer[] {
  const list=letters(detail?14:5)
  const layers:Layer[]=[]
  for(const gold of list)layers.push({paint:'navy',points:inset(gold,band)},{paint:'gold',points:gold})
  for(const gold of list)layers.push({paint:'key',points:inset(gold,-keyline)})
  const all=layers.flatMap(l=>l.points),xs=all.map(p=>p[0]),ys=all.map(p=>p[1])
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
  // The painters' published size settles the last two percent of scale.
  const sx=markFace.w/(x1-x0),sy=markFace.h/(y1-y0)
  return layers.map(({paint,points})=>({paint,points:points.map(([x,y]):Point=>
    [x*sx,markFace.y+(y-(y0+y1)/2)*sy])}))
}

export type Cell={paint?:Paint,x0:number,x1:number,low:[number,number],high:[number,number]}
type Edge={x0:number,y0:number,x1:number,y1:number,layer:number}
const height=(e:Edge,x:number)=>e.y0+(e.y1-e.y0)*(x-e.x0)/(e.x1-e.x0)

// Partition an upright strip of wall into trapezoids of a single colour. The
// cells tile the strip exactly, so paint and cladding share one surface.
export function markCells(layers:Layer[],left:number,right:number,bottom:number,top:number):Cell[] {
  const edges:Edge[]=[]
  layers.forEach(({points},layer)=>points.forEach(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length]
    if(Math.abs(a-x)<1e-9||Math.max(a,x)<=left||Math.min(a,x)>=right)return
    edges.push(a>x?{x0:x,y0:y,x1:a,y1:b,layer}:{x0:a,y0:b,x1:x,y1:y,layer})
  }))
  const floor:Edge={x0:left,x1:right,y0:bottom,y1:bottom,layer:-1}
  const roof:Edge={x0:left,x1:right,y0:top,y1:top,layer:-1}
  const cuts=[left,right]
  const add=(x:number)=>{if(x>left+1e-7&&x<right-1e-7)cuts.push(x)}
  edges.forEach((e,i)=>{
    add(e.x0);add(e.x1)
    for(let j=i+1;j<edges.length;j++){
      const f=edges[j],a=Math.max(e.x0,f.x0),b=Math.min(e.x1,f.x1)
      if(b-a<1e-7)continue
      const d=height(e,a)-height(f,a),q=height(e,b)-height(f,b)
      if(d*q<0)add(a+(b-a)*d/(d-q))
    }
  })
  cuts.sort((a,b)=>a-b)
  const cells:Cell[]=[]
  type Open={from:number,low:Edge,high:Edge,paint?:Paint}
  let open:Open[]=[]
  const close=(o:Open,x:number)=>{
    const low:[number,number]=[height(o.low,o.from),height(o.low,x)]
    // Rounding at a shared corner must not turn a sliver inside out.
    const high:[number,number]=[Math.max(low[0],height(o.high,o.from)),Math.max(low[1],height(o.high,x))]
    if(x-o.from>1e-5&&Math.max(high[0]-low[0],high[1]-low[1])>1e-4)
      cells.push({paint:o.paint,x0:o.from,x1:x,low,high})
  }
  let last=left
  for(let i=1;i<cuts.length;i++){
    const x=cuts[i-1],end=cuts[i]
    if(end-x<1e-7)continue
    const middle=(x+end)/2
    const crossing=edges.filter(e=>e.x0<middle&&e.x1>middle).sort((a,b)=>height(a,middle)-height(b,middle))
    const inside=layers.map(()=>false)
    const next:Open[]=[]
    let low=floor,paint:Paint|undefined
    for(const e of crossing){
      inside[e.layer]=!inside[e.layer]
      const front=inside.indexOf(true),colour=front<0?undefined:layers[front].paint
      if(colour===paint)continue
      if(height(e,middle)-height(low,middle)>1e-7)next.push({from:x,low,high:e,paint})
      low=e
      paint=colour
    }
    next.push({from:x,low,high:roof,paint})
    // Continue a trapezoid while the same two edges bound the same colour.
    for(const o of open){
      const same=next.find(n=>n.low===o.low&&n.high===o.high&&n.paint===o.paint)
      if(same)same.from=o.from
      else close(o,x)
    }
    open=next
    last=end
  }
  for(const o of open)close(o,last)
  return cells
}
