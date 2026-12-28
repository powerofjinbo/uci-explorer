import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {SANDED,shade,type Tint} from './mesh'
import type {GatewayPoint} from './gatewayHumanitiesPlan'

type P=GatewayPoint
const sharp=Math.cos(12*Math.PI/180)

// An elevation followed in plan. Walking along the line, positive offsets
// lie outside the building. Smooth runs share interpolated normals. Corners
// are mitred, but only in the facet that touches them.
export class GatewayLine {
  readonly s:number[]=[0]
  readonly length:number
  private readonly n:P[]=[]
  private readonly m:P[]=[]
  private readonly corner:boolean[]
  constructor(readonly path:P[]){
    const last=path.length-1
    if(last<1)throw RangeError('An elevation needs two points')
    for(let i=0;i<last;i++){
      const du=path[i+1][0]-path[i][0],dv=path[i+1][1]-path[i][1],d=Math.hypot(du,dv)
      if(d<1e-5)throw RangeError('Repeated point on an elevation')
      this.s.push(this.s[i]+d)
      this.n.push([-dv/d,du/d])
    }
    this.length=this.s[last]
    this.corner=path.map(()=>false)
    for(let i=0;i<=last;i++){
      const a=this.n[Math.max(0,i-1)],b=this.n[Math.min(last-1,i)],dot=a[0]*b[0]+a[1]*b[1]
      this.corner[i]=dot<sharp
      this.m.push([(a[0]+b[0])/(1+dot),(a[1]+b[1])/(1+dot)])
    }
  }
  private segment(t:number){
    let i=0
    while(i<this.n.length-1&&t>=this.s[i+1]-1e-7)i++
    return i
  }
  normal(t:number):P{
    const i=this.segment(t),f=Math.max(0,Math.min(1,(t-this.s[i])/(this.s[i+1]-this.s[i])))
    const a=this.corner[i]?this.n[i]:this.m[i],b=this.corner[i+1]?this.n[i]:this.m[i+1]
    const u=a[0]+(b[0]-a[0])*f,v=a[1]+(b[1]-a[1])*f,d=Math.hypot(u,v)
    return [u/d,v/d]
  }
  angle(t:number){
    const [u,v]=this.normal(t)
    return Math.atan2(-u,v)
  }
  point(t:number,off=0):P{
    const i=this.segment(t),f=(t-this.s[i])/(this.s[i+1]-this.s[i]),a=this.path[i],b=this.path[i+1]
    const j=Math.abs(t-this.s[i])<1e-6?i:Math.abs(t-this.s[i+1])<1e-6?i+1:-1
    const n=j>=0?this.m[j]:this.normal(t)
    return [a[0]+(b[0]-a[0])*f+n[0]*off,a[1]+(b[1]-a[1])*f+n[1]*off]
  }
  // Facet ends between two stations. Long straight runs stay whole.
  cuts(a:number,b:number,grain:number):number[]{
    const out=[a]
    for(let i=this.segment(a);i<this.n.length&&this.s[i]<b-1e-6;i++){
      const end=Math.min(b,this.s[i+1]),whole=this.s[i+1]-this.s[i]>1.4
      const stop=this.corner[i+1]||whole||(i+1<this.n.length&&this.s[i+2]-this.s[i+1]>1.4)
      if(end<b-1e-6&&(stop||end-out[out.length-1]>=grain*.98))out.push(end)
    }
    if(b-out[out.length-1]<grain*.3&&out.length>1&&!this.corner[this.s.findIndex(x=>Math.abs(x-out[out.length-1])<1e-6)])out.pop()
    out.push(b)
    return out
  }
}

