import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {trevorTheatreGrid} from './surveySites'
import {trevorTheatreCrown} from './trevorTheatreCrown'

export function trevorTheatre(g:Batch,text?:Inscriptions){
  const s=new Section(g,trevorTheatreGrid),detail=!!text
  trevorTheatreCrown(s,detail)
}
