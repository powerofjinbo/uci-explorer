import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDED,STANDING_SEAM,shade,type Tint,type XYZ} from './mesh'
import {light,module,pair,tube,type Run} from './mcgaughPlan'

// A stable fraction for the small differences between neighbouring panels.
export const vary=(a:number,b=0)=>{
  const n=Math.sin(a*127.1+b*311.7)*43758.5453
  return n-Math.floor(n)
}
export type Cell={a?:number,b?:number,n:number}

// One straight length of a facade. Depth is measured from the spandrel,
// positive to the outside. Layers at any depth meet on the mitre planes.
export class Reach {
  readonly s:Section
  readonly length:number
  constructor(owner:Section,readonly run:Run,readonly m0=run.m0,readonly m1=run.m1){
    const {from:[a,b],to:[c,d]}=run
    this.s=owner.turn(a,b,Math.atan2(d-b,c-a))
    this.length=Math.hypot(c-a,d-b)
  }
  left(d:number){return -this.m0*d}
  right(d:number){return this.length+this.m1*d}
  // The profile runs up the outside. Reversing it turns the face over.
  strip(d:number,y:number,e:number,z:number,c:Tint,m=0,a?:number,b?:number,n=1,rows=1){
    const p=this.s.at
    this.s.g.quad(p(b??this.right(d),y,d),p(b??this.right(e),z,e),
      p(a??this.left(e),z,e),p(a??this.left(d),y,d),c,m,n,rows)
  }
  // Panels are sized by the joints, which the edge shader draws.
  panels(d:number,y:number,e:number,z:number,c:Tint,m:number,joints:number[],spread=.1,a?:number,b?:number){
    const lo=a??Math.max(this.left(d),this.left(e)),hi=b??Math.min(this.right(d),this.right(e))
    const cuts=joints.filter(x=>x>lo+.15&&x<hi-.15)
    for(let i=0;i<=cuts.length;i++)
      this.strip(d,y,e,z,spread?shade(c,1+spread*(vary(i+y,this.length)-.5)):c,m,
        i?cuts[i-1]:a,i<cuts.length?cuts[i]:b,-1,-1)
  }
  normal(up:number,out:number):XYZ{
    const {c,s}=this.s.grid
    return [-s*out,up,c*out]
  }
  // Extrude a circular arc, keeping its analytic normals.
  arc(d:number,y:number,rd:number,ry:number,from:number,to:number,n:number,c:Tint,m:number,
    a?:(h:number,d:number)=>number,b?:(h:number,d:number)=>number,scale=1){
    const p=this.s.at,span=this.length
    const at=(t:number)=>{
      const q=d+rd*Math.cos(t),h=y+ry*Math.sin(t)
      return {q,h,l:a?a(h-y,q):this.left(q),r:b?b(h-y,q):this.right(q),n:this.normal(Math.sin(t),Math.cos(t))}
    }
    for(let i=0;i<n;i++){
      const u=at(from+(to-from)*i/n),v=at(from+(to-from)*(i+1)/n)
      this.s.g.smoothPanel([p(u.r,u.h,u.q),p(v.r,v.h,v.q),p(v.l,v.h,v.q),p(u.l,u.h,u.q)],
        [u.n,v.n,v.n,u.n],c,m,span*scale,i/n,-span*scale,1/n)
    }
  }
  // The corrugated air-handling tubes turn the outside corners on a mitre.
  tube(y:number,detail:boolean,a?:(h:number,d:number)=>number,b?:(h:number,d:number)=>number){
    this.arc(tube.out,y,tube.r,tube.r,-Math.PI/2,Math.PI/2,detail?8:4,'#bdbcc6',STANDING_SEAM,a,b,3.3)
    for(const side of [-1,1]){
      const h=y+side*tube.r
      if(side<0)this.strip(0,h,tube.out,h,'#8b8b93',ALUMINUM,a?.(-tube.r,0),b?.(-tube.r,0))
      else this.strip(tube.out,h,0,h,'#bdbcc6',ALUMINUM,a?.(tube.r,0),b?.(tube.r,0))
    }
  }
  dome(x:number,y:number,side:number,detail:boolean){
    const p=this.s.at,{c,s}=this.s.grid
    const rows=detail?4:2,columns=detail?8:4
    const at=(i:number,j:number)=>{
      const f=i*Math.PI/2/rows,t=-Math.PI/2+j*Math.PI/columns
      const ax=side*Math.sin(f),k=Math.cos(f)
      const out=k*Math.cos(t),up=k*Math.sin(t)
      return {p:p(x+ax*tube.r,y+up*tube.r,tube.out+out*tube.r),
        n:[c*ax-s*out,up,s*ax+c*out] as XYZ}
    }
    for(let i=0;i<rows;i++)for(let j=0;j<columns;j++){
      const near=at(i,j),far=at(i+1,j),end=at(i+1,j+1),top=at(i,j+1)
      const list=side>0?[far,end,top,near]:[near,top,end,far]
      this.s.g.smoothPanel(list.map(v=>v.p),list.map(v=>v.n),'#bdbcc6',ALUMINUM,0,0,1,1)
    }
  }
  // A rectangular pressure plate in relief, without its concealed back.
  fin(x:number,y:number,top:number,d:number,c:Tint,w=.06,t=.07){
    const p=this.s.at,l=x-w/2,r=x+w/2,e=d+t
    this.s.g.quad(p(r,y,e),p(r,top,e),p(l,top,e),p(l,y,e),c,ALUMINUM)
    this.s.g.quad(p(r,y,d),p(r,top,d),p(r,top,e),p(r,y,e),c,ALUMINUM)
    this.s.g.quad(p(l,y,e),p(l,top,e),p(l,top,d),p(l,y,d),c,ALUMINUM)
  }
  rail(y:number,d:number,c:Tint,a?:number,b?:number,h=.06,t=.06){
    this.strip(d,y-h/2,d+t,y-h/2,c,ALUMINUM,a,b)
    this.strip(d+t,y-h/2,d+t,y+h/2,c,ALUMINUM,a,b)
    this.strip(d+t,y+h/2,d,y+h/2,c,ALUMINUM,a,b)
  }
}

