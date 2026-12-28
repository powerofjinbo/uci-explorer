import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {Section} from './construction'
import {gridA,gridB} from './middleTowerPlan'
import {middleTowerShell,type Films,type Wings} from './middleTowerShell'
import {middleTowerLink} from './middleTowerLink'
import {middleTowerRoof} from './middleTowerRoof'
import {middleTowerPavilions,middleTowerTerrace} from './middleTowerTerrace'

export const towerSections=(g:Batch):Wings=>({a:new Section(g,gridA),b:new Section(g,gridB)})
// The podium model owns the lounges on the terrace and the two round columns
// on the court side of the passage. Both can be drawn here to stand alone.
export type TowerOptions={pavilions?:boolean,columns?:readonly number[]}

// The two Brandywine residence towers and the link above the terrace at
// 15.55 m. With `film` the glazing is clear and backed by rooms; without
// it the same planes carry opaque distant glass.
export function middleTower(g:Batch,text?:Inscriptions,film?:Batch,{pavilions=false,columns=[2]}:TowerOptions={}){
  const s=towerSections(g),f:Films=text&&film?towerSections(film):undefined
  middleTowerShell(s,f)
  middleTowerLink(s,f,columns)
  middleTowerRoof(s,f)
  middleTowerTerrace(s,f)
  if(pavilions)middleTowerPavilions(s,f)
}
