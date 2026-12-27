import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {bioThreeEastGrid,bioThreeGrid} from './surveySites'
import {bioThreeEast} from './bioThreeEast'
import {bioThreeHall} from './bioThreeHall'
import {bioThreeMain} from './bioThreeMain'
import {hallRoof,mainRoof} from './bioThreeRoof'

// Biological Sciences III, number 519, with its lecture hall. The distant
// mesh keeps every roof level, recess and overhang without the joints.
export function bioThree(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,bioThreeGrid),e=new Section(g,bioThreeEastGrid),detail=!!text
  bioThreeMain(s,detail)
  bioThreeEast(e,detail,film?new Section(film,bioThreeEastGrid):undefined)
  bioThreeHall(e,detail)
  mainRoof(s,e,detail)
  hallRoof(e,detail)
}
