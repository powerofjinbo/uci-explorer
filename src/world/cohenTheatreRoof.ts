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
  // The trunk slopes down as soon as it has cleared the theatre rim.
  {path:[[-3.55,2.25,-10.05],[-3.55,2.25,-7.25],[-4.72,4.88,-7.25],[-12.7,4.86,-7.25],
    [-12.7,4.95,-6.1],[-12.7,5.26,-2.4]],r:.53,bend:.8},
  // Its far end divides into four outlets, two on either side.
  ...[-1,1].flatMap(k=>[[-3.8,-2.75,1.05],[-2.6,-1.67,1]].map(([a,b,w]):Duct=>(
    {path:[[-12.7,5.18,a],[-12.7+k*w,5.2,b],[-12.7+k*w,4.4,b]],r:.38,bend:.36}))),
  {path:[[2.48,2.42,-10.05],[2.48,2.42,-7.1],[2.5,3.35,-5.75],[2.55,3.37,-3.08],[0,3.37,-3.08],
    [east,3.21,-3.08]],r:.5,bend:.8},
  {path:[[-1.5,3.26,-3.08],[-3.3,3.24,-4.86],[east,3.24,-4.86]],r:.42,bend:.6},
  {path:[[-2.6,3.23,-3.08],[-4.27,3.2,-2.75],[-4.27,3.18,2.75],[east,3.18,2.75]],r:.42,bend:.9},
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
  // curbs below the four outlets of the fork.
  for(const [v,y,r] of [[-3.08,3.21,.5],[-4.86,3.24,.42],[2.75,3.18,.42]])
    s.box(east+.03,y,v,.06,2*r+.16,2*r+.16,grey,ALUMINUM)
  for(const k of [-1,1])for(const [w,v] of [[1.05,-2.75],[1,-1.67]]){
    const u=-12.7+k*w
    s.box(u,theatreRoof(u,v)+.09,v,.9,.24,.9,grey,ALUMINUM)
  }
  // Low sleepers. Their number and form are not visible from the air.
  const rest=(u:number,v:number,y:number,deck:number,along:boolean)=>{
    if(y-deck<.04)return
    s.box(u,(deck+y)/2,v,along?.12:.9,y-deck,along?.9:.12,sleeper)
  }
  for(const u of [-10.9,-8.3,-5.7])rest(u,-7.25,4.36,theatreRoof(u,-7.25),true)
  rest(-12.7,-5.1,4.53,theatreRoof(-12.7,-5.1),false)
  for(const u of [1,-1.4,-3.6])rest(u,-3.08,2.8,studioRoof(u,-3.08),true)
  for(const v of [-1.3,.9])rest(-4.27,v,2.79,studioRoof(-4.27,v),false)
  for(const [u,v,y] of [[-3.55,-9.2,1.75],[2.48,-8.7,1.95]])rest(u,v,y,plantDeck(u,v),false)
}

function plant(s:Section,detail:boolean){
  // Air handler against the flytower, with a pipe rack in front of it.
  s.block(-4.65,3.27,1.26,3.58,-12.22,-10,'#cfccc3',ALUMINUM)
  s.lid(-4.65,3.27,-12.22,-10,3.584,'#e2ddd0',ALUMINUM)
  // Long fan section on the open side. A tapered hood at each end leads
  // into a round elbow through the deck.
  const fan={a:5.62,b:12.22,n:-10.16,s:-8.54,low:1.72,top:3.02},axis=-9.2,mid=2.2
  s.block(fan.a,fan.b,fan.low,fan.top,fan.n,fan.s,'#dad5c8',ALUMINUM)
  s.lid(fan.a,fan.b,fan.n,fan.s,fan.top+.004,'#e5e0d4',ALUMINUM)
  for(const [k,u,l,down] of [[-1,fan.a,.52,4.82],[1,fan.b,.24,12.95]]){
    const p=s.at,g=s.g,e=u+k*l,h=.42
    const big=[[fan.low,fan.n],[fan.top,fan.n],[fan.top,fan.s],[fan.low,fan.s]]
    const end=[[mid-h,axis-h],[mid+h,axis-h],[mid+h,axis+h],[mid-h,axis+h]]
    for(let i=0;i<4;i++){
      const j=(i+1)%4,q=[p(u,big[i][0],big[i][1]),p(u,big[j][0],big[j][1]),p(e,end[j][0],end[j][1]),p(e,end[i][0],end[i][1])]
      if(k<0)q.reverse()
      g.quad(q[0],q[1],q[2],q[3],'#d6d1c4',ALUMINUM)
    }
    tube(s,sweep([[e-k*.06,mid,axis],[down,mid,axis],[down,1.12,axis]],.42,detail?6:2),.42,white,detail?16:8)
  }
  // Roof ventilator on the studio: a hood on a wider curb.
  s.box(-1.87,2.63,4.62,1.16,.3,1.16,grey,ALUMINUM)
  s.box(-1.87,3.05,4.62,.82,.54,.82,'#e4e3de',ALUMINUM)
  if(!detail)return
  for(let i=1;i<6;i++)for(const v of [-12.206,-9.994])
    s.box(-4.7+8*i/6,2.42,v,.03,2.3,.012,'#a9a69d',ALUMINUM)
  s.box(-.7,2.42,-9.985,1.9,1.5,.03,'#8f918d',LOUVER)
  for(let i=1;i<5;i++)s.box(fan.a+1.32*i,2.37,fan.s+.006,.03,1.3,.012,'#aaa79d',ALUMINUM)
  for(const u of [6,8.9,11.8])for(const v of [-9.95,-8.75])
    s.box(u,1.48,v,.12,.52,.12,sleeper)
  s.box(8.7,2.5,fan.n-.1,.76,.7,.2,'#d2cdc0',ALUMINUM)
  // Conduits climb over both units and meet a pair of low mains, which
  // the scan puts only a hand's breadth above the deck.
  const over=(list:number[],top:number,back:number,front:number,end:number)=>{
    for(const u of list)
      tube(s,[[u,1.24,back],[u,top,back],[u,top,front],[u,1.42,front],[u,1.42,end]],.05,grey,8)
  }
  over([1.05,1.33],3.67,-12.32,-9.88,-6.75)
  over([1.61,1.89],3.67,-12.32,-9.88,-8.7)
  over([6.26,6.44,6.62,6.8,6.98],3.12,-10.28,-8.42,-6.75)
  s.box(-1.45,1.29,-8,2.9,.15,1.2,'#8f918e',ALUMINUM)
  s.pipe([-2.95,1.36,-8.85],[1.89,1.36,-8.85],.06,white,9)
  for(const v of [-7,-6.68])s.pipe([-2.7,1.37,v],[7.1,1.37,v],.065,white,9)
  for(let u=-2.4;u<7;u+=1.75)s.box(u,1.245,-6.84,.1,.12,.62,sleeper)
  // Raised red-brown cover near the porch roof, and a flat hatch by it.
  s.box(-6.45,2.63,8.77,1.02,.23,.98,'#b37a62',ALUMINUM)
  s.box(-6.45,2.575,7.75,1.15,.11,.92,'#a9a9a2',ALUMINUM)
  s.box(-6.45,2.636,7.75,.98,.012,.76,'#7d7f7b',ALUMINUM)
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
