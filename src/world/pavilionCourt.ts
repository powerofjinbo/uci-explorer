import {bikeBank} from './fixtures'
import {pavilionGarden} from './pavilionGarden'
import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import {metric,pavilionGrid,type XY} from './surveySites'
import {ALUMINUM,CONCRETE,FORMED,GRANITE,TERRAZZO,type Batch} from './mesh'
import {
  courts,courtyard,entranceStairs,bank,eastGrade,path,rampLow,rampHigh,rampTurn,apron,parking,type Plaza,type OutsideStair,
} from './pavilionSite'
import {ash,steel,silver,iron} from './pavilionPlan'

const sand='#d2c6af',ochre='#ceac7c'
type Line=(pt:XY)=>number
// Split triangles where either the drainage direction or the paving
// changes. Adjacent colours share an edge, including at oblique cuts.
function divide(poly:XY[],distance:Line){
  const a:XY[]=[],b:XY[]=[]
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length]
    const x=distance(p),y=distance(q)
    if(x>=-.00001)a.push(p)
    if(x<=.00001)b.push(p)
    if(Math.abs(x)>.00001&&Math.abs(y)>.00001&&x*y<0){
      const t=x/(x-y)
      const pt:XY=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
      a.push(pt)
      b.push(pt)
    }
  }
  return [a,b].filter(p=>p.length>2)
}
function surface(s:Section,c:Plaza){
  const {ring,grade}=c,g=s.g
  const pt=([u,v]:XY,d=0)=>s.at(u,grade(u,v)+d,v)
  const lines:Line[]=c===courtyard?[
    pt=>metric(path,...pt)[0],
    pt=>metric(path,...pt)[0]+19.981,
    pt=>metric(path,...pt)[1]+.841,
    pt=>metric(path,...pt)[1]-.841,
    pt=>metric(path,...pt)[1]+3.51,
    p=>p[1]-5.616,p=>p[1]-11.867,
  ]:[]
  const triangles=ShapeUtils.triangulateShape(ring.map(p=>new Vector2(...p)),[])
  for(const [a,b,d]of triangles){
    let parts=[[ring[a],ring[d],ring[b]]]
    for(const line of lines)parts=parts.flatMap(p=>divide(p,line))
    for(const poly of parts){
      const z=poly.reduce((sum,p)=>sum+metric(path,...p)[1],0)/poly.length
      const stripe=c===courtyard&&Math.abs(z)<.841
      for(let i=1;i<poly.length-1;i++){
        const a=poly[0],b=poly[i],d=poly[i+1]
        if(Math.abs((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]))<.000004)continue
        g.tri(pt(a),pt(b),pt(d),stripe?ochre:sand,CONCRETE)
        const uv=(p:XY)=>stripe?metric(path,...p):p
        g.mapUV(...uv(a),...uv(b),...uv(d))
      }
    }
  }
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    g.quad(pt(a,-.849),pt(a),pt(b),pt(b,-.849),ash,FORMED)
  }
}

