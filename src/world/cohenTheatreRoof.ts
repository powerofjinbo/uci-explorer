import {Vector3} from 'three'
import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,shade,type Tint,type XYZ} from './mesh'
import {deck,east,north,plantDeck,porch,rimWidth,south,studioRoof,theatreRoof,west,wing} from './cohenTheatrePlan'

const rust='#94604f',gravel='#b5afa3',buff='#c2b69f'
const white='#dcd6c9',grey='#a5a6a2',sleeper='#77736b'

function sheet(s:Section,a:number,v:number,b:number,d:number,n:number,m:number,
    height:(u:number,v:number)=>number,c:string){
  const p=(u:number,z:number)=>s.at(u,height(u,z),z)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n,q=v+(d-v)*j/m,t=v+(d-v)*(j+1)/m
    s.g.quad(p(l,q),p(l,t),p(r,t),p(r,q),c,MEMBRANE)
    s.g.mapUV(l,q,l,t,r,t,r,q)
  }
}

// Round each interior corner of a duct run with a short swept bend.
export function sweep(path:XYZ[],radius:number,n:number):XYZ[]{
  const mix=(a:XYZ,b:XYZ,t:number)=>a.map((x,i)=>x+(b[i]-x)*t) as XYZ
  const out:XYZ[]=[path[0]]
  for(let i=1;i<path.length-1;i++){
    const [a,p,b]=[path[i-1],path[i],path[i+1]]
    const f=(q:XYZ)=>Math.min(.48,radius/Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]))
    const l=mix(p,a,f(a)),r=mix(p,b,f(b))
    for(let k=0;k<=n;k++)out.push(mix(mix(l,p,k/n),mix(p,r,k/n),k/n))
  }
  out.push(path[path.length-1])
  return out
}
// A closed round duct. Neighbouring lengths share the ring on the plane
// that bisects their bend, so no gap opens on the outside of an elbow.
export function tube(s:Section,run:XYZ[],r:number,c:Tint,sides:number){
  const p=run.map(q=>new Vector3(...s.at(...q))),n=p.length
  const dir=p.slice(1).map((q,i)=>q.clone().sub(p[i]).normalize())
  let left=new Vector3(0,1,0)
  if(Math.abs(dir[0].y)>.95)left.set(1,0,0)
  left.cross(dir[0]).normalize()
  const rings:XYZ[][]=[]
  for(let i=0;i<n;i++){
    const a=dir[Math.max(0,i-1)],b=dir[Math.min(n-2,i)],mid=a.clone().add(b).normalize()
    if(i)left=left.addScaledVector(a,-left.dot(a)).normalize()
    const up=left.clone().cross(a)
    rings.push(Array.from({length:sides},(_,k):XYZ=>{
      const t=2*Math.PI*k/sides
      const q=left.clone().multiplyScalar(r*Math.cos(t)).addScaledVector(up,r*Math.sin(t))
      // Slide along the incoming length onto the bisecting plane.
      q.addScaledVector(a,-q.dot(mid)/a.dot(mid)).add(p[i])
      return [q.x,q.y,q.z]
    }))
  }
  const centre=(i:number):XYZ=>[p[i].x,p[i].y,p[i].z]
  for(let i=1;i<n;i++)for(let k=0;k<sides;k++){
    const j=(k+1)%sides
    s.g.quad(rings[i-1][k],rings[i][k],rings[i][j],rings[i-1][j],c)
  }
  for(let k=0;k<sides;k++){
    const j=(k+1)%sides
    s.g.tri(centre(0),rings[0][k],rings[0][j],c)
    s.g.tri(centre(n-1),rings[n-1][j],rings[n-1][k],c)
  }
}
export type Duct={path:XYZ[],r:number,bend:number}
// Coordinates are u, height, v on the centre line. Crowns of the runs
// follow laser returns; widths come from both orthophotos.
export const ducts:Duct[]=[
  {path:[[-3.28,2.17,-10.05],[-3.28,2.17,-8.35],[-3.75,4.85,-7.28],[-12.65,4.85,-7.28],
    [-12.65,5.16,-5.9],[-12.65,5.2,-3.7]],r:.53,bend:.95},
  {path:[[-12.65,5.22,-4.1],[-13.7,5.3,-2.75],[-13.7,5.3,-1.75],[-13.7,4.4,-1.75]],r:.4,bend:.55},
  {path:[[-12.65,5.22,-4.1],[-11.65,5.3,-2.75],[-11.65,5.3,-1.75],[-11.65,4.4,-1.75]],r:.4,bend:.55},
  {path:[[2.55,2.4,-10.05],[2.55,2.4,-7.7],[2.55,3.27,-6.6],[2.55,3.27,-2.95],[east,3.27,-2.95]],r:.5,bend:.85},
  {path:[[-1.55,3.22,-2.95],[-3.2,3.22,-4.7],[east,3.22,-4.7]],r:.42,bend:.6},
  {path:[[-3,3.2,-2.95],[-4.32,3.2,-2.75],[-4.32,3.2,2.95],[east,3.2,2.95]],r:.42,bend:.6},
]

