import {jaoGround} from './jaoGround'
import {random, type Campus} from './campus'
import {type Inscriptions} from './craft'
import {RIVER_GRAVEL, GRANITE, MULCH, SANDED, type Batch, type XYZ, local} from './mesh'
import {jaoBases, jaoSites, jaoIsland, type JaoSite} from './jaoPlan'
import {jaoPlanting,jaoHedge} from './jaoPlanting'
import {jaoOverlook, jaoStream} from './jaoPaths'

export type JaoField={
  g:Batch
  ground:(x:number,z:number)=>number
  rng:()=>number
}

const turn=Math.PI*2
const granite='#90918d'
const marble='#e2ded4'

// The drum is level where the stone bears on it. Its base is concealed
// under the mulch all around, even at the low side of the cross-slope.
function plinth({g,ground}:JaoField,s:JaoSite){
  const {x,y,z}=s,{drum,block}=jaoBases[s.id],top=y-block
  const bottom=ground(x,z)-.23
  const circle=(t:number,r:number,h:number):XYZ=>[x+r*Math.cos(t),h,z+r*Math.sin(t)]
  for(let j=0;j<44;j++){
    const a=j*turn/44,b=(j+1)*turn/44
    const radial=(t:number):XYZ=>[Math.cos(t),0,Math.sin(t)]
    g.smoothPanel([circle(a,drum,bottom),circle(a,drum,top-.012),circle(b,drum,top-.012),circle(b,drum,bottom)],
      [radial(a),radial(a),radial(b),radial(b)],granite,GRANITE,drum*a,0,drum*(b-a),top-bottom)
    const p=circle(a,drum-.01,top),q=circle(b,drum-.01,top)
    g.quad(circle(a,drum,top-.012),p,q,circle(b,drum,top-.012),'#a2a39d',GRANITE)
    g.tri([x,top,z],q,p,'#a3a39c',GRANITE)
  }
  if(!block)return
  // The long side below Li Bai is parallel to Qu Yuan's block. The
  // carving itself turns toward the viewer, independently of the block.
  const [w,d,a]=s.id==='liBai'?[.766,.57,-1.764]:s.id==='quYuan'?[.746,.67,s.angle]:[.658,.612,s.angle]
  const f=local(x,z,a)
  const stone=(trim:number,h:number)=>{
    const u=w/2-trim,v=d/2-trim
    return [[-u,-v],[u,-v],[u,v],[-u,v]].map(([du,dv]):XYZ=>{
      const [x,z]=f(du,dv)
      return [x,h,z]
    })
  }
  const rows=[stone(.01,top-.002),stone(0,top+.009),stone(0,y-.009),stone(.008,y)]
  for(let r=1;r<rows.length;r++)for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(rows[r-1][i],rows[r][i],rows[r][j],rows[r-1][j],
      r===1?'#b7b2a7':r===3?'#ebe7dd':marble,SANDED,1,1,.88)
  }
  g.quad(rows[3][0],rows[3][3],rows[3][2],rows[3][1],marble,SANDED)
}

// The four continuous concrete borders follow the lawn and the swale.
// Only the vertical supports receive a constant absolute elevation.
function border({g,ground}:JaoField,s:JaoSite){
  const {bed,rim,drum}=jaoBases[s.id],inner=bed-rim
  const at=(t:number,r:number,h:number):XYZ=>{
    const x=s.x+r*Math.cos(t),z=s.z+r*Math.sin(t)
    return [x,ground(x,z)+h,z]
  }
  const pale='#cfc6b6',field=s.id==='liBai'?'#79726b':'#625042'
  const height=s.id==='quYuan'?.066:s.id==='maGu'?.09:.078
  const nc=bed>3?72:56
  for(let j=0;j<nc;j++){
    const a=j*turn/nc,b=(j+1)*turn/nc
    const section=(t:number)=>[at(t,bed,-.071),at(t,bed,height-.011),at(t,bed-.013,height),
      at(t,inner+.012,height),at(t,inner,height-.013),at(t,inner,-.046)]
    const u=section(a),v=section(b)
    for(let k=0;k<5;k++)g.quad(u[k],u[k+1],v[k+1],v[k],k===0||k===4?'#ada695':pale,SANDED)
    if(j%2)continue
    const m=(j+2)*turn/nc
    const n=Math.ceil((inner-drum+.07)/.427)
    for(let k=0;k<n;k++){
      const r=inner+.011,R=drum-.065
      const r0=r+(R-r)*k/n,r1=r+(R-r)*(k+1)/n
      g.quad(at(a,r0,.027),at(a,r1,.027),at(m,r1,.027),at(m,r0,.027),field,s.id==='liBai'?RIVER_GRAVEL:MULCH)
    }
  }
}

