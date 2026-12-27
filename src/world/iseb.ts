import {Section} from './construction'
import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {isebGrid} from './surveySites'
import {laboratoryWalls,officeWalls} from './isebGlass'
import {westStair} from './isebWest'
import {linksAndCourt} from './isebLinks'
import {isebRoof} from './isebRoof'

export function iseb(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,isebGrid)
  const f=film?new Section(film,isebGrid):undefined
  laboratoryWalls(s,f)
  officeWalls(s,f)
  westStair(s,f,text)
  linksAndCourt(s,f,text)
  isebRoof(s,!!text)
}
