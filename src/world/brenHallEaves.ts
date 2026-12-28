import type { Section } from './construction'
import { ALUMINUM, LOUVER } from './mesh'

const blade='#b9bcb8',beam='#6f7678',edge='#d2d1c9'

export type Eave={
  // Extent along the wall, and the clear distance the blades project.
  from:number;to:number;reach:number
  // Tangent of half the turn at each end. A convex right angle is 1, a
  // re-entrant one -1, and 0 leaves the end square to the wall.
  start:number;end:number
  // Upper face of the blades and positions of the supporting ribs.
  y:number;ribs:number[]
  // Optional row of posts, at a distance from the inner edge.
  posts?:{at:number;foot:number}
}

// The strips from two walls meet on the bisector for any angle, so there is
// neither a hole in a re-entrant corner nor a spur past a shallow one.
export function eave(s:Section,e:Eave,detail:boolean){
  const lo=(v:number)=>e.from-v*e.start,hi=(v:number)=>e.to+v*e.end
  const {reach,y}=e,p=s.at
  const beamAt=(v:number,low:number,top:number,t:number,c:string)=>{
    const a=lo(v),b=hi(v)
    if(b-a>.05)s.box((a+b)/2,(low+top)/2,v,b-a,top-low,t,c,ALUMINUM)
  }
  if(!detail){
    // One sheet keeps the outline and the shaded soffit at a distance.
    const a=lo(.02),b=hi(.02),c=hi(reach),d=lo(reach)
    s.g.quad(p(a,y,.02),p(d,y,reach),p(c,y,reach),p(b,y,.02),blade,LOUVER,1,9)
    const low=y-.18
    s.g.quad(p(a,low,.02),p(b,low,.02),p(c,low,reach),p(d,low,reach),'#8d9293')
    s.g.quad(p(c,low,reach),p(c,y,reach),p(d,y,reach),p(d,low,reach),edge)
    if(!e.start)s.g.quad(p(d,low,reach),p(d,y,reach),p(a,y,.02),p(a,low,.02),edge)
    if(!e.end)s.g.quad(p(b,low,.02),p(b,y,.02),p(c,y,reach),p(c,low,reach),edge)
    // The free inner edge of the terrace canopy is seen from the deck.
    if(e.posts)s.g.quad(p(a,low,.02),p(a,y,.02),p(b,y,.02),p(b,low,.02),beam)
    return
  }
  const rows=Math.round(reach/.19)
  for(let j=0;j<rows;j++){
    const v=reach*(j+.5)/rows,a=lo(v),b=hi(v)
    if(b-a>.04)s.box((a+b)/2,y-.027,v,b-a,.054,reach*.76/rows,blade,ALUMINUM)
  }
  // Edge channels stand slightly above the blades on both sides.
  beamAt(reach-.03,y-.21,y+.08,.08,edge)
  beamAt(.05,y-.21,y+.06,.08,beam)
  for(const u of e.ribs)s.box(u,y-.184,reach/2,.12,.25,reach-.08,beam,ALUMINUM)
  for(const [u,t] of [[e.from,-e.start],[e.to,e.end]]){
    if(t)s.run(u,.04,u+t*reach,reach,y-.184,.13,.25,beam,ALUMINUM)
    else s.box(u,y-.09,reach/2,.08,.3,reach,edge,ALUMINUM)
  }
  if(!e.posts)return
  const {at,foot}=e.posts,top=y-.31
  beamAt(at,top-.2,top,.14,beam)
  for(const u of e.ribs){
    s.box(u,(foot+top-.2)/2,at,.14,top-.2-foot,.14,beam,ALUMINUM)
    s.box(u,foot+.04,at,.34,.08,.34,'#8c8d89')
  }
}
