import {Section} from './construction'
import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {scienceGrid} from './surveySites'
import {scienceExterior} from './scienceExterior'
import {scienceAtrium} from './scienceAtrium'
import {scienceRoof} from './scienceRoof'

// The presence of an inscription layer selects the near model. All of the
// lettering is cast in relief, so nothing is added to that shared layer.
export function scienceLibrary(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,scienceGrid),detail=!!text
  const f=film?new Section(film,scienceGrid):undefined
  scienceExterior(s,detail,f)
  scienceAtrium(s,detail,f)
  scienceRoof(s,detail)
}
