import {ALUMINUM,CONCRETE,WALL,shade,type Tint,type XYZ} from './mesh'
import type {Section} from './construction'
import {mainRadius,mains,shelter,type Main} from './chillerTankPlan'
import {fill,steel} from './chillerTankShell'

const jacket='#dcdcd6'
type Station={p:XYZ,t:XYZ}

// Centripetal interpolation keeps the elbows round and the straights straight.
export function centreline(path:Main,spacing:number):Station[] {
  const q=path.map(([u,v,crown]):XYZ=>[u,crown-mainRadius,v])
  const lerp=(a:XYZ,b:XYZ,t:number):XYZ=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
  const gap=(a:XYZ,b:XYZ)=>Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))
  const points:XYZ[]=[]
  for(let i=1;i<q.length;i++){
    const b=q[i-1],c=q[i],a=q[i-2]??lerp(c,b,2),d=q[i+1]??lerp(b,c,2)
    const t1=gap(a,b),t2=t1+gap(b,c),t3=t2+gap(c,d),n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[2]-b[2])/spacing))
    for(let k=i>1?1:0;k<=n;k++){
      const t=t1+(t2-t1)*k/n
      const x=lerp(a,b,t/t1),y=lerp(b,c,(t-t1)/(t2-t1)),z=lerp(c,d,(t-t2)/(t3-t2))
      points.push(lerp(lerp(x,y,t/t2),lerp(y,z,(t-t1)/(t3-t1)),(t-t1)/(t2-t1)))
    }
  }
  return points.map((p,i)=>{
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
    const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    return {p,t:[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l]}
  })
}

// The mains never stand upright, so the horizontal normal is well defined.
function radius({t}:Station,turn:number):XYZ {
  const a=2*Math.PI*turn,l=Math.hypot(t[0],t[2])
  const side:XYZ=[-t[2]/l,0,t[0]/l]
  const up:XYZ=[-t[1]*t[0]/l,l,-t[1]*t[2]/l]
  return [0,1,2].map(i=>Math.cos(a)*side[i]+Math.sin(a)*up[i]) as XYZ
}

export function hose(s:Section,line:Station[],r:number,sides:number,tint:Tint) {
  const {c,s:q}=s.grid
  const spoke=(o:Station,k:number)=>radius(o,k/sides)
  const place=(o:Station,n:XYZ)=>s.at(o.p[0]+r*n[0],o.p[1]+r*n[1],o.p[2]+r*n[2])
  const world=(n:XYZ):XYZ=>[n[0]*c-n[2]*q,n[1],n[0]*q+n[2]*c]
  let run=0
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],l=Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1],b.p[2]-a.p[2])
    for(let k=0;k<sides;k++){
      const n=[spoke(a,k),spoke(b,k),spoke(b,k+1),spoke(a,k+1)]
      s.g.smoothPanel([place(a,n[0]),place(b,n[1]),place(b,n[2]),place(a,n[3])],
        [world(n[0]),world(n[1]),world(n[2]),world(n[3])],tint,ALUMINUM,2*Math.PI*r*k/sides,run+1,2*Math.PI*r/sides,l)
    }
    run+=l
  }
}

function disc(s:Section,o:Station,r:number,ahead:number,sides:number,tint:Tint) {
  const [x,y,z]=[0,1,2].map(i=>o.p[i]+o.t[i]*ahead),middle=s.at(x,y,z)
  const at=(k:number)=>{
    const n=radius(o,k/sides)
    return s.at(x+r*n[0],y+r*n[1],z+r*n[2])
  }
  for(let k=0;k<sides;k++){
    if(ahead>0)s.g.tri(middle,at(k+1),at(k),tint)
    else s.g.tri(middle,at(k),at(k+1),tint)
  }
}

// Grade below the mains, from ground returns in two metre cells.
const grades:[number,number][]=[[8,-3.62],[11,-3.15],[13,-2.92],[15,-2.52],[17,-2.23],[19,-2.05],[21,-1.8],[23,-1.6]]
function gradeAt(v:number) {
  const i=Math.max(1,grades.findIndex(g=>g[0]>=v)),j=v>23?grades.length-1:i
  const [a,y]=grades[j-1],[b,z]=grades[j]
  return y+(z-y)*Math.min(1,Math.max(0,(v-a)/(b-a)))
}

function supports(s:Section,line:Station[],detail:boolean) {
  let last=-.9,run=0
  line.forEach((o,i)=>{
    if(i)run+=Math.hypot(o.p[0]-line[i-1].p[0],o.p[2]-line[i-1].p[2])
    if(run-last<3.05||run>17.4)return
    last=run
    // The portal carries both mains at the first station of the long run.
    if(Math.abs(o.p[2]-10.4)<.9)return
    const f=s.turn(o.p[0],o.p[2],Math.atan2(o.t[2],o.t[0])),under=o.p[1]-mainRadius,soil=gradeAt(o.p[2])
    f.box(0,(soil-.7+under-.2)/2,0,.3,under-.2-soil+.7,.62,fill,CONCRETE)
    if(!detail)return
    f.box(0,under-.17,0,.24,.06,.78,steel,ALUMINUM)
    for(const z of [-.34,.34])f.box(0,under-.02,z,.2,.3,.03,steel,ALUMINUM)
  })
}

