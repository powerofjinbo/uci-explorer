import type {Section} from './construction'
import {ALUMINUM,GLASS,PLINTH_BLOCK,SANDED,shade,type Tint,type XYZ} from './mesh'
import type {ArtTechnologyHole} from './artTechnologyPlan'

type Hole=ArtTechnologyHole
export const cream='#e7cf9e',block='#c5b28f',ochre='#b97f48',seam='#a8905f'
export const trim='#7f88b6',steel='#8299b0',steelDark='#566b88',sash='#3d84a3',doorBlue='#1a5080'
export const membrane='#61484a',plaster='#d9d3c5',concrete='#b9b1a2'

// One flat elevation. Extents along the wall are given in the coordinates of
// the building (u for north and south, v for east and west), offsets are
// positive outside the plane.
export class ArtTechnologySide {
  readonly t:Section
  readonly k:number
  constructor(readonly s:Section,readonly kind:'S'|'N'|'W'|'E',readonly plane:number,readonly detail:boolean){
    this.t=kind==='S'?s.turn(0,plane):kind==='N'?s.turn(0,plane,Math.PI):s.turn(plane,0,kind==='W'?Math.PI/2:-Math.PI/2)
    this.k=kind==='S'||kind==='W'?1:-1
  }
  span(a:number,b:number):[number,number]{return this.k>0?[a,b]:[-b,-a]}
  sheet(a:number,b:number,lo:number,hi:number,off:number,c:Tint,m=SANDED){
    if(b-a<.002||hi-lo<.002)return
    // Even tone: a wall split round its openings must not show the pieces.
    const [l,r]=this.span(a,b),p=this.t.at
    this.s.g.quad(p(r,lo,off),p(r,hi,off),p(l,hi,off),p(l,lo,off),c,m)
  }
  // A sheet with rectangular openings cut out of it.
  wall(a:number,b:number,lo:number,hi:number,holes:Hole[],c:Tint,m=SANDED,off=0){
    const near=holes.filter(h=>h.b>a&&h.a<b&&h.hi>lo&&h.lo<hi)
    const cuts=[...new Set([a,b,...near.flatMap(h=>[h.a,h.b]).filter(x=>x>a&&x<b)])].sort((p,q)=>p-q)
    let from=a,last:string|undefined,bands:[number,number][]=[]
    const flush=(to:number)=>{for(const [l,h] of bands)this.sheet(from,to,l,h,off,c,m)}
    for(let i=1;i<cuts.length;i++){
      const x=(cuts[i]+cuts[i-1])/2,next:[number,number][]=[]
      let y=lo
      for(const h of near.filter(h=>h.a<x&&h.b>x).sort((p,q)=>p.lo-q.lo)){
        if(h.lo>y)next.push([y,h.lo])
        y=Math.max(y,h.hi)
      }
      if(y<hi)next.push([y,hi])
      const key=next.join(';')
      if(last!==undefined&&key!==last){
        flush(cuts[i-1])
        from=cuts[i-1]
      }
      last=key
      bands=next
    }
    flush(b)
  }
  // Return across the wall at x, looking towards +axis when side is 1.
  cheek(x:number,back:number,front:number,lo:number,hi:number,side:number,c:Tint,m=SANDED){
    if(front-back<.002||hi-lo<.002)return
    const p=this.t.at,u=x*this.k,q=[p(u,lo,back),p(u,hi,back),p(u,hi,front),p(u,lo,front)]
    if(side*this.k>0)this.s.g.quad(q[0],q[1],q[2],q[3],c,m)
    else this.s.g.quad(q[3],q[2],q[1],q[0],c,m)
  }
  shelf(a:number,b:number,back:number,front:number,y:number,c:Tint,m=SANDED,up=true){
    if(b-a<.002||front-back<.002)return
    const [l,r]=this.span(a,b)
    if(up){this.t.lid(l,r,back,front,y,c,m);return}
    const p=this.t.at
    this.s.g.quad(p(r,y,back),p(r,y,front),p(l,y,front),p(l,y,back),c,m,r-l,front-back)
  }
  // The four sides of an opening, from its back plane to the wall face.
  reveal(h:Hole,back:number,front:number,c:Tint,m=SANDED,sill=true){
    this.cheek(h.a,back,front,h.lo,h.hi,1,c,m)
    this.cheek(h.b,back,front,h.lo,h.hi,-1,c,m)
    this.shelf(h.a,h.b,back,front,h.hi,c,m,false)
    if(sill)this.shelf(h.a,h.b,back,front,h.lo,c,m)
  }
  bar(a:number,b:number,lo:number,hi:number,back:number,front:number,c:Tint,m=ALUMINUM,ends=true){
    this.sheet(a,b,lo,hi,front,c,m)
    this.shelf(a,b,back,front,hi,c,m)
    this.shelf(a,b,back,front,lo,shade(c,.85),m,false)
    if(ends){
      this.cheek(a,back,front,lo,hi,-1,c,m)
      this.cheek(b,back,front,lo,hi,1,c,m)
    }
  }
  box(x:number,y:number,off:number,w:number,h:number,d:number,c:Tint,m=0){
    this.t.box(x*this.k,y,off,w,h,d,c,m)
  }
  at(x:number,y:number,off:number){return this.t.at(x*this.k,y,off)}
  rod(a:XYZ,b:XYZ,r:number,c:Tint,sides=6){this.s.g.rod(this.at(...a),this.at(...b),r,c,sides)}
  // Block courses and the ochre bands that run through them.
  courses(a:number,b:number,lo:number,hi:number,holes:Hole[],bands:number[],height:number,off=0){
    this.wall(a,b,lo,hi,holes,block,PLINTH_BLOCK,off)
    for(const y of bands)if(y>lo&&y+height<=hi+.001)this.wall(a,b,y,y+height,holes,ochre,PLINTH_BLOCK,off+.007)
  }
  // Clear glass goes to the film; the distant mesh keeps an opaque pane.
  pane(film:Section|undefined,a:number,b:number,lo:number,hi:number,off:number){
    if(film)new ArtTechnologySide(film,this.kind,this.plane,true).sheet(a,b,lo,hi,off,'#8fb0b4',GLASS)
    else this.sheet(a,b,lo,hi,off,'#3f6a80',GLASS)
  }
}

