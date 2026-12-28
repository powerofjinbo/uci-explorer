import { ALUMINUM, MEMBRANE, WALL } from './mesh'
import type { Section } from './construction'
import type { XY } from './surveySites'
import {
  annexPlan, annexHeight, detachedPlan, detachedHeight, trailerPlan, trailerHeight, roofHatches,
} from './engineeringAnnexPlan'

const cream='#e4dec9',zinc='#adaea5'
type Height=(u:number,v:number)=>number
const sorted=(a:number[])=>Array.from(new Set(a)).sort((x,y)=>x-y)

// Split the roof at the ridge lines and each step in plan. The soffit stays
// level, leaving a subtly changing fascia depth along each of the short ends.
function roof(s:Section,near:boolean,p:XY[],h:Height,soffit:number,
              ridgesU:number[],ridgesV:number[],finish:string) {
  const U=sorted([...p.map(q=>q[0]),...ridgesU])
  const V=sorted([...p.map(q=>q[1]),...ridgesV])
  const P=(u:number,v:number)=>s.at(u,h(u,v),v)
  for(let j=1;j<V.length;j++){
    const v=V[j-1],f=V[j],mid=(v+f)*.5
    const cuts=p.filter(([,z],i)=>(mid>z)!==(mid>p[(i+1)%p.length][1])).map(q=>q[0])
    for(let i=1;i<U.length;i++){
      const u=U[i-1],b=U[i]
      if(!(cuts.filter(x=>x>u).length%2))continue
      s.g.quad(P(u,v),P(u,f),P(b,f),P(b,v),finish,MEMBRANE,b-u,f-v)
      s.g.quad(s.at(u,soffit,v),s.at(b,soffit,v),s.at(b,soffit,f),s.at(u,soffit,f),'#c5bea5')
    }
  }
  s.edges(p,(t,i,L)=>{
    const [x,z]=p[(i+1)%p.length],[x2,z2]=p[i]
    const du=(x2-x)/L,dv=(z2-z)/L
    const breaks=sorted([0,L,...(du?U.map(u=>(u-x)/du):V.map(v=>(v-z)/dv)).filter(d=>d>0&&d<L)])
    const H=(d:number)=>h(x+du*d,z+dv*d)
    const w=t.at
    for(let j=1;j<breaks.length;j++){
      const a=breaks[j-1],b=breaks[j],y=H(a),e=H(b)
      t.g.quad(w(b,soffit,0),w(b,e,0),w(a,y,0),w(a,soffit,0),cream,WALL)
      if(near){
        t.g.quad(w(b,e-.053,.012),w(b,e+.012,.012),w(a,y+.012,.012),w(a,y-.053,.012),zinc,ALUMINUM)
        t.g.quad(w(a,y+.012,-.064),w(a,y+.012,.012),w(b,e+.012,.012),w(b,e+.012,-.064),zinc,ALUMINUM)
      }
    }
    if(!near)return
    const sections=Math.round(L/3.657)
    for(let j=1;j<sections;j++){
      const a=L*j/sections
      t.block(a-.014,a+.014,soffit,H(a)-.05,-.005,.017,'#aca799')
    }
    t.block(0,L,soffit-.018,soffit+.014,-.062,.009,'#b7b19f',ALUMINUM)
  })
}
function vent(s:Section,u:number,v:number,y:number,near:boolean) {
  s.post(u,y-.035,v,.164,.082,'#706e65',10,.151)
  s.post(u,y+.045,v,.082,.211,zinc,10,.077,ALUMINUM)
  if(near){
    s.post(u,y+.218,v,.084,.052,'#514c42')
    s.post(u,y+.27,v,.135,.056,'#c5c4bd',10,.057,ALUMINUM)
  }
}
export function annexRoofs(s:Section,near:boolean) {
  roof(s,near,annexPlan,annexHeight,14.68,[.032],[-.22],'#ad6965')
  roof(s,near,detachedPlan,detachedHeight,14.326,[26.1455],[-3.544],'#b17570')
  for(const v of [4.29,7.95])vent(s,11.15,v,annexHeight(11.15,v),near)
}
export function trailerRoof(s:Section,near:boolean) {
  roof(s,near,trailerPlan,trailerHeight,15.052,[-8,28],[23.966,27.43,30.78],'#e1ddd0')
  for(const [x,z] of roofHatches){
    const t=s.turn(x,z),h=trailerHeight(x,z)
    t.block(-.69,.69,h-.031,h+.111,-.665,.665,'#898986',ALUMINUM)
    t.block(-.745,.745,h+.111,h+.18,-.717,.717,'#c6c6bc',ALUMINUM)
    if(!near)continue
    t.block(-.688,.688,h+.18,h+.21,-.66,.66,'#d6d4c9',MEMBRANE)
    for(const u of [-.43,.43]){
      t.box(u,h+.205,-.676,.156,.057,.107,'#8e918a',ALUMINUM)
      t.box(u,h+.143,.727,.081,.106,.04,'#89867e',ALUMINUM)
    }
  }
  for(const x of [17.01,24.41])vent(s,x,23.636,trailerHeight(x,23.636),near)
}
