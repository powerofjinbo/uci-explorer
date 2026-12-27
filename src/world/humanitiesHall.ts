import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {humanitiesHallGrid} from './surveySites'
import {humanitiesRoof} from './humanitiesHallRoof'
import {humanitiesScreen} from './humanitiesHallScreen'
import {humanitiesStairs} from './humanitiesHallStairs'
import {humanitiesRooms} from './humanitiesHallRooms'
import {humanitiesStructure} from './humanitiesHallStructure'
import {humanitiesRails} from './humanitiesHallRails'
import {humanitiesFurniture} from './humanitiesHallFurniture'

export function humanitiesHall(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,humanitiesHallGrid),near=!!text
  humanitiesStructure(s,near)
  humanitiesStairs(s,near)
  humanitiesRooms(s,text,film)
  humanitiesScreen(s,near)
  humanitiesRoof(s,near)
  humanitiesRails(s,near)
  if(near)humanitiesFurniture(s)
}