// A straight member of rectangular section between two points (u,y,v), the
// given line being the middle of its upper face.
export function artTechnologyBeam(s:Section,p:XYZ,q:XYZ,w:number,h:number,c:Tint,m=ALUMINUM){
  const d=Math.hypot(q[0]-p[0],q[2]-p[2]),r:[number,number]=d>1e-6?[-(q[2]-p[2])/d*w/2,(q[0]-p[0])/d*w/2]:[0,w/2]
  const at=(x:XYZ,k:number,y:number)=>s.at(x[0]+k*r[0],x[1]-y,x[2]+k*r[1])
  const [a,b,e,f]=[at(p,-1,0),at(p,1,0),at(q,1,0),at(q,-1,0)],[i,j,k,l]=[at(p,-1,h),at(p,1,h),at(q,1,h),at(q,-1,h)]
  s.g.quad(a,b,e,f,c,m)
  s.g.quad(l,k,j,i,shade(c,.85),m)
  s.g.quad(j,k,e,b,c,m)
  s.g.quad(l,i,a,f,c,m)
  s.g.quad(i,j,b,a,c,m)
  s.g.quad(k,l,f,e,c,m)
}

// Steel sheet with real round holes, seen from both sides. o is the lower
// corner, U and V span the sheet.
export function artTechnologyMesh(s:Section,o:XYZ,U:XYZ,V:XYZ,pitch:number,c:Tint){
  const size=(q:XYZ)=>Math.hypot(...q),nu=Math.max(1,Math.round(size(U)/pitch)),nv=Math.max(1,Math.round(size(V)/pitch))
  const at=(x:number,y:number)=>s.at(o[0]+U[0]*x/nu+V[0]*y/nv,o[1]+U[1]*x/nu+V[1]*y/nv,o[2]+U[2]*x/nu+V[2]*y/nv)
  const both=(a:XYZ,b:XYZ,d:XYZ)=>{s.g.tri(a,b,d,c,ALUMINUM);s.g.tri(d,b,a,c,ALUMINUM)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const rim=Array.from({length:8},(_,k)=>at(i+.5+.29*Math.cos((k+1)*Math.PI/4),j+.5+.29*Math.sin((k+1)*Math.PI/4)))
    const corner=[at(i+1,j+1),at(i,j+1),at(i,j),at(i+1,j)]
    for(let k=0;k<4;k++){
      const p=corner[k],q=corner[(k+1)%4],a=rim[2*k],b=rim[2*k+1],d=rim[(2*k+2)%8]
      both(p,q,b)
      both(p,b,a)
      both(q,d,b)
    }
  }
}
