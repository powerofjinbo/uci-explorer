import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {Section} from './construction'
import {gridA,gridB} from './middleTowerPlan'
import {middleTowerShell,type Films,type Wings} from './middleTowerShell'
import {middleTowerLink} from './middleTowerLink'
import {middleTowerRoof} from './middleTowerRoof'
import {middleTowerPavilions,middleTowerTerrace} from './middleTowerTerrace'

export const towerSections=(g:Batch):Wings=>({a:new Section(g,gridA),b:new Section(g,gridB)})
export type TowerOptions={pavilions?:boolean}

// The two Brandywine residence towers and the link above the terrace at
// 15.55 m. With `film` the glazing is clear and backed by rooms; without
// it the same planes carry opaque distant glass. The terrace lounges can
// be left out when the podium model brings its own.
export function middleTower(g:Batch,text?:Inscriptions,film?:Batch,{pavilions=true}:TowerOptions={}){
  const s=towerSections(g),f:Films=text&&film?towerSections(film):undefined
  middleTowerShell(s,f)
  middleTowerLink(s,f)
  middleTowerRoof(s,f)
  middleTowerTerrace(s,f)
  if(pavilions)middleTowerPavilions(s,f)
}
