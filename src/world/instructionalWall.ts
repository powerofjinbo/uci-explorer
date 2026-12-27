import {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,CURVED_BLOCK,GLASS,LIGHT,SANDED,shade,type Batch,type Tint,type XYZ} from './mesh'
import {instructionalGrid} from './surveySites'
import {bearing,centre,polar,type P} from './instructionalPlan'

// Sunlit colours read from the photographs, corrected with the grey
// concrete columns which appear beside every other finish.
export const buff='#c39d78',clay='#b87d52',pale='#d2ab80',taupe='#a98c75',groove='#5a4633'
export const block='#b9a487',cast='#cbb596',concrete='#b2b0aa',metal='#7f9fa9',frame='#537179'
export const panel='#cfd4d6',steel='#6d8987',tube='#b4b9b7',pane='#4c626b',dark='#4e5354'

export interface Hole {a:number,b:number,y:number,top:number}
// A window is one frame: a white panel at the foot, fixed glass and a
// narrow light above the rail. Equal panel and glass levels omit the panel.
export interface Light {u:number,w:number,panel:number,glass:number,rail:number,head:number}
export type Row=Omit<Light,'u'|'w'>
export const opening=(l:Light):Hole=>({a:l.u-l.w/2,b:l.u+l.w/2,y:l.panel,top:l.head})
export const lights=(us:number[],w:number,row:Row):Light[]=>us.map(u=>({u,w,...row}))
export const steps=(first:number,pitch:number,n:number)=>Array.from({length:n},(_,i)=>first+pitch*i)

const EPS=1e-4
export const reveal=.15

// One finished wall plane, straight or concentric with the building. u runs
// along the wall and v outwards. The ends are sheared to the bisector of the
// corner, so every projecting course and coping meets its neighbour exactly.
export class Wall {
  left=0
  right=0
  private constructor(readonly s:Section,readonly length:number,readonly r:number,
    readonly detail:boolean,private readonly find:(p:P)=>number){}

