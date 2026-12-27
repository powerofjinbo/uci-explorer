import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {servicesGrid} from './surveySites'
import {servicesLantern} from './servicesLantern'
import {servicesVestibule} from './servicesVestibule'
import {servicesGallery} from './servicesGallery'
import {servicesOffices} from './servicesOffices'
import {servicesCourt} from './servicesCourt'
import {servicesRoof} from './servicesRoof'

export function studentServices(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,servicesGrid)
  servicesLantern(s,!!text,film)
  servicesVestibule(s,text)
  servicesGallery(s,!!text)
  servicesOffices(s,text,film)
  servicesRoof(s,!!text)
  servicesCourt(s,!!text)
}
