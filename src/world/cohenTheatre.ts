import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {cohenTheatreGrid} from './surveySites'
import {cohenTheatreGallery} from './cohenTheatreGallery'
import {cohenTheatreRoof} from './cohenTheatreRoof'
import {cohenTheatreShell} from './cohenTheatreShell'
import {cohenTheatreName,cohenTheatreSign} from './cohenTheatreSign'

// Theatre block, studio wing, covered gallery and the lettered beam.
// Neither the photograph nor the aerials show any glazing on 713.
export function cohenTheatre(g:Batch,text?:Inscriptions){
  const s=new Section(g,cohenTheatreGrid),detail=!!text
  cohenTheatreShell(s,detail)
  cohenTheatreGallery(s,detail)
  cohenTheatreRoof(s,detail)
  cohenTheatreSign(s,detail)
  if(detail)cohenTheatreName(s)
}
