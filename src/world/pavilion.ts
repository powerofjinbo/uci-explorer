import {Section} from './construction'
import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {pavilionGrid} from './surveySites'
import {pavilionOval} from './pavilionOval'
import {pavilionRoof} from './pavilionRoof'
import {outerClassrooms} from './pavilionWindows'
import {classroomGallery} from './pavilionHall'
import {arcadeSteps} from './pavilionSteps'

export function pavilion(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,pavilionGrid)
  const f=film?new Section(film,pavilionGrid):undefined
  pavilionOval(s,!!text)
  outerClassrooms(s,f,text)
  classroomGallery(s,f,text)
  arcadeSteps(s,f)
  pavilionRoof(s,!!text)
}
