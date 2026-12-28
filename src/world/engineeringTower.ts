import type {Batch} from './mesh'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {engineeringGrid} from './surveySites'
import {towerBase} from './engineeringTowerBase'
import {towerWalls} from './engineeringTowerWalls'
import {towerRoof} from './towerRoof'

// The west and east arms are longer and carry braced screens. The south
// and north arms have open slots. Names, entrance and canopy follow the
// faces where they were observed and are not repeated around the cross.
export function engineeringTower(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,engineeringGrid),detail=!!text
  const clear=detail&&film?new Section(film,engineeringGrid):undefined
  towerBase(s,detail,clear)
  towerWalls(s,detail,clear)
  towerRoof(s,detail)
}
