import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import type {XY} from './surveySites'
import {MEMBRANE} from './mesh'
import {falls} from './studentFalls'
export {falls}
type Net=typeof falls.west
type Distance=(p:XY)=>number

function cell(stations:number[],x:number){
  let k=0
  while(k<stations.length-2&&x>stations[k+1])k++
  return k
}

function clipped(ring:XY[],side:Distance){
  const part:XY[]=[]
  for(let j=0;j<ring.length;j++){
    const p=ring[j],q=ring[(j+1)%ring.length]
    const a=side(p),b=side(q)
    if(a>=0)part.push(p)
    if(a*b<0){
      const f=a/(a-b)
      part.push([p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])])
    }
  }
  return part
}

function interpolate(net:Net,i:number,j:number,x:number,z:number){
  const u=(x-net.x[i])/(net.x[i+1]-net.x[i]),v=(z-net.z[j])/(net.z[j+1]-net.z[j])
  const a=net.mm[j],b=net.mm[j+1]
  return .001*((1-Math.max(u,v))*a[i]+Math.min(u,v)*b[i+1]+Math.abs(u-v)*(u>=v?a[i+1]:b[i]))
}

export function membraneY(net:Net,x:number,z:number){
  return interpolate(net,cell(net.x,x),cell(net.z,z),x,z)
}

// Partition the polygon before following the drainage planes. Cutting
// a convex triangle at a time preserves the open courts and stair notch.
// Every service pad can reuse the same cells and diagonal as its substrate.
export function membrane(s:Section,net:Net,ring:XY[],color:string,holes:XY[][]=[],offset=0){
  const vec=(p:XY[])=>p.map(x=>new Vector2(...x))
  const faces=ShapeUtils.triangulateShape(vec(ring),holes.map(vec))
  const pts=ring.concat(...holes)
  const {x,z}=net
  function draw(i:number,j:number,p:XY[]){
    if(p.length<3)return
    const point=([u,v]:XY)=>s.at(u,offset+interpolate(net,i,j,u,v),v)
    const a=point(p[0])
    for(let k=1;k<p.length-1;k++){
      const b=point(p[k]),c=point(p[k+1])
      const area=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])
      if(Math.abs(area)<.000004)continue
      s.g.tri(a,area>0?c:b,area>0?b:c,color,MEMBRANE)
    }
  }
  for(const face of faces){
    const p=face.map(k=>pts[k])
    const u=p.map(q=>q[0]),lo=cell(x,Math.min(...u)),hi=cell(x,Math.max(...u))
    for(let i=lo;i<=hi;i++){
      const strip=clipped(clipped(p,a=>a[0]-x[i]),a=>x[i+1]-a[0])
      if(strip.length<3)continue
      const v=strip.map(q=>q[1]),start=cell(z,Math.min(...v)),end=cell(z,Math.max(...v))
      for(let j=start;j<=end;j++){
        const tile=clipped(clipped(strip,a=>a[1]-z[j]),a=>z[j+1]-a[1])
        const cut=([a,b]:XY)=>(a-x[i])*(z[j+1]-z[j])-(b-z[j])*(x[i+1]-x[i])
        draw(i,j,clipped(tile,cut))
        draw(i,j,clipped(tile,a=>-cut(a)))
      }
    }
  }
}