function steps(base:Section,t:OutsideStair){
  const {frame:f,levels:[lo,mid,hi],run:[a,b,c,d],left,right,count}=t
  const s=base.turn(f.x,f.z,f.angle),w=right-left,center=(left+right)*.5
  const plate=(from:number,to:number,y:number,edge:boolean)=>{
    s.block(from,to,lo-.651,y,left,right,'#c6bba6',CONCRETE)
    if(edge){
      s.box(from+.067,y+.003,center,.064,.011,w-.021,'#69665b')
      s.box(from+.012,y-.013,center,.026,.029,w+.003,'#d6cfc0')
    }
  }
  const flight=(x:number,u:number,h:number,k:number,n:number)=>{
    const length=(u-x)/n
    for(let j=0;j<n;j++)plate(x+j*length,x+(j+1)*length,h+(k-h)*(j+1)/n,true)
  }
  flight(a,b,lo,mid,count[0])
  flight(c,d,mid,hi,count[1])
  plate(b,c,mid,false)
  for(const v of t.rails){
    const rail=(x:number,u:number,h:number,k:number,z:number,r:number)=>
      s.pipe([x,h,z],[u,k,z],r,silver,8)
    for(const [x,y] of [[a+.157,lo+.151],[b-.119,mid],[c+.121,mid+.154],[d-.108,hi]]){
      s.post(x,y-.071,v,.026,.981,steel,8,.026,ALUMINUM)
      s.post(x,y-.009,v,.069,.027,iron,8,.069,ALUMINUM)
    }
    for(const [dh,th]of [[.936,.028],[.42,.018]]){
      const p=lo+dh+.141,q=mid+dh+.14
      rail(a-.434,a,p,p,v,th)
      rail(a,b,p,mid+dh,v,th)
      rail(b,c,mid+dh,q,v,th)
      rail(c,d,q,hi+dh,v,th)
      rail(d,d+.353,hi+dh,hi+dh,v,th)
      if(dh>.6)for(const [x,y,u]of [[a-.434,p,a+.027],[d+.353,hi+dh,d-.026]]){
        rail(x,x,y,y-.247,v,th)
        rail(x,u,y-.247,y-.247,v,th)
      }
    }
  }
  for(const [z,sign]of [[left,-1],[right,1]]){
    const v=z+sign*.093
    const pts:XY[]=[[a-.456,lo],[a,lo],[b,mid],[c,mid],[d,hi],[d+.553,hi]]
    const p=(i:number,h:number,offset=0)=>s.at(pts[i][0],pts[i][1]+h,v+offset)
    for(let i=1;i<pts.length;i++){
      s.g.quad(p(i-1,.182,-.106),p(i-1,.182,.106),p(i,.182,.106),p(i,.182,-.106),sand,GRANITE)
      s.g.quad(p(i-1,.182,.106),p(i-1,-1.413,.106),p(i,-1.413,.106),p(i,.182,.106),ash,FORMED)
      s.g.quad(p(i-1,-1.413,-.106),p(i-1,.182,-.106),p(i,.182,-.106),p(i,-1.413,-.106),ash,FORMED)
    }
  }
}
function rails(s:Section){
  const guard=(plaza:Plaza,i:number,j:number,inside=false)=>{
    const a=plaza.ring[i],b=plaza.ring[j]
    const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.hypot(b[1]-a[1],b[0]-a[0])
    const y=plaza.grade(...a),h=plaza.grade(...b)
    const q=s.turn(...a,ang)
    const n=Math.ceil(w/1.571)
    for(let i=0;i<=n;i++){
      const u=.086+i*(w-.172)/n
      const base=y+(h-y)*u/w
      q.box(u,base+.513,.043,.041,1.061,.049,steel,ALUMINUM)
      q.box(u,base+.011,.043,.076,.028,.093,iron,ALUMINUM)
    }
    const rod=(dh:number,dz:number,r:number)=>q.pipe([0,y+dh,dz],[w,h+dh,dz],r,silver,6)
    rod(.049,.024,.059)
    rod(1.036,.049,.034)
    for(let i=1;i<7;i++)rod(.064+i*.135,.049,.016)
    if(inside)return
    rod(.881,.123,.027)
    for(const [u,base]of [[0,y],[w,h]]){
      const sign=u===0?-1:1
      q.pipe([u,base+.881,.123],[u+.288*sign,base+.881,.123],.027,silver)
      q.pipe([u+.288*sign,base+.881,.123],[u+.288*sign,base+.561,.123],.027,silver)
      q.pipe([u+.288*sign,base+.561,.123],[u,base+.561,.05],.027,silver)
    }
  }
  guard(rampLow,0,1)
  guard(rampLow,2,3)
  guard(rampHigh,1,2)
  guard(rampHigh,3,0)
  for(let i=0;i<3;i++)guard(rampTurn,i,i+1,true)
  bikeBank(s.g,s.at(-45.466,parking.grade(-45.466,-8.48),-8.48),s.grid.angle+Math.PI*.5,5,.0097)
  for(const [u,v]of [[-41.128,-1.337],[-38.206,-1.408]]){
    const y=apron.grade(u,v)
    s.post(u,y-.311,v,.066,1.313,'#d6a043',10)
    s.post(u,y+.89,v,.069,.047,'#e6d09d',10)
  }
  s.box(-44.451,.017,-11.436,6.316,.166,.163,ash,FORMED)
}

function retaining(s:Section){
  for(let i=1;i<bank.length;i++){
    const a=bank[i-1],b=bank[i]
    const y=.5*(eastGrade(...a)+eastGrade(...b))
    const length=Math.hypot(a[0]-b[0],a[1]-b[1])
    const q=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
    q.box(length*.5,y-.169,.113,length+.08,.877,.377,'#bfb29b',FORMED)
    q.box(length*.5,y+.259,.114,length+.116,.093,.422,'#d3c6ac',TERRAZZO)
  }
}

export function pavilionCourt(g:Batch){
  const s=new Section(g,pavilionGrid)
  for(const c of courts)surface(s,c)
  for(const t of entranceStairs)steps(s,t)
  retaining(s)
  rails(s)
  pavilionGarden(s)
}
