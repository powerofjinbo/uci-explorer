import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {Section} from './construction'
import {parkviewGrid} from './surveySites'
import {parkviewFacade} from './parkviewFacade'
import {parkviewLetters} from './parkviewLetters'
import {parkviewRoof} from './parkviewRoof'
import {parkviewSteps} from './parkviewSteps'

export function parkview(g:Batch,text?:Inscriptions){
  const s=new Section(g,parkviewGrid),detail=!!text
  parkviewFacade(s,detail)
  parkviewRoof(s,detail)
  parkviewSteps(s,detail)
  if(detail)parkviewLetters(s)
}
