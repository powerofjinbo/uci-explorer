import type {Batch} from './mesh'
import {Section} from './construction'
import {mallGrid} from './humanitiesMallPlan'
import {mallGrade} from './humanitiesMallSite'
import {surface} from './humanitiesMallPaving'
import {mallWalls} from './humanitiesMallWalls'
import {furniture} from './humanitiesMallFurniture'
import {groveCourt} from './humanitiesMallGrove'
import {gatewayCourt} from './humanitiesMallGatewayCourt'
import {loading} from './humanitiesMallLoading'
import {gatewaySeats} from './humanitiesMallSeats'
import {lamps} from './humanitiesMallLights'

export function humanitiesMallCourt(g:Batch){
  const s=new Section(g,mallGrid)
  surface(s,mallGrade)
  mallWalls(s)
  furniture(s)
  gatewaySeats(s,mallGrade)
  gatewayCourt(s)
  groveCourt(s)
  loading(s)
  lamps(s)
}