// Rounded, irregular stones, partly embedded in the riverbed. Larger
// stones around Li Bai have a second register of faces at the crown.
const river=['#ac9e91','#8b8280','#ccc0a9','#a58c82','#7f7f84','#b5aba7','#7b7372','#c4bcb4','#8e908a']
export function jaoStone({g,ground,rng}:JaoField,x:number,z:number,r:number,high:boolean){
  const tint=river[Math.floor(rng()*river.length)],t=rng()*turn
  const radius=r*(.67+.32*rng()),h=r*(high?.53+.4*rng():.32+.27*rng()),y=ground(x,z)+.033
  const f=local(x,z,t),edges=high?7:5
  const P=(a:number,k:number,h:number):XYZ=>{
    const [u,v]=f(k*r*Math.cos(a),k*radius*Math.sin(a))
    return [u,y+h,v]
  }
  const crown=P(t,.09,h)
  const base:XYZ[]=[],shoulder:XYZ[]=[]
  for(let j=0;j<edges;j++){
    const b=(j+rng()*.24)*turn/edges
    base.push(P(b,.91+.11*rng(),-r*(high?.217:.131)))
    if(high)shoulder.push(P(b,.62+.16*rng(),h*(.57+.22*rng())))
  }
  // The exposed stones are low ellipsoids. Keep the irregular outline
  // but share the same tangent at every shoulder across adjacent faces.
  const normal=(p:XYZ):XYZ=>{
    const dy=.135+Math.max(0,(p[1]-y)/h),dx=(p[0]-x)/r,dz=(p[2]-z)/r
    const k=(high?.91:.64),l=Math.hypot(dx*k,dy,dz*k)
    return [dx*k/l,dy/l,dz*k/l]
  }
  const tri=(a:XYZ,b:XYZ,c:XYZ)=>g.smoothTri([a,b,c],[normal(a),normal(b),normal(c)],tint,GRANITE)
  const quad=(a:XYZ,b:XYZ,c:XYZ,d:XYZ)=>g.smoothPanel(
    [a,b,c,d],[normal(a),normal(b),normal(c),normal(d)],tint,GRANITE,1,1,0,0)
  if(high){
    for(let j=0;j<edges;j++){
      const k=(j+1)%edges
      quad(base[j],shoulder[j],shoulder[k],base[k])
      tri(shoulder[j],crown,shoulder[k])
    }
  }else{
    const a=P(.18,.454,h*.83),b=P(2.21,.51,h*.91),c=P(4.29,.49,h*.81)
    quad(base[0],a,b,base[1])
    tri(base[1],b,base[2])
    quad(base[2],b,c,base[3])
    tri(base[3],c,base[4])
    quad(base[4],c,a,base[0])
    tri(a,c,b)
  }
}

export function jaoGarden(g:Batch,text:Pick<Inscriptions,'put'>|undefined,world:Pick<Campus,'ground'>){
  const f={g,ground:(x:number,z:number)=>world.ground(x,z),rng:random(200512)}
  jaoGround(f)
  jaoStream(f,jaoStone)
  for(const s of jaoSites){
    border(f,s)
    plinth(f,s)
    if(s.id==='liBai'){
      for(const [r,n,r0] of [[.78,12,.231],[1.192,19,.229],[1.602,25,.246]]){
        const start=f.rng()*turn
        for(let j=0;j<n;j++){
          const t=start+(j+f.rng()*.185)*turn/n,d=r+.045*(f.rng()-.5)
          jaoStone(f,s.x+d*Math.cos(t),s.z+d*Math.sin(t),r0*(.85+.28*f.rng()),true)
        }
      }
    }else jaoPlanting(f,s)
  }
  jaoOverlook(f,text)
  jaoHedge(f,jaoIsland)
}
