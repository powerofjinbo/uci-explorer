import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,MEMBRANE,STANDING_SEAM} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {cape,east,hallRoof,lights,oriented,service,southCape,west,type Hall} from './middlePlan'

const tile='#a74631',edge='#793329',frame='#465252',membrane='#dfdcd0',cheek='#d99970'

// All ten high windows look east. The second dark rectangle in each
// orthophoto is the shadow on the white field, not another pitched plane.
function clerestory(s:Section,u:number,v:number,end:number,y:number,near:boolean){
  const g=s.g,p=s.at
  const lip=u+.055,ridge=u+1.56,foot=y+.055,top=y+1.56
  g.quad(p(ridge,top,v),p(lip,foot,v),p(lip,foot,end),p(ridge,top,end),
    tile,STANDING_SEAM,(end-v)/.363,2.13)
  const window=s.turn(ridge,end,-Math.PI/2)
  const n=end-v
  s.turn(lip,v,Math.PI/2).face(0,n,y,foot,0,edge)
  window.face(0,n,y,top,0,frame)
  window.face(.13,n-.13,y+.205,top-.116,.013,'#4c6268',GLASS,5)
  for(const z of [v,end]){
    const a=p(lip,y,z),b=p(ridge,y,z),c=p(ridge,top,z),d=p(lip,foot,z)
    if(z===v)g.quad(b,a,d,c,cheek)
    else g.quad(a,b,c,d,cheek)
    if(!near)continue
    const outside=z+(z===v?-.008:.008)
    const fascia=p(lip,foot-.083,outside),roof=p(lip,foot,outside)
    const endCap=p(ridge,top,outside),cap=p(ridge,top-.083,outside)
    if(z===v)g.quad(fascia,roof,endCap,cap,edge)
    else g.quad(roof,fascia,cap,endCap,edge)
  }
  // The metal ridge projects past the vertical frame.
  window.lid(-.015,n+.015,0,.216,top,tile)
  window.face(-.015,n+.015,top-.078,top,.216,edge)
  if(!near)return
  window.lid(n+.015,-.015,0,.216,top-.078,edge)
  window.turn(-.015,0,Math.PI/2).face(0,.216,top-.078,top,0,edge)
  window.turn(n+.015,.216,-Math.PI/2).face(0,.216,top-.078,top,0,edge)
  window.lid(.03,n-.03,-.015,.072,y+.19,'#d7c8aa')
  for(let i=1;i<5;i++)window.face(i*n/5-.035,i*n/5+.035,y+.165,top-.096,.032,frame)
}

// The laser profiles put the edge of the upper deck 0.15–0.27 m
// outside its walls. Fold the metal over the edge on both detail levels.
// The two perimeter rings use common mitres through the re-entrant corners.
function highRoof(s:Section,h:Hall,y:number,near:boolean){
  const ring=oriented(h,east),n=ring.length
  const rim:XY[]=ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+n-1)%n],[c,d]=ring[(i+1)%n]
    return [x+.194*h.side*Math.sign(d-b),z-.194*h.side*Math.sign(c-a)]
  })
  const p=(v:XY,k:number)=>s.at(v[0],k,v[1])
  s.g.cap(outlineAt(s.grid,rim),[],y,membrane,MEMBRANE)
  for(let i=0;i<n;i++){
    const j=(i+1)%n,a=h.side===1?i:j,b=h.side===1?j:i
    s.g.quad(p(rim[a],y-.106),p(rim[a],y),p(rim[b],y),p(rim[b],y-.106),edge)
    if(near)s.g.quad(p(ring[a],y-.106),p(rim[a],y-.106),p(rim[b],y-.106),p(ring[b],y-.106),cheek)
  }
}

function capeRoof(s:Section){
  // Only two inclined planes, with the high corner facing the flat roof.
  // Their measured slopes are .417 W–E and .411 N–S.
  const p=s.at,g=s.g
  const x=-24.95,z=-18.49,r=-20.44,f=-13.85,y=13.71,top=15.58
  const a=p(x,y,z),b=p(r,y,z),c=p(r,top,f),d=p(x,y,f)
  g.tri(a,c,b,tile,STANDING_SEAM)
  g.tri(a,d,c,tile,STANDING_SEAM)
  g.tri(b,c,p(r,y,f),cheek)
  g.tri(d,p(r,y,f),c,cheek)
  s.pipe([x,y,z],[r,top,f],.046,edge,5)
}

export function middleRoof(s:Section,h:Hall,near:boolean){
  if(h===southCape){
    s.g.cap(outlineAt(s.grid,oriented(h,[...cape.slice(0,11),[-20.44,-13.85],...cape.slice(14)])),[],h.low,membrane,MEMBRANE)
    capeRoof(s)
    return
  }
  const high=hallRoof(h)
  const lid=(points:Parameters<typeof oriented>[1],y:number)=>
    s.g.cap(outlineAt(s.grid,oriented(h,points)),[],y,membrane,MEMBRANE)
  lid([...west,east[0],...east.slice(19).reverse()],h.low)
  highRoof(s,h,high,near)
  lid(service,h.low+1.13)
  lights.forEach(([u,a,b],i)=>{
    const v=h.side===1?a:-b,end=h.side===1?b:-a
    clerestory(s,u,v,end,i<5?h.low:high,near)
  })
  if(!near)return
  // A small exhaust curbed into the inner corner occurs on all seven roofs.
  const v=1.22*h.side
  s.block(5.24,5.79,high,high+.285,v-.245,v+.245,'#817f70',LOUVER)
  s.block(5.20,5.83,high+.285,high+.35,v-.28,v+.28,'#c9c5b5',ALUMINUM)
}
