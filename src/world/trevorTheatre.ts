import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {trevorTheatreGrid} from './surveySites'
import {channelLetters} from './studentLetters'
import {trevorTheatreBlocks} from './trevorTheatreBlocks'
import {trevorTheatreCrown} from './trevorTheatreCrown'
import {trevorTheatreFoyer} from './trevorTheatreFoyer'
import {lettering as name,stage} from './trevorTheatrePlan'
import {trevorTheatreScreen} from './trevorTheatreScreen'
import {trevorTheatreWing} from './trevorTheatreWing'

export function trevorTheatre(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,trevorTheatreGrid),detail=!!text
  const glass=film?new Section(film,trevorTheatreGrid):undefined
  trevorTheatreCrown(s,detail)
  trevorTheatreBlocks(s,detail)
  trevorTheatreWing(s,detail,text)
  // Blend the poster case before the taller glass in front of it.
  trevorTheatreFoyer(s,glass,detail)
  trevorTheatreScreen(s,glass,detail)
  if(!detail)return
  // Wide black letters stand just below the point where the wall flares.
  const wall=s.turn(stage.e,stage.n,Math.PI)
  for(const [word,from,to] of name.words)
    channelLetters(wall.turn((from+to)/2),word,to-from,name.y,name.h,.018,'#1b1c1f','#101113','#101113',.07,.012,true,14)
}
