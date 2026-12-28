import type {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,LOUVER,SANDED,STANDING_SEAM,type XYZ} from './mesh'
import {dock} from './reinesPlan'
import {bend,curbX,curbZ,highWalk,loading,dockSteps,plantYard,yard} from './reinesYard'

const zinc='#9f9f96',dark='#625f59',chalk='#ded9c4',casing='#cab79b'
const floor=(x:number,z:number)=>yard.level(x,z)!

// Change paint direction at the pointed ends of the angled parking bays.
// Short segments let every stroke follow the crossfall of the asphalt.
function paint(s:Section,u:number,v:number,x:number,z:number,w:number,color:string){
  const dx=x-u,dz=z-v,len=Math.hypot(dx,dz),n=Math.ceil(len/.34)
  const p=(i:number,side:number)=>{
    const a=u+i*dx/n-side*dz*w/(2*len),b=v+i*dz/n+side*dx*w/(2*len)
    const h=yard.level(a,b)
    if(h===undefined)throw RangeError('Line outside loading court')
    return s.at(a,h+.006,b)
  }
  for(let i=0;i<n;i++)s.g.quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),color,0,w,len/n)
}
function stallLines(s:Section){
  for(const [x,v,u,z] of [
    [18.09,11.172,23.43,5.378],[19.482,14.219,24.985,8.234],
    [20.63,18.572,24.976,13.094],[21.426,22.451,24.875,18.254],
    [22.89,4.91,25.008,7.37],[24.07,12.18,25.04,13.1],[24.163,17.567,24.96,18.307],
  ])paint(s,x,v,u,z,.132,chalk)
  for(let i=0;i<9;i++){
    const u=11.036+i*1.201,z=curbZ(u)+.23
    paint(s,u,z,u+1.69,z+1.81,.086,'#b1ab96')
  }
  for(let i=0;i<12;i++){
    const x=27.552+i*1.176
    paint(s,x,25.996+(x-27.552)*.954,x+.91,26.864+(x-27.552)*.954,.084,'#a86552')
  }
}

function balustrade(s:Section,a:number,b:number,c:number,d:number,top:(u:number,v:number)=>number){
  const n=Math.ceil(Math.hypot(c-a,d-b)/1.916)
  const xyz=(i:number,h:number):XYZ=>{
    const u=a+i*(c-a)/n,v=b+i*(d-b)/n
    return [u,top(u,v)+h,v]
  }
  for(let i=0;i<=n;i++){
    const [x,y,z]=xyz(i,0)
    s.box(x,y+.025,z,.138,.051,.138,dark,ALUMINUM)
    s.post(x,y,z,.027,1.051,zinc,7,.027,ALUMINUM)
    if(i)for(const h of [.139,.571,1.052])s.pipe(xyz(i-1,h),xyz(i,h),h>1?.027:.02,zinc)
  }
}

function railings(s:Section){
  const x=curbX(bend)-.123,v=curbZ(loading)+.076
  balustrade(s,x,bend,curbX(31.3)-.123,31.3,highWalk)
  balustrade(s,x,bend,loading+.123,v,()=>dock)
  balustrade(s,loading+.123,v,loading+.123,25.386,()=>dock)
  balustrade(s,loading+.123,25.386,dockSteps.top-.1,25.386,()=>dock)
  const {start,end,n,top,bottom,low}=dockSteps
  for(let i=0;i<n;i++){
    const a=top+(bottom-top)*i/n,h=dock+(low-dock)*(i+1)/n
    s.lid(a+.013,a+.043,start+.021,end-.021,h+.002,'#cfa44e')
  }
  for(const z of [start+.112,end-.112]){
    const a:XYZ=[top-.139,dock+.88,z],b:XYZ=[bottom+.144,low+.88,z]
    s.pipe(a,b,.028,zinc)
    for(const [x,h,v] of [a,b]){
      s.pipe([x,h-.99,v],[x,h,v],.026,zinc)
      s.pipe([x,h,v],[x+(x<top?-.19:.19),h,v],.027,zinc)
    }
  }
  for(let i=0;i<5;i++){
    const z=5.752+i*4.035
    s.box(loading-.016,dock-.169,z,.064,.245,.483,'#554f47')
  }
}

