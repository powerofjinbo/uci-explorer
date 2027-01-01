import type { Batch } from './mesh'
import type { Inscriptions } from './craft'
import { Section } from './construction'
import { apsGrid } from './surveySites'
import { parkingFrame } from './apsFrame'
import { parkingStairs } from './apsStairs'
import { parkingRoof } from './apsRoof'

export function anteaterParking(g:Batch,text?:Inscriptions){
  const s=new Section(g,apsGrid)
  parkingFrame(s,!!text)
  parkingStairs(s,!!text)
  parkingRoof(s,!!text)
}
