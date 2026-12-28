import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {musicMediaGrid} from './surveySites'
import {smithHall} from './musicMediaSmith'
import {musicBrick} from './musicMediaBrick'
import {musicEastWing} from './musicMediaEast'
import {musicWestWing} from './musicMediaWest'

export function musicMedia(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,musicMediaGrid),d={near:!!text,film}
  smithHall(s,d)
  musicBrick(s,d)
  musicEastWing(s,d)
  musicWestWing(s,d)
}
