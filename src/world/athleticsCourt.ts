import {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,MULCH,SANDED,shade,type Batch} from './mesh'
import type {Luminaire} from './siteField'
import {athleticsGrid,metric,plan,type XY} from './surveySites'
import {courtyardTable,umbrella} from './terraceFurniture'
import {courtLevel,entryOrigin,entryPoint,entryTurn} from './athleticsPlan'
import {inclined,pour,teal} from './athleticsWall'
import {paving} from './athleticsLinks'
import {lowerLevel,plazaLevel,retaining,slabLevel,slabs,steps,stepsTop,type Slab} from './athleticsSite'

const mulch='#6b4e39',seam='#8f8879',quarter=Math.PI/2

function lay(s:Section,p:Slab){
  const at=p.points.map(([u,v],i)=>s.at(u,p.h[i],v)),c=p.kind==='walk'?paving:mulch,m=p.kind==='walk'?SANDED:MULCH
  for(const [i,j,k] of p.faces){
    const [a,b]=p.points[i],[d,e]=p.points[j],[f,h]=p.points[k]
    if((d-a)*(h-b)-(f-a)*(e-b)>0)s.g.tri(at[k],at[j],at[i],c,m)
    else s.g.tri(at[i],at[j],at[k],c,m)
  }
  s.edges(p.path,(t,_i,w)=>{
    const [a,b]=[0,w].map(x=>slabLevel(p,...near(metric(s.grid,...plan(t.grid,x,0)),p.path))??Math.min(...p.h))
    s.g.quad(t.at(w,b-p.skirt,0),t.at(w,b,0),t.at(0,a,0),t.at(0,a-p.skirt,0),shade(c,.86),p.kind==='walk'?EXPOSED:MULCH)
  })
}
// World coordinates round-trip with a tiny error. Return the exact corner.
const near=([u,v]:XY,path:XY[]):XY=>path.find(([a,b])=>Math.hypot(a-u,b-v)<1e-5)??[u,v]

// Saw cut on one slab, following its triangles between the two ends.
function cut(s:Section,a:XY,b:XY){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*.006,z=(b[0]-a[0])/l*.006
  const [p,q]=[a,b].map(([u,v])=>lowerLevel(u,v))
  if(p===undefined||q===undefined)return
  s.g.quad(s.at(a[0]-x,p+.004,a[1]-z),s.at(a[0]+x,p+.004,a[1]+z),s.at(b[0]+x,q+.004,b[1]+z),s.at(b[0]-x,q+.004,b[1]-z),seam)
}
function joints(s:Section){
  const e=entryPoint
  for(const z of [-10.2,-7.05,-5.55,-4.05,-1,.6])cut(s,e(-7.1,z),e(steps.b-.02,z))
  for(const x of [-6.2,-4.6,-3.1])for(const [a,b] of [[-11.78,-8.57],[-8.53,-2.52],[-2.48,2.15]])cut(s,e(x,a),e(x,b))
  for(let z=-15.3;z<4.6;z+=1.55)cut(s,e(steps.b+.02,z),e(-.12,z))
  for(let v=-13.7;v<-7.5;v+=1.55)cut(s,[20.4,v],[26,v])
  for(const u of [22.2,24.1])cut(s,[u,-15.1],[u,-6.6])
  for(let u=16.9;u<23.4;u+=1.65)cut(s,[u,3.02],[u,5.6])
  for(const v of [13.7,15.35])cut(s,[31.2,v],[37,v])
  for(const u of [31.6,33.2,34.8,36.4])cut(s,[u,13],[u,16.95])
}

