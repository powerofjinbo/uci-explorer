import type { Batch } from './mesh'
import type { Inscriptions } from './craft'
import { Section } from './construction'
import { barclayGrid, foyerGrid } from './surveySites'
import { barclayCrown } from './barclayCrown'
import { serviceWings } from './barclayService'
import { barclayLobby } from './barclayLobby'
import { barclayEntry } from './barclayEntry'

export function barclay(g:Batch,text?:Inscriptions,film?:Batch){
  const house=new Section(g,barclayGrid),entry=new Section(g,foyerGrid)
  barclayCrown(house,!!text)
  serviceWings(house,!!text)
  barclayEntry(house,entry,text,film)
  if(text)barclayLobby(entry)
}
