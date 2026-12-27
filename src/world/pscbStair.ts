import type {Section} from './construction'
import {ALUMINUM,SANDED} from './mesh'
import {cream,dado,deck,deckSoffit,edge,ends,floor,front,guard,landing,landingEdge,lintel,
  porch,rear,sand,services,skirt,soffit,stairWidth,stepFoot,stepHead,trim,wine} from './pscbPlan'

// The short steel strap wraps out, down and back into a square plate on
// the concrete. Leave daylight between the metal cap and the parapet.
export function strap(t:Section,x:number,detail:boolean){
  if(!detail)return
  const h=guard-.697
  t.box(x,h,.014,.527,.522,.029,wine,ALUMINUM)
  t.box(x,h,.117,.074,.074,.212,wine,ALUMINUM)
  t.box(x,guard-.238,.189,.074,.988,.074,wine,ALUMINUM)
  t.box(x,guard+.212,.044,.074,.088,.279,wine,ALUMINUM)
  for(const k of ends)t.box(x+k*.148,h,.03,.021,.028,.009,'#836369',ALUMINUM)
}

const thickness=.226,lowGuard=landing+guard-deck
export const rises=21
export const pitch=(stepHead-stepFoot)/rises,rise=(deck-landing)/rises
export const rake=(u:number)=>lowGuard+(u-stepFoot)*rise/pitch

function slope(s:Section,sign:number){
  const {g,at}=s
  const v=edge(sign),z=v-thickness*sign
  const a=sign<0?stepFoot:stepHead,b=sign<0?stepHead:stepFoot
  const lo=floor-.948
  g.quad(at(a,lo,v),at(a,rake(a),v),at(b,rake(b),v),at(b,lo,v),cream,SANDED)
  g.quad(at(b,lo,z),at(b,rake(b),z),at(a,rake(a),z),at(a,lo,z),cream,SANDED)
  g.quad(at(a,rake(a),v),at(a,rake(a),z),at(b,rake(b),z),at(b,rake(b),v),trim,SANDED)
  const c=sign===1?v:z,d=sign===1?z:v
  g.quad(at(stepFoot,lo,c),at(stepFoot,lowGuard,c),at(stepFoot,lowGuard,d),at(stepFoot,lo,d),cream,SANDED)
}

// Each run rises from the small rear terrace, already above the gallery
// pavement. The court steps below these landings belong to the site.
function flight(s:Section,sign:number,detail:boolean){
  const v=edge(sign),z=v-sign*stairWidth
  const a=Math.min(z,v-sign*thickness),b=Math.max(z,v-sign*thickness)
  s.block(landingEdge,stepFoot,floor-1.04,landing,sign<0?porch:z,sign<0?z:v,'#b2aa9a',SANDED)
  for(let j=0;j<rises;j++){
    const u=stepFoot+j*pitch,y=landing+(j+1)*rise
    s.block(u,u+pitch,floor-.98,y,a,b,'#beb8a9',SANDED)
    if(detail)s.box(u+.041,y+.003,(a+b)/2,.044,.008,b-a-.035,'#706d65')
  }
  slope(s,sign)
  if(!detail)return
  for(const w of [a+.125,b-.125]){
    const low=landing+.931,high=deck+.931
    s.pipe([stepFoot,low,w],[stepHead,high,w],.024,wine)
    s.pipe([stepFoot-.31,low,w],[stepFoot,low,w],.024,wine)
    s.pipe([stepHead,high,w],[stepHead+.292,high,w],.024,wine)
    for(const j of [0,5,10,15,20]){
      const x=stepFoot+(j+.5)*pitch,y=landing+(j+1)*rise
      s.pipe([x,y,w],[x,low+rise*(j+.5),w],.019,wine)
      s.post(x,y,w,.052,.026,wine,8,.048,ALUMINUM)
    }
  }
}

export function pscbStair(s:Section,sign:number,detail:boolean){
  const v=edge(sign),z=v-sign*stairWidth
  const t=s.turn(0,v,sign>0?0:Math.PI)
  flight(s,sign,detail)
  const a=Math.min(z,v-sign*thickness),b=Math.max(z,v-sign*thickness)
  s.block(stepHead,front-.224,deckSoffit,deck,a,b,trim,SANDED)
  if(sign<0){
    // The west landing has a closed service bay below it. The east
    // stair has an open passage under the same part of the slab.
    s.block(stepHead,services,floor-.811,soffit,v,v+.252,cream,SANDED)
    s.block(stepHead,services-.012,floor-.811,deckSoffit,v+.252,z,dado,SANDED)
    s.block(stepHead,services,soffit,deckSoffit,v+thickness,v+.252,cream,SANDED)
  }
  s.block(stepHead,front-.224,soffit,guard,Math.min(v,v-sign*thickness),Math.max(v,v-sign*thickness),cream,SANDED)
  const post=stepHead+.305
  s.box(post,(lintel+guard)*.5,v-sign*.305,.61,lintel-guard,.61,cream,SANDED)
  s.box((post+front-.305)/2,guard+.132,v-sign*.091,front-post-.305,.192,.14,wine,ALUMINUM)
  strap(t,sign*5.222,detail)
  const col=rear+.306
  s.box(col,(lintel+skirt)/2,v-sign*.304,.612,lintel-skirt,.608,cream,SANDED)
  s.box(col,(skirt+floor-1.32)/2,v-sign*.304,.612,skirt-floor+1.32,.608,dado,SANDED)
  s.block(rear+.612,stepFoot,17.642,18.424,Math.min(v,z),Math.max(v,z),sand,SANDED)
  if(!detail)return
  const join=stepFoot+(soffit-lowGuard)*pitch/rise
  const startJoint=sign<0?services:stepHead
  t.face(Math.min(join*sign,startJoint*sign),Math.max(join*sign,startJoint*sign),
    soffit-.014,soffit+.014,.005,'#bfb199')
  for(const u of [-1.22,1.82,5.22]){
    const x=sign*u
    const y=sign<0||u<stepHead?floor:soffit
    t.face(x-.007,x+.007,y,Math.min(guard,rake(u)),.004,'#cabca6')
  }
}