// Surfaces laid along one elevation at absolute heights.
export class GatewayShell {
  constructor(readonly s:Section,readonly line:GatewayLine,readonly detail:boolean){}
  at(t:number,y:number,off:number){
    const [u,v]=this.line.point(t,off)
    return this.s.at(u,y,v)
  }
  private grain(){return this.detail?.6:1.7}
  // tile is the width of one shader panel. Zero leaves metric finishes alone.
  face(a:number,b:number,lo:number,hi:number,off:number,c:Tint,m=SANDED,tile=0,rows=1){
    if(b-a<.002||hi-lo<.002)return
    const x=this.line.cuts(a,b,tile&&this.detail?tile:this.grain())
    for(let i=1;i<x.length;i++){
      const n=tile?Math.max(1,Math.round((x[i]-x[i-1])/tile)):1
      this.s.g.quad(this.at(x[i],lo,off),this.at(x[i],hi,off),this.at(x[i-1],hi,off),this.at(x[i-1],lo,off),c,m,n,rows,.9)
    }
  }
  // Horizontal strips. The front offset is the larger one.
  deck(a:number,b:number,back:number,front:number,y:number,c:Tint,m=SANDED,up=true){
    if(b-a<.002||front-back<.002)return
    const x=this.line.cuts(a,b,this.grain())
    for(let i=1;i<x.length;i++){
      const q=[this.at(x[i-1],y,back),this.at(x[i-1],y,front),this.at(x[i],y,front),this.at(x[i],y,back)]
      if(up)this.s.g.quad(q[0],q[1],q[2],q[3],c,m,x[i]-x[i-1],front-back)
      else this.s.g.quad(q[3],q[2],q[1],q[0],c,m,x[i]-x[i-1],front-back)
    }
  }
  // Return across the wall. side=1 looks along the direction of travel.
  cheek(t:number,back:number,front:number,lo:number,hi:number,side:number,c:Tint,m=SANDED){
    const q=[this.at(t,lo,back),this.at(t,hi,back),this.at(t,hi,front),this.at(t,lo,front)]
    if(side>0)this.s.g.quad(q[0],q[1],q[2],q[3],c,m,front-back,hi-lo)
    else this.s.g.quad(q[3],q[2],q[1],q[0],c,m,front-back,hi-lo)
  }
  // One flat sheet between two stations, for brick piers and panes.
  chord(a:number,b:number,lo:number,hi:number,off:number,c:Tint,m=SANDED,n=1,rows=1){
    if(b-a<.002||hi-lo<.002)return
    this.s.g.quad(this.at(b,lo,off),this.at(b,hi,off),this.at(a,hi,off),this.at(a,lo,off),c,m,n,rows,.92)
  }
  // Vertical folds, used for ribbed castings and hanging blinds.
  folds(a:number,b:number,lo:number,hi:number,off:number,depth:number,pitch:number,c:Tint,m=SANDED){
    const n=Math.max(2,Math.round((b-a)/pitch))*2,w=(b-a)/n
    for(let i=0;i<n;i++){
      const p=off-(i%2)*depth,q=off-((i+1)%2)*depth,l=a+w*i,r=l+w
      this.s.g.quad(this.at(r,lo,q),this.at(r,hi,q),this.at(l,hi,p),this.at(l,lo,p),c,m)
    }
  }
  bar(a:number,b:number,lo:number,hi:number,back:number,front:number,c:Tint,m=SANDED,ends=true){
    this.face(a,b,lo,hi,front,c,m)
    this.deck(a,b,back,front,hi,c,m)
    this.deck(a,b,back,front,lo,shade(c,.8),m,false)
    if(ends){
      this.cheek(a,back,front,lo,hi,-1,c,m)
      this.cheek(b,back,front,lo,hi,1,c,m)
    }
  }
  // Local section whose origin lies on the line, +v outwards.
  station(t:number,off=0){
    const [u,v]=this.line.point(t,off)
    return this.s.turn(u,v,this.line.angle(t))
  }
  stud(t:number,w:number,lo:number,hi:number,back:number,front:number,c:Tint,m=SANDED){
    this.station(t).box(0,(lo+hi)/2,(back+front)/2,w,hi-lo,front-back,c,m)
  }
}

const vectors=(path:P[])=>path.map(p=>new Vector2(p[0],p[1]))
export const ringArea=(path:P[])=>ShapeUtils.area(vectors(path))

// Triangulated floor, soffit or roof in the plan of the building.
export function gatewayPlate(s:Section,path:P[],holes:P[][],y:number,c:Tint,m:number,up=true){
  // earcut expects opposite windings for the outline and its openings.
  const outer=ringArea(path)>0?path:path.slice().reverse()
  const cuts=holes.map(h=>ringArea(h)<0?h:h.slice().reverse())
  const all=[...outer,...cuts.flat()].map(([u,v])=>s.at(u,y,v))
  for(const [a,b,d] of ShapeUtils.triangulateShape(vectors(outer),cuts.map(vectors))){
    if(up)s.g.tri(all[d],all[b],all[a],c,m)
    else s.g.tri(all[a],all[b],all[d],c,m)
  }
}
