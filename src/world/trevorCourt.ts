import {Section} from './construction'
import type {Batch} from './mesh'
import {grid} from './trevorCourtPlan'
import {theatrePaving} from './trevorCourtPaving'
import {theatreFittings} from './trevorCourtTheatre'

export function trevorCourt(g:Batch,_film?:Batch){
  const s=new Section(g,grid)
  theatrePaving(s)
  theatreFittings(s)
}
