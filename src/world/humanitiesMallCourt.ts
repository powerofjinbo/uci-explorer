import type {Batch} from './mesh'
import {Section} from './construction'
import {mallGrid} from './humanitiesMallPlan'
import {mallGrade} from './humanitiesMallSite'
import {surface} from './humanitiesMallPaving'
import {mallWalls} from './humanitiesMallWalls'
import {furniture} from './humanitiesMallFurniture'
import {lamps} from './humanitiesMallLights'

export function humanitiesMallCourt(g:Batch){
  const s=new Section(g,mallGrid)
  surface(s,mallGrade)
  mallWalls(s)
  furniture(s)
  lamps(s)
}
