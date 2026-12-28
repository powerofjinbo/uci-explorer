import type {Section} from './construction'
import {ALUMINUM,LIGHT,SANDED,shade,type XYZ} from './mesh'
import {apron,bay,crest,grade,long,short,shoulder,soffit,supports} from './schneidermanPlan'
import {outlineAt,type XY} from './surveySites'

const ivory='#f0e6d1',returnFace='#ded2bc',under='#dbd0ba'

// Each cast pier has two blade-like wings. Viewed in plan they form a V
// with a short central web at the back. The crease is open to the sky;
// the blades widen from a narrow toe then taper again above the roof.
function blade(s:Section,detail:boolean){
  const {g,at}=s
  const cuts=[
    [grade-.158,.246,.277],[soffit-.214,.656,1.041],
    [soffit,.685,1.106],[shoulder,.706,1.159],[shoulder+.221,.649,1.028],[crest,.238,.325],
  ]
  function loop(w:number,d:number):XY[]{
    const a=.093
    return [[-w,d-.089],[-w+a,d],[0,.136],[w-a,d],[w,d-.089],
      [.068,-.015],[.068,-.232],[-.068,-.232],[-.068,-.015]]
  }
  let lower:XYZ[]=[]
  for(let i=0;i<cuts.length;i++){
    if(!detail&&i!==0&&i!==3&&i!==5)continue
    const [y,w,d]=cuts[i]
    const section=loop(w,d)
    const ring=section.map(([u,v])=>at(u,y,v))
    if(lower.length){
      for(let j=0;j<ring.length;j++){
        const k=(j+1)%ring.length
        g.quad(lower[j],lower[k],ring[k],ring[j],j===2?returnFace:j===6?'#d5cbb9':ivory,SANDED)
      }
    }
    if(y===crest)g.cap(outlineAt(s.grid,section),[],y,returnFace,SANDED)
    lower=ring
  }
}

function canopy(s:Section,detail:boolean,corner:number){
  const {g,at}=s
  const w=bay/2
  // Taper both ends of a bay toward the cleft in the column. The canopy
  // and the two wings intersect along their returns, hiding the joint.
  const line:XY[]=[[-w,.349],[-w+.593,apron],[w-.593,apron],[w,.349]]
  // At the four corners both straight fascias run into a single diagonal
  // blade. Mitre the inner endpoints where the soffits meet.
  if(corner<0)line[0]=[-w-.246,apron]
  if(corner>0)line[3]=[w+.246,apron]
  const inner=-.086,y=soffit+.127
  const point=(x:number,v:number,h:number)=>{
    const u=Math.abs(x)>w&&v===inner?Math.sign(x)*(w+inner):x
    return at(u,h+(apron-v)*(h===shoulder?.151:-.108),v)
  }
  for(let i=1;i<line.length;i++){
    const [l,a]=line[i-1],[r,b]=line[i]
    g.quad(point(l,inner,shoulder),point(l,a,shoulder),point(r,b,shoulder),point(r,inner,shoulder),ivory,SANDED)
    g.quad(point(r,inner,y),point(r,b,y),point(l,a,y),point(l,inner,y),under,SANDED)
    g.quad(point(l,a,y),point(r,b,y),point(r,b,shoulder),point(l,a,shoulder),ivory,SANDED)
  }
  // A shallow cove under the projecting lip. The inside radius is much
  // smaller than the return of the flared concrete above the opening.
  if(!detail)return
  const l=corner<0?-w-.221:-w+.696,r=corner>0?w+.221:w-.696
  s.box((l+r)/2,shoulder-.023,apron+.004,r-l,.046,.036,'#d8c9af')
  s.box((l+r)/2,y+.031,apron-.003,r-l,.047,.034,shade(under,.94))
  for(const sign of [-1,1]){
    const a=sign>0?r:l
    for(let j=0;j<5;j++){
      const arc=(i:number,z:number)=>{
        const t=Math.PI*.5*i/5
        return at(a+sign*(.156*Math.sin(t)-.154),y-.164+.164*Math.cos(t),z)
      }
      const left=sign>0?j:j+1,right=sign>0?j+1:j
      g.tri(arc(left,apron),arc(right,apron),at(a,y,apron),ivory,SANDED)
      g.quad(arc(left,apron),arc(left,.812),arc(right,.812),arc(right,apron),ivory,SANDED)
    }
  }
  // Recessed downlight, with a dark annulus and an underside lens.
  const lamp=(r:number,h:number,k:number)=>at(r*Math.sin(k*Math.PI/6),h,-.845+r*Math.cos(k*Math.PI/6))
  for(let i=0;i<12;i++){
    g.quad(lamp(.143,soffit-.012,i+1),lamp(.143,soffit-.012,i),lamp(.094,soffit-.014,i),
      lamp(.094,soffit-.014,i+1),'#453e35',ALUMINUM)
    g.tri(at(0,soffit-.011,-.845),lamp(.094,soffit-.014,i+1),lamp(.094,soffit-.014,i),'#ffe8bb',LIGHT)
  }
}

export function schneidermanPiers(s:Section,detail:boolean){
  for(const [x,z,turn] of supports)blade(s.turn(x,z,turn),detail)
  for(const d of [-1,1]){
    const end=s.turn(0,d*long,d<0?Math.PI:0)
    for(let i=-2;i<=2;i++)canopy(end.turn(i*bay,0),detail,Math.abs(i)===2?Math.sign(i):0)
    const face=s.turn(d*short,0,-d*Math.PI/2)
    for(let i=-3.5;i<=3.5;i++)canopy(face.turn(i*bay,0),detail,Math.abs(i)===3.5?Math.sign(i):0)
  }
}
