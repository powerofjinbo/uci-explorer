import type { Section } from './construction'
import { CONCRETE, MEMBRANE, SANDED } from './mesh'
import { band } from './crawfordHallBand'
import { arch, buff, buffShade, deck, linkEnd, linkRoof, linkStart, linkTop, linkU, red } from './crawfordHallPlan'

// Two rendered walls follow the grid of the gymnasium. A segmental vault
// leaves the courtyard axis open between the flights on either side.
export function crawfordHallLink(s:Section,detail:boolean){
  const {v,radius,crown,half}=arch,axis=crown-radius
  const n=detail?20:8,limit=Math.asin(half/radius)
  const arc=Array.from({length:n+1},(_,i)=>{
    const t=limit*(2*i/n-1)
    return [radius*Math.sin(t),i%n?axis+radius*Math.cos(t):deck]
  })
  for(const k of [-1,1]){
    const t=s.turn(k*linkU,v,-k*Math.PI/2),p=t.at
    const left=k>0?v-linkEnd:linkStart-v,right=k>0?v-linkStart:linkEnd-v
    t.face(left,-half,deck-.12,linkTop,0,buff,SANDED)
    t.face(half,right,deck-.12,linkTop,0,buff,SANDED)
    for(let i=0;i<n;i++){
      const [a,y]=arc[i],[b,h]=arc[i+1]
      t.g.quad(p(b,h,0),p(b,linkTop,0),p(a,linkTop,0),p(a,y,0),buff,SANDED)
      // A pale projecting ring outlines the opening.
      const grow=(1+.14/radius),q=(x:number,z:number,d:number)=>p(x*grow,axis+(z-axis)*grow,d)
      t.g.quad(p(b,h,.045),q(b,h,.045),q(a,y,.045),p(a,y,.045),'#e8e2d2',SANDED)
      if(!detail)continue
      t.g.quad(q(b,h,.045),q(b,h,0),q(a,y,0),q(a,y,.045),'#d8d0be',SANDED)
      t.g.quad(p(b,h,0),p(b,h,.045),p(a,y,.045),p(a,y,0),'#d8d0be',SANDED)
    }
    // Low upstands line both edges of the flat roof.
    t.block(left,right,linkRoof-.05,linkTop,-.22,-.0005,'#dccfb2')
  }
  const p=s.at
  for(let i=0;i<n;i++){
    const [a,y]=arc[i],[b,h]=arc[i+1]
    s.g.quad(p(-linkU,y,v+a),p(linkU,y,v+a),p(linkU,h,v+b),p(-linkU,h,v+b),buffShade,SANDED)
  }
  s.lid(-linkU,linkU,v-half,v+half,deck,'#b7ab9b',CONCRETE)
  s.lid(-linkU+.2,linkU-.2,linkStart,linkEnd,linkRoof,red,MEMBRANE)
  s.g.mapUV(0,0,linkEnd-linkStart,0,linkEnd-linkStart,2*linkU,0,2*linkU)
  if(!detail)return
  s.post(-.85,linkRoof,21.9,.09,.22,'#aaa59b',8)
  // Recessed lights and a drip at the crown of the passage.
  for(const k of [-1,0,1])s.box(k*3.4,crown-.05,v,.34,.05,.34,'#efe6d0')
  band(s,[[-linkU+.4,v+half-.02],[linkU-.4,v+half-.02]],[[0,deck],[0,deck+.1],[-.02,deck+.1]],'#a5997f',false,SANDED,true)
}
