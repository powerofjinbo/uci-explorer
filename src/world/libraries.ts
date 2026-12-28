import type { Inscriptions } from './craft'
import type { Batch } from './mesh'
import { langsonLibrary } from './langson'
import { gatewayStudy } from './gatewayStudy'

export function library(g:Batch,big:boolean,text?:Inscriptions,film?:Batch){
  if(big)langsonLibrary(g,text,film)
  else gatewayStudy(g,text,film)
}
