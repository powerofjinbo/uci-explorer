import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {mpsGrid} from './surveySites'
import {mpsFrame} from './mpsFrame'
import {mpsStairs} from './mpsStairs'
import {mpsSolar} from './mpsSolar'

export function mesaParking(g:Batch,text?:Inscriptions){
  const s=new Section(g,mpsGrid)
  mpsFrame(s,text)
  mpsStairs(s,text)
  mpsSolar(s,!!text)
}
