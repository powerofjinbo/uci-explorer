import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {merageOneGrid} from './surveySites'
import {merageOneWall} from './merageOneWall'
import {merageOneHall} from './merageOneHall'
import {merageOneCourt} from './merageOneCourt'
import {merageOneStairs} from './merageOneStairs'
import {merageOneRoof} from './merageOneRoof'

// Paul Merage School of Business, the 2015 building. The older school to
// the south is modelled separately and touches none of these surfaces.
export function merageOne(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,merageOneGrid),detail=!!text
  const glass=film?new Section(film,merageOneGrid):undefined
  merageOneWall(s,detail)
  // Rooms and their guards precede the outer glazing in the film batch.
  merageOneHall(s,glass)
  merageOneCourt(s,glass,detail)
  merageOneStairs(s,film,detail)
  merageOneRoof(s,film,detail)
}
