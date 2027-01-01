import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {axis,kuciGrid,plan,type XY} from './surveySites'
import type {Finish,Ground} from './studentGradeField'
import {annexRamp,hallRear,kuciDeck,kuciFrames,passage,rearDoor,westPad} from './kuciPlan'

// Every raised timber, steel or concrete surface that belongs to a trailer.
// The surrounding asphalt and the shelter slab are outside these fields.
// Building meshes and walking levels use the same triangles.
export type KuciOwner='hall'|'west'|'trailer'|'annex'
export const kuciDecks:Record<KuciOwner,CourtGrade>={
  hall:new CourtGrade(),west:new CourtGrade(),trailer:new CourtGrade(),annex:new CourtGrade(),
}
export const kuciField=new CourtGrade()
function pad(owner:KuciOwner,us:number[],vs:number[],height:Ground|number,finish:Finish,depth=.5){
  const y=typeof height==='number'?()=>height:height
  for(const g of [kuciDecks[owner],kuciField])g.pad(us,vs,y,finish,depth)
}

// Visit the intermediate treads of a flight, starting below the landing.
// The final riser reaches the lower grade and has no tread of its own.
export function kuciTreads(high:number,low:number,n:number){
  const rise=(high-low)/n
  return Array.from({length:n-1},(_,i)=>({k:i+1,y:high-rise*(i+1),rise}))
}

const D=kuciDeck
// The upper lane falls from the yard to the wide landing. The lower lane
// follows the wall towards 522, 0.33 m below it at the south end.
export const kuciWalk=profile([[D.start,4.27],[D.ramp,D.y]])
export const kuciFall=profile([[D.start,D.head],[D.ramp,D.y]])
pad('hall',[D.start,D.ramp],[D.wall,D.narrow+.06],u=>kuciWalk(u),'stone',.42)
pad('hall',[D.start,D.ramp],[D.narrow+.06,D.wide],u=>kuciFall(u),'stone',.62)
pad('hall',[D.ramp,D.jog],[D.wall,D.narrow,D.wide],D.y,'stone',.74)
pad('hall',[D.jog,D.stair.a],[D.wall,D.narrow],D.y,'stone',.74)
{
  const {a,b,n,low}=D.stair,run=(b-a)/(n-1)
  for(const {k,y} of kuciTreads(D.y,low,n))
    pad('hall',[a+(k-1)*run,a+k*run],[D.wall,D.narrow],y,'stone',y-low+.12)
}
{
  const {a,b,v,d,y,n,run,low}=hallRear
  pad('hall',[a,b],[v,d],y,'stone',.24)
  for(const t of kuciTreads(y,low,n))
    pad('hall',[a+.12,b-.12],[v-t.k*run,v-(t.k-1)*run],t.y,'stone',.06)
}

// The outdoor passage continues between 278 and 279 to the front walk.
export const kuciGap=profile([[passage.from,passage.y],[passage.to,passage.high],[D.wall,4.25]])
{
  const {a,b,v,d,y,gap}=passage
  pad('west',[a,gap[1],b],[v,7.5],y,'stone',.72)
  pad('west',[a,rearDoor.b,gap[1]],[7.5,d],y,'stone',.72)
  pad('west',[rearDoor.b,gap[1]],[d,passage.from],y,'stone',.72)
  pad('hall',gap,[passage.from,passage.to,D.wall],(_u,z)=>kuciGap(z),'stone',.24)
  // Three equal risers join the lower deck to the rear entrance of 278.
  const steps=kuciTreads(rearDoor.y,y,3),run=(rearDoor.v-d)/2
  for(const t of steps)pad('trailer',[a,rearDoor.b],[rearDoor.v-t.k*run,rearDoor.v-(t.k-1)*run],t.y,'stone',t.y-3.2)
  pad('trailer',[rearDoor.a,rearDoor.b],[rearDoor.v,rearDoor.d],rearDoor.y,'stone',.96)
  const s=rearDoor.steps
  for(const t of kuciTreads(rearDoor.y,s.low,s.n))
    pad('trailer',[rearDoor.a-t.k*s.run,rearDoor.a-(t.k-1)*s.run],[rearDoor.v,rearDoor.d],t.y,'stone',t.y-s.low+.12)
}
{
  // Aerials from both years show the small railed landing. It postdates
  // the point cloud, so its height is inferred from the floor of 285.
  const {a,b,v,d,y,landing:l}=westPad
  pad('west',[l.a,l.b],[l.v,d],l.y,'step',.05)
  for(const t of kuciTreads(l.y,y,l.n))
    pad('west',[l.b+(t.k-1)*l.run,l.b+t.k*l.run],[l.v,d],t.y,'step',.05)
  // The terrace goes around the raised steel. Its hidden part is mesh only.
  const foot=l.b+(l.n-1)*l.run
  pad('west',[a,l.a,foot,b],[v,l.v],y,'walk',1.02)
  for(const [p,q] of [[a,l.a],[foot,b]])pad('west',[p,q],[l.v,d],y,'walk',1.02)
}

// The turned frame of 306 expressed in the shared (u, v) plane, not in world
// coordinates. Models use kuciSection for the latter.
export const annexAxis=axis(kuciFrames.annex.u,kuciFrames.annex.v,kuciFrames.annex.turn)
export const annexPoint=(a:number,b:number):XY=>plan(annexAxis,a,b)
export const annexFall=profile([[annexRamp.end,annexRamp.low],[annexRamp.turn,annexRamp.y]])
{
  const r=annexRamp
  const local=(u:number,v:number)=>(v-annexAxis.z)*annexAxis.c-(u-annexAxis.x)*annexAxis.s
  for(const [b,d] of [[r.turn,r.east],[r.end,r.turn]]){
    const path=[annexPoint(r.a,b),annexPoint(r.b,b),annexPoint(r.b,d),annexPoint(r.a,d)]
    for(const g of [kuciDecks.annex,kuciField])g.slab(path,(u,v)=>annexFall(local(u,v)),'step',.05)
  }
}

export const {level:kuciLevel,under:underKuci}=courtSurface(kuciField,kuciGrid,52)
