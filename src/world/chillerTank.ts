import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {tankAccess} from './chillerTankAccess'
import {tankPipes} from './chillerTankPipes'
import {tankRoof} from './chillerTankRoof'
import {cladding,eaveTrim,foot} from './chillerTankShell'
import {chillerTankGrid} from './surveySites'

// Thermal Energy Storage Tank (900). The near mesh has every sheet, reveal,
// roof seam and rung. The far mesh keeps the measured circle, eave, cone,
// lettering, landings and mains. A second painted figure on another side of
// the tank is left out on purpose; the cladding there is plain.
export function chillerTank(g:Batch,text?:Inscriptions){
  const s=new Section(g,chillerTankGrid),detail=!!text
  foot(s,detail)
  cladding(s,detail)
  eaveTrim(s,detail)
  tankRoof(s,detail)
  tankAccess(s,detail)
  tankPipes(s,detail)
}