function ductwork(s:Section,detail:boolean){
  for(const {path,r,bend} of ducts){
    const run=sweep(path,bend,detail?6:2),sides=detail?18:8
    tube(s,run,r,white,sides)
    if(!detail)continue
    // Raised joints every couple of metres on straight lengths.
    for(let i=1;i<run.length;i++){
      const a=run[i-1],b=run[i],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      if(l<1.4)continue
      const n=Math.max(1,Math.round(l/2.1))
      for(let k=0;k<=n;k++){
        const t=Math.min(.985,Math.max(.015,k/n)),e=.02/l
        const q=(f:number)=>a.map((x,j)=>x+(b[j]-x)*f) as XYZ
        tube(s,[q(t-e),q(t+e)],r+.014,shade(white,.93),sides)
      }
    }
  }
  if(!detail)return
  // Collars where three runs enter the east wall of the theatre, and
  // curbs below the two ends of the fork.
  for(const [v,y,r] of [[-2.95,3.27,.5],[-4.7,3.22,.42],[2.95,3.2,.42]])
    s.box(east+.03,y,v,.06,2*r+.16,2*r+.16,grey,ALUMINUM)
  for(const u of [-13.7,-11.65])
    s.box(u,theatreRoof(u,-1.75)+.1,-1.75,.98,.24,.98,grey,ALUMINUM)
  // Low sleepers. Their number and form are not visible from the air.
  const rest=(u:number,v:number,y:number,deck:number,along:boolean)=>{
    if(y-deck<.04)return
    s.box(u,(deck+y)/2,v,along?.12:.9,y-deck,along?.9:.12,sleeper)
  }
  for(const u of [-10.9,-8.3,-5.7])rest(u,-7.28,4.36,theatreRoof(u,-7.28),true)
  rest(-12.65,-5.1,4.68,theatreRoof(-12.65,-5.1),false)
  for(const u of [1,-1.4,-3.6])rest(u,-2.95,2.81,studioRoof(u,-2.95),true)
  for(const v of [-1.3,.9])rest(-4.32,v,2.81,studioRoof(-4.32,v),false)
  for(const [u,v,y] of [[-3.28,-9.2,1.67],[2.55,-8.7,1.93]])rest(u,v,y,plantDeck(u,v),false)
}

