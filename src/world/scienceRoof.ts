import { type Section } from './construction'
import { MEMBRANE } from './mesh'
import { outlineAt } from './surveySites'
import { ocular,roof } from './sciencePlan'
import { roofPlan } from './scienceLibraryPlan'
import { scienceLibraryCanopy } from './scienceLibraryCanopy'
import { scienceLibraryPlant } from './scienceLibraryPlant'

// The flat roof stops at the parapet and at the edge of the round court.
// The metal canopy stands clear of it on its own frames.
export function scienceRoof(s:Section,detail:boolean) {
  s.g.cap(outlineAt(s.grid,roofPlan),[outlineAt(s.grid,ocular)],roof,'#c1beb1',MEMBRANE)
  scienceLibraryCanopy(s,detail)
  scienceLibraryPlant(s,detail)
}
