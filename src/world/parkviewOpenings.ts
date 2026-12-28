import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,SANDED,type Tint} from './mesh'

export const oxblood='#51282a',paint='#8a453b',stone='#bbaa87',brown='#a49270'
const shadow='#382728',rail='#969997',cream='#d2d0c7'

type Hole={a:number,b:number,y:number,h:number}
export const doorHole=(x:number,d:{w:number,y:number}):Hole=>({
  a:x-d.w/2,b:x+d.w/2,y:d.y,h:d.y+2.203,
})

// Return the wall to the frame at the jambs and lintel. A downward-facing
// soffit is needed when looking up at the canopy from the lower landing.
function reveal(t:Section,{a,b,y,h}:Hole,d:number,c:Tint,finish:number){
  const p=t.at
  t.g.quad(p(a,y,-d),p(a,h,-d),p(a,h,0),p(a,y,0),c,finish)
  t.g.quad(p(b,y,0),p(b,h,0),p(b,h,-d),p(b,y,-d),c,finish)
  t.g.quad(p(a,h,-d),p(b,h,-d),p(b,h,0),p(a,h,0),c,finish)
}

export function schoolDoor(t:Section,hole:Hole,kind:'main'|'side'|'single',detail:boolean,c:Tint=paint,m=SANDED){
  const {a,b,y,h}=hole,x=(a+b)/2,w=b-a,n=kind==='single'?1:2,z=-.114
  reveal(t,hole,-z,c,m)
  t.lid(a,b,z,.028,y,rail,ALUMINUM)
  t.face(a,b,y,h,z,shadow)
  for(const u of [a+.026,b-.026])t.box(u,(y+h)/2,z+.039,.052,h-y,.1,cream,ALUMINUM)
  t.box(x,h-.028,z+.04,w,.056,.1,cream,ALUMINUM)
  const leaf=(w-.104)/n
  for(let j=0;j<n;j++){
    const u=a+.052+leaf*(j+.5),sgn=j===0?1:-1
    t.face(u-leaf/2+.006,u+leaf/2-.006,y+.012,h-.056,z+.024,'#d8dad4',ALUMINUM)
    if(!detail)continue
    const handle=u+sgn*(leaf/2-.091)
    t.box(handle,y+1.006,z+.047,.075,.254,.038,'#6b6a66',ALUMINUM)
    for(const k of [.925,1.092])t.box(handle,y+k,z+.094,.036,.029,.073,rail,ALUMINUM)
    t.post(handle,y+.916,z+.132,.016,.19,rail,7)
    for(const k of [.19,1.13,1.88])t.post(u-sgn*(leaf/2-.005),y+k,z+.038,.014,.096,rail,6)
    t.box(u,y+.102,z+.028,leaf-.04,.17,.012,'#c3c4bc',ALUMINUM)
    if(kind==='main'&&j===0){
      t.box(u+.037,y+1.312,z+.035,.173,.236,.013,'#34516e',SANDED)
      t.box(u-.166,y+1.302,z+.035,.177,.244,.013,'#c7cecc',SANDED)
    }else if(j===0||kind==='main')t.box(u+.023,y+1.298,z+.035,.21,.147,.013,'#70242b',SANDED)
  }
  if(detail)t.box(x,y+.009,-.039,w,.023,.186,'#b5b2a8',ALUMINUM)
}

export function schoolWindow(t:Section,hole:Hole,lights:number,detail:boolean,c:Tint,m:number){
  const {a,b,y,h}=hole,z=-.184,w=b-a,x=(a+b)/2
  reveal(t,hole,-z,c,m)
  t.face(a,b,y,h,z,lights===2?'#61858a':'#829ea2',GLASS,lights)
  t.box(x,y-.018,z*.42,w+.032,.067,.294,'#ac9a7a',SANDED)
  for(let i=0;i<=lights;i++){
    const u=i===0?a+.038:i===lights?b-.038:a+i*w/lights
    t.box(u,(y+h)/2,z+.042,.077,h-y,.112,oxblood,ALUMINUM)
  }
  for(const level of [h-.04,y+.046])t.box(x,level,z+.044,w,.081,.123,oxblood,ALUMINUM)
  if(!detail)return
  for(let i=0;i<lights;i++){
    const l=a+i*w/lights,r=l+w/lights
    for(const u of [l+.079,r-.079])t.box(u,(y+h)/2,z+.02,.015,h-y-.14,.042,'#28201d',ALUMINUM)
    for(const level of [y+.088,h-.082])t.box((l+r)/2,level,z+.019,r-l-.133,.014,.044,'#292123',ALUMINUM)
  }
}

// Half-round, dark bronze wall lantern with an opal lens.
export function lantern(t:Section,x:number,y:number){
  t.box(x,y,.033,.355,.214,.082,'#433835',ALUMINUM)
  t.post(x,y-.06,.074,.134,.117,'#fff4d4',12,.134,LIGHT)
  for(const h of [y-.101,y+.057])t.post(x,h,.074,.164,.046,'#443b37',12,.164,ALUMINUM)
  t.post(x,y+.103,.074,.16,.024,'#4e443f',12,.098,ALUMINUM)
}

export function canopy(s:Section,a:number,b:number,v:number,d:number,y:number,detail:boolean){
  const u=(a+b)/2,z=(v+d)/2,w=b-a,l=d-v
  s.block(a,b,y-.158,y-.052,v,d,oxblood,ALUMINUM)
  s.box(u,y-.027,z,w+.034,.058,l+.028,'#853d40',ALUMINUM)
  for(const q of [v,d]){
    s.box(u,y-.134,q,w+.076,.204,.048,oxblood,ALUMINUM)
    if(detail)s.box(u,y-.229,q,w+.114,.028,.115,'#623334',ALUMINUM)
  }
  for(const q of [a,b]){
    s.box(q,y-.134,z,.046,.194,l,oxblood,ALUMINUM)
    if(detail)s.box(q,y-.223,z,.121,.028,l-.06,'#633137',ALUMINUM)
  }
  if(!detail)return
  const n=Math.ceil(l/.89)
  for(let i=1;i<n;i++)s.box(u,y-.19,v+l*i/n,w,.072,.053,shadow,ALUMINUM)
  for(const q of [a+.288,b-.288])s.box(q,y-.194,z,.115,.083,l-.068,oxblood,ALUMINUM)
  for(const q of [a+.6,b-.6])if(l>1){
    s.post(q,y-.188,z,.086,.03,rail,10,.086,ALUMINUM)
    s.post(q,y-.192,z,.062,.009,'#fff4dc',10,.062,LIGHT)
  }
}
