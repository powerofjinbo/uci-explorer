import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {gillespieLetters} from './gillespieLetters'
import {gillespieRoof} from './gillespieRoof'
import {gillespieRooms} from './gillespieRooms'
import {gillespieWalls} from './gillespieWall'
import {gillespieGrid} from './surveySites'

// William J. Gillespie Performance Studios (728). The near mesh has clear
// panes in a separate batch with rooms behind them, metalwork and the two
// raised names. The far mesh keeps every wall, band, opening and roof.
export function gillespie(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,gillespieGrid),detail=!!text
  gillespieWalls(s,detail&&film?new Section(film,gillespieGrid):undefined,detail)
  gillespieRoof(s,detail)
  if(!detail)return
  gillespieRooms(s)
  gillespieLetters(s)
}
