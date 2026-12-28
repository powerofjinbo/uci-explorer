import {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,MULCH,PLINTH_BLOCK,SANDED,TERRACOTTA,WOOD,type Batch,type XYZ} from './mesh'
import type {GradeField} from './studentGradeField'
import {bonneyGrid,quresheyGrid,type XY} from './surveySites'
import {mainPosts,x0,z0} from './quresheyPlan'
import {yard} from './quresheyYard'
import {bonneyLevel,courtAxis,courtGrade,gardens,memoryLane,paving,qrl,retaining} from './bonneySite'

function pave(s:Section,field:GradeField){
  const main=field===paving
  for(const {a,b,c,finish} of field.faces){
    const soil=finish==='earth',lane=finish==='red',curb=finish==='gutter'
    const color=soil?'#73543c':lane?'#bd8c73':curb?'#c5b9a5':main?'#ccb195':'#b9b2a8'
    const material=soil?MULCH:lane?TERRACOTTA:curb?SANDED:CONCRETE
    s.g.tri(s.at(...a),s.at(...b),s.at(...c),color,material)
    if(soil||curb)continue
    // Put the contraction joints on the steel grid. The shorter
    // stretcher courses in Memory Lane run across the direction of travel.
    const uv=([x,,z]:XYZ):XY=>{
      if(!main)return [x,z]
      const [u,v]=courtAxis(x,z)
      if(lane)return [(v-memoryLane.v)*.0794/.2032,(u-memoryLane.a)*.305/.1016]
      return [u-x0,v-z0]
    }
    s.g.mapUV(...uv(a),...uv(b),...uv(c))
  }
  for(const {a,b,drop} of field.edges){
    const foot=([x,y,z]:XYZ)=>s.at(x,y-drop,z)
    for(const [p,q] of [[a,b],[b,a]]){
      s.g.quad(foot(p),foot(q),s.at(...q),s.at(...p),'#a08f7e',SANDED)
    }
  }
}

function edging(s:Section){
  for(const {path} of gardens){
    const n=path.length
    const normal=(a:XY,b:XY):XY=>{
      const x=b[0]-a[0],z=b[1]-a[1],d=Math.hypot(x,z)
      return [-z/d,x/d]
    }
    const cap=path.map((p,i)=>{
      const a=normal(path[(i+n-1)%n],p),b=normal(p,path[(i+1)%n])
      const k=.098/Math.max(.56,1+a[0]*b[0]+a[1]*b[1])
      const h=courtGrade(...p)+.014
      return {x:p[0]+(a[0]+b[0])*k,z:p[1]+(a[1]+b[1])*k,h}
    })
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=path[i],b=path[j],p=cap[i],q=cap[j]
      const u=s.at(a[0],p.h,a[1]),v=s.at(b[0],q.h,b[1]),w=s.at(p.x,p.h,p.z),r=s.at(q.x,q.h,q.z)
      s.g.quad(u,w,r,v,'#c5b49b',EXPOSED)
      s.g.quad(s.at(p.x,p.h-.131,p.z),s.at(q.x,q.h-.131,q.z),r,w,'#a3947b',EXPOSED)
      s.g.quad(s.at(b[0],q.h-.046,b[1]),s.at(a[0],p.h-.046,a[1]),u,v,'#ac9983',EXPOSED)
    }
  }
}

function northWall(s:Section){
  for(let i=1;i<retaining.length;i++){
    const [x,z]=retaining[i-1],[a,b]=retaining[i]
    const t=s.turn(x,z,Math.atan2(b-z,a-x)),w=Math.hypot(b-z,a-x)
    t.block(-.031,w+.031,1.285,4.762,-.196,.052,'#c0a181',PLINTH_BLOCK)
    t.block(-.053,w+.053,4.762,4.826,-.227,.086,'#dac3a6',SANDED)
    const n=Math.round(w/2.058)
    for(let j=0;j<n;j++)t.box(j*w/n,4.302,.056,.014,.857,.018,'#947b67')
  }
}

const level=(x:number,z:number)=>paving.level(...qrl(x,z))??courtGrade(...qrl(x,z))
function pads(s:Section){
  // Light exposed-aggregate bearing squares under the steel shoes.
  for(const [x,z] of mainPosts){
    const d=z<12?.267:.454
    const at=(u:number,v:number)=>s.at(x+u,level(x+u,z+v)+.012,z+v)
    s.g.quad(at(-d,-d),at(-d,d),at(d,d),at(d,-d),'#bbb9ad',EXPOSED)
  }
  const {a,b,v,half}=memoryLane
  for(const side of [-1,1]){
    const left=side>0?v+half-.157:v-half
    const point=(x:number,z:number)=>s.at(x,level(x,z)+.009,z)
    for(let i=0;i<28;i++){
      const x=a+i*(b-a)/28+.002,u=a+(i+1)*(b-a)/28-.002
      s.g.quad(point(x,left),point(x,left+.157),point(u,left+.157),point(u,left),
        i%5?'#c79683':'#c08c7e',SANDED)
    }
  }
}

function bench(s:Section){
  const [x,,z]=s.at(0,0,0),h=bonneyLevel(x,z)!
  const oak='#a87550',end='#92664a'
  for(const i of [-1,1]){
    const x=i*.786
    for(const v of [-.218,.218]){
      const [a,,b]=s.at(x,0,v),g=bonneyLevel(a,b)??h
      s.block(x-.038,x+.038,g-.08,h+(v<0?.893:.617),v-.037,v+.037,end,WOOD)
    }
    s.box(x,h+.627,0,.094,.043,.607,oak,WOOD)
    s.box(x,h+.382,0,.079,.108,.546,end,WOOD)
  }
  for(let i=0;i<5;i++)s.box(0,h+.459,.237-i*.098,1.507,.046,.083,oak,WOOD)
  for(const y of [.47,.845])s.box(0,h+y,-.216,1.53,.091,.056,end,WOOD)
  for(let i=0;i<15;i++)s.box((i-7)*.098,h+.673,-.217,.067,.334,.044,oak,WOOD)
  s.box(0,h+.84,-.182,.258,.069,.014,'#a78c5d',ALUMINUM)
}

export function bonneyCourt(g:Batch){
  const s=new Section(g,bonneyGrid),q=new Section(g,quresheyGrid)
  pave(s,paving)
  pave(q,yard)
  edging(s)
  northWall(s)
  pads(q)
  bench(q.turn(-4.821,20.224,Math.PI))
  bench(q.turn(-5.743,10.841))
}