  static flat(s:Section,a:P,b:P,detail:boolean){
    const du=b[0]-a[0],dv=b[1]-a[1],w=Math.hypot(du,dv)
    return new Wall(s.turn(a[0],a[1],Math.atan2(dv,du)),w,Infinity,detail,
      p=>((p[0]-a[0])*du+(p[1]-a[1])*dv)/w)
  }
  // Decreasing bearings face the park, increasing bearings face the plaza.
  static bow(s:Section,r:number,from:number,to:number,detail:boolean){
    const side=to<from?1:-1,rad=Math.PI/180
    const [u,v]=polar(r,from)
    return new Wall(s.turn(u,v,(from-90*side)*rad),Math.abs(to-from)*rad*r,r*side,detail,
      p=>(from-bearing(p))*side*rad*r)
  }
  on(p:P){return this.find(p)}
  // Position on the wall of a bearing in degrees.
  bearing(t:number){return this.find([centre[0]+Math.cos(t*Math.PI/180),centre[1]+Math.sin(t*Math.PI/180)])}
  get straight(){return this.r===Infinity}
  // Tangent direction, used to set mitres between consecutive walls.
  heading(u:number){return this.s.grid.angle-(this.straight?0:u/this.r)}
  // slip moves a point along the tangent, so mitres on an arc stay exact.
  private raw(u:number,y:number,v:number,slip=0):XYZ{
    if(this.straight)return this.s.at(u+slip,y,v)
    const a=u/this.r,c=Math.cos(a),k=Math.sin(a)
    return this.s.at((this.r+v)*k+slip*c,y,(this.r+v)*c-this.r-slip*k)
  }
  at(u:number,y:number,v:number):XYZ{
    return this.raw(u,y,v,u<EPS?-this.left*v:u>this.length-EPS?this.right*v:0)
  }
  turn(u:number){
    if(this.straight)return this.s.turn(u,0)
    const a=u/this.r
    return this.s.turn(this.r*Math.sin(a),this.r*Math.cos(a)-this.r,-a)
  }
  // Curves are divided on one shared pitch, so courses, brick and copings
  // use the same chords and no gaps open between them.
  private cuts(a:number,b:number){
    const q=[a]
    if(!this.straight){
      const d=this.detail?1.2:3.6
      for(let k=Math.floor(a/d)+1;k*d<b-.02;k++)if(k*d>a+.02)q.push(k*d)
    }
    q.push(b)
    return q
  }
  sheet(a:number,b:number,y:number,top:number,v:number,c:Tint,m=BUFF_BLOCK,inward=false){
    if(b-a<.002||top-y<.002)return
    const g=this.s.g
    if(this.straight){
      const p=[this.at(b,y,v),this.at(b,top,v),this.at(a,top,v),this.at(a,y,v)] as const
      if(inward)g.quad(p[3],p[2],p[1],p[0],c,m)
      else g.quad(p[0],p[1],p[2],p[3],c,m)
      return
    }
    const finish=m===BUFF_BLOCK?CURVED_BLOCK:m,cut=this.cuts(a,b),sign=inward?-1:1
    const n=(u:number):XYZ=>{
      const p=this.raw(u,0,0),q=this.raw(u,0,1)
      return [sign*(q[0]-p[0]),0,sign*(q[2]-p[2])]
    }
    for(let i=1;i<cut.length;i++){
      const [l,r]=inward?[cut[i],cut[i-1]]:[cut[i-1],cut[i]]
      g.smoothPanel([this.at(r,y,v),this.at(r,top,v),this.at(l,top,v),this.at(l,y,v)],
        [n(r),n(r),n(l),n(l)],c,finish,r,y,l-r,top-y)
    }
  }
  shelf(a:number,b:number,v:number,front:number,y:number,c:Tint,m=0,up=true){
    const g=this.s.g,cut=this.cuts(a,b)
    for(let i=1;i<cut.length;i++){
      const l=cut[i-1],r=cut[i]
      const q=[this.at(l,y,v),this.at(l,y,front),this.at(r,y,front),this.at(r,y,v)] as const
      if(up)g.quad(q[0],q[1],q[2],q[3],c,m,r-l,front-v)
      else g.quad(q[3],q[2],q[1],q[0],c,m,r-l,front-v)
    }
  }
  // A face across the wall, turned towards +u when right is set.
  cheek(u:number,y:number,top:number,v:number,front:number,c:Tint,m:number,right:boolean){
    const q=[this.at(u,y,v),this.at(u,top,v),this.at(u,top,front),this.at(u,y,front)] as const
    if(right)this.s.g.quad(q[0],q[1],q[2],q[3],c,m)
    else this.s.g.quad(q[3],q[2],q[1],q[0],c,m)
  }
  // A long member following the wall. Mitred ends need no end faces.
  bar(a:number,b:number,y:number,top:number,v:number,front:number,c:Tint,m=0,back=false,under=true){
    if(b-a<.004)return
    this.sheet(a,b,y,top,front,c,m)
    this.shelf(a,b,v,front,top,c,m)
    if(under)this.shelf(a,b,v,front,y,shade(c,.8),m,false)
    if(back)this.sheet(a,b,y,top,v,c,m,true)
    if(a>EPS||!this.left)this.cheek(a,y,top,v,front,c,m,false)
    if(b<this.length-EPS||!this.right)this.cheek(b,y,top,v,front,c,m,true)
  }
  // Solid masonry around any set of rectangular openings.
  masonry(a:number,b:number,y:number,top:number,holes:Hole[],c:Tint,v=0,m=BUFF_BLOCK,inward=false){
    const ys=[...new Set([y,top,...holes.flatMap(h=>[h.y,h.top])])].filter(k=>k>=y&&k<=top).sort((p,q)=>p-q)
    for(let i=1;i<ys.length;i++)
      for(const [l,r] of spans(a,b,ys[i-1],ys[i],holes))this.sheet(l,r,ys[i-1],ys[i],v,c,m,inward)
  }
  course(y:number,top:number,front:number,c:Tint,holes:Hole[]=[],m=SANDED,a=0,b=this.length,v=0){
    for(const [l,r] of spans(a,b,y,top,holes)){
      if(this.detail)this.bar(l,r,y,top,v,front,c,m)
      else this.sheet(l,r,y,top,front,c,m)
    }
  }
  line(y:number,h:number,c:Tint,holes:Hole[]=[],v=.004,a=0,b=this.length){
    for(const [l,r] of spans(a,b,y,y+h,holes))this.sheet(l,r,y,y+h,v,c,0)
  }
  // Four reveal faces of an opening through the masonry.
  reveals(h:Hole,back:number,c:Tint,sill=true,front=0,m=BUFF_BLOCK){
    const s=this.turn((h.a+h.b)/2),w=(h.b-h.a)/2,p=s.at,g=s.g,d=front-back
    g.quad(p(-w,h.y,back),p(-w,h.top,back),p(-w,h.top,front),p(-w,h.y,front),c,m,d,h.top-h.y)
    g.quad(p(w,h.y,front),p(w,h.top,front),p(w,h.top,back),p(w,h.y,back),c,m,d,h.top-h.y)
    g.quad(p(-w,h.top,back),p(w,h.top,back),p(w,h.top,front),p(-w,h.top,front),shade(c,.8),m,2*w,d)
    if(sill)s.lid(-w,w,back,front,h.y,c,m)
  }
  window(l:Light,c:Tint,front=0,sill=true){
    const s=this.turn(l.u),w=l.w/2,back=front-reveal
    this.reveals(opening(l),back,c,!this.detail||!sill,front)
    s.face(-w,w,l.glass,l.head,back+.03,pane,GLASS)
    if(l.glass-l.panel>.01)s.face(-w,w,l.panel,l.glass,back+.045,panel,ALUMINUM)
    if(!this.detail){
      s.face(-w,w,l.rail-.04,l.rail+.04,back+.04,frame)
      return
    }
    if(sill)s.box(0,l.panel-.045,front-reveal/2+.025,l.w-.004,.09,reveal+.05,cast,SANDED)
    for(const k of [-1,1])s.box(k*(w-.03),(l.head+l.panel)/2,back+.055,.06,l.head-l.panel,.09,frame,ALUMINUM)
    s.box(0,l.head-.03,back+.055,l.w-.12,.06,.09,frame,ALUMINUM)
    s.box(0,l.rail,back+.055,l.w-.12,.075,.09,frame,ALUMINUM)
    s.box(0,l.glass+.03,back+.055,l.w-.12,.06,.09,frame,ALUMINUM)
    if(l.glass-l.panel>.01)s.box(0,l.panel+.03,back+.055,l.w-.12,.05,.08,panel,ALUMINUM)
  }
  // Pre-finished steel on the parapet, with a black gap beneath its drip.
  coping(y:number,top:number,inside:number,deck:number,c:Tint=metal,out=.08,thick=.37){
    this.bar(0,this.length,y,top,-thick,out,c,ALUMINUM,true)
    this.sheet(0,this.length,inside,y,-thick+.04,taupe,BUFF_BLOCK,true)
    if(!this.detail)return
    this.line(y-.045,.045,'#40372f',[],.012)
    // Coping joints and the counterflashing over the membrane.
    for(let u=3.05;u<this.length-1;u+=3.05){
      const s=this.turn(u)
      s.box(0,top+.003,(out-thick)/2,.03,.012,out+thick+.01,shade(c,.86),ALUMINUM)
      s.face(-.012,.012,y,top,out+.004,shade(c,.8))
    }
    this.sheet(0,this.length,deck,deck+.16,-thick+.036,'#8d8f8b',ALUMINUM,true)
  }
}

