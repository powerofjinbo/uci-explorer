import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {icsTwoGrid} from './surveySites'
import {eastWing,westWing} from './icsTwoPlan'
import {icsTwoCourtyard} from './icsTwoCourt'
import {icsTwoLetters,nameLength,nameRows} from './icsTwoLetters'
import {icsTwoRoof} from './icsTwoRoof'
import {turned,type Pair} from './icsTwoWall'
import {innerFace,south,wingWalls} from './icsTwoWing'

export {icsTwoGrid}

// Two separate wings of concrete block offices meet at an octagonal steel
// frame. The near version has open window recesses with rooms, the far
// version closes them with tinted glass.
export function icsTwo(g:Batch,text?:Inscriptions,film?:Batch){
  const detail=!!text
  const p:Pair={s:new Section(g,icsTwoGrid),film:film&&new Section(film,icsTwoGrid)}
  for(const w of [eastWing,westWing]){
    const q=turned(p,0,0,w.turn)
    wingWalls(q,w,detail,text)
    icsTwoRoof(q,w,detail)
  }
  icsTwoCourtyard(p,detail)
  if(!detail)return
  // Name on the blank south face of the taller east block (inferred).
  const w=eastWing,face=south(p,w.end,w.deep).s,width=innerFace(w)-w.end,h=.3
  nameRows.forEach((row,i)=>{
    const length=nameLength(row)*h/100
    icsTwoLetters(face,row,(width-length)/2,13.35-i*.5,h)
  })
}
