import {scpsEntry} from './scpsEntry'
import {scpsTower} from './scpsTower'
import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {scpsGrid} from './surveySites'
import {scpsFrame} from './scpsFrame'
import {scpsFacade} from './scpsFacade'
import {scpsSolar} from './scpsSolar'

export function studentParking(g:Batch,text?:Inscriptions){
  const s=new Section(g,scpsGrid)
  scpsFrame(s,!!text)
  scpsFacade(s,!!text)
  scpsSolar(s,!!text)
  scpsTower(s,text)
  scpsEntry(s,text)
}
