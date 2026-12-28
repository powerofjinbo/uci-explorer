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
  naturalRoof(s,detail)
  // Cast letters below the third-floor corner window on the Ring Road side.
  if(text)run(s,southEast,[east,northEast(east)],t=>{
    const x=(v:number)=>southEast[1]-v
    text.put(t.at(x(.81),20.72,.03),t.grid.angle,'NATURAL SCIENCES 2',2.5,.25,'#35302b')
    text.put(t.at(x(-.24),20.38,.03),t.grid.angle,'402',.42,.25,'#35302b')
  })
}
