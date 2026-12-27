import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {mcgaughGrid} from './surveySites'
import {limestone} from './mcgaughStone'
import {wings} from './mcgaughWings'
import {bays} from './mcgaughBays'
import {roofs} from './mcgaughRoof'
import {signs} from './mcgaughLetters'

export function mcgaugh(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,mcgaughGrid),detail=!!text
  limestone(s,detail,film)
  wings(s,detail)
  bays(s,detail)
  roofs(s,detail)
  if(text)signs(s,text)
}