// Teal pipe rail with rounded returns to the ground at both ends.
export type Rail={x:number,from:number,to:number,mid?:boolean}
export const rails:Rail[]=[
  // The first two were placed from head and foot pixels in the photograph.
  {x:steps.a+.35,from:1.75,to:stepsTop+.2},{x:steps.b+.18,from:-4.6,to:stepsTop+.2,mid:true},
  {x:-.19,from:-4.6,to:stepsTop+.2},{x:steps.b+.1,from:-16.2,to:-7.9},{x:-.17,from:-16.2,to:-5},
]
function pipeRail(t:Section,{x,from,to,mid}:Rail){
  // Follow the nosings on the steps, and the ramp slope everywhere else.
  const grade=(z:number)=>{
    const h=lowerLevel(...entryPoint(x,z))
    if(x>steps.b||h===undefined||z<steps.from-.35||z>stepsTop)return h??steps.y
    return steps.y+steps.n*steps.rise*Math.min(1,Math.max(0,(z-steps.from+.3)/(stepsTop-steps.from+.3)))
  }
  const top=.88,r=.024,n=Math.max(2,Math.round((to-from)/.6)),z=(i:number)=>from+.16+(to-from-.32)*i/n
  const p=(i:number,h:number)=>[x,grade(z(i))+h,z(i)] as [number,number,number]
  for(let i=0;i<n;i++){
    t.pipe(p(i,top),p(i+1,top),r,teal,8)
    if(mid)t.pipe(p(i,.44),p(i+1,.44),.016,teal,6)
  }
  for(const [i,d] of [[0,-1],[n,1]]){
    const [,y]=p(i,0),q=z(i)
    t.pipe([x,y+top,q],[x,y+top-.045,q+d*.11],r,teal,8)
    t.pipe([x,y+top-.045,q+d*.11],[x,y+top-.16,q+d*.16],r,teal,8)
    t.pipe([x,y+top-.16,q+d*.16],[x,grade(q+d*.16)-.02,q+d*.16],r,teal,8)
  }
  const posts=Math.max(1,Math.round((to-from)/1.7))
  for(let i=1;i<posts;i++){
    const q=from+(to-from)*i/posts,y=lowerLevel(...entryPoint(x,q))??grade(q)
    t.pipe([x,y-.02,q],[x,grade(q)+top,q],.021,teal,8)
    t.post(x,y,q,.05,.012,teal,10,.05,ALUMINUM)
  }
}

// Slim concrete pole with a tapered lantern below a wide flat shade.
export const lamp={u:28.22,v:11.95,head:.42}
export const tables=[{u:13.2,v:.2,yaw:.3},{u:13.9,v:2.35,yaw:1.05}]
function lampPost(s:Section){
  const {u,v,head}=lamp,y=lowerLevel(u,v)!
  s.post(u,y-.2,v,.16,.3,pour,14,.15,EXPOSED)
  s.post(u,y+.08,v,.1,head-y-.08,'#a9a79d',14,.07,EXPOSED)
  s.post(u,head-.02,v,.1,.21,'#4a4442',12,.14,ALUMINUM)
  s.post(u,head+.19,v,.14,.18,'#e8e2cd',12,.2,LIGHT)
  s.post(u,head+.37,v,.36,.035,'#5e5653',20,.35,ALUMINUM)
  s.post(u,head+.405,v,.35,.05,'#6b6461',20,.05,ALUMINUM)
}
export function athleticsLights():Luminaire[]{
  const [x,z]=plan(athleticsGrid,lamp.u,lamp.v)
  return [{x,z,y:lamp.head+.24,reach:8,intensity:.67}]
}

export function athleticsCourt(g:Batch){
  const s=new Section(g,athleticsGrid),t=s.turn(...entryOrigin,entryTurn),r=t.turn(0,0,quarter)
  for(const p of slabs)lay(s,p)
  joints(s)
  // Low retaining wall. Its front follows the hillside edge of the ramp.
  for(let i=1;i<retaining.length;i++){
    const [a,y]=retaining[i-1],[b,h]=retaining[i]
    inclined(r,a,b,y,h,-.25,0,1.75,pour,EXPOSED)
  }
  for(let z=-13.4;z<-1;z+=2.44)r.box(z,-3.1,.002,.012,1.05,.004,'#7d7a72')
  for(const p of rails)pipeRail(t,p)
  lampPost(s)
  for(const {u,v,yaw} of tables){
    const y=courtLevel(u,v)
    courtyardTable(s,u,y,v,yaw,courtLevel)
    umbrella(s,u,y,v,1.36,yaw+.2,'#22407f',0,false,2.55)
  }
}
export {plazaLevel}
