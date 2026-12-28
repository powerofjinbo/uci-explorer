import {ALUMINUM,STANDING_SEAM,WALL,shade,type XYZ} from './mesh'
import type {Section} from './construction'
import {revolve,spot,sweep,tangent,type Profile} from './reinesArc'
import {coating,eave,grate,guard,hatch,rib,ribLine,ribPlan,ring,roofAt,roofDomes,roofPosts,roofSlope} from './chillerTankPlan'
import {edge,steel} from './chillerTankShell'

export const metal='#e2dcc9',coated='#dcd09c'
const extent=13.64

// One strip of sheet per seam bay, running from eave to eave. Bays near the
// sides are divided again so that their ends follow the round edge.
function covering(s:Section,detail:boolean) {
  const cuts=[-extent]
  for(let i=Math.ceil((-extent-rib.phase)/rib.pitch);ribLine(i)<extent;i++)cuts.push(ribLine(i))
  cuts.push(extent)
  const half=(q:number)=>Math.sqrt(Math.max(0,extent*extent-q*q))
  const point=(q:number,w:number,lift=0):XYZ=>{
    const [u,v]=ribPlan(q,w)
    return s.at(u,roofAt(Math.hypot(u,v))+lift,v)
  }
  const normal=(q:number,w:number):XYZ=>{
    const [u,v]=ribPlan(q,w),r=Math.max(1e-6,Math.hypot(u,v)),k=roofSlope(r),l=Math.hypot(1,k),{c,s:t}=s.grid
    return [k*(u*c-v*t)/r/l,1/l,k*(u*t+v*c)/r/l]
  }
  // Closer stations next to the apex, where the cone bends fastest.
  const n=detail?14:4
  const station=(j:number,w:number)=>{
    const t=2*j/n-1
    return w*Math.sign(t)*Math.abs(t)**1.5
  }
  const sheet=(q0:number,q1:number,a:[number,number],b:[number,number],tint:string)=>{
    const uv=(q:number)=>20+(q-rib.phase)/rib.pitch*.465
    s.g.smoothPanel([point(q0,a[0]),point(q0,b[0]),point(q1,b[1]),point(q1,a[1])],
      [normal(q0,a[0]),normal(q0,b[0]),normal(q1,b[1]),normal(q1,a[1])],tint,STANDING_SEAM,
      uv(q0),90+a[0],uv(q1)-uv(q0),b[0]-a[0])
  }
  for(let i=1;i<cuts.length;i++){
    const from=cuts[i-1],to=cuts[i],side=Math.max(Math.abs(from),Math.abs(to))
    const parts=side>12.7?(detail?8:4):side>11?(detail?4:2):detail?2:1
    for(let k=0;k<parts;k++){
      // Equal turns of the edge, not equal widths.
      const at=(t:number)=>{
        const a=Math.asin(from/extent),b=Math.asin(Math.min(1,to/extent))
        return t===0?from:t===1?to:extent*Math.sin(a+(b-a)*t)
      }
      const q0=at(k/parts),q1=at((k+1)/parts),w0=half(q0),w1=half(q1)
      const coat=q0>coating.from-1e-6&&q1<coating.to+1e-6
      for(let j=0;j<n;j++){
        const a:[number,number]=[station(j,w0),station(j,w1)],b:[number,number]=[station(j+1,w0),station(j+1,w1)]
        const c=coating.along
        if(!coat||b[0]<=c)sheet(q0,q1,a,b,metal)
        else if(a[0]>=c)sheet(q0,q1,a,b,coated)
        else{
          sheet(q0,q1,a,[c,c],metal)
          sheet(q0,q1,[c,c],b,coated)
        }
      }
    }
  }
  if(!detail)return
  // Raised seams, 45 mm high.
  for(const q of cuts.slice(1,-1)){
    const w=half(q)-.12,h=.045,t=.014
    const coat=q>coating.from-.01&&q<coating.to+.01
    for(let j=0;j<n;j++){
      const a=station(j,w),b=station(j+1,w)
      const tint=coat&&a>coating.along-1.5?coated:metal
      s.g.quad(point(q-t,a,h),point(q-t,b,h),point(q+t,b,h),point(q+t,a,h),tint)
      s.g.quad(point(q-t,a),point(q-t,b),point(q-t,b,h),point(q-t,a,h),shade(tint,.9))
      s.g.quad(point(q+t,a,h),point(q+t,b,h),point(q+t,b),point(q+t,a),shade(tint,.9))
    }
    s.g.quad(point(q-t,w),point(q+t,w),point(q+t,w,h),point(q-t,w,h),shade(metal,.9))
    s.g.quad(point(q+t,-w),point(q-t,-w),point(q-t,-w,h),point(q+t,-w,h),shade(metal,.9))
  }
}

