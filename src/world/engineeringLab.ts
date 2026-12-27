import type { Batch } from './mesh'
import type { Inscriptions } from './craft'
import { Section } from './construction'
import { engineeringLabGrid } from './surveySites'
import { engineeringLabFacade } from './engineeringLabFacade'
import { engineeringLabRoof } from './engineeringLabRoof'
import { engineeringLabYard } from './engineeringLabYard'

export function engineeringLab(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,engineeringLabGrid)
  engineeringLabFacade(s,!!text,film)
  engineeringLabRoof(s,!!text)
  engineeringLabYard(s,!!text)
}
