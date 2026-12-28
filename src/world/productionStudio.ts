import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {studioOpenings} from './productionStudioOpenings'
import {studioRoof} from './productionStudioRoof'
import {studioShell} from './productionStudioShell'
import {studioSigns} from './productionStudioSigns'
import {productionStudioGrid} from './surveySites'

// Leo Freedman Foundation Production Studio (723). The far mesh keeps every
// wall, opening and roof level, with opaque glass and without the fittings.
export function productionStudio(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,productionStudioGrid),detail=!!text
  const f=detail&&film?new Section(film,productionStudioGrid):undefined
  studioShell(s,detail)
  studioOpenings(s,f,detail)
  studioRoof(s,detail)
  studioSigns(s,detail)
}
