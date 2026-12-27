import { Batch, GLASS, type XYZ, type Tint } from './mesh'
import { placement, type Placement } from './craft'
import { type Axis, type XY, pivot, plan } from './surveySites'

// In every frame +v points outwards and y is absolute. Section coordinates
// refer to finished faces so a wall can be assembled from adjoining panels.
export class Section {
  readonly at:Placement
  readonly box:ReturnType<Batch['frame']>
  constructor(readonly g:Batch,readonly grid:Axis) {
    this.at=placement(grid.x,0,grid.z,grid.angle)
    this.box=g.frame(grid.x,0,grid.z,grid.angle)
  }
  turn(u=0,v=0,angle=0) {
    return new Section(this.g,pivot(this.grid,u,v,angle))
  }
  // Follow the perimeter in either order. A negative signed area in
  // the (east, south) coordinates puts the facade normal to the outside.
  edges(points:XY[],draw:(s:Section,i:number,length:number)=>void){
    const area=points.reduce((sum,[x,z],i)=>{
      const [a,b]=points[(i+1)%points.length]
      return sum+x*b-z*a
    },0)
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length
      const [x,z]=points[area>0?j:i],[a,b]=points[area>0?i:j]
      const length=Math.hypot(a-x,b-z)
      if(length>.001)draw(this.turn(x,z,Math.atan2(b-z,a-x)),i,length)
    }
  }
  block(u:number,end:number,y:number,top:number,v:number,front:number,c:Tint,m=0,n=1,rows=1) {
    if(end<=u||top<=y||front<=v)throw RangeError('Invalid architectural section')
    this.box((u+end)/2,(y+top)/2,(v+front)/2,end-u,top-y,front-v,c,m,n,rows)
  }
  // A single outward-facing sheet saves the five hidden surfaces of a box.
  face(u:number,end:number,y:number,top:number,v:number,c:Tint,m=0,n=1,rows=1) {
    const p=this.at
    this.g.quad(p(end,y,v),p(end,top,v),p(u,top,v),p(u,y,v),c,m,n,rows,.88)
  }
  lid(u:number,end:number,v:number,front:number,y:number,c:Tint,m=0) {
    const p=this.at
    this.g.quad(p(u,y,v),p(u,y,front),p(end,y,front),p(end,y,v),c,m,end-u,front-v)
  }
  post(u:number,y:number,v:number,r:number,h:number,c:Tint,sides=10,end=r,m=0) {
    this.g.cylinder(...this.at(u,y,v),r,h,c,sides,end,m)
  }
  pipe(a:XYZ,b:XYZ,r:number,c:Tint,sides=6,r2=r) {
    this.g.rod(this.at(...a),this.at(...b),r,c,sides,r2)
  }
  // A set of multi-light bays with separate pressure plates, transoms
  // and an outer capping profile. Thinner metalwork remains in the shader.
  ribbon(u:number,end:number,y:number,top:number,v:number,n:number,glass:Tint='#364e59',
    mullion:Tint='#4f5351',width=.06,transom?:number) {
    this.face(u,end,y,top,v,glass,GLASS,n)
    const step=(end-u)/n
    for(let i=0;i<=n;i++)this.box(u+step*i,(y+top)/2,v+.042,width,top-y,.126,mullion)
    for(const h of [y,top])this.box((u+end)/2,h,v+.052,end-u+width,.079,.151,mullion)
    if(transom!==undefined)this.box((u+end)/2,transom,v+.056,end-u,.075,.127,mullion)
  }
  // A hollow curb with a coping, for terraces and flat roofs.
  curb(u:number,end:number,v:number,front:number,y:number,top:number,c:Tint,
    trim:Tint='#d8d6c9',t=.185) {
    const length=end-u,depth=front-v
    for(const d of [v+t/2,front-t/2]){
      this.box((u+end)/2,(top+y)/2,d,length,top-y,t,c)
      this.box((u+end)/2,top+.027,d,length+.058,.054,t+.061,trim)
    }
    for(const a of [u+t/2,end-t/2]){
      this.box(a,(y+top)/2,(front+v)/2,t,top-y,depth-2*t,c)
      this.box(a,top+.027,(front+v)/2,t+.061,.054,depth-2*t-.061,trim)
    }
  }
  // A narrow run measured in the building's own plane.
  run(u:number,v:number,end:number,front:number,y:number,w:number,h:number,c:Tint,m=0) {
    const [x,z]=plan(this.grid,.5*(u+end),.5*(v+front))
    this.g.box(x,y,z,Math.hypot(end-u,front-v),h,w,c,this.grid.angle+Math.atan2(front-v,end-u),m)
  }
}

