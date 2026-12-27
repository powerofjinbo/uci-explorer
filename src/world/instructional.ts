import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {arc,east,eastTurn,meet,proud,wing} from './instructionalPlan'
import {baseStorey} from './instructionalBase'
import {plazaSide} from './instructionalGallery'
import {smallCaps} from './instructionalLetters'
import {links,northPavilion} from './instructionalNorth'
import {roof} from './instructionalRoof'
import {loggias} from './instructionalTower'
import {upper,upperWalls} from './instructionalUpper'
import {site} from './instructionalWall'

// Raised bronze letters on the ring-road front, from the photographs.
export const nameLine={from:.43,length:4.45,y:3.475,cap:.24,small:.19}
export const numberAt=40.18
function names(g:Batch){
  const v=east.outer+proud,start=meet(eastTurn,v,arc.plaza-proud,1)
  const at=(s:number)=>site(g).turn(...wing(eastTurn,s,v),eastTurn)
  smallCaps(at(start+nameLine.from),'HUMANITIES INSTRUCTIONAL BUILDING',nameLine.length,nameLine.y,nameLine.cap,nameLine.small,.022)
  smallCaps(at(numberAt),'610',.45,3.55,.21,.21,.022)
}

// Humanities Instructional Building (610). text marks the near mesh and
// film takes the clear glass, as in every authored campus building.
export function instructional(g:Batch,text?:Inscriptions,film?:Batch){
  const detail=!!text,walls=upperWalls(g,detail)
  upper(walls,detail)
  baseStorey(g,film,detail)
  plazaSide(g,film,detail)
  loggias(g,detail)
  roof(g,walls,detail)
  links(g,detail)
  if(detail)names(g)
}

export function instructionalNorth(g:Batch,text?:Inscriptions,_film?:Batch){
  northPavilion(g,!!text)
}
