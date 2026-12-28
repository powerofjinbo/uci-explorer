import {type XYZ, MOWN, SANDED, local, shade} from './mesh'
import {jaoBases, type JaoSite, type HedgeSection} from './jaoPlan'
import type {JaoField} from './jaoGarden'

const turn=2*Math.PI
const leaves=['#76834c','#849355','#687c42','#718242','#8c9658','#606f39']
type Tuft='sedge'|'lily'|'silver'
const grasses={
  sedge:['#706d33','#a2a147','#828e3d','#93974a','#7f8a39','#b2a95a'],
  silver:['#727a54','#93996b','#abb08a','#89916b','#afb189','#889476'],
  lily:['#424f24','#53642f','#738143','#495f27','#596831','#7e894a'],
}

// Splaying leaves growing in tight groups. The curved blades turn back
// down at the tips, with a few taller flowers on the dark side of Lao Zi.
function tuft(f:JaoField,x:number,z:number,r:number,kind:Tuft){
  const {ground,rng,g}=f,y=ground(x,z)+.021,palette=grasses[kind]
  const h=r*(.85+rng()*.38),n=kind==='sedge'?31:18
  const shift=rng()*turn
  const point=(a:number,d:number,dy:number,w=0):XYZ=>[
    x+r*(Math.cos(a)*d-Math.sin(a)*w),y+dy*h,z+r*(Math.sin(a)*d+Math.cos(a)*w)]
  for(let j=0;j<n;j++){
    const a=shift+j*2.39996,d=.28+.8*rng(),b=.56+.36*rng()-.23*d
    const tint=palette[Math.floor(rng()*6)],w=(kind==='sedge'?.084:.13)*(.7+.43*rng())
    const k=point(a,d*.49,b),v=point(a,d*.49,b,w)
    g.quad(point(a,d*.12,-.069),k,v,point(a,d*.12,-.069,w*.76),tint,0,1,1,.48)
    g.tri(k,v,point(a,d,b+.53-.81*d),shade(tint,1.098))
  }
  if(kind!=='lily'||rng()<.16)return
  const a=rng()*turn,d=.25+.3*rng(),h0=1.18+rng()*.42
  const head=point(a,d,h0)
  g.tri(point(a,.135,.114,-.019),head,point(a,.135,.114,.019),'#6c783a')
  for(let k=0;k<4;k++){
    const t=k*turn/4+shift
    const tip=(a:number,h:number):XYZ=>[head[0]+.036*Math.cos(a),head[1]+h,head[2]+.036*Math.sin(a)]
    g.tri(head,tip(t+.93,.043),tip(t,.024),k%2?'#ad8bb7':'#b495be')
  }
}

// Interleaved two-colour beds meet along a narrow, reverse-curving divider.
function balance(f:JaoField,s:JaoSite){
  const {g,ground,rng}=f
  const {bed,rim}=jaoBases.laoZi,inside=bed-rim,at=local(s.x,s.z,s.angle)
  const split=(z:number)=>z*.139-.72*Math.sin(Math.PI*z/inside)
  const point=(v:number,a:number,h:number):XYZ=>{
    const [x,z]=at(split(v)+a,v)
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
  for(const [radius,n] of [[.965,10],[1.483,16],[2.025,21],[2.551,28]]){
    const start=rng()*turn
    for(let k=0;k<n;k++){
      const a=start+turn*(k+.25*rng())/n,r=radius+.166*(rng()-.5)
      const u=Math.cos(a)*r,v=Math.sin(a)*r,side=u-split(v)
      if(Math.abs(side)<.121)continue
      tuft(f,...at(u,v),.359+rng()*.129,side<0?'silver':'lily')
    }
  }
}

function sprig({rng,g}:JaoField,x:number,y:number,z:number,size:number){
  const a=rng()*turn,c=size*Math.cos(a),s=size*Math.sin(a)
  const tint=leaves[Math.floor(rng()*leaves.length)]
  g.tri([x+s,y,z-c],[x-s,y+.01,z+c],[x+c,y+.04,z+s],tint)
  g.tri([x-s,y+.01,z+c],[x+s,y,z-c],[x-c,y+.027,z-s],shade(tint,.85))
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
      position(outer-.171,.003),position(1.74,-.005),position(.76,-.012),
      position(.646,-.061),position(.609,-.003,true),
    ]
  }
  const colors=['#37411e','#48552d','#607337','#768747','#798e47','#7d9049','#56682e','#3c4c22']
  for(let i=0;i<n;i++){
    const a=turn*i/n,b=turn*(i+1)/n
    const u=section(a),v=section(b)
    for(let j=0;j<colors.length;j++)g.quad(u[j],u[j+1],v[j+1],v[j],shade(colors[j],.925+.13*rng()),MOWN)
    for(let k=0;k<10;k++){
      const t=a+(b-a)*rng(),r=Math.sqrt(.52+rng()*(outer-.08)**2)
      const x=s.x+r*Math.cos(t),z=s.z+r*Math.sin(t)
      sprig(f,x,crown(x)-.009,z,.046+.049*rng())
    }
    for(let k=0;k<4;k++){
      const t=a+(b-a)*rng(),r=outer-.022
      const x=s.x+r*Math.cos(t),z=s.z+r*Math.sin(t)
      sprig(f,x,crown(x)-.238*rng()-.083,z,.052+.036*rng())
    }
  }
}

export function jaoPlanting(f:JaoField,s:JaoSite){
  if(s.id==='laoZi')balance(f,s)
  if(s.id==='maGu')clipped(f,s)
  if(s.id!=='quYuan')return
  for(const [radius,n] of [[.988,8],[1.623,14]]){
    const start=f.rng()*turn
    for(let j=0;j<n;j++){
      const a=start+(j+f.rng()*.21)*turn/n,r=radius+.124*(f.rng()-.5)
      tuft(f,s.x+r*Math.cos(a),s.z+r*Math.sin(a),.352+.136*f.rng(),'sedge')
    }
  }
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
    for(let j=0;j<7;j++)g.quad(a[j],b[j],b[j+1],a[j+1],ink[j],MOWN)
    for(let j=0;j<19*(q[0]-p[0]);j++){
      const t=rng(),[z,l,r,y]=p.map((v,i)=>v+t*(q[i]-v))
      sprig(f,l+.129+rng()*(r-l-.258),y-.008,z,.075+.066*rng())
    }
  }
  for(const i of [0,row.length-1]){
    const pt=slice(row[i])
    if(i>0)pt.reverse()
    for(let k=0;k<3;k++)g.quad(pt[k],pt[k+1],pt[6-k],pt[7-k],'#4c602b',MOWN)
  }
}
