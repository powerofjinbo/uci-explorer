import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDED,type XYZ} from './mesh'
import {bone,cream,frame,offwhite,stone,tint,trim} from './servicesFabric'

// Each precast bay is splayed on all four sides. The band under the
// windows has a roughly 1:1 outward fall in the service-road sections.
// Keep the slant on the sky-facing surfaces, including at distance.
const front=.511,back=-.47,low=4.29,sill=5.238,head=6.917,high=7.553
type Row=[x:number,h:number,v:number]
function cheek(t:Section,a:Row,b:Row,c:Row,d:Row,color:string){
  t.g.quad(t.at(...a),t.at(...b),t.at(...c),t.at(...d),color,SANDED)
}

function surround(t:Section,x:number,w:number){
  const half=w*.26,r=w*.427
  const p=x-r,q=x+r,l=x-half,u=x+half
  cheek(t,[p,low,front],[q,low,front],[u,sill,back],[l,sill,back],bone)
  cheek(t,[p,high,front],[l,head,back],[u,head,back],[q,high,front],cream)
  cheek(t,[p,low,front],[l,sill,back],[l,head,back],[p,high,front],cream)
  cheek(t,[q,low,front],[q,high,front],[u,head,back],[u,sill,back],bone)
}

export function serviceBays(t:Section,length:number,n:number,detail:boolean){
  const w=length/n
  const r=w*.427
  const lip=(height:number,v:number)=>Array.from([0,length],x=>t.at(x,height,v)) as [XYZ,XYZ]
  const [a,b]=lip(high,front),[c,d]=lip(7.863,-.239)
  t.g.quad(a,b,d,c,offwhite,SANDED,length,.816)
  t.g.tri(a,c,t.at(0,high,-.239),bone,SANDED)
  t.g.tri(b,t.at(length,high,-.239),d,bone,SANDED)
  // The shadow line under the apron continues around all four indents.
  t.block(0,length,4.065,low,-.717,front,stone,SANDED)
  t.block(0,length,7.722,7.944,-.713,-.228,offwhite,SANDED)
  for(let i=0;i<n;i++){
    const x=w*(i+.5),p=x-w*.26,q=x+w*.26
    surround(t,x,w)
    // The vertical blinds seen on the office band close behind select
    // lights. Keep clear glass between the open slats and the sash.
    const blind=(i===n-6||i===n-9||i===n-2)&&n>=8
    t.face(p,q,sill,head,back-.012,blind?'#454743':tint,GLASS)
    if(detail){
      for(const u of [p,q])t.box(u,(head+sill)*.5,back,.045,head-sill,.117,trim,ALUMINUM)
      for(const h of [sill+.039,head-.031])t.box(x,h,back,w*.52,.074,.107,frame,ALUMINUM)
      if(blind)for(let j=1;j<9;j++){
        const u=p+(q-p)*j/9
        t.face(u-.007,u+.008,sill+.067,head-.062,back-.004,'#68665e',ALUMINUM)
      }
    }
  }
  for(let i=0;i<=n;i++){
    const x=w*i,d=w/2-r
    const l=i>0?x-d:x,u=i<n?x+d:x
    t.face(l,u,low,high,front,offwhite,SANDED)
    if(detail&&i>0&&i<n){
      t.box(x,5.933,front+.004,.011,3.362,.01,'#b1a99e')
      t.box(x,4.175,front+.004,.013,.225,.011,'#aca08f')
    }
  }
  if(detail){
    t.box(length/2,4.098,front+.001,length,.016,.008,'#ada597')
    t.box(length/2,7.555,front-.013,length,.027,.042,cream,SANDED)
  }
  for(const x of [0,length])
    t.box(x,5.827,-.089,.052,3.487,1.202,offwhite,SANDED)
}
