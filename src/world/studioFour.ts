import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {studioFourGrid} from './surveySites'
import {studioFourCover} from './studioFourRoof'
import {studioFourWallsMesh} from './studioFourWalls'
import {studioFourEntrance} from './studioFourEntry'
import {studioFourPlatforms} from './studioFourTerrace'

// Studio Four, a gabled rehearsal hall between the arts plaza and the lower
// courtyard. The distant mesh keeps every measured edge of the near model.
export function studioFour(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,studioFourGrid),detail=!!text
  studioFourWallsMesh(s,detail)
  studioFourEntrance(s,detail,text,film&&new Section(film,studioFourGrid))
  studioFourCover(s,detail)
  studioFourPlatforms(s,detail)
}
