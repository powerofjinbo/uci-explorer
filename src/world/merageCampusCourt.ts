import type {Batch} from './mesh'
import {Section} from './construction'
import {campusGrid} from './merageCampusPlan'
import {meragePaving} from './merageCampusPaving'
import {merageSeats} from './merageCampusSeats'
import {merageFurniture} from './merageCampusFurniture'
import {merageDetails} from './merageCampusDetails'

// Both buildings retain their own floor slabs. The common court is drawn
// once, independently of the detail distance of either architectural batch.
export function merageCampusCourt(g:Batch,_film?:Batch){
  const s=new Section(g,campusGrid)
  meragePaving(s)
  merageSeats(s)
  merageFurniture(s)
  merageDetails(s)
}
