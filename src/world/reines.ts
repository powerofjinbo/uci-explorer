import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {turn} from './reinesPlan'
import {reinesGrid} from './surveySites'
import {lowWing,mainWing,splay,turnedWing} from './reinesWings'
import {crownLantern,rotunda} from './reinesDrum'
import {lobby,portico,wingDoors} from './reinesPortico'
import {endStair,towers} from './reinesStair'
import {roofs} from './reinesRoof'

// Frederick Reines Hall. Signs and small fittings are left out of the
// distant batch, which keeps every wall plane, roof level and opening.
export function reines(g:Batch,text?:Inscriptions,film?:Batch) {
  const detail=!!text
  const s=new Section(g,reinesGrid),t=s.turn(0,0,turn)
  mainWing(s,detail)
  turnedWing(t,detail)
  splay(s,detail)
  lowWing(s,detail)
  rotunda(s,detail)
  crownLantern(s,detail)
  portico(s,detail,text)
  lobby(s,film,detail)
  wingDoors(s,detail)
  for(const tower of towers(s,t))endStair(tower,detail)
  roofs(s,t,detail)
}