export function spans(a:number,b:number,y:number,top:number,holes:Hole[]):[number,number][] {
  const mid=(y+top)/2,out:[number,number][]=[]
  let edge=a
  for(const h of holes.filter(h=>h.y<mid&&h.top>mid&&h.b>a&&h.a<b).sort((p,q)=>p.a-q.a)){
    if(h.a-edge>.002)out.push([edge,h.a])
    edge=Math.max(edge,h.b)
  }
  if(b-edge>.002)out.push([edge,b])
  return out
}

// Shear each pair of neighbouring ends to the bisector of their corner.
export function mitre(walls:Wall[],closed=false){
  for(let i=closed?0:1;i<walls.length;i++){
    const a=walls[(i+walls.length-1)%walls.length],b=walls[i]
    let d=b.heading(0)-a.heading(a.length)
    d=Math.atan2(Math.sin(d),Math.cos(d))
    a.right=b.left=-Math.tan(d/2)
  }
  return walls
}

// Pairs of thin pale courses, every fourth storey module down to the block.
export const stripe={first:3.4,gap:.2,pitch:.732,h:.1}
// Centres of the courses between two levels, the same on walls and piers.
export function bands(lo:number,hi:number){
  const {first,gap,pitch,h}=stripe,out:number[]=[]
  for(let k=Math.floor((first-hi)/pitch)-1;first-pitch*k>lo;k++)
    for(const q of [first-pitch*k,first-pitch*k-gap])if(q+h/2<=hi&&q-h/2>=lo)out.push(q)
  return out
}
export function stripes(w:Wall,lo:number,hi:number,holes:Hole[],v=0,a=0,b=w.length){
  for(const q of bands(lo,hi)){
    if(w.detail){
      w.course(q-stripe.h/2,q+stripe.h/2,v+.022,pale,holes,BUFF_BLOCK,a,b,v)
      w.line(q-stripe.h/2-.022,.022,groove,holes,v+.003,a,b)
    }else w.line(q-stripe.h/2,stripe.h,pale,holes,v+.012,a,b)
  }
}

// Open rail with horizontal tubes between posts.
export function railing(w:Wall,a:number,b:number,y:number,v:number,h=1.07,n=6,c:Tint=tube){
  if(b-a<.1)return
  const count=Math.max(1,Math.round((b-a)/(w.straight?1.5:1.2)))
  let last:[Section,number]|undefined
  for(let i=0;i<=count;i++){
    const u=a+(b-a)*i/count,s=w.turn(u)
    s.box(0,y+h/2,v,.045,h,.045,c,ALUMINUM)
    if(last)for(let k=0;k<=n;k++){
      const q=y+.12+(h-.12)*k/n,r=k===n?.026:.011
      w.s.g.rod(w.at(last[1],q,v),w.at(u,q,v),r,c,k===n?7:4)
    }
    last=[s,u]
  }
}

// A recessed lamp seen from below: a trim ring and one downward lens.
export function downlight(s:Section,u:number,y:number,v:number,r=.09,c:Tint='#fff0d2',n=12){
  s.post(u,y,v,r+.018,.03,'#c9c8c0',n,r+.018,ALUMINUM)
  const p=(k:number,q=r):XYZ=>s.at(u+q*Math.cos(k*2*Math.PI/n),y-.004,v+q*Math.sin(k*2*Math.PI/n))
  for(let k=0;k<n;k++)s.g.tri(p(0,0),p(k),p(k+1),c,LIGHT)
}

export const site=(g:Batch)=>new Section(g,instructionalGrid)
