import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {sspsGrid} from './surveySites'
import {sspsFrame} from './sspsFrame'
import {sspsEntry} from './sspsEntry'
import {sspsSolar} from './sspsSolar'
import {sspsStairs} from './sspsStairs'

export function socialParking(g:Batch,text?:Inscriptions){
  const s=new Section(g,sspsGrid)
  sspsFrame(s,text)
  sspsEntry(s,text)
  sspsStairs(s,text)
  sspsSolar(s,!!text)
}
