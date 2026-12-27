import { Section } from './construction'
import type { Inscriptions } from './craft'
import type { Batch } from './mesh'
import { kriegerGrid } from './surveySites'
import { kriegerDeck } from './kriegerDeck'
import { kriegerFacade } from './kriegerFacade'
import { kriegerRoof } from './kriegerRoof'

export function krieger(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,kriegerGrid),detail=!!text
  kriegerFacade(s,detail,film)
  kriegerDeck(s,detail)
  kriegerRoof(s,detail)
}
