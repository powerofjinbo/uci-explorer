import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,LOUVER,SANDED,SANDSTONE,shade,type Tint,type XYZ} from './mesh'
import {baseInset,crownInset,crownRise,crownRun,curbInset,footing,frame,glassInset,ground,light,module,
  notch,notchRuns,nw,nwRuns,pale,patina,patinaShade,se,seRuns,slit,solid,steel,storey,teal,
  topInset,tube,zinc,type Run} from './mcgaughPlan'
import {cells,copper,glaze,Reach,type Cell} from './mcgaughSweep'

const crownGlass=23.35-2*storey,spring=25.9-2*storey,crownTop=26.95-2*storey
const curbTop=27.66-2*storey,capTop=27.9-2*storey

function groundFloor(r:Reach,list:Cell[],detail:boolean,from?:number){
  const d=-baseInset,top=13.14
  glaze(r,list,d,ground,top,teal,solid,detail?frame:undefined,from)
  r.strip(d,footing,d,ground,'#a7a49c',SANDSTONE)
  r.strip(d,top,tube.out,tube.y-tube.r,'#7e8c8c',ALUMINUM)
  if(!detail)return
  for(const y of [ground+.05,10.45,12.25])r.rail(y,d,frame,from,undefined,.055,.065)
}
// The spandrel between an arc and its tangent. Two corners coincide where
// they touch, and a zero-length edge would leave the face without a normal.
function patch(s:Section,...corners:number[][]){
  const list=corners.filter(([x,y],i)=>{
    const [u,v]=corners[(i+1)%4]
    return Math.hypot(x-u,y-v)>1e-5
  }).map(([x,y])=>s.at(x,y,0))
  if(list.length===4)s.g.quad(list[0],list[1],list[2],list[3],patina,SANDED)
  else if(list.length===3)s.g.tri(list[0],list[1],list[2],patina,SANDED)
}
// Each opening is cut into a continuous copper sheet. Its free end is a
// semicircle returning to the glass, not a projecting round moulding.
function storeyBand(r:Reach,list:Cell[],k:number,detail:boolean,seams:number[]){
  const {run}=r,y=k*storey
  const low=slit.low+y,high=slit.high+y,mid=(low+high)/2,d=-glassInset
  const from=run.tip0,to=run.tip1
  const c0=from===undefined?undefined:from+slit.r,c1=to===undefined?undefined:to-slit.r
  const joints=detail?seams:[]
  // The lowest sheet reaches the soffit, visible past the ends of a tube.
  copper(r,0,tube.y+y-(k?0:tube.r),0,low,patina,joints)
  copper(r,0,high,0,tube.y+storey+y,patina,joints)
  r.strip(0,low,d,low+.2,shade(patina,1.09),SANDED,c0,c1)
  r.strip(d,high,0,high,patinaShade,SANDED,c0,c1)
  glaze(r,list,d,low,high,teal,solid,detail?frame:undefined,from,to)
  if(detail)r.rail(low+.23,d,frame,from,to,.05,.05)
  const p=r.s.at,g=r.s.g,n=detail?12:6
  for(const [tip,c,side] of [[from,c0,-1],[to,c1,1]] as const){
    if(tip===undefined||c===undefined)continue
    if(side<0)r.strip(0,low,0,high,patina,SANDED,undefined,tip)
    else r.strip(0,low,0,high,patina,SANDED,tip,undefined)
    for(let i=0;i<n;i++){
      const at=(j:number)=>{
        const a=-Math.PI/2+j*Math.PI/n,h=-side*Math.cos(a)
        return {x:c+side*slit.r*Math.cos(a),y:mid+slit.r*Math.sin(a),
          q:[r.s.grid.c*h,-Math.sin(a),r.s.grid.s*h] as XYZ}
      }
      const u=at(i),v=at(i+1)
      if(side>0)patch(r.s,[tip,u.y],[tip,v.y],[v.x,v.y],[u.x,u.y])
      else patch(r.s,[u.x,u.y],[v.x,v.y],[tip,v.y],[tip,u.y])
      const [b,f]=side<0?[d,0]:[0,d]
      g.smoothPanel([p(u.x,u.y,b),p(v.x,v.y,b),p(v.x,v.y,f),p(u.x,u.y,f)],
        [u.q,v.q,v.q,u.q],patinaShade,SANDED,0,0,1,1)
    }
  }
}
// The top storey stands back, turns through a quarter circle and meets an
// aluminium parapet which itself is inside the glass plane.
function crown(r:Reach,list:Cell[],k:number,detail:boolean,seams:number[]){
  const y=k*storey,d=-topInset,bottom=crownGlass+y
  glaze(r,list,d,bottom,spring+y,teal,solid,detail?frame:undefined)
  const n=detail?5:3
  for(const {a,b,n:lights} of list){
    for(let i=0;i<Math.max(1,lights);i++){
      const cut=(t:number)=>a!==undefined&&b!==undefined?a+(b-a)*t/lights:undefined
      const lo=i?cut(i):a,hi=lights>1&&i<lights-1?cut(i+1):b
      const l=lo===undefined?undefined:()=>lo,h=hi===undefined?undefined:()=>hi
      quarter(r,y,n,lights?teal:shade(solid,1.08),lights?GLASS:ALUMINUM,l,h)
      if(detail&&lo!==undefined)rib(r,lo,y,n)
    }
  }
  if(detail){
    r.rail(24.17-2*storey+y,d,frame,undefined,undefined,.05,.06)
    r.rail(spring+y,d,frame,undefined,undefined,.05,.05)
  }
  const joints=detail?seams:[]
  r.panels(-crownInset,crownTop+y,-crownInset,curbTop+y,pale,ALUMINUM,joints,.07)
  r.panels(-crownInset,curbTop+y,-curbInset,capTop+y,shade(pale,1.05),ALUMINUM,joints,.05)
  r.strip(-curbInset,capTop+y,-curbInset,capTop-.4+y,pale,ALUMINUM)
}
function quarter(r:Reach,y:number,n:number,c:Tint,m:number,
  a?:(h:number,d:number)=>number,b?:(h:number,d:number)=>number){
  const p=r.s.at
  const at=(i:number)=>{
    const t=i*Math.PI/2/n,q=-crownInset+crownRun*Math.cos(t),h=spring+y+crownRise*Math.sin(t)
    return {q,h,l:a?a(h,q):r.left(q),e:b?b(h,q):r.right(q),n:r.normal(Math.sin(t),Math.cos(t))}
  }
  for(let i=0;i<n;i++){
    const u=at(i),v=at(i+1)
    r.s.g.smoothPanel([p(u.e,u.h,u.q),p(v.e,v.h,v.q),p(v.l,v.h,v.q),p(u.l,u.h,u.q)],
      [u.n,v.n,v.n,u.n],c,m,3,i/n+7,1,1/n)
  }
}
function rib(r:Reach,x:number,y:number,n:number){
  const p=r.s.at,w=.028
  for(let i=0;i<n;i++){
    const at=(j:number,out:number)=>{
      const t=j*Math.PI/2/n
      return [spring+y+(crownRise+out)*Math.sin(t),-crownInset+(crownRun+out)*Math.cos(t)]
    }
    const [h,d]=at(i,.035),[z,e]=at(i+1,.035)
    r.s.g.quad(p(x+w,h,d),p(x+w,z,e),p(x-w,z,e),p(x-w,h,d),frame,ALUMINUM)
  }
}
function tubes(r:Reach,top:number,detail:boolean){
  const {run}=r
  for(let k=0;k<=top;k++){
    const y=tube.y+k*storey
    const edge=(elbow:number|undefined,dome:number|undefined,side:number)=>{
      if(elbow!==undefined){
        if(k===0)return (h:number)=>elbow-side*h
        if(k===top)return (h:number)=>elbow+side*h
        const x=elbow-side*(tube.r+.46)
        r.dome(x,y,side,detail)
        return ()=>x
      }
      if(dome===undefined)return undefined
      const x=dome-side*tube.r
      r.dome(x,y,side,detail)
      return ()=>x
    }
    // The upper tube also returns into the eastern side of the notch.
    const wrap=k===top&&run.dome0===-.45
    r.tube(y,detail,wrap?undefined:edge(run.elbow0,run.dome0,-1),edge(run.elbow1,run.dome1,1))
  }
  for(const [x,side] of [[run.elbow0,-1],[run.elbow1,1]] as const)
    if(x!==undefined)riser(r,x,side,tube.y,tube.y+top*storey,detail)
}
function riser(r:Reach,x:number,side:number,low:number,top:number,detail:boolean){
  const p=r.s.at,n=detail?8:4
  const at=(i:number)=>{
    const t=i*Math.PI/n,w=-Math.cos(t),out=Math.sin(t)
    const q=w*tube.r,{c,s}=r.s.grid
    return {x:x+q,d:tube.out+out*tube.r,y:low-side*q,z:top+side*q,n:[c*w-s*out,0,s*w+c*out] as XYZ}
  }
  for(let i=0;i<n;i++){
    const a=at(i),b=at(i+1)
    r.s.g.smoothPanel([p(b.x,b.y,b.d),p(b.x,b.z,b.d),p(a.x,a.z,a.d),p(a.x,a.y,a.d)],
      [b.n,b.n,a.n,a.n],zinc,ALUMINUM,0,0,1,1)
  }
  for(const e of [-1,1]){
    const q=e*tube.r,u=[p(x+q,low-side*q,0),p(x+q,top+side*q,0),p(x+q,top+side*q,tube.out),p(x+q,low-side*q,tube.out)]
    if(e<0)u.reverse()
    r.s.g.quad(u[0],u[1],u[2],u[3],'#9d9da5',ALUMINUM)
  }
}
const seamsOf=(r:Reach)=>{
  const {style,lead}=r.run,list:number[]=[]
  if(style==='panes'){list.push(r.length-lead+.36);return list}
  const start=r.run.m0===0?r.length-lead+light/2:lead-light/2
  const step=r.run.m0===0?-module:module
  for(let x=start;x>0&&x<r.length;x+=step)list.push(x)
  return list.sort((a,b)=>a-b)
}
function wing(s:Section,runs:Run[],top:number,detail:boolean){
  for(const run of runs){
    const upper=new Reach(s,run)
    const lower=new Reach(s,run,run.dome0===undefined?run.m0:0,run.dome1===undefined?run.m1:0)
    const list=cells(run,upper.length),seams=seamsOf(upper)
    if(run.service)serviceWall(upper,list,detail)
    else groundFloor(upper,list,detail)
    for(let k=0;k<top;k++)storeyBand(lower,list,k,detail,seams)
    crown(upper,list,top,detail,seams)
    tubes(upper,top,detail)
    // Drip ledge between the glass foot and the highest tube.
    upper.strip(tube.out,tube.y+top*storey+tube.r,-topInset,crownGlass+top*storey+.03,shade(steel,1.05),ALUMINUM)
  }
}
// The receiving door and store room occupy the west part of this front.
function serviceWall(r:Reach,list:Cell[],detail:boolean){
  const {s}=r,d=-baseInset,glass=list[13].a!-.09
  const start=r.left(d),top=13.14,c='#b9ab9b'
  const door=[4.75,5.66],dock=[7.72,10.12],opening=12.22
  r.strip(d,footing,d,ground,'#a7a49c',SANDSTONE)
  r.strip(d,top,tube.out,tube.y-tube.r,'#7e8c8c',ALUMINUM)
  const rows=detail?6:1
  for(let i=0;i<rows;i++){
    const y=ground+(opening-ground)*i/rows,z=ground+(opening-ground)*(i+1)/rows
    s.face(start,dock[0],y,z,d,shade(c,.97+.05*(i%3)/2),SANDSTONE,-1,-1)
    s.face(dock[1],glass,y,z,d,shade(c,.97+.05*(i%3)/2),SANDSTONE,-1,-1)
  }
  s.face(start,glass,opening,top,d,c,SANDSTONE,-1,-1)
  const p=s.at,back=d-3.2,[a,b]=dock,q=s.g
  q.quad(p(a,ground,back),p(a,opening,back),p(a,opening,d),p(a,ground,d),'#74706a')
  q.quad(p(b,ground,d),p(b,opening,d),p(b,opening,back),p(b,ground,back),'#74706a')
  q.quad(p(b,opening,back),p(b,opening,d),p(a,opening,d),p(a,opening,back),'#64625e')
  s.lid(a,b,back,d+.02,ground+.01,'#8b867e')
  s.face(a,b,ground,opening,back,'#5b5e60',LOUVER)
  s.face(door[0],door[1],ground+.05,11.86,d+.03,'#7fa0ac',ALUMINUM)
  for(const x of [7.0,10.14,13.5])s.block(x,x+.7,ground,top,d-.02,d+.13,'#b3c2c3',ALUMINUM)
  glaze(r,list,d,ground,top,teal,solid,detail?frame:undefined,glass)
  if(!detail)return
  s.box((a+b)/2,opening-.03,d-1.1,1.5,.04,.16,'#fff0d2',LIGHT)
  for(const y of [ground+.05,10.45,12.25])r.rail(y,d,frame,glass,undefined,.055,.065)
}
// A free-standing copper sheet closes three storeys of each notch. The
// stadium-shaped cut is deep enough to see the curtain wall behind it.
function screen(s:Section,runs:Run[],detail:boolean){
  const outer=new Reach(s,runs[0]),far=new Reach(s,runs[2])
  const inner=new Reach(s,runs[1]),top=se.top
  for(const [i,r] of [outer,inner,far].entries()){
    const list=cells(r.run,r.length)
    glaze(r,list,-baseInset,ground,13.14,teal,solid,detail?frame:undefined)
    r.strip(-baseInset,footing,-baseInset,ground,'#a7a49c',SANDSTONE)
    crown(r,list,top,detail,[])
    if(i===1){
      for(let k=0;k<top;k++){
        const y=13.14+k*storey
        glaze(r,list,-glassInset,y+1.1,y+storey,teal,solid,detail?frame:undefined)
        r.strip(-glassInset,y,-glassInset,y+1.1,shade(solid,.86),ALUMINUM)
      }
      r.strip(-glassInset,13.14+top*storey,-glassInset,crownGlass+top*storey,solid,ALUMINUM)
    }else r.strip(0,13.14,0,crownGlass+top*storey,patinaShade,SANDED,
      i?-glassInset:0,r.length+(i?0:glassInset))
    r.strip(0,crownGlass+top*storey,-topInset,crownGlass+top*storey+.03,shade(steel,1.05),ALUMINUM)
  }
  const wide=notch.east-notch.west
  const south=runs[0].from[1]>0
  // Work from the outside: the slot is symmetrical in the building grid.
  const f=south?s.turn(notch.west,se.south):s.turn(notch.east,se.north,Math.PI)
  const [a,b]=south?notch.slot.map(u=>u-notch.west):notch.slot.map(u=>notch.east-u).reverse()
  const {low,high,from,to,thickness}=notch,r=(b-a)/2,mid=(a+b)/2,back=-thickness
  const p=f.at,g=f.g,n=detail?14:8
  const joints=[low,15.835,17.95,20.407,22.7,24.98,high]
  const pieces=(x:number,z:number,y:number,h:number)=>{
    const rows=detail?joints.filter(v=>v>y&&v<h):[]
    for(let i=0;i<=rows.length;i++)
      f.face(x,z,i?rows[i-1]:y,i<rows.length?rows[i]:h,0,shade(patina,1+.05*(i%3-1)),SANDED,-1,-1)
  }
  pieces(0,a,low,high)
  pieces(b,wide,low,high)
  f.face(a,b,low,from,0,patina,SANDED)
  f.face(a,b,to,high,0,patina,SANDED)
  const {c,s:sin}=f.grid
  for(const [cy,side] of [[from+r,-1],[to-r,1]] as const)for(let i=0;i<n;i++){
    const at=(j:number)=>{
      const t=Math.PI*j/n
      return {x:mid-r*Math.cos(t),y:cy+side*r*Math.sin(t),q:[c*Math.cos(t),-side*Math.sin(t),sin*Math.cos(t)] as XYZ}
    }
    const u=at(i),v=at(i+1),edge=side>0?to:from
    if(side>0)patch(f,[v.x,v.y],[v.x,edge],[u.x,edge],[u.x,u.y])
    else patch(f,[v.x,edge],[v.x,v.y],[u.x,u.y],[u.x,edge])
    const wrap=[p(u.x,u.y,back),p(v.x,v.y,back),p(v.x,v.y,0),p(u.x,u.y,0)],normals=[u.q,v.q,v.q,u.q]
    if(side<0)g.smoothPanel([wrap[3],wrap[2],wrap[1],wrap[0]],normals,patinaShade,SANDED,0,0,1,1)
    else g.smoothPanel(wrap,normals,patinaShade,SANDED,0,0,1,1)
  }
  g.quad(p(a,from+r,back),p(a,to-r,back),p(a,to-r,0),p(a,from+r,0),patina,SANDED)
  g.quad(p(b,from+r,0),p(b,to-r,0),p(b,to-r,back),p(b,from+r,back),patina,SANDED)
  f.lid(0,wide,back,0,high,shade(patina,1.08),SANDED)
  g.quad(p(wide,low,back),p(wide,low,0),p(0,low,0),p(0,low,back),patinaShade,SANDED)
  // Seen from beneath, the rear side has the same opening in it.
  for(const [x,z,y,h] of [[0,a,low,high],[b,wide,low,high],[a,b,low,from],[a,b,to,high]])
    g.quad(p(x,y,back),p(x,h,back),p(z,h,back),p(z,y,back),patinaShade,SANDED)
  if(!south)return
  const wrap=new Reach(s,runs[2])
  wrap.tube(tube.y+top*storey,detail,()=>.1)
}
export function wings(s:Section,detail:boolean){
  wing(s,nwRuns,nw.top,detail)
  wing(s,seRuns,se.top,detail)
  for(const runs of notchRuns)screen(s,runs,detail)
}
