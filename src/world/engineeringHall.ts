import {Section} from './construction'
import {type Batch} from './mesh'
import type {Inscriptions} from './craft'
import {ehGrid} from './surveySites'
import {faces} from './engineeringHallPlan'
import {hallFacade} from './engineeringHallFacade'
import {hallPassage} from './engineeringHallPassage'
import {hallRoof} from './engineeringHallRoof'
import {lantern,titles} from './engineeringHallTower'
import {exitTower,southTerrace,streetBase} from './engineeringHallStairs'

// Engineering Hall retains its registered axis and call signature. The
// distant version keeps every opening, the tapered tower eaves, the covered
// passage and the projecting street rooms, without fittings or rooms.
export function engineeringHall(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,ehGrid),near=!!text
  hallFacade(s,near)
  hallPassage(s,near)
  streetBase(s,near)
  southTerrace(s,near)
  exitTower(s,near)
  hallRoof(s,near)
  lantern(s,near&&film?new Section(film,ehGrid):undefined,near)
  if(near)titles(s,s.turn(...faces.find(f=>f.name==='west')!.at))
}
