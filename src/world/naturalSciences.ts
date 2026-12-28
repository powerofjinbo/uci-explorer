import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {naturalGrid} from './surveySites'
import {east,northEast,southEast} from './naturalPlan'
import {run} from './naturalFacade'
import {naturalRoof} from './naturalRoof'
import {tower} from './naturalTower'
import {wings} from './naturalWings'

// Natural Sciences II. Both distances share the same measured solids; the
// distant mesh drops joints, mullions, rails, cables and roof fittings.
export function naturalSciences(g:Batch,text?:Inscriptions,film?:Batch) {
  const s=new Section(g,naturalGrid),detail=!!text
  wings(s,detail)
  tower(s,detail,text,film)
  naturalRoof(s,detail,film)
  // Cast letters below the third-floor corner window on the Ring Road side.
  if(text)run(s,southEast,[east,northEast(east)],t=>{
    const x=(v:number)=>southEast[1]-v
    text.put(t.at(x(.72),20.73,.035),t.grid.angle,'NATURAL SCIENCES 2',2.54,.237,'#35302b')
    text.put(t.at(x(-.29),20.43,.035),t.grid.angle,'402',.42,.216,'#35302b')
  })
}
