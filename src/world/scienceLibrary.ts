import {Section} from './construction'
import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {scienceGrid} from './surveySites'
import {scienceExterior} from './scienceExterior'
import {scienceAtrium} from './scienceAtrium'
import {scienceRoof} from './scienceRoof'

export function scienceLibrary(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,scienceGrid)
  const f=film?new Section(film,scienceGrid):undefined
  scienceExterior(s,text,f)
  scienceAtrium(s,text,f)
  scienceRoof(s,!!text)
}