function canopy(s:Section,detail:boolean) {
  const {u,v,turn,w,d,floor}=shelter,f=s.turn(u,v,turn),c=Math.cos(turn),q=Math.sin(turn)
  // Fitted to 34 returns with 4 cm scatter; it falls gently away from the wall.
  const y=(x:number,z:number)=>.033*(u+x*c-z*q)-.082*(v+x*q+z*c)-.871
  const tint='#dfe1dc',n=7,a=w/2
  const strip=(z0:number,z1:number,h0:number,h1:number)=>f.g.quad(
    f.at(-a,y(-a,z0)+h0,z0),f.at(-a,y(-a,z1)+h1,z1),f.at(a,y(a,z1)+h1,z1),f.at(a,y(a,z0)+h0,z0),tint,ALUMINUM)
  if(detail)for(let i=0;i<n;i++){
    const p=d/n,o=-d/2+i*p
    strip(o,o+p*.42,-.045,-.045)
    strip(o+p*.42,o+p*.56,-.045,0)
    strip(o+p*.56,o+p*.86,0,0)
    strip(o+p*.86,o+p,0,-.045)
  }else strip(-d/2,d/2,-.01,-.01)
  f.g.quad(f.at(-a,y(-a,-d/2)-.05,-d/2),f.at(a,y(a,-d/2)-.05,-d/2),f.at(a,y(a,d/2)-.05,d/2),f.at(-a,y(-a,d/2)-.05,d/2),shade(tint,.7),WALL)
  // Edge trims close the ends of the corrugation.
  const b=d/2,corners=(t:number):[number,number][]=>[[t-a,b-t],[a-t,b-t],[a-t,t-b],[t-a,t-b]]
  const rim=corners(0),inside=corners(.008)
  const lip=([x0,z0]:[number,number],[x1,z1]:[number,number])=>f.g.quad(f.at(x0,y(x0,z0)-.06,z0),f.at(x1,y(x1,z1)-.06,z1),
    f.at(x1,y(x1,z1)+.006,z1),f.at(x0,y(x0,z0)+.006,z0),shade(tint,.94),ALUMINUM)
  rim.forEach((p,i)=>{
    lip(p,rim[(i+1)%4])
    if(detail)lip(inside[(i+1)%4],inside[i])
  })
  for(const x of [-a+.08,a-.08])for(const z of [-d/2+.08,d/2-.08]){
    const top=y(x,z)-.17
    f.box(x,(floor-.6+top)/2,z,.075,top-floor+.6,.075,steel,ALUMINUM)
  }
  if(!detail)return
  for(const x of [-a+.08,a-.08])f.pipe([x,y(x,-d/2)-.11,-d/2],[x,y(x,d/2)-.11,d/2],.055,steel,4)
  for(const z of [-d/2+.08,d/2-.08])f.pipe([-a,y(-a,z)-.11,z],[a,y(a,z)-.11,z],.055,steel,4)
}

export function tankPipes(s:Section,detail:boolean) {
  const sides=detail?18:8
  for(const path of mains){
    const line=centreline(path,detail?.3:1.4)
    hose(s,line,mainRadius,sides,jacket)
    const end=line[line.length-1]
    // The run is handed over to the plant yard at a flanged end.
    disc(s,end,mainRadius+(detail?.05:0),.03,sides,steel)
    supports(s,centreline(path,.3),detail)
    if(!detail)continue
    const ringAt=({p,t}:Station,a:number,b:number,r:number,tint:Tint)=>hose(s,
      [a,b].map(d=>({p:[p[0]+d*t[0],p[1]+d*t[1],p[2]+d*t[2]] as XYZ,t})),r,sides,tint)
    ringAt(end,-.06,.03,mainRadius+.05,steel)
    disc(s,end,mainRadius+.05,-.06,sides,steel)
    // Bands over the laps in the metal jacket.
    for(let i=3;i<line.length-2;i+=2)ringAt(line[i],-.02,.02,mainRadius+.009,'#b9bbb7')
  }
  const under=-1.36-2*mainRadius
  s.block(13.75,16.8,under-.16,under,10.32,10.48,steel,ALUMINUM)
  for(const u of [13.85,16.7])s.box(u,(under-4.1)/2,10.4,.13,under+4.1,.13,steel,ALUMINUM)
  // Goal-post hoop above the crowns, visible in both aerials.
  if(detail){
    s.block(13.85,16.7,-1.28,-1.18,10.35,10.45,'#e4e5e1',ALUMINUM)
    for(const u of [13.85,16.7])s.box(u,(under-1.18)/2,10.4,.1,-1.18-under,.1,'#e4e5e1',ALUMINUM)  }
  canopy(s,detail)
}
