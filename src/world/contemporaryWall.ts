import type {Section} from './construction'
import {ALUMINUM,BOND,SANDED,shade,type Tint,type XYZ} from './mesh'
import type {P} from './contemporaryPlan'

// Daylight colours, from the two daytime views of the brick in open
// shade and in sun. The dusk views are only used to read openings.
export const brick='#b4694b',cream='#ddd2c0',plaster='#d5cab7',concrete='#c4beb2'
export const silver='#c3c5c4',steel='#8f959a',blade='#9299a1',red='#9c272b',black='#24262a'
export const pale='#c8ddd8',ink='#343b4c',sight='#6e8f9e',blind='#dde3de',frame='#6f7c79',white='#e4e3dd'

// One elevation, with its horizontal axis kept in building coordinates.
// Entry faces -u, walk faces -v, south faces +u and garden faces +v.
export type Side='entry'|'walk'|'south'|'garden'
export class Elevation{
  readonly s:Section
  private readonly sign:number
  constructor(base:Section,side:Side,plane:number){
    const q=Math.PI/2
    this.s=side==='entry'?base.turn(plane,0,q):side==='walk'?base.turn(0,plane,2*q):
      side==='south'?base.turn(plane,0,-q):base.turn(0,plane)
    this.sign=side==='entry'||side==='garden'?1:-1
  }
  x(q:number){return this.sign*q}
  span(a:number,b:number):[number,number]{return this.sign>0?[a,b]:[-b,-a]}
  at(q:number,y:number,d:number):XYZ{return this.s.at(this.sign*q,y,d)}
  face(a:number,b:number,y:number,top:number,c:Tint,m=0,d=0,n=1,rows=1){
    if(b-a<.004||top-y<.004)return
    this.s.face(...this.span(a,b),y,top,d,c,m,n,rows)
  }
  block(a:number,b:number,y:number,top:number,d:number,front:number,c:Tint,m=0){
    this.s.block(...this.span(a,b),y,top,d,front,c,m)
  }
}

export type Hole={a:number,b:number,y:number,top:number}
// Rectangular openings are left out of the wall sheet itself.
export function pierce(e:Elevation,a:number,b:number,y:number,top:number,holes:Hole[],c:Tint=brick,m=BOND,d=0){
  const cuts=[...new Set([a,b,...holes.flatMap(h=>[h.a,h.b])])].filter(q=>q>=a&&q<=b).sort((p,q)=>p-q)
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i]
    let q=y
    for(const h of holes.filter(h=>h.a<=l+.001&&h.b>=r-.001).sort((p,q)=>p.y-q.y)){
      e.face(l,r,q,h.y,c,m,d)
      q=Math.max(q,h.top)
    }
    e.face(l,r,q,top,c,m,d)
  }
}
// The four returns of an opening, from the wall face to its glass.
export function reveal(e:Elevation,h:Hole,front:number,back:number,c:Tint=brick,m=BOND,sill=true){
  const [l,r]=e.span(h.a,h.b),{y,top}=h,p=e.s.at,g=e.s.g
  g.quad(p(l,y,back),p(l,top,back),p(l,top,front),p(l,y,front),c,m)
  g.quad(p(r,y,front),p(r,top,front),p(r,top,back),p(r,y,back),c,m)
  g.quad(p(l,top,back),p(r,top,back),p(r,top,front),p(l,top,front),shade(c,.76),m)
  if(sill)e.s.lid(l,r,back,front,y,c,m)
}
export function border(e:Elevation,h:Hole,d:number,c:Tint=silver,w=.06,deep=.1){
  const {a,b,y,top}=h
  for(const q of [a+w/2,b-w/2])e.block(q-w/2,q+w/2,y,top,d-deep/2,d+deep/2,c,ALUMINUM)
  for(const q of [y+w/2,top-w/2])e.block(a+w,b-w,q-w/2,q+w/2,d-deep/2,d+deep/2,c,ALUMINUM)
}

// A horizontal sheet seen from below.
export function under(s:Section,u:number,end:number,v:number,d:number,y:number,c:Tint,m=0){
  const p=s.at
  s.g.quad(p(u,y,v),p(end,y,v),p(end,y,d),p(u,y,d),c,m)
}

// Galvanised guards: flat posts, a round top rail and five slim bars.
export function guard(s:Section,a:P,b:P,y:number,detail:boolean,end=y,height=1.07,first=true){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(w/1.45))
  const at=(t:number,h:number):XYZ=>[a[0]+(b[0]-a[0])*t,y+(end-y)*t+h,a[1]+(b[1]-a[1])*t]
  for(let i=first?0:1;i<=n;i++){
    const [u,h,v]=at(i/n,0)
    s.box(u,h+height/2,v,.045,height,.045,steel,ALUMINUM)
  }
  s.pipe(at(0,height),at(1,height),.026,steel,detail?8:4)
  const bars=detail?[.17,.34,.51,.68,.85]:[.3,.7]
  for(const h of bars)s.pipe(at(0,h),at(1,h),detail?.0095:.02,steel,4)
}

export type Run={axis:'u'|'v',from:number,to:number,lo:number,hi:number,a:number,b:number}
// Concrete steps rise from `from` to `to`. Garden steps are solid down
// to their footing. The others carry a thin sloping slab underneath.
export function steps(s:Section,r:Run,foot?:number,c:Tint=concrete){
  const {axis,from,to,lo,hi,a,b}=r
  const n=Math.max(1,Math.round((hi-lo)/.168)),dy=(hi-lo)/n,dx=(to-from)/n
  for(let k=0;k<n;k++){
    const l=from+dx*k,h=l+dx,y=lo+dy*(k+1),low=foot??y-dy-.14
    const [p,q]=l<h?[l,h]:[h,l]
    if(axis==='u')s.block(p,q,low,y,a,b,c,SANDED)
    else s.block(a,b,low,y,p,q,c,SANDED)
  }
  if(foot!==undefined)return
  // Steel stringers close the saw-tooth edges on both sides.
  const p=s.at,g=s.g,at=(x:number,y:number,z:number):XYZ=>axis==='u'?p(x,y,z):p(z,y,x)
  for(const z of [a,b]){
    const m=[at(from,lo-.2,z),at(from,lo+.2,z),at(to,hi+.06,z),at(to,hi-.34,z)] as const
    g.quad(m[0],m[1],m[2],m[3],steel,ALUMINUM)
    g.quad(m[3],m[2],m[1],m[0],steel,ALUMINUM)
  }
}
