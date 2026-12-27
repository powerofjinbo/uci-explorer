import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {auditoriumGrid} from './surveySites'
import {auditoriumBrick,auditoriumGlass} from './rockwellLobby'
import {rockwellConnector} from './rockwellConnector'
import {auditoriumVault} from './rockwellVault'

export function rockwellAuditorium(g:Batch,text?:Inscriptions){
  const s=new Section(g,auditoriumGrid),detail=!!text
  auditoriumBrick(s,detail)
  auditoriumGlass(s,detail)
  auditoriumVault(s,detail)
  rockwellConnector(s,detail)
}
