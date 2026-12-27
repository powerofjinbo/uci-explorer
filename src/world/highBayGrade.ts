import type {XYZ} from './mesh'
import {GradeField,type Finish,type Ground} from './studentGradeField'
import {metric,plan,type Axis,type XY} from './surveySites'

// Sections of the two hillside courts. Positions and y values describe
// the actual breaklines, including the lips on both sides of a stair.
export function profile(points:XY[]){
  return (u:number)=>{
    if(u<=points[0][0])return points[0][1]
    for(let i=1;i<points.length;i++){
      const [b,h]=points[i]
      if(u>b)continue
      const [a,y]=points[i-1]
      return y+(h-y)*(u-a)/(b-a)
    }
    return points[points.length-1][1]
  }
}

export class CourtGrade extends GradeField {
  // The existing building batch supplies the visible treads of the
  // entrance flights. 'step' reserves those faces for level queries.
  pad(us:number[],vs:number[],height:Ground,finish:Finish,depth=.54){
    const left=us[0],right=us[us.length-1],v=vs[0],d=vs[vs.length-1]
    for(let i=1;i<vs.length;i++)this.run(us,()=>vs[i-1],()=>vs[i],height,finish)
    if(!depth)return
    for(const z of [v,d])this.skirt(us.map(u=>[u,z]),height,depth)
    for(const u of [left,right])this.skirt(vs.map(z=>[u,z]),height,depth)
  }
  slab(path:XY[],height:Ground,finish:Finish,depth=.54){
    this.polygon(path,height,finish)
    if(depth)this.skirt([...path,path[0]],height,depth)
  }
}

// Mark just the metre posts supporting each finished triangle. A post
// contributes to six triangles of the terrain mesh. Their footprint is
// a hexagon bounded by x, z and x+z. Testing its support against the
// three face normals keeps a low tread from cutting a distant bank.
// If each post lies below the extended face plane, so does the whole
// interpolated terrain triangle, even when it straddles two landings.
export function courtSurface(field:CourtGrade,grid:Axis,radius:number){
  const cut=new Map<number,number>()
  const key=(x:number,z:number)=>x*4096+z
  const world=([u,y,v]:XYZ):XYZ=>{
    const [x,z]=plan(grid,u,v)
    return [x,y,z]
  }
  function edge([x,,z]:XYZ,b:XYZ){
    const dx=z-b[2],dz=b[0]-x
    const limit=x*dx+z*dz+Math.max(Math.abs(dx),Math.abs(dz),Math.abs(dx-dz))
    return (i:number,j:number)=>i*dx+j*dz>limit+1e-7
  }
  for(const face of field.faces){
    const a=world(face.a),b=world(face.b),c=world(face.c)
    const ab=edge(a,b),bc=edge(b,c),ca=edge(c,a)
    const x0=Math.floor(Math.min(a[0],b[0],c[0])),x1=Math.ceil(Math.max(a[0],b[0],c[0]))
    const z0=Math.floor(Math.min(a[2],b[2],c[2])),z1=Math.ceil(Math.max(a[2],b[2],c[2]))
    const lo=Math.floor(Math.min(a[0]+a[2],b[0]+b[2],c[0]+c[2]))
    const hi=Math.ceil(Math.max(a[0]+a[2],b[0]+b[2],c[0]+c[2]))
    const dy=b[1]-a[1],dh=c[1]-a[1]
    const dx=(dy*(c[2]-a[2])-dh*(b[2]-a[2]))/face.det
    const dz=(dh*(b[0]-a[0])-dy*(c[0]-a[0]))/face.det
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
      if(x+z<lo||x+z>hi||ab(x,z)||bc(x,z)||ca(x,z))continue
      const k=key(x,z),h=a[1]+dx*(x-a[0])+dz*(z-a[2])-.029
      if(h<(cut.get(k)??Infinity))cut.set(k,h)
    }
  }
  const near=(x:number,z:number)=>Math.abs(x-grid.x)<radius&&Math.abs(z-grid.z)<radius
  function level(x:number,z:number){
    if(near(x,z))return field.level(...metric(grid,x,z))
  }
  function under(x:number,z:number,raw:number){
    if(!near(x,z))return raw
    if(Number.isInteger(x)&&Number.isInteger(z))return Math.min(raw,cut.get(key(x,z))??raw)
    const y=level(x,z)
    return y===undefined?raw:Math.min(raw,y-.029)
  }
  return {level,under}
}
