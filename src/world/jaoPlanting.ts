import {random} from './campus'
import {type XYZ, CLIPPED_HEDGE, SANDED, local, shade} from './mesh'
import {jaoSites, jaoBases, type JaoSite, type HedgeSection} from './jaoPlan'
import type {JaoField} from './jaoGarden'

const turn=2*Math.PI
const leaves=['#76834c','#849355','#687c42','#718242','#8c9658','#606f39']
type Tuft='sedge'|'lily'|'silver'
type Clump={x:number,z:number,kind:Tuft,r:number,a:number}

const split=(v:number,inside:number)=>v*.139-.72*Math.sin(Math.PI*v/inside)

// The static flower heads and the wind-animated grass in BunchGrass use
// the same coordinates. A private seed keeps the other gardens unchanged.
function clumps(s:JaoSite){
  const rng=random(s.id==='quYuan'?200551:200554),list:Clump[]=[]
  const at=local(s.x,s.z,s.angle)
  const {bed,rim}=jaoBases[s.id],inside=bed-rim
  const sedge=s.id==='quYuan'
  const rows=sedge?[[.988,8],[1.623,14]]:[[.965,10],[1.483,16],[2.025,21],[2.551,28]]
  for(const [radius,n] of rows){
    const start=rng()*turn
    for(let k=0;k<n;k++){
      const a=start+turn*(k+.25*rng())/n,d=radius+(sedge?.124:.166)*(rng()-.5)
      const u=Math.cos(a)*d,v=Math.sin(a)*d,side=u-split(v,inside)
      if(!sedge&&Math.abs(side)<.121)continue
      const [x,z]=at(u,v)
      list.push({x,z,kind:sedge?'sedge':side<0?'silver':'lily',r:(sedge?.405:.422)+.124*rng(),a:rng()*turn})
    }
  }
  return list
}

export function jaoGrasses(){
  const tone:Record<Tuft,[number,number,number]>={
    sedge:[1.072,1.028,.91],silver:[1.394,1.275,2.307],lily:[.573,.704,.613],
  }
  return jaoSites.filter(s=>s.id==='quYuan'||s.id==='laoZi').flatMap(clumps).map(({x,z,kind,r,a})=>({
    x,z,kind,angle:a,width:r*(kind==='sedge'?1.468:1.349),height:r*(kind==='lily'?.978:1.063),tint:tone[kind],
  }))
}

function tuft(f:JaoField,{x,z,r,kind,a:shift}:Clump){
  const {ground,rng,g}=f,y=ground(x,z)+.021
  const h=r*(.91+rng()*.16)
  const point=(a:number,d:number,dy:number):XYZ=>[
    x+r*Math.cos(a)*d,y+dy*h,z+r*Math.sin(a)*d]
  const root=kind==='sedge'?'#656932':kind==='silver'?'#75805b':'#415127'
  // The small rooted crowns keep the colour split visible from far
  // overhead, beyond the last draw distance of the fine grass blades.
  for(let j=0;j<11;j++){
    const a=shift+j*turn/11,b=shift+(j+1)*turn/11
    const d=.32+.201*rng(),l=.141+.117*rng()
    g.tri(point(a,.264,-.036),point(a+.205,d,l),point(b,.264,-.036),shade(root,.74+.35*rng()))
    g.tri(point(b,.264,-.036),point(a+.205,d,l),point(a,.083,.012),root)
  }
  if(kind!=='lily'||rng()<.16)return
  const a=rng()*turn,d=.25+.3*rng(),h0=1.055+rng()*.267
  const head=point(a,d,h0)
  g.rod(point(a,.135,.114),head,.0085,'#647036',3,.0062)
  for(let k=0;k<4;k++){
    const t=k*turn/4+shift
    const tip=(a:number,h:number):XYZ=>[head[0]+.036*Math.cos(a),head[1]+h,head[2]+.036*Math.sin(a)]
    g.tri(head,tip(t+.93,.043),tip(t,.024),k%2?'#ad8bb7':'#b495be')
  }
}

// Interleaved two-colour beds meet along a narrow, reverse-curving divider.
function balance(f:JaoField,s:JaoSite){
  const {g,ground}=f
  const {bed,rim}=jaoBases.laoZi,inside=bed-rim,at=local(s.x,s.z,s.angle)
  const point=(v:number,a:number,h:number):XYZ=>{
    const [x,z]=at(split(v,inside)+a,v)
    return [x,ground(x,z)+h,z]
  }
  const length=inside*.99
  for(let j=0;j<36;j++){
    const a=(j/18-1)*length,b=((j+1)/18-1)*length,l=.043
    g.quad(point(a,-l,.063),point(b,-l,.063),point(b,l,.063),point(a,l,.063),'#a69f8d',SANDED)
    for(const d of [-1,1]){
      const u=d===1?a:b,v=d===1?b:a
      g.quad(point(u,l*d,-.02),point(u,l*d,.063),point(v,l*d,.063),point(v,l*d,-.02),'#8e8471',SANDED)
    }
  }
}