function enclosure(s:Section){
  const {a,b,v,d}=plantYard
  // Continuous east screen and three transverse rails. Silhouettes of
  // internal equipment follow the roof echoes, detailing below is inferred.
  s.block(b-.205,b,8.87,11.798,v,d,'#bca988',SANDED)
  s.box(b-.081,11.803,(v+d)/2,.265,.093,d-v+.056,'#ddd0b6')
  const fence=(x:number,z:number,u:number,w:number)=>{
    const count=Math.ceil(Math.hypot(u-x,w-z)/2.4)
    for(let i=0;i<=count;i++){
      const t=x+(u-x)*i/count,r=z+(w-z)*i/count
      s.box(t,10.431,r,.076,2.77,.076,dark,ALUMINUM)
    }
    for(const h of [9.583,10.561,11.692])s.pipe([x,h,z],[u,h,w],.031,zinc)
  }
  fence(a,v,a,d)
  fence(a,d,b,d)
  for(const [x,z,y] of [[39.73,26.46,11.42],[43.44,26.72,11.612],[49.05,26.37,11.752],
    [50.596,31.31,11.917],[50.576,35.85,11.769]]){
    const q=s.turn(x,z,x>50?Math.PI/2:0)
    q.block(-1.59,1.59,9.04,y,-.651,.651,'#9f9883',ALUMINUM)
    q.box(0,y,.02,3.252,.079,1.37,x>50?'#8ca7a3':'#b5afa0',ALUMINUM)
    for(const p of [-1,0,1]){
      q.face(p-.454,p+.454,9.611,y-.167,.66,'#656b60',LOUVER)
      q.box(p-.477,(y+9.363)/2,.687,.047,y-9.452,.056,zinc,ALUMINUM)
    }
  }
  for(const r of [0,.36,.71]){
    s.pipe([41,11.927+r,25.925],[48.74,11.927+r,25.925],.085,'#a9a49b',8)
    s.pipe([48.74,11.927+r,25.925],[48.74,9.312,25.925],.095,zinc,8)
  }
  // Freestanding pale cabinet between the two gates.
  const q=s.turn(44.034,32.875)
  q.block(-3.06,3.06,9.221,11.79,-1.33,1.33,'#b7b3a5',STANDING_SEAM)
  q.box(0,11.813,0,6.18,.081,2.706,'#e3e1d9',ALUMINUM)
  for(const t of [-1,1]){
    q.box(0,9.34,t*1.336,6.176,.138,.062,dark,ALUMINUM)
    q.box(0,11.737,t*1.336,6.176,.106,.062,zinc,ALUMINUM)
    q.block(-3.124,-3.066,9.427,11.634,t*.64-.596,t*.64+.596,'#dedcd1',ALUMINUM)
    for(const j of [-1,1])q.box(-3.15,10.546,t*.64+j*.356,.039,2.239,.04,zinc,ALUMINUM)
  }
  for(const x of [-3,3])for(const z of [-1.24,1.24])
    q.box(x,9.244,z,.217,.558,.217,'#a59780',CONCRETE)
  for(const z of [30.235,35.196,37.723]){
    const y=floor(a+.45,z)
    s.post(a+.45,y,z,.084,1.094,'#ba8b37',9,.084,ALUMINUM)
    s.post(a+.45,y+1.045,z,.086,.051,chalk,9)
  }
  for(const x of [39.56,42.267,45.173])
    s.box(x,9.863,38.54,2.346,1.465,1.233,casing,EXPOSED)
}

export function loadingDetails(s:Section){
  stallLines(s)
  railings(s)
  enclosure(s)
}
