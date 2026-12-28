import { type Section } from './construction'
import { MEMBRANE } from './mesh'
import { outlineAt } from './surveySites'
import { ocular,roof } from './sciencePlan'
import { roofPlan } from './scienceLibraryPlan'
import { drained } from './scienceLibraryDeck'
import { scienceLibraryCanopy } from './scienceLibraryCanopy'
import { roomPlan,scienceLibraryPlant } from './scienceLibraryPlant'

// The membrane stops at the parapet, the plant room and the round court. The
// metal canopy stands clear of it on its own frames.
export function scienceRoof(s:Section,detail:boolean) {
  const tint='#c1beb1',holes=[ocular,roomPlan]
  if(detail)drained(s,roofPlan,holes,tint)
  else s.g.cap(outlineAt(s.grid,roofPlan),holes.map(line=>outlineAt(s.grid,line)),roof,tint,MEMBRANE)
  scienceLibraryCanopy(s,detail)
  scienceLibraryPlant(s,detail)
}
