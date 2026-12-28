import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {engineeringGatewayGrid as grid} from './surveySites'
import {gatewayRoof} from './engineeringGatewayRoof'
import {laboratoryWings} from './engineeringGatewayWings'
import {gatewayStairs} from './engineeringGatewayStairs'
import {gatewayBridge} from './engineeringGatewayBridge'
import {gatewayAnnex} from './engineeringGatewayAnnex'

export function engineeringGateway(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,grid),near=!!text
  laboratoryWings(s,near)
  gatewayBridge(s,near)
  gatewayStairs(s,near)
  gatewayRoof(s,near)
  gatewayAnnex(s,film&&new Section(film,grid),text)
}
