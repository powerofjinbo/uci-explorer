import type {Section} from './construction'
import {ALUMINUM,SANDED} from './mesh'
import {cream,dado,deck,edge,ends,floor,front,guard,landing,lintel,rear,sand,services,skirt,soffit,
  stairWidth,stepFoot,stepHead,trim,wine} from './pscbPlan'

// The short steel strap wraps out, down, and back into a square plate on
// the concrete. Leave daylight between the metal cap and the parapet.
export function strap(t:Section,x:number,detail:boolean){
  if(!detail)return
  const h=guard-.697
  t.box(x,h,.015,.539,.529,.031,wine,ALUMINUM)
  t.box(x,h,.122,.083,.083,.233,wine,ALUMINUM)
  t.box(x,guard-.213,.201,.083,.997,.084,wine,ALUMINUM)
  t.box(x,guard+.228,.034,.083,.112,.362,wine,ALUMINUM)
}

function slope(s:Section,sign:number){
  const {g,at}=s
  const v=edge(sign),z=v-.226*sign
  const y=landing+guard-deck
  const a=sign<0?stepFoot:stepHead,b=sign<0?stepHead:stepFoot
  const top=(u:number)=>u===stepFoot?y:guard
  const lo=floor-.948
  g.quad(at(a,lo,v),at(a,top(a),v),at(b,top(b),v),at(b,lo,v),cream,SANDED)
  g.quad(at(b,lo,z),at(b,top(b),z),at(a,top(a),z),at(a,lo,z),cream,SANDED)
  g.quad(at(a,top(a),v),at(a,top(a),z),at(b,top(b),z),at(b,top(b),v),trim,SANDED)
  s.block(stepFoot,stepHead,lo,landing,Math.min(v,z)+.006,Math.max(v,z)-.006,cream,SANDED)
  const c=sign===1?v:z,d=sign===1?z:v
  g.quad(at(stepFoot,lo,c),at(stepFoot,y,c),at(stepFoot,y,d),at(stepFoot,lo,d),cream,SANDED)
}

export const rises=21
export function pscbStair(s:Section,sign:number,detail:boolean){
  const v=edge(sign),z=v-sign*stairWidth
  const a=Math.min(z,v)+Math.max(0,-sign*.225),b=Math.max(z,v)-Math.max(0,sign*.225)
  const start=sign===-1?v+.174:v-stairWidth
  s.block(-7.075,stepFoot,floor-1.04,landing,start,sign===-1?z:v,'#b2aa9a',SANDED)
  s.block(stepHead,front-.285,17.94,deck,Math.min(z,v)+.014,Math.max(z,v)-.014,trim,SANDED)
  const d=(stepHead-stepFoot)/rises,h=(deck-landing)/rises
  for(let j=0;j<rises;j++){
    const u=stepFoot+j*d,y=landing+(j+1)*h
    s.block(u,u+d,floor-.98,y,a,b,'#beb8a9',SANDED)
    if(detail)s.box(u+.041,y+.003,(a+b)/2,.047,.008,b-a-.035,'#706d65')
  }
  slope(s,sign)
  const title=sign===-1
  const t=s.turn(0,v,sign>0?0:Math.PI)
  if(title){
    s.block(stepHead,services,floor-.811,soffit,v,z-.002,cream,SANDED)
  }
  s.box((front+stepHead)*.5,(guard+soffit)/2,v-sign*.114,front-stepHead,guard-soffit,.228,cream,SANDED)
  const post=stepHead+.298
  s.box(post,(lintel+guard)*.5,v-sign*.305,.61,lintel-guard,.61,cream,SANDED)
  s.box((post+front-.305)/2,guard+.132,v-sign*.091,front-post-.305,.192,.14,wine,ALUMINUM)
  strap(t,sign*5.222,detail)
  const col=rear+.306
  s.box(col,(lintel+skirt)/2,v-sign*.304,.612,lintel-skirt,.608,cream,SANDED)
  s.box(col,(skirt+floor-1.32)/2,v-sign*.304,.612,skirt-floor+1.32,.608,dado,SANDED)
  s.box((rear+stepFoot)/2,18.033,v-sign*.153,stepFoot-rear,.782,.306,sand,SANDED)
  if(!detail)return
  const join=stepFoot+(soffit-(landing+guard-deck))*(stepHead-stepFoot)/(deck-landing)
  const startJoint=title?services:stepHead
  t.face(Math.min(join*sign,startJoint*sign),Math.max(join*sign,startJoint*sign),
    soffit-.014,soffit+.014,.005,'#bfb199')
  for(const w of [a+.132,b-.132]){
    s.pipe([stepFoot,landing+.904,w],[stepHead,deck+.904,w],.026,wine)
    s.pipe([stepFoot-.364,landing+.904,w],[stepFoot,landing+.904,w],.026,wine)
    s.pipe([stepHead,deck+.904,w],[stepHead+.322,deck+.904,w],.026,wine)
    for(const j of [0,5,10,15,20]){
      const x=stepFoot+d*j+.16,y=landing+(j+1)*h
      s.pipe([x,y,w],[x,y+.84,w],.021,wine)
    }
  }
  for(const k of ends)t.box((post+front-.305)*sign/2+1.029*k,guard+.053,-.076,.063,.109,.09,wine,ALUMINUM)
}
