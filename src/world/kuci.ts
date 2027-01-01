// KUCI Radio Station, the Arts Annex and five neighbours, by OSM id.
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {kuciAnnex,kuciBlock,kuciHall,kuciShed,kuciShelter,kuciTrailer,kuciWest} from './kuciPlan'
import {kuciRadio} from './kuciHall'
import {kuciArtsAnnex} from './kuciAnnex'
import {kuciGardenTrailer,kuciRearTrailer,kuciWorkshop} from './kuciRow'
import {kuciCanopy,kuciMasonry} from './kuciYard'

export const kuciModels:Record<string,(g:Batch,text?:Inscriptions,film?:Batch)=>void>={
  [kuciHall]:kuciRadio,[kuciAnnex]:kuciArtsAnnex,[kuciTrailer]:kuciRearTrailer,
  [kuciWest]:kuciGardenTrailer,[kuciShed]:kuciWorkshop,[kuciBlock]:kuciMasonry,[kuciShelter]:kuciCanopy,
}
