import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {brenEventsEntries} from './brenEventsEntries'
import {brenEventsLetters} from './brenEventsLetters'
import {brenEventsRoof} from './brenEventsRoof'
import {brenEventsStairs} from './brenEventsStairs'
import {brenEventsWalls} from './brenEventsWalls'
import {brenEventsGrid} from './surveySites'

// Bren Events Center (901). The near mesh has the raised names, clear panes
// in a separate batch and rooms behind them. The far mesh keeps every
// measured plane, recess and roof with opaque glazing.
export function brenEvents(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,brenEventsGrid),detail=!!text,f=detail&&film?new Section(film,brenEventsGrid):undefined
  brenEventsRoof(s,detail)
  brenEventsWalls(s,f,detail)
  brenEventsEntries(s,f,detail)
  brenEventsStairs(s,detail)
  if(detail)brenEventsLetters(s)
}
