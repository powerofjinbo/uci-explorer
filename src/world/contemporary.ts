import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {contemporaryGrid} from './surveySites'
import {contemporaryEntry} from './contemporaryEntry'
import {contemporaryGallery} from './contemporaryGallery'
import {contemporaryGlass} from './contemporaryGlass'
import {contemporaryRoof} from './contemporaryRoof'
import {contemporaryShell} from './contemporaryShell'
import {contemporaryStairs} from './contemporaryStairs'

// The near model passes a separate clear-glass batch, which casts no
// shadow. The distant model draws the same openings as opaque panes.
export function contemporary(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,contemporaryGrid),glass=text&&film?new Section(film,contemporaryGrid):undefined
  contemporaryShell(s,glass)
  contemporaryGallery(s,glass)
  contemporaryStairs(s,!!glass)
  contemporaryRoof(s,!!glass)
  contemporaryEntry(s,glass,text)
  contemporaryGlass(s,glass)
}
