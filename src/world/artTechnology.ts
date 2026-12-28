import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {artTechnologyLetters} from './artTechnologyLetters'
import {artTechnologyOpenings} from './artTechnologyOpenings'
import {artTechnologyRoof} from './artTechnologyRoof'
import {artTechnologySteel} from './artTechnologySteel'
import {artTechnologyRecesses,artTechnologyWalls} from './artTechnologyWalls'
import {artTechnologyGrid} from './surveySites'

// Art, Culture and Technology (727). The near mesh has rooms behind clear
// glass, perforated guards and raised lettering. The far mesh keeps every
// measured plane, recess and opening with opaque panes.
export function artTechnology(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,artTechnologyGrid),detail=!!text
  const f=detail&&film?new Section(film,artTechnologyGrid):undefined
  artTechnologyWalls(s,detail)
  artTechnologyRecesses(s,detail)
  artTechnologyOpenings(s,f,detail)
  artTechnologySteel(s,detail)
  artTechnologyRoof(s,detail)
  if(detail)artTechnologyLetters(s)
}
