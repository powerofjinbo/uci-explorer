import {Section} from './construction'
import type {Batch} from './mesh'
import {cohenTheatreGrid,contemporaryGrid} from './surveySites'
import {productionGrid} from './trevorCourtStudio'
import {studioPaving} from './trevorCourtStudioDetails'
import {fountainGrass} from './trevorCourtGrasses'
import {porticoLamp} from './trevorCourtLights'
import {galleryGarden} from './trevorCourtGarden'
import {galleryPaving} from './trevorCourtFittings'
import {grid} from './trevorCourtPlan'
import {theatrePaving} from './trevorCourtPaving'
import {theatreFittings} from './trevorCourtTheatre'

export function trevorCourt(g:Batch,_film?:Batch){
  const s=new Section(g,grid)
  theatrePaving(s)
  theatreFittings(s)
  porticoLamp(s)
  const garden=new Section(g,contemporaryGrid)
  galleryPaving(garden)
  galleryGarden(garden)
  studioPaving(new Section(g,productionGrid))
  fountainGrass(new Section(g,cohenTheatreGrid))
}