// Four triangles describe a curved, pointed leaf. Sink the stem below
// the sheared surface so the highlights follow the crown in silhouette.
function sprig({rng,g}:JaoField,x:number,y:number,z:number,size:number,azimuth?:number){
  const a=azimuth??rng()*turn,c=size*Math.cos(a),s=size*Math.sin(a)
  const tint=leaves[Math.floor(rng()*leaves.length)]
  const pt=(u:number,h:number,w:number):XYZ=>[x+u*c-w*s,y+size*h,z+u*s+w*c]
  const root=pt(-.6,-.39,0),tip=pt(.86,.56,-.018)
  const l=pt(-.11,.26,-.403),r=pt(-.11,.21,.411)
  const m=pt(.412,.463,-.349),n=pt(.412,.423,.342)
  g.tri(root,r,l,tint)
  g.quad(l,r,n,m,shade(tint,1.068))
  g.tri(m,n,tip,shade(tint,.931))
}

function clipped(f:JaoField,s:JaoSite){
  const {g,ground,rng}=f,n=64
  const {bed,rim}=jaoBases.maGu,outer=bed-rim-.056
  const crown=(x:number)=>-6.381-.028*(x-s.x)
  const section=(a:number)=>{
    const position=(r:number,dy:number,base=false):XYZ=>{
      const x=s.x+r*Math.cos(a),z=s.z+r*Math.sin(a)
      return [x,(base?ground(x,z):crown(x))+dy,z]
    }
    return [
      position(outer-.154,-.014,true),position(outer-.046,-.314),
      position(outer,-.104),position(outer-.057,-.016),
      position(outer-.171,.003),position(1.74,-.005),position(.573,-.017),
      position(.337,-.057),position(.404,-.333),
    ]
  }
  const colors=['#4d6536','#58743d','#6b824a','#768951','#778d51','#768e4d','#687e43','#536d39']
  // Only the stone itself interrupts the clipped crown. The foliage
  // above the drum grows inwards to either side of the carved scrolls.
  for(let i=0;i<n;i++){
    const a=turn*i/n,b=turn*(i+1)/n
    const u=section(a),v=section(b)
    for(let j=0;j<colors.length;j++)g.quad(u[j],u[j+1],v[j+1],v[j],shade(colors[j],.95+.095*rng()),CLIPPED_HEDGE)
    for(let k=0;k<5;k++){
      const t=a+(b-a)*rng(),r=Math.sqrt(.315+rng()*((outer-.153)**2-.315))
      const x=s.x+r*Math.cos(t),z=s.z+r*Math.sin(t)
      sprig(f,x,crown(x)-.012,z,.029+.043*rng())
    }
    for(let k=0;k<2;k++){
      const t=a+(b-a)*rng(),dy=.092+.224*rng(),r=outer-.005-Math.max(0,dy-.104)*.219
      const x=s.x+r*Math.cos(t),z=s.z+r*Math.sin(t)
      sprig(f,x,crown(x)-dy,z,.052+.033*rng(),t+.93*(rng()-.5))
    }
  }
}

export function jaoPlanting(f:JaoField,s:JaoSite){
  if(s.id==='laoZi')balance(f,s)
  if(s.id==='maGu')clipped(f,s)
  if(s.id==='quYuan'||s.id==='laoZi')for(const p of clumps(s))tuft(f,p)
}

export function jaoHedge(f:JaoField,row:HedgeSection[]){
  const {ground,g,rng}=f
  const slice=([z,l,r,y]:HedgeSection):XYZ[]=>[
    [l+.08,ground(l,z)-.013,z],[l,y-.174,z],[l+.053,y-.049,z],[l+.18,y,z],
    [r-.18,y,z],[r-.053,y-.049,z],[r,y-.174,z],[r-.086,ground(r,z)-.013,z],
  ]
  const ink=['#40522c','#4f632d','#6b7a39','#657c3c','#6a7f39','#53642f','#435329']
  for(let k=0;k<row.length-1;k++){
    const p=row[k],q=row[k+1],a=slice(p),b=slice(q)
    for(let j=0;j<7;j++)g.quad(a[j],b[j],b[j+1],a[j+1],ink[j],CLIPPED_HEDGE)
    for(let j=0;j<9.5*(q[0]-p[0]);j++){
      const t=rng(),[z,l,r,y]=p.map((v,i)=>v+t*(q[i]-v))
      sprig(f,l+.129+rng()*(r-l-.258),y-.008,z,.037+.041*rng())
    }
  }
  for(const i of [0,row.length-1]){
    const pt=slice(row[i])
    if(i>0)pt.reverse()
    for(let k=0;k<3;k++)g.quad(pt[k],pt[k+1],pt[6-k],pt[7-k],'#4c602b',CLIPPED_HEDGE)
  }
}
