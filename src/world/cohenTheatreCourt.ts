import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,MULCH,SANDED,shade,type Batch} from './mesh'
import {cohenTheatreGrid,metric,outlineAt,plan} from './surveySites'
import type {P} from './cohenTheatrePlan'
import {guard} from './cohenTheatreGallery'
import {barHeight,bars,curb,planter,railing,slabs,type Bar,type Kind,type Slab} from './cohenTheatreSite'

const paving='#cdc3b1',soil='#62483a',painted='#a42a2e',cast='#b3b2aa'
const tint:Record<Kind,string>={walk:paving,bed:soil,court:'#94695c'}
const finish:Record<Kind,number>={walk:SANDED,bed:MULCH,court:EXPOSED}

function lay(s:Section,p:Slab){
  const at=p.path.map(([u,v])=>s.at(u,p.level(u,v),v)),c=tint[p.kind],m=finish[p.kind]
  for(const [i,j,k] of ShapeUtils.triangulateShape(p.path.map(([u,v])=>new Vector2(u,v)),[]))
    s.g.tri(at[k],at[j],at[i],c,m)
  // Cast edges double as risers wherever the next slab is lower.
  s.edges(p.path,(t,_i,w)=>{
    const [u,v]=metric(s.grid,t.grid.x,t.grid.z),[q,r]=metric(s.grid,...plan(t.grid,w,0))
    const a=p.level(u,v),b=p.level(q,r)
    s.g.quad(t.at(w,b-p.skirt,0),t.at(w,b,0),t.at(0,a,0),t.at(0,a-p.skirt,0),
      shade(p.kind==='bed'?soil:cast,.9),EXPOSED)
  })
}

// Painted concrete bars are cast in lengths of about 1.25 m.
function redBar(s:Section,{a,b,v,d,foot,lamp}:Bar){
  const top=foot+barHeight,n=Math.max(2,Math.round((b-a)/1.25)),w=(b-a)/n
  for(let i=0;i<n;i++)
    s.block(a+w*i+(i?.004:0),a+w*(i+1)-(i<n-1?.004:0),foot-.22,top,v,d,shade(painted,i%2?.97:1))
  s.block(a+.01,b-.01,foot-.2,top-.012,v+.012,d-.012,shade(painted,.5))
  if(!lamp)return
  const t=s.turn(a,(v+d)/2,Math.PI/2),y=top-.2
  const ring=(r:number,z:number,c:string,m:number,n=20)=>{
    for(let i=0;i<n;i++){
      const p=(j:number)=>t.at(r*Math.cos(j*2*Math.PI/n),y+r*Math.sin(j*2*Math.PI/n),z)
      s.g.tri(t.at(0,y,z),p(i),p(i+1),c,m)
    }
  }
  ring(.088,.006,'#4a4644',ALUMINUM)
  ring(.066,.012,'#e9e3d2',LIGHT)
}

function lowWall(s:Section,path:P[],w:number,foot:number,top:number){
  for(let i=1;i<path.length;i++){
    const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    const t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
    t.block(i>1?-w/2:0,l+(i<path.length-1?w/2:0),foot,top,-w/2,w/2,cast,EXPOSED)
  }
}

export function cohenTheatrePlanter(s:Section){
  const {path,top,soil:level,foot,w}=planter,n=path.length
  // Offset every side inwards by the wall thickness and intersect.
  const inset=path.map((q,i):P=>{
    const [a,b]=[path[(i+n-1)%n],path[(i+1)%n]]
    const l=Math.hypot(q[0]-a[0],q[1]-a[1]),m=Math.hypot(b[0]-q[0],b[1]-q[1])
    const e=[(q[0]-a[0])/l,(q[1]-a[1])/l],f=[(b[0]-q[0])/m,(b[1]-q[1])/m]
    const k=w/(e[0]*f[1]-e[1]*f[0])
    // Near-straight joints use the common normal of the two sides.
    return Math.abs(k)>1?[q[0]-e[1]*w,q[1]+e[0]*w]:[q[0]+k*(f[0]-e[0]),q[1]+k*(f[1]-e[1])]
  })
  s.g.cap(outlineAt(s.grid,inset),[],level,soil,MULCH)
  for(let i=0;i<n;i++){
    const j=(i+1)%n,g=s.g,p=(q:P,y:number)=>s.at(q[0],y,q[1])
    // Outer face, coping and the exposed inner lip of each side.
    g.quad(p(path[i],foot),p(path[i],top),p(path[j],top),p(path[j],foot),cast,EXPOSED)
    g.quad(p(path[i],top),p(inset[i],top),p(inset[j],top),p(path[j],top),shade(cast,1.06),EXPOSED)
    g.quad(p(inset[j],level-.02),p(inset[j],top),p(inset[i],top),p(inset[i],level-.02),shade(cast,.85),EXPOSED)
  }
}

export function cohenTheatreCourt(g:Batch,annex=true){
  const s=new Section(g,cohenTheatreGrid)
  for(const p of slabs)lay(s,p)
  for(const p of bars)redBar(s,p)
  lowWall(s,curb.path,curb.w,-4.6,curb.top)
  guard(s,railing.from,railing.to,curb.top,railing.top,railing.pitch,true)
  if(annex)cohenTheatrePlanter(s)
}
