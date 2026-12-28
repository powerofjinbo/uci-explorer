import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {mstbGrid} from './surveySites'
import {mstbFacade} from './mstbFacade'
import {mstbArcade} from './mstbArcade'
import {mstbRoof} from './mstbRoof'

export function mstb(g:Batch,text?:Inscriptions){
  const s=new Section(g,mstbGrid),detail=!!text
  mstbFacade(s,detail)
  mstbRoof(s,detail)
  mstbArcade(s,detail)
}
