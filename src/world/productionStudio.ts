import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {productionStudioOpenings} from './productionStudioOpenings'
import {productionStudioRoof} from './productionStudioRoof'
import {productionStudioShell} from './productionStudioShell'
import {productionStudioSigns} from './productionStudioSigns'
import {productionStudioGrid} from './surveySites'

// Leo Freedman Foundation Production Studio (723). The far mesh keeps every
// wall, opening and roof level, with opaque glass and without the fittings.
export function productionStudio(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,productionStudioGrid),detail=!!text
  const f=detail&&film?new Section(film,productionStudioGrid):undefined
  productionStudioShell(s,detail)
  productionStudioOpenings(s,f,detail)
  productionStudioRoof(s,detail)
  productionStudioSigns(s,detail)
}