function plant(s:Section,detail:boolean){
  // Air handler against the flytower, with a pipe rack in front of it.
  s.block(-4.7,3.3,1.26,3.58,-12.2,-10,'#cfccc3',ALUMINUM)
  s.lid(-4.7,3.3,-12.2,-10,3.584,'#e2ddd0',ALUMINUM)
  // Long fan section on the open side, ducted down at both ends.
  s.block(6.25,12.5,1.72,3.04,-10.12,-8.44,'#dad5c8',ALUMINUM)
  s.lid(6.25,12.5,-10.12,-8.44,3.044,'#e5e0d4',ALUMINUM)
  for(const [a,b] of [[6.4,5.42],[12.35,12.95]]){
    const run=sweep([[a,2.16,-9.28],[b,2.16,-9.28],[b,1.15,-9.28]],.5,detail?6:2)
    tube(s,run,.47,white,detail?16:8)
  }
  // Roof ventilator on the studio.
  s.box(-1.9,2.72,4.65,1.02,.5,1.02,grey,ALUMINUM)
  s.box(-1.9,3.12,4.65,1.35,.3,1.35,'#e4e3de',ALUMINUM)
  if(!detail)return
  for(let i=1;i<6;i++)for(const v of [-12.206,-9.994])
    s.box(-4.7+8*i/6,2.42,v,.03,2.3,.012,'#a9a69d',ALUMINUM)
  s.box(-.7,2.42,-9.985,1.9,1.5,.03,'#8f918d',LOUVER)
  for(let i=1;i<5;i++)s.box(6.25+1.25*i,2.38,-8.434,.03,1.3,.012,'#aaa79d',ALUMINUM)
  for(const u of [6.7,9.4,12.1])for(const v of [-9.95,-8.6])
    s.box(u,1.48,v,.12,.52,.12,sleeper)
  // Three conduits cross the air handler before dropping to the deck.
  for(const u of [1.2,1.55,1.9]){
    s.pipe([u,3.68,-13.2],[u,3.68,-9.86],.055,grey,8)
    s.pipe([u,3.68,-13.2],[u,1.3,-13.2],.055,grey,8)
    s.pipe([u,3.68,-9.86],[u,1.6,-9.86],.055,grey,8)
    s.pipe([u,1.6,-9.86],[u,1.6,-7],.055,grey,8)
  }
  // The scan shows open deck here, so the rack stays below knee height.
  s.box(-1,1.35,-8,3.25,.16,1.4,'#8f918e',ALUMINUM)
  for(const v of [-7.12,-6.8]){
    s.pipe([-2.6,1.58,v],[6.9+(v+7)*.8,1.58,v],.07,white,9)
    s.pipe([6.9+(v+7)*.8,1.58,v],[6.9+(v+7)*.8,1.58,-8.5],.07,white,9)
  }
  for(let u=-2;u<7;u+=1.75)s.box(u,1.35,-6.96,.1,.32,.62,sleeper)
  // Low hatch and its red-brown cover near the porch roof.
  s.box(-6.45,2.63,7.85,1.2,.26,.98,'#a9a9a2',ALUMINUM)
  s.box(-6.45,2.765,7.85,1.02,.012,.8,'#7d7f7b',ALUMINUM)
  s.box(-6.45,2.67,8.9,1.08,.3,.92,'#b37a62',ALUMINUM)
}

export function cohenTheatreRoof(s:Section,detail:boolean){
  const t=rimWidth-.02,n=detail?14:6
  sheet(s,west+t,north+t,east-t,south-t,n,n,theatreRoof,rust)
  const strip=(a:number,v:number,b:number,d:number,m:number)=>sheet(s,a,v,b,d,1,m,studioRoof,gravel)
  strip(east,wing.n+t,wing.e-t,2.3,detail?2:1)
  strip(east,2.3,wing.e-t,south,1)
  strip(porch.u+t,south,wing.e-t,porch.v-t,1)
  strip(porch.end+t,porch.v-t,wing.e-t,wing.s-t,1)
  sheet(s,deck.w+.26,deck.n,deck.e-.26,north,1,1,plantDeck,buff)
  sheet(s,east,north,deck.e-.26,-7.3,1,1,plantDeck,buff)
  sheet(s,east,-7.3,deck.e-.26,wing.n,1,1,plantDeck,buff)
  ductwork(s,detail)
  plant(s,detail)
}