// Pairs of lights alternate with one opaque panel. The short elevations
// keep a single pair beside the corner and are otherwise back-painted.
export function cells(run:Run,length:number):Cell[] {
  const {style,lead,count}=run
  if(style==='lights'){
    const inset=.56,a=run.m0*inset,b=length-run.m1*inset
    return Array.from({length:count},(_,i)=>({
      a:i?a+(b-a)*i/count:undefined,b:i<count-1?a+(b-a)*(i+1)/count:undefined,n:1}))
  }
  if(style==='panes'){
    const list:Cell[]=[{a:length-lead,b:undefined,n:0}]
    for(let x=length-lead;x>0;x-=light)list.unshift({a:x>light?x-light:undefined,b:x,n:1})
    return list
  }
  const list:Cell[]=[{b:lead,n:0}]
  for(let i=0;i<count;i++){
    const x=lead+i*module
    list.push({a:x,b:x+pair,n:2})
    if(i<count-1)list.push({a:x+pair,b:x+module,n:0})
  }
  let x=lead+(count-1)*module+pair
  if(style==='side')for(;x+light<length-.3;x+=light)list.push({a:x,b:x+light,n:0})
  list.push({a:x,n:0})
  return run.m0===0?list.map(({a,b,n})=>({
    a:b===undefined?undefined:length-b,b:a===undefined?undefined:length-a,n})).reverse():list
}
export function glaze(r:Reach,list:Cell[],d:number,y:number,top:number,glass:Tint,panel:Tint,
  mullion?:Tint,from=-Infinity,to=Infinity){
  for(const {a,b,n} of list){
    const l=a??r.left(d),e=b??r.right(d)
    if(e<=from||l>=to)continue
    const x=Math.max(l,from),z=Math.min(e,to)
    if(n)r.strip(d,y,d,top,glass,GLASS,x,z,n)
    else r.strip(d,y,d,top,shade(panel,.95+.1*vary(l,y)),ALUMINUM,x,z)
    if(!mullion)continue
    if(l>from&&a!==undefined)r.fin(l,y,top,d,mullion)
    if(n>1)r.fin((l+e)/2,y,top,d,mullion,.045)
  }
}
export const copper=(r:Reach,d:number,y:number,e:number,z:number,c:Tint,joints:number[],a?:number,b?:number)=>
  r.panels(d,y,e,z,c,SANDED,joints,.13,a,b)
