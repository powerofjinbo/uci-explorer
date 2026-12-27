import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {behaviorGrid} from './surveySites'
import {endStair} from './behaviorStair'
import {behaviorRoof} from './behaviorRoof'
import {elevations} from './behaviorFacade'
import {behaviorBase} from './behaviorBase'
import {gatewayStair} from './behaviorTower'

export function behavior(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,behaviorGrid)
  behaviorBase(s,film,!!text)
  elevations(s,text)
  behaviorRoof(s,!!text)
  endStair(s,true,!!text)
  endStair(s,false,!!text)
  gatewayStair(s,!!text,film)
}
