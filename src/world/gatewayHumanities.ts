import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {gatewayGlass} from './gatewayHumanitiesGlass'
import {gatewayGround} from './gatewayHumanitiesGround'
import {gatewayLetters} from './gatewayHumanitiesLetters'
import {gatewayRoof} from './gatewayHumanitiesRoof'
import {gatewayStone} from './gatewayHumanitiesStone'
import {gatewayHumanitiesGrid} from './surveySites'

// Humanities Gateway (611). The near mesh carries the inscriptions and puts
// its clear panes in a separate batch; the far mesh keeps every measured
// plane, slab and opening but has opaque glazing and no rooms.
export function gatewayHumanities(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,gatewayHumanitiesGrid),detail=!!text
  const f=detail&&film?new Section(film,gatewayHumanitiesGrid):undefined
  gatewayRoof(s,f,detail)
  gatewayStone(s,f,detail)
  gatewayGlass(s,f,detail)
  gatewayGround(s,f,detail)
  if(detail)gatewayLetters(s)
}
