import {Section} from './construction'
import type {Batch} from './mesh'
import type {Inscriptions} from './craft'
import {brandywineGrid} from './surveySites'
import {podiumTurn} from './brandywinePlan'
import {podium} from './brandywineShell'

export function brandywine(g:Batch,text?:Inscriptions,film?:Batch) {
  const s=new Section(g,brandywineGrid).turn(0,0,podiumTurn)
  const f=film&&new Section(film,s.grid)
  podium(s,f,!!(text||film),text)
}
