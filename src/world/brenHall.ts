import { Section } from './construction'
import type { Batch } from './mesh'
import type { Inscriptions } from './craft'
import { brenGrid } from './surveySites'
import { brenRoof } from './brenRoof'
import { facade } from './brenHallPlan'
import { arcade, elevation, signs } from './brenHallWalls'
import { distantLantern, lantern } from './brenHallGlass'
import { escapeStairs } from './brenHallStairs'

// Donald Bren Hall. The distant version keeps the same outline, eaves,
// openings and stair voids, without separate frames, blades or rails.
export function brenHall(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,brenGrid),detail=!!text
  for(let i=0;i<facade.length-1;i++){
    const [x,z]=facade[i],[a,b]=facade[i+1]
    elevation(s.turn(x,z,Math.atan2(b-z,a-x)),i,Math.hypot(a-x,b-z),detail)
  }
  arcade(s,detail)
  escapeStairs(s,detail)
  brenRoof(s,detail)
  if(text&&film){
    lantern(s,new Section(film,brenGrid),text)
    signs(s)
  }else distantLantern(s)
}