function dome(s:Section,{u,v,r,skirt,h}:typeof roofDomes[number],detail:boolean) {
  const c=s.turn(u,v),base=roofAt(Math.hypot(u,v)),n=detail?6:2
  const cap:Profile[]=Array.from({length:n+1},(_,i)=>{
    const t=Math.PI/2*i/n
    return [Math.max(.004,r*Math.cos(t)),base+.13+(h-.13)*Math.sin(t)]
  })
  const step=ring/(detail?28:10)
  sweep(c,[[skirt,base-.07],[skirt,base+.07],[r-.05,base+.1]],0,ring,'#d9d4c5',ALUMINUM,step)
  revolve(c,[r-.05,base+.08],[r-.05,base+.13],0,ring,edge,WALL,step)
  revolve(c,[r-.05,base+.13],[r,base+.13],0,ring,edge,WALL,step)
  sweep(c,cap,0,ring,'#e4e0d3',ALUMINUM,step)
}

type Post=[u:number,v:number]
export function handrail(s:Section,path:Post[],base:(p:Post)=>number,heights:number[],post:(i:number)=>boolean,sides=5) {
  const top=Math.max(...heights)
  path.forEach((p,i)=>{
    const y=base(p)
    if(post(i))s.pipe([p[0],y,p[1]],[p[0],y+top,p[1]],.024,steel,sides)
    if(i===0)return
    const q=path[i-1],z=base(q)
    for(const h of heights)s.pipe([q[0],z+h,q[1]],[p[0],y+h,p[1]],h===top?.024:.019,steel,sides)
  })
}

const polar=(r:number,a:number):Post=>[r*Math.cos(a),r*Math.sin(a)]
function rails(s:Section,detail:boolean) {
  const {r,from,to,bays,height,mid,edge:out}=guard
  const base=([u,v]:Post)=>roofAt(Math.hypot(u,v))
  const split=detail?3:2,n=bays*split
  const path=Array.from({length:n+1},(_,i)=>polar(r,from+(to-from)*i/n))
  if(!detail){
    handrail(s,path,base,[height],i=>i%split===0,3)
    return
  }
  handrail(s,path,base,[height,mid],i=>i%split===0)
  // Two arms lead from the ring to the roof edge on either side of the ladder.
  for(const a of [from,to])
    handrail(s,[polar(r,a),polar((r+out)/2,a),polar(out,a)],base,[height,mid],i=>i>0)
  const gate=grate.half/out+.012,side=(a:number,b:number)=>[0,.5,1].map(t=>polar(out,a+(b-a)*t))
  handrail(s,side(to-ring,grate.az-gate),base,[height,mid],i=>i>0)
  handrail(s,side(grate.az+gate,from),base,[height,mid],i=>i<2)
}

export function tankRoof(s:Section,detail:boolean) {
  covering(s,detail)
  revolve(s,[eave.r,eave.y],[extent-.09,roofAt(extent-.09)+.014],0,ring,shade(metal,1.03),ALUMINUM,ring/(detail?140:70))
  for(const d of roofDomes)dome(s,d,detail)
  rails(s,detail)
  const t=tangent(s,hatch.az),y=roofAt(hatch.r)-.06
  t.box(0,(y+hatch.top-.06)/2,hatch.r,hatch.w-.1,hatch.top-.06-y,hatch.d-.1,'#d8d5cb',ALUMINUM)
  t.box(0,hatch.top-.03,hatch.r,hatch.w,.06,hatch.d,'#efede6',ALUMINUM)
  const g=tangent(s,grate.az),{half,inner,outer,y:deck}=grate
  if(!detail){
    g.box(0,deck-.03,(inner+outer)/2,2*half,.05,outer-inner,'#a3a7a5',ALUMINUM)
    return
  }
  for(const x of [-.5,.5])t.box(x,hatch.top-.045,hatch.r+hatch.d/2+.012,.09,.07,.03,steel)
  // Open bar grating on four bearers, 8 cm clear of the seams.
  for(const x of [-half,half])g.block(x-.025,x+.025,deck-.06,deck,inner,outer,steel,ALUMINUM)
  for(let i=0;i<4;i++){
    const v=inner+.05+(outer-inner-.1)*i/3
    g.block(-half+.025,half-.025,deck-.075,deck-.03,v-.025,v+.025,steel,ALUMINUM)
    for(const x of [-half,half])g.box(x,(roofAt(v)+deck-.06)/2,v,.06,Math.max(.02,deck-.06-roofAt(v)),.06,edge)
  }
  const bars=24
  for(let i=1;i<bars;i++){
    const x=-half+2*half*i/bars
    g.block(x-.006,x+.006,deck-.03,deck,inner,outer,steel)
  }
  for(const [u,v] of roofPosts){
    const h=roofAt(Math.hypot(u,v))
    s.post(u,h-.02,v,.1,.07,edge,8)
    s.post(u,h+.05,v,.055,.1,steel,7,.045)
  }
}

export const roofPoint=(s:Section,r:number,a:number)=>spot(s,r,a,roofAt(r))
